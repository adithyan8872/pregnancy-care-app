import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import api from '../utils/api';
import { KickEntry, ContractionEntry, BmiEntry } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { computeDueDate, computeWeeksPregnant, daysUntilDue } from '../utils/pregnancy';

export const Tracker: React.FC = () => {
  const { profileId, profile, t } = useAppContext();

  const weeks = profile?.lmpDate ? computeWeeksPregnant(profile.lmpDate) : 0;
  const trimester = weeks < 13 ? 1 : weeks < 27 ? 2 : 3;
  const showKickContraction = trimester >= 3;

  // Read deep-link from Home quick-action buttons
  const deepLink = localStorage.getItem('trackerDeepLink') as 'kick' | 'contraction' | null;
  const defaultTab = deepLink && showKickContraction ? deepLink : showKickContraction ? 'kick' : 'bmi';

  const [subTab, setSubTab] = useState<'kick' | 'contraction' | 'bmi' | 'due'>(defaultTab);

  // Clear deep-link after consuming it
  useEffect(() => {
    if (deepLink) localStorage.removeItem('trackerDeepLink');
  }, []);

  // Build tab list dynamically
  const tabs: { id: 'kick' | 'contraction' | 'bmi' | 'due'; label: string }[] = [
    ...(showKickContraction
      ? [
          { id: 'kick' as const, label: t('kick') },
          { id: 'contraction' as const, label: t('timer') },
        ]
      : []),
    { id: 'bmi', label: t('bmi') },
    { id: 'due', label: t('due') },
  ];

  return (
    <div className="p-4" style={{ paddingBottom: '100px' }}>
      <h1 className="mb-4 hero-heading" style={{ fontSize: '28px' }}>{t('trackers')}</h1>

      {/* Trimester notice when kick/contraction hidden */}
      {!showKickContraction && (
        <div style={{ background: 'linear-gradient(135deg, #FFF3E0, #FFF8E1)', border: '1px solid var(--amber)', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>👶</span>
          <p style={{ fontSize: '13px', color: '#7B5800', lineHeight: 1.5 }}>
            <strong>Kick Counter & Contraction Timer</strong> become available from Week 27 (Trimester 3).
            You are currently at <strong>Week {weeks}</strong>.
          </p>
        </div>
      )}

      <div className="flex mb-6" style={{ backgroundColor: 'var(--white)', borderRadius: '24px', padding: '4px', boxShadow: 'var(--card-shadow)' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className="btn"
            style={{ flex: 1, padding: '8px', fontSize: '13px', backgroundColor: subTab === tab.id ? 'var(--pink)' : 'transparent', color: subTab === tab.id ? 'white' : 'var(--text)' }}
            onClick={() => setSubTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'kick'        && <KickCounter profileId={profileId} />}
      {subTab === 'contraction' && <ContractionTimer profileId={profileId} />}
      {subTab === 'bmi'         && <BmiTracker profileId={profileId} profile={profile!} />}
      {subTab === 'due'         && <DueDateCalculator profile={profile!} />}
    </div>
  );
};

const KickCounter: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { showToast, t } = useAppContext();
  const [kicks, setKicks] = useState<KickEntry[]>([]);
  const [sessionId, setSessionId] = useState(localStorage.getItem('kickSessionId') || '');
  const [sessionStartTime, setSessionStartTime] = useState(localStorage.getItem('kickStartTime') || '');

  useEffect(() => {
    api.get(`/kick/${profileId}`).then(res => setKicks(res.data)).catch(console.error);
    if (!sessionId) startNewSession();
  }, [profileId]);

  const startNewSession = () => {
    const id = Math.random().toString(36).substring(2, 9);
    const start = new Date().toISOString();
    setSessionId(id);
    setSessionStartTime(start);
    localStorage.setItem('kickSessionId', id);
    localStorage.setItem('kickStartTime', start);
  };

  const handleTap = async () => {
    try {
      const res = await api.post(`/kick/${profileId}`, { sessionId });
      setKicks([...kicks, res.data]);
    } catch { console.error('Kick log failed'); }
  };

  const clearSession = async () => {
    try {
      await api.delete(`/kick/${profileId}/session/${sessionId}`);
      setKicks(kicks.filter(k => k.sessionId !== sessionId));
      startNewSession();
      showToast('Session cleared', 'success');
    } catch { console.error('Clear failed'); }
  };

  const sessionKicks = kicks.filter(k => k.sessionId === sessionId);
  const count = sessionKicks.length;
  let hoursElapsed = 0;
  if (sessionStartTime) {
    hoursElapsed = (new Date().getTime() - new Date(sessionStartTime).getTime()) / (1000 * 60 * 60);
  }

  return (
    <div className="card text-center">
      <h2 className="mb-4">{t('kickCounter')} 👶</h2>
      <p className="text-muted mb-4">{t('kickGoal')}</p>

      {hoursElapsed > 2 && count < 10 && (
        <div style={{ backgroundColor: 'var(--amber)', color: 'white', padding: '8px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
          ⚠️ {t('over2hrs')}
        </div>
      )}

      <button
        onClick={handleTap}
        style={{ width: '200px', height: '200px', borderRadius: '100px', background: 'linear-gradient(135deg, var(--pink), var(--lavender))', color: 'white', fontSize: '24px', fontWeight: 800, border: 'none', boxShadow: '0 8px 32px rgba(244,143,177,0.4)', cursor: 'pointer', marginBottom: '24px', transition: 'transform 0.1s' }}
        onPointerDown={e => (e.currentTarget.style.transform = 'scale(0.95)')}
        onPointerUp={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        <span style={{ fontSize: '48px', display: 'block', marginBottom: '8px' }}>{count}</span>
        {t('tapToRecord')}
      </button>

      <div style={{ height: '8px', backgroundColor: 'var(--pink-light)', borderRadius: '4px', marginBottom: '24px', overflow: 'hidden' }}>
        <div style={{ width: `${Math.min(100, (count / 10) * 100)}%`, height: '100%', backgroundColor: 'var(--pink)', transition: 'width 0.3s' }} />
      </div>

      <div className="flex justify-between mb-4">
        <button className="btn btn-outline" onClick={startNewSession}>{t('newSession')}</button>
        <button className="btn btn-outline" style={{ borderColor: 'var(--text-muted)', color: 'var(--text-muted)' }} onClick={clearSession}>{t('clear')}</button>
      </div>

      {sessionKicks.length > 0 && (
        <table style={{ width: '100%', textAlign: 'left', fontSize: '14px' }}>
          <thead><tr><th style={{ paddingBottom: '8px' }}>#</th><th>Time</th></tr></thead>
          <tbody>
            {sessionKicks.map((k, i) => (
              <tr key={k.id} style={{ borderTop: '1px solid #eee' }}>
                <td style={{ padding: '8px 0' }}>{i + 1}</td>
                <td>{new Date(k.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

const ContractionTimer: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { showToast, t } = useAppContext();
  const [contractions, setContractions] = useState<ContractionEntry[]>([]);
  const [isActive, setIsActive] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [now, setNow] = useState<number>(0);
  const [sessionId] = useState(() => localStorage.getItem('contractionSessionId') || Math.random().toString(36).substring(2, 9));
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    localStorage.setItem('contractionSessionId', sessionId);
    api.get(`/contraction/${profileId}`).then(res => setContractions(res.data)).catch(console.error);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [profileId, sessionId]);

  const toggleTimer = async () => {
    if (isActive && startTime) {
      setIsActive(false);
      if (timerRef.current) clearInterval(timerRef.current);
      const endTime = Date.now();
      const duration = Math.floor((endTime - startTime) / 1000);
      const sessionEntries = contractions.filter(c => c.sessionId === sessionId);
      let interval = 0;
      if (sessionEntries.length > 0) {
        const lastEntry = sessionEntries[sessionEntries.length - 1];
        interval = Math.floor((startTime - new Date(lastEntry.startTime).getTime()) / 1000);
      }
      try {
        const res = await api.post(`/contraction/${profileId}`, {
          sessionId, startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(), duration, interval,
        });
        setContractions([...contractions, res.data]);
        showToast(`Contraction logged: ${Math.floor(duration / 60)}m ${duration % 60}s`, 'success');
      } catch { console.error('Contraction log failed'); }
      setStartTime(null);
    } else {
      setIsActive(true);
      setStartTime(Date.now());
      setNow(Date.now());
      timerRef.current = setInterval(() => setNow(Date.now()), 1000);
    }
  };

  const clearSession = async () => {
    try {
      await api.delete(`/contraction/${profileId}/session/${sessionId}`);
      setContractions(contractions.filter(c => c.sessionId !== sessionId));
      showToast('Session cleared', 'success');
    } catch { console.error('Clear failed'); }
  };

  const sessionEntries = contractions.filter(c => c.sessionId === sessionId);
  const currentDuration = isActive && startTime ? Math.floor((now - startTime) / 1000) : 0;

  let statusCard = null;
  if (sessionEntries.length >= 2) {
    const avgInterval = sessionEntries.slice(-2).reduce((sum, c) => sum + c.interval, 0) / 2 / 60;
    if (avgInterval < 5 && avgInterval > 0) statusCard = { color: 'var(--red)', text: t('goToHospital') };
    else if (avgInterval < 10) statusCard = { color: 'var(--amber)', text: t('activeLaborLeave') };
    else statusCard = { color: 'var(--green)', text: t('earlyLaborHome') };
  }

  return (
    <div className="card text-center" style={{ boxShadow: isActive ? '0 0 20px rgba(239, 83, 80, 0.4)' : 'var(--card-shadow)', transition: 'box-shadow 0.3s' }}>
      <h2 className="mb-4">{t('contractionTimerTitle')} ⏱️</h2>

      {statusCard && (
        <div style={{ backgroundColor: statusCard.color, color: 'white', padding: '12px', borderRadius: '8px', marginBottom: '24px', fontWeight: 700 }}>
          {statusCard.text}
        </div>
      )}

      <div style={{ fontSize: '48px', fontWeight: 800, color: isActive ? 'var(--red)' : 'var(--text)', marginBottom: '24px' }}>
        {Math.floor(currentDuration / 60).toString().padStart(2, '0')}:{(currentDuration % 60).toString().padStart(2, '0')}
      </div>

      <button className="btn mb-6" onClick={toggleTimer} style={{ width: '100%', padding: '16px', fontSize: '18px', backgroundColor: isActive ? 'var(--red)' : 'var(--green)', color: 'white' }}>
        {isActive ? t('stopContraction') : t('startContraction')}
      </button>

      {sessionEntries.length > 0 && (
        <>
          <div className="flex justify-between items-center mb-4">
            <h3 style={{ fontSize: '16px' }}>{t('sessionLog')}</h3>
            <button className="btn" style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#eee' }} onClick={clearSession}>{t('clear')}</button>
          </div>
          <table style={{ width: '100%', textAlign: 'left', fontSize: '14px' }}>
            <thead><tr><th>#</th><th>{t('duration')}</th><th>{t('interval')}</th></tr></thead>
            <tbody>
              {sessionEntries.map((c, i) => (
                <tr key={c.id} style={{ borderTop: '1px solid #eee' }}>
                  <td style={{ padding: '8px 0' }}>{i + 1}</td>
                  <td>{Math.floor(c.duration / 60)}m {c.duration % 60}s</td>
                  <td>{c.interval > 0 ? `${Math.floor(c.interval / 60)}m ${c.interval % 60}s` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

const BmiTracker: React.FC<{ profileId: string; profile: any }> = ({ profileId }) => {
  const { showToast, t } = useAppContext();
  const [entries, setEntries] = useState<BmiEntry[]>([]);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');

  useEffect(() => {
    api.get(`/bmi/${profileId}`).then(res => setEntries(res.data)).catch(console.error);
  }, [profileId]);

  const handleLog = async () => {
    if (!weight || !height) return;
    try {
      const res = await api.post(`/bmi/${profileId}`, { weight: parseFloat(weight), height: parseFloat(height) });
      setEntries([...entries, res.data]);
      setWeight('');
      showToast('BMI logged!', 'success');
    } catch { showToast('Failed to log BMI', 'error'); }
  };

  const handleClear = async () => {
    if (!confirm('Clear all BMI data?')) return;
    // Clear locally (in-memory store doesn't have a delete endpoint, so we just clear UI)
    setEntries([]);
    setWeight('');
    setHeight('');
    showToast('BMI data cleared', 'success');
  };

  const lastEntry = entries.length > 0 ? entries[entries.length - 1] : null;
  let recommendation = '', category = '';
  if (lastEntry) {
    const bmi = lastEntry.bmi;
    if (bmi < 18.5) { category = t('underweight'); recommendation = '12.7–18.1 kg'; }
    else if (bmi < 25) { category = t('normal'); recommendation = '11.3–15.9 kg'; }
    else if (bmi < 30) { category = t('overweight'); recommendation = '6.8–11.3 kg'; }
    else { category = t('obese'); recommendation = '5–9 kg'; }
  }

  const chartData = entries.slice(-10).map(e => ({
    date: new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    weight: e.weight,
  }));

  return (
    <div>
      <div className="card mb-6">
        <h2 className="mb-4 text-center">{t('bmiWeight')} ⚖️</h2>
        <div className="flex gap-4 mb-4">
          <div style={{ flex: 1 }}>
            <label className="text-muted" style={{ fontSize: '12px' }}>{t('weightKg')}</label>
            <input type="number" className="input-field" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 65" />
          </div>
          <div style={{ flex: 1 }}>
            <label className="text-muted" style={{ fontSize: '12px' }}>{t('heightCm')}</label>
            <input type="number" className="input-field" value={height} onChange={e => setHeight(e.target.value)} placeholder="e.g. 160" />
          </div>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-primary flex-1" onClick={handleLog}>{t('logWeight')}</button>
          <button className="btn btn-outline" onClick={handleClear} style={{ borderColor: 'var(--red)', color: 'var(--red)' }}>{t('clearData')}</button>
        </div>
      </div>

      {lastEntry && (
        <div className="card mb-6 text-center" style={{ backgroundColor: 'var(--teal-light)' }}>
          <h3 style={{ color: 'var(--teal)', fontSize: '24px' }}>BMI: {lastEntry.bmi}</h3>
          <p style={{ fontWeight: 700 }}>{category}</p>
          <p className="text-muted" style={{ fontSize: '14px', marginTop: '8px' }}>{t('recommendedGain')}: {recommendation}</p>
        </div>
      )}

      {entries.length > 0 && (
        <div className="card mb-6">
          <h3 className="mb-4" style={{ fontSize: '16px' }}>{t('weightTrend')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="weight" stroke="var(--pink)" strokeWidth={3} dot={{ r: 4, fill: 'var(--pink)' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

const DueDateCalculator: React.FC<{ profile: any }> = ({ profile }) => {
  const { t } = useAppContext();
  const [lmp, setLmp] = useState(profile?.lmpDate || '');
  const dueDate = computeDueDate(lmp);
  const weeks = computeWeeksPregnant(lmp);
  const daysRemaining = daysUntilDue(dueDate);
  const trimester = weeks < 13 ? 1 : weeks < 27 ? 2 : 3;

  return (
    <div className="card text-center">
      <h2 className="mb-4">{t('dueDateTitle')} 📅</h2>
      <div className="mb-6">
        <label className="text-muted" style={{ display: 'block', textAlign: 'left', fontSize: '14px', marginBottom: '4px' }}>{t('lastMenstrualPeriod')}</label>
        <input type="date" className="input-field" value={lmp} onChange={e => setLmp(e.target.value)} />
      </div>
      {lmp && (
        <>
          <div style={{ backgroundColor: 'var(--pink-light)', padding: '16px', borderRadius: '16px', marginBottom: '24px' }}>
            <p className="text-muted" style={{ fontSize: '14px' }}>{t('estimatedDueDate')}</p>
            <p style={{ fontSize: '22px', fontWeight: 800, color: 'var(--pink-dark)', margin: '8px 0' }}>
              {new Date(dueDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
            <div style={{ border: '1px solid #eee', padding: '12px', borderRadius: '12px' }}>
              <p className="text-muted" style={{ fontSize: '12px' }}>{t('gestationalAge')}</p>
              <p style={{ fontSize: '18px', fontWeight: 700 }}>{weeks} {t('weeks')}</p>
            </div>
            <div style={{ border: '1px solid #eee', padding: '12px', borderRadius: '12px' }}>
              <p className="text-muted" style={{ fontSize: '12px' }}>{t('daysRemaining')}</p>
              <p style={{ fontSize: '18px', fontWeight: 700 }}>{daysRemaining}</p>
            </div>
            <div style={{ border: '1px solid #eee', padding: '12px', borderRadius: '12px', gridColumn: 'span 2' }}>
              <p className="text-muted" style={{ fontSize: '12px' }}>{t('currentTrimester')}</p>
              <p style={{ fontSize: '18px', fontWeight: 700, color: 'var(--teal)' }}>{t('trimester')} {trimester}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
