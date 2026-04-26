import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import api from '../utils/api';
import { Html5Qrcode } from 'html5-qrcode';

export const Reports: React.FC = () => {
  const { profileId, t } = useAppContext();
  const [subTab, setSubTab] = useState<'fhr' | 'docs' | 'qr'>('fhr');

  return (
    <div className="p-4" style={{ paddingBottom: '100px' }}>
      <h1 className="mb-4 hero-heading" style={{ fontSize: '28px' }}>{t('reportsAndDocs')}</h1>

      <div className="flex mb-6" style={{ backgroundColor: 'var(--white)', borderRadius: '24px', padding: '4px', boxShadow: 'var(--card-shadow)' }}>
        {(['fhr', 'docs', 'qr'] as const).map(tab => (
          <button
            key={tab}
            className="btn"
            style={{ flex: 1, padding: '8px', fontSize: '14px', backgroundColor: subTab === tab ? 'var(--pink)' : 'transparent', color: subTab === tab ? 'white' : 'var(--text)' }}
            onClick={() => setSubTab(tab)}
          >
            {tab === 'fhr' ? t('fetalHeartRate') : tab === 'docs' ? t('reportsAndDocs') : 'Scanner'}
          </button>
        ))}
      </div>

      {subTab === 'fhr' && <FhrTab profileId={profileId} />}
      {subTab === 'docs' && <DocsTab />}
      {subTab === 'qr' && <QrTab />}
    </div>
  );
};

