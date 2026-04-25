import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import api from '../utils/api';
import { FhrEntry } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Html5Qrcode } from 'html5-qrcode';

export const Reports: React.FC = () => {
  const { profileId } = useAppContext();
  const [subTab, setSubTab] = useState<'fhr' | 'docs' | 'qr'>('fhr');

  return (
    <div className="p-4" style={{ paddingBottom: '100px' }}>
      <h1 className="mb-4 hero-heading" style={{ fontSize: '28px' }}>Reports</h1>

      <div className="flex mb-6" style={{ backgroundColor: 'var(--white)', borderRadius: '24px', padding: '4px', boxShadow: 'var(--card-shadow)' }}>
        {(['fhr', 'docs', 'qr'] as const).map(tab => (
          <button
            key={tab}
            className="btn"
            style={{ flex: 1, padding: '8px', fontSize: '14px', backgroundColor: subTab === tab ? 'var(--pink)' : 'transparent', color: subTab === tab ? 'white' : 'var(--text)' }}
            onClick={() => setSubTab(tab)}
          >
            {tab === 'fhr' ? 'FHR' : tab === 'docs' ? 'Documents' : 'Scanner'}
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
  const [bpm, setBpm] = useState('');
  const [entries, setEntries] = useState<FhrEntry[]>([]);

  useEffect(() => {
    api.get(`/fhr/${profileId}`).then(res => setEntries(res.data)).catch(console.error);
  }, [profileId]);

  const handleLog = async () => {
    if (!bpm) return;
    try {
      const res = await api.post(`/fhr/${profileId}`, { bpm: parseInt(bpm) });
      setEntries([...entries, res.data]);
      setBpm('');
      showToast('FHR logged!', 'success');
    } catch { showToast('Failed to log FHR', 'error'); }
  };

  const chartData = entries.slice(-10).map(e => ({
    date: new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    bpm: e.bpm,
  }));

  const lastEntry = entries.length > 0 ? entries[entries.length - 1] : null;

  return (
    <div>
      <div className="card mb-6">
        <h2 className="mb-4 text-center">Fetal Heart Rate ❤️</h2>
        <div className="flex gap-2">
          <input type="number" className="input-field" style={{ marginBottom: 0 }} placeholder="BPM (110-160)" value={bpm} onChange={e => setBpm(e.target.value)} />
          <button className="btn btn-primary" onClick={handleLog}>LOG</button>
        </div>
      </div>

      {lastEntry && (
        <div className="card mb-6 text-center" style={{ backgroundColor: lastEntry.status === 'normal' ? 'var(--teal-light)' : '#FFEBEE' }}>
          <h3 style={{ color: lastEntry.status === 'normal' ? 'var(--teal)' : 'var(--red)', fontSize: '24px' }}>{lastEntry.bpm} BPM</h3>
          <p style={{ fontWeight: 700 }}>
            {lastEntry.status === 'normal' ? '✅ Normal Range — Baby is healthy' :
              lastEntry.status === 'bradycardia' ? '⚠️ Bradycardia — See your doctor immediately' :
                '⚠️ Tachycardia — Monitor closely, consult doctor'}
          </p>
        </div>
      )}

      {entries.length > 0 && (
        <div className="card mb-6">
          <h3 className="mb-4" style={{ fontSize: '16px' }}>FHR Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis domain={[90, 190]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="bpm" stroke="var(--red)" strokeWidth={3} dot={{ r: 4, fill: 'var(--red)' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

const DocsTab: React.FC = () => {
  return (
    <div>
      <div className="card mb-4 text-center" style={{ borderStyle: 'dashed', borderWidth: '2px', borderColor: 'var(--pink)', backgroundColor: 'transparent' }}>
        <p className="mb-2">📄 Upload Document</p>
        <input type="file" style={{ display: 'none' }} id="doc-upload" accept=".pdf,.jpg,.jpeg,.png" />
        <label htmlFor="doc-upload" className="btn btn-outline" style={{ display: 'inline-block', cursor: 'pointer' }}>Browse Files</label>
      </div>

      <h3 className="mb-4">Saved Documents</h3>
      {[
        { tag: 'Ultrasound', tagColor: 'var(--teal)', tagBg: 'var(--teal-light)', title: '12-Week Ultrasound Scan', date: 'Oct 10, 2024' },
        { tag: 'Blood Test', tagColor: 'var(--pink-dark)', tagBg: 'var(--pink-light)', title: 'Hemoglobin Test Results', date: 'Oct 15, 2024' },
        { tag: 'Prescription', tagColor: 'var(--lavender)', tagBg: 'var(--lavender-light)', title: 'Iron + Folic Acid', date: 'Oct 15, 2024' },
      ].map(doc => (
        <div key={doc.title} className="card mb-3">
          <div className="flex justify-between items-center">
            <div>
              <span style={{ fontSize: '12px', backgroundColor: doc.tagBg, color: doc.tagColor, padding: '2px 8px', borderRadius: '10px' }}>{doc.tag}</span>
              <p style={{ fontWeight: 700, margin: '4px 0' }}>{doc.title}</p>
              <p className="text-muted" style={{ fontSize: '12px' }}>{doc.date}</p>
            </div>
            <button className="btn" style={{ padding: '8px' }}>👁️</button>
          </div>
        </div>
      ))}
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