const FhrTab: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { showToast } = useAppContext();
  const [isRunning, setIsRunning]     = useState(false);
  const [mode, setMode]               = useState<'fetal' | 'adult'>('fetal');
  const [sensitivity, setSensitivity] = useState(2.6);
  const [bpmDisplay, setBpmDisplay]   = useState<number | null>(null);
  const [status, setStatus]           = useState<'waiting' | 'normal' | 'warning' | 'danger'>('waiting');
  const [pulseActive, setPulseActive] = useState(false);
  const [devices, setDevices]         = useState<MediaDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState('');

  // ── Refs (hot-path — never stale in rAF) ─────────────────────────────────
  const sensitivityRef = useRef(2.6);
  const modeRef        = useRef<'fetal' | 'adult'>('fetal');
  const isRunningRef   = useRef(false);
  const audioCtxRef    = useRef<AudioContext | null>(null);
  const streamRef      = useRef<MediaStream | null>(null);
  const analyserRef    = useRef<AnalyserNode | null>(null);
  const animRef        = useRef<number>(0);
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const wrapperRef     = useRef<HTMLDivElement>(null);
  const pulseTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastBeatRef    = useRef(0);
  const intervalsRef   = useRef<number[]>([]);

  useEffect(() => { sensitivityRef.current = sensitivity; }, [sensitivity]);
  useEffect(() => { modeRef.current = mode; }, [mode]);

  // ── Enumerate mics ────────────────────────────────────────────────────────
  useEffect(() => {
    api.get(`/fhr/${profileId}`).catch(() => {});
    navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      .then(() => navigator.mediaDevices.enumerateDevices())
      .then(devs => {
        const inputs = devs.filter(d => d.kind === 'audioinput');
        setDevices(inputs);
        if (inputs.length) setSelectedDevice(inputs[0].deviceId);
      }).catch(() => {});

    const onDeviceChange = () => {
      if (!isRunningRef.current) return;
      const tracks = streamRef.current?.getTracks() ?? [];
      if (!tracks.length || tracks.every(t => t.readyState === 'ended')) {
        doStop();
        navigator.mediaDevices.enumerateDevices().then(devs => {
          const inputs = devs.filter(d => d.kind === 'audioinput');
          setDevices(inputs);
          if (inputs.length) setSelectedDevice(inputs[0].deviceId);
        }).catch(() => {});
      }
    };
    navigator.mediaDevices.addEventListener('devicechange', onDeviceChange);
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', onDeviceChange);
      doStop();
    };
  }, [profileId]);

  // ── ResizeObserver ────────────────────────────────────────────────────────
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas  = canvasRef.current;
    if (!wrapper || !canvas) return;
    const sync = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = wrapper.clientWidth, h = wrapper.clientHeight;
      if (canvas.width  !== Math.round(w * dpr) ||
          canvas.height !== Math.round(h * dpr)) {
        canvas.width  = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      if (!isRunningRef.current) drawIdle(canvas);
    };
    const ro = new ResizeObserver(sync);
    ro.observe(wrapper);
    sync();
    return () => ro.disconnect();
  }, []);

  const drawIdle = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.width / dpr, H = canvas.height / dpr;
    ctx.save(); ctx.scale(dpr, dpr);
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#27272a'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  };

  const flashPulse = () => {
    setPulseActive(true);
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => setPulseActive(false), 80);
  };

  const updateTriage = (bpm: number) => {
    const [lo, hi] = modeRef.current === 'fetal' ? [110, 160] : [60, 100];
    setBpmDisplay(bpm);
    setStatus(bpm < lo ? 'warning' : bpm > hi ? 'danger' : 'normal');
  };

  const doStop = () => {
    isRunningRef.current = false;
    cancelAnimationFrame(animRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    streamRef.current = null; audioCtxRef.current = null; analyserRef.current = null;
    setIsRunning(false); setBpmDisplay(null); setStatus('waiting');
    intervalsRef.current = []; lastBeatRef.current = 0;
    const c = canvasRef.current;
    if (c) requestAnimationFrame(() => drawIdle(c));
  };

  const startProcessing = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: selectedDevice ? { exact: selectedDevice } : undefined,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;
      const actx = new AudioContext();
      audioCtxRef.current = actx;
      const src  = actx.createMediaStreamSource(stream);

      // Aggressive amplification — same as HTML reference
      const gain = actx.createGain();
      gain.gain.value = 10.0;

      // Cascaded bandpass 20–80 Hz — same as HTML reference
      const f1 = actx.createBiquadFilter();
      f1.type = 'bandpass'; f1.frequency.value = 40; f1.Q.value = 0.67;
      const f2 = actx.createBiquadFilter();
      f2.type = 'bandpass'; f2.frequency.value = 40; f2.Q.value = 0.67;

      const analyser = actx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0; // raw data, drawn directly
      analyserRef.current = analyser;

      src.connect(gain); gain.connect(f1); f1.connect(f2); f2.connect(analyser);

      lastBeatRef.current = performance.now();
      intervalsRef.current = [];
      isRunningRef.current = true;
      setIsRunning(true); setBpmDisplay(null); setStatus('waiting');

      stream.getTracks().forEach(t => {
        t.addEventListener('ended', () => { if (isRunningRef.current) doStop(); });
      });

      loop();
    } catch {
      showToast('Microphone access denied', 'error');
    }
  };

  // ── rAF loop — direct port of HTML reference processAudio() ──────────────
  const loop = () => {
    if (!isRunningRef.current) return;
    const analyser = analyserRef.current;
    const canvas   = canvasRef.current;
    if (!analyser || !canvas) { animRef.current = requestAnimationFrame(loop); return; }
    const ctx = canvas.getContext('2d');
    if (!ctx) { animRef.current = requestAnimationFrame(loop); return; }

    const dpr  = window.devicePixelRatio || 1;
    const W    = canvas.width  / dpr;
    const H    = canvas.height / dpr;
    const sens = sensitivityRef.current;
    const debouncePeriod = modeRef.current === 'fetal' ? 300 : 500;

    // 1. Read raw time-domain data
    const bufferLength = analyser.frequencyBinCount; // 1024
    const dataArray    = new Float32Array(bufferLength);
    analyser.getFloatTimeDomainData(dataArray);

    // 2. Draw background + baseline
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#27272a'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
    ctx.setLineDash([]);

    // 3. Draw waveform — raw samples scaled ×2.0 (same as HTML ref)
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2;
    ctx.beginPath();
    const sliceWidth = W / bufferLength;
    let x = 0, sumSquares = 0, maxPeak = 0;
    for (let i = 0; i < bufferLength; i++) {
      const val = dataArray[i];
      sumSquares += val * val;
      if (Math.abs(val) > maxPeak) maxPeak = Math.abs(val);
      const y = (val * 2.0 * H / 2) + (H / 2);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      x += sliceWidth;
    }
    ctx.lineTo(W, H / 2);
    ctx.stroke();

    // 4. RMS + threshold (same as HTML ref: threshold = rms * sensitivity)
    const rms       = Math.sqrt(sumSquares / bufferLength);
    const threshold = rms * sens;

    // 5. Threshold lines — scale ×2.0 to match waveform
    const upperThresholdY = H / 2 - (threshold * 2.0 * H / 2);
    const lowerThresholdY = H / 2 + (threshold * 2.0 * H / 2);
    ctx.strokeStyle = 'rgba(239,68,68,0.4)'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, upperThresholdY); ctx.lineTo(W, upperThresholdY);
    ctx.moveTo(0, lowerThresholdY); ctx.lineTo(W, lowerThresholdY);
    ctx.stroke();

    // Sensitivity label
    ctx.fillStyle = 'rgba(239,68,68,0.75)'; ctx.font = 'bold 9px monospace';
    ctx.fillText(`×${sens.toFixed(1)} RMS`, 4, upperThresholdY - 3);

    ctx.restore();

    // 6. Beat detection — same logic as HTML ref
    const now           = performance.now();
    const timeSinceLast = now - lastBeatRef.current;
    const MIN_NOISE     = 0.001;

    if (rms > MIN_NOISE && maxPeak > threshold && timeSinceLast > debouncePeriod) {
      flashPulse();

      if (lastBeatRef.current > 0) {
        intervalsRef.current.push(timeSinceLast);
        if (intervalsRef.current.length > 5) intervalsRef.current.shift();

        if (intervalsRef.current.length >= 2) {
          const sum    = intervalsRef.current.reduce((a, b) => a + b, 0);
          const avgMs  = sum / intervalsRef.current.length;
          const bpm    = Math.round(60000 / avgMs);
          updateTriage(bpm);
          api.post(`/fhr/${profileId}`, { bpm }).catch(() => {});
        }
      }
      lastBeatRef.current = now;
    }

    animRef.current = requestAnimationFrame(loop);
  };

  const sliderPct = ((sensitivity - 1) / 2) * 100;
  const STATUS_MAP = {
    waiting: { color: '#52525b', bg: 'transparent',           text: 'Waiting for signal' },
    normal:  { color: '#10b981', bg: 'rgba(16,185,129,0.15)', text: 'NORMAL' },
    warning: { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', text: 'LOW (BRADYCARDIA)' },
    danger:  { color: '#ef4444', bg: 'rgba(239,68,68,0.15)',  text: 'HIGH (TACHYCARDIA)' },
  };
  const st = STATUS_MAP[status];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Controls */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '8px' }}>1. Select Microphone</p>
          <select value={selectedDevice} onChange={e => setSelectedDevice(e.target.value)} disabled={isRunning}
            style={{ width: '100%', padding: '11px 12px', borderRadius: '8px', border: '1px solid #3f3f46', background: 'var(--bg)', color: 'var(--text)', fontSize: '14px', fontWeight: 500, fontFamily: 'var(--app-font)', appearance: 'none' }}>
            {devices.length === 0 && <option value="">Loading devices...</option>}
            {devices.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || 'Microphone'}</option>)}
          </select>
        </div>
        <div>
          <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '8px' }}>2. Clinical Mode</p>
          <div style={{ display: 'flex', gap: '8px' }}>
            {(['adult', 'fetal'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)} style={{ flex: 1, padding: '11px 8px', borderRadius: '8px', cursor: 'pointer', border: `1px solid ${mode === m ? 'var(--pink)' : '#3f3f46'}`, background: mode === m ? 'var(--pink-light)' : 'var(--bg)', color: mode === m ? 'var(--pink-dark)' : 'var(--text-muted)', fontWeight: 600, fontSize: '12px', fontFamily: 'var(--app-font)', transition: 'all 0.2s' }}>
                {m === 'adult' ? 'Adult Demo (60–100 BPM)' : 'Fetal Mode (110–160 BPM)'}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>3. Detection Sensitivity</p>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#3b82f6' }}>{sensitivity.toFixed(1)}X RMS</span>
          </div>
          <input type="range" min={1} max={3} step={0.1} value={sensitivity}
            onChange={e => setSensitivity(parseFloat(e.target.value))}
            style={{ width: '100%', height: '6px', borderRadius: '3px', outline: 'none', appearance: 'none', WebkitAppearance: 'none', cursor: 'pointer', background: `linear-gradient(to right,#3b82f6 0%,#3b82f6 ${sliderPct}%,#27272a ${sliderPct}%,#27272a 100%)` }} />
        </div>
      </div>

      {/* BPM display */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '36px 20px', position: 'relative', gap: '12px' }}>
        <div style={{ position: 'absolute', top: '20px', right: '20px', width: '16px', height: '16px', borderRadius: '50%', background: pulseActive ? '#ef4444' : '#27272a', boxShadow: pulseActive ? '0 0 18px #ef4444' : 'none', transform: pulseActive ? 'scale(1.2)' : 'scale(1)', transition: 'background 0.05s, box-shadow 0.05s, transform 0.05s' }} />
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
          <span style={{ fontSize: '88px', fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: status === 'normal' ? '#10b981' : status === 'warning' ? '#f59e0b' : status === 'danger' ? '#ef4444' : 'var(--text-muted)', transition: 'color 0.3s' }}>
            {bpmDisplay ?? '--'}
          </span>
          <span style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-muted)' }}>BPM</span>
        </div>
        <div style={{ padding: '7px 20px', borderRadius: '20px', fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: st.color, background: st.bg, boxShadow: status !== 'waiting' ? `0 0 18px ${st.color}55` : 'none', transition: 'all 0.3s' }}>
          {st.text}
        </div>
      </div>

      {/* Oscilloscope — wrapper ref drives ResizeObserver, canvas is absolutely positioned inside */}
      <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontFamily: 'monospace', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Live Filtered Audio &amp; Dynamic Threshold
          </p>
          {isRunning && (
            <span style={{ fontSize: '10px', color: '#10b981', fontFamily: 'monospace', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: 'pulse 1s infinite' }} />
              LIVE
            </span>
          )}
        </div>
        <div ref={wrapperRef} style={{ width: '100%', height: '120px', background: '#000', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
          <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
        </div>
        <div style={{ display: 'flex', gap: '16px', fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '16px', height: '2px', background: '#3b82f6', display: 'inline-block' }} /> Filtered audio
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '16px', height: '2px', background: 'rgba(239,68,68,0.6)', display: 'inline-block' }} /> Threshold (RMS × sensitivity)
          </span>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={startProcessing} disabled={isRunning}
          style={{ flex: 1, padding: '15px', borderRadius: '10px', border: 'none', background: '#3b82f6', color: 'white', fontWeight: 600, fontSize: '15px', cursor: isRunning ? 'not-allowed' : 'pointer', opacity: isRunning ? 0.5 : 1, fontFamily: 'var(--app-font)' }}>
          Start Monitoring
        </button>
        <button onClick={doStop} disabled={!isRunning}
          style={{ flex: 1, padding: '15px', borderRadius: '10px', border: '1px solid #3f3f46', background: 'var(--bg)', color: isRunning ? 'var(--text)' : 'var(--text-muted)', fontWeight: 600, fontSize: '15px', cursor: !isRunning ? 'not-allowed' : 'pointer', opacity: !isRunning ? 0.5 : 1, fontFamily: 'var(--app-font)' }}>
          Stop
        </button>
      </div>
    </div>
  );
};

interface DocItem { id: string; name: string; tag: string; date: string; size: string; dataUrl: string; type: string; }

const TAG_OPTIONS = ['Ultrasound', 'Blood Test', 'Prescription', 'Scan', 'Report', 'Other'];
const TAG_COLORS: Record<string, { color: string; bg: string }> = {
  'Ultrasound':   { color: 'var(--teal)',      bg: 'var(--teal-light)' },
  'Blood Test':   { color: 'var(--pink-dark)', bg: 'var(--pink-light)' },
  'Prescription': { color: 'var(--lavender)',  bg: 'var(--lavender-light)' },
  'Scan':         { color: '#7E57C2',          bg: '#EDE7F6' },
  'Report':       { color: '#FF7043',          bg: '#FBE9E7' },
  'Other':        { color: 'var(--text-muted)',bg: '#F5F5F5' },
};

function loadDocs(): DocItem[] {
  try { return JSON.parse(localStorage.getItem('uploadedDocs') || '[]'); } catch { return []; }
}
function saveDocs(docs: DocItem[]) { localStorage.setItem('uploadedDocs', JSON.stringify(docs)); }

const DocsTab: React.FC = () => {
  const { t, showToast } = useAppContext();
  const [docs, setDocs] = useState<DocItem[]>(loadDocs);
  const [selectedTag, setSelectedTag] = useState('Ultrasound');
  const [confirmDelete, setConfirmDelete] = useState<DocItem | null>(null);
  const [viewDoc, setViewDoc] = useState<DocItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { showToast('File too large (max 10MB)', 'error'); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target?.result as string;
      const newDoc: DocItem = {
        id: Date.now().toString(),
        name: file.name,
        tag: selectedTag,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        size: file.size > 1024 * 1024 ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : `${Math.round(file.size / 1024)} KB`,
        dataUrl,
        type: file.type,
      };
      const updated = [newDoc, ...docs];
      setDocs(updated); saveDocs(updated);
      showToast('Document uploaded!', 'success');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const confirmAndDelete = (doc: DocItem) => setConfirmDelete(doc);

  const doDelete = () => {
    if (!confirmDelete) return;
    const updated = docs.filter(d => d.id !== confirmDelete.id);
    setDocs(updated); saveDocs(updated);
    setConfirmDelete(null);
    showToast('Document deleted', 'success');
  };

  return (
    <div>
      {/* Upload area */}
      <div className="card mb-4" style={{ borderStyle: 'dashed', borderWidth: '2px', borderColor: 'var(--pink)', backgroundColor: 'transparent', textAlign: 'center', padding: '20px' }}>
        <div style={{ fontSize: '36px', marginBottom: '8px' }}>📄</div>
        <p style={{ fontWeight: 700, marginBottom: '4px' }}>Upload Document</p>
        <p className="text-muted" style={{ fontSize: '12px', marginBottom: '12px' }}>PDF, JPG, PNG — max 10MB</p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '12px', flexWrap: 'wrap' }}>
          {TAG_OPTIONS.map(tag => (
            <button key={tag} onClick={() => setSelectedTag(tag)} style={{ padding: '4px 12px', borderRadius: '20px', border: `1.5px solid ${selectedTag === tag ? 'var(--pink)' : '#E0E0E0'}`, background: selectedTag === tag ? 'var(--pink-light)' : 'transparent', color: selectedTag === tag ? 'var(--pink-dark)' : 'var(--text-muted)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
              {tag}
            </button>
          ))}
        </div>
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={handleUpload} />
        <button className="btn btn-primary" onClick={() => fileRef.current?.click()}>Browse Files</button>
      </div>

      {/* Document list */}
      <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>Saved Documents ({docs.length})</h3>
      {docs.length === 0 && <p className="text-muted text-center" style={{ padding: '24px 0', fontSize: '14px' }}>No documents uploaded yet.</p>}
      {docs.map(doc => {
        const tc = TAG_COLORS[doc.tag] || TAG_COLORS['Other'];
        return (
          <div key={doc.id} className="card mb-3">
            <div className="flex justify-between items-center">
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontSize: '11px', backgroundColor: tc.bg, color: tc.color, padding: '2px 8px', borderRadius: '10px', fontWeight: 700 }}>{doc.tag}</span>
                <p style={{ fontWeight: 700, margin: '6px 0 2px', fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</p>
                <p className="text-muted" style={{ fontSize: '12px' }}>{doc.date} · {doc.size}</p>
              </div>
              <div style={{ display: 'flex', gap: '6px', marginLeft: '8px', flexShrink: 0 }}>
                <button onClick={() => setViewDoc(doc)} style={{ background: 'var(--teal-light)', border: 'none', borderRadius: '8px', padding: '8px 10px', cursor: 'pointer', fontSize: '16px' }}>👁️</button>
                <button onClick={() => confirmAndDelete(doc)} style={{ background: 'var(--pink-light)', border: 'none', borderRadius: '8px', padding: '8px 10px', cursor: 'pointer', fontSize: '16px' }}>🗑️</button>
              </div>
            </div>
          </div>
        );
      })}

      {/* View modal */}
      {viewDoc && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 3000, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onClick={() => setViewDoc(null)}>
          <div style={{ background: 'var(--white)', borderRadius: '16px', width: '100%', maxWidth: '400px', maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee' }}>
              <p style={{ fontWeight: 700, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{viewDoc.name}</p>
              <button onClick={() => setViewDoc(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', marginLeft: '8px' }}>✕</button>
            </div>
            <div style={{ flex: 1, overflow: 'auto' }}>
              {viewDoc.type === 'application/pdf' ? (
                <iframe src={viewDoc.dataUrl} style={{ width: '100%', height: '60vh', border: 'none' }} title={viewDoc.name} />
              ) : (
                <img src={viewDoc.dataUrl} alt={viewDoc.name} style={{ width: '100%', objectFit: 'contain' }} />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={() => setConfirmDelete(null)}>
          <div style={{ background: 'var(--white)', borderRadius: '20px', padding: '24px', width: '100%', maxWidth: '340px' }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '40px', textAlign: 'center', marginBottom: '12px' }}>🗑️</div>
            <h3 style={{ textAlign: 'center', marginBottom: '8px', fontSize: '17px' }}>Delete Document?</h3>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
              Are you sure you want to delete <strong>"{confirmDelete.name}"</strong>? This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn" style={{ flex: 1, background: 'var(--red)', color: 'white', border: 'none' }} onClick={doDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const QrTab: React.FC = () => {
  const { showToast } = useAppContext();
  const [scanning, setScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [scannedHistory, setScannedHistory] = useState<{ text: string; time: string }[]>([]);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startScan = async () => {
    setScannedResult(null);
    setScanning(true);
    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          setScannedResult(decodedText);
          setScannedHistory(prev => [{ text: decodedText, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 4)]);
          stopScan();
          showToast('QR Code scanned!', 'success');
        },
        () => { /* ignore scan errors */ }
      );
    } catch {
      showToast('Camera access denied. Use file upload instead.', 'error');
      setScanning(false);
    }
  };

  const stopScan = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch { /* ignore */ }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const scanner = new Html5Qrcode('qr-reader-file');
      const result = await scanner.scanFile(file, true);
      setScannedResult(result);
      setScannedHistory(prev => [{ text: result, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 4)]);
      showToast('QR Code scanned from image!', 'success');
    } catch {
      showToast('No QR code found in image', 'error');
    }
    if (e.target) e.target.value = '';
  };

  useEffect(() => {
    return () => { stopScan(); };
  }, []);

  return (
    <div className="text-center">
      {/* Hidden div for html5-qrcode */}
      <div id="qr-reader" style={{ display: scanning ? 'block' : 'none', marginBottom: '16px', borderRadius: '12px', overflow: 'hidden' }} />
      <div id="qr-reader-file" style={{ display: 'none' }} />

      {!scanning && (
        <div className="card mb-6 p-6">
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📷</div>
          <p className="mb-4 text-muted" style={{ fontSize: '14px' }}>Scan QR codes on medical reports to save them automatically.</p>
          <button className="btn btn-primary w-full mb-3" onClick={startScan}>SCAN WITH CAMERA</button>
          <div style={{ position: 'relative' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
            <button className="btn btn-outline w-full" onClick={() => fileInputRef.current?.click()}>
              📁 UPLOAD IMAGE
            </button>
          </div>
        </div>
      )}

      {scanning && (
        <div className="card mb-4">
          <p className="text-muted mb-3" style={{ fontSize: '14px' }}>Point camera at QR code...</p>
          <button className="btn btn-outline w-full" onClick={stopScan}>Cancel Scan</button>
        </div>
      )}

      {scannedResult && (
        <div className="card mb-4" style={{ backgroundColor: 'var(--teal-light)', border: '1px solid var(--teal)' }}>
          <h3 className="mb-2" style={{ color: 'var(--teal)' }}>✅ Scanned Result</h3>
          <p style={{ fontSize: '14px', wordBreak: 'break-all' }}>{scannedResult}</p>
          {scannedResult.startsWith('http') && (
            <a href={scannedResult} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ display: 'inline-block', marginTop: '8px', fontSize: '13px' }}>
              Open Link →
            </a>
          )}
        </div>
      )}

      {scannedHistory.length > 0 && (
        <>
          <h3 className="mb-4 text-left">Recent Scans</h3>
          {scannedHistory.map((scan, i) => (
            <div key={i} className="card mb-2 text-left flex justify-between items-center">
              <div>
                <p style={{ fontWeight: 700, fontSize: '13px', wordBreak: 'break-all' }}>{scan.text.substring(0, 50)}{scan.text.length > 50 ? '...' : ''}</p>
                <p className="text-muted" style={{ fontSize: '12px' }}>{scan.time}</p>
              </div>
              <span>✅</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
};
