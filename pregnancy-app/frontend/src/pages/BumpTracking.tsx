import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';

interface BumpPhoto { date: string; url: string; }

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function getWeekDays() {
  const today = new Date();
  const days: Date[] = [];
  // Show current week: start from Sunday of this week
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - today.getDay());
  for (let i = 0; i < 7; i++) {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    days.push(d);
  }
  return days;
}

interface Props { onBack: () => void; }

export const BumpTracking: React.FC<Props> = ({ onBack }) => {
  const { t } = useAppContext();
  const [photos, setPhotos] = useState<BumpPhoto[]>(() => {
    try { return JSON.parse(localStorage.getItem('bumpPhotos') || '[]'); } catch { return []; }
  });
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split('T')[0]);
  const [view, setView] = useState<'main' | 'timeline'>('main');
  const fileRef = useRef<HTMLInputElement>(null);
  const weekDays = getWeekDays();

  useEffect(() => {
    localStorage.setItem('bumpPhotos', JSON.stringify(photos));
  }, [photos]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const url = ev.target?.result as string;
      setPhotos(prev => {
        const filtered = prev.filter(p => p.date !== selectedDate);
        return [...filtered, { date: selectedDate, url }].sort((a, b) => a.date.localeCompare(b.date));
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const photoForDate = photos.find(p => p.date === selectedDate);

  // ── Timeline view ──
  if (view === 'timeline') {
    return (
      <div style={{ background: '#fff', minHeight: '100vh', paddingBottom: '100px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 16px 8px' }}>
          <button onClick={() => setView('main')} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#333' }}>←</button>
          <span style={{ fontWeight: 800, fontSize: '18px' }}>{t('babyBumpTimeline')}</span>
        </div>

        <div style={{ padding: '0 16px' }}>
          {photos.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#aaa' }}>
              <PregnantSVG size={100} />
              <p style={{ marginTop: '16px', fontSize: '15px' }}>{t('noPhotos')}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
              {[...photos].reverse().map((p, i) => (
                <div key={i} style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', background: '#fff' }}>
                  <img src={p.url} alt={p.date} style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, color: '#2D4A2D', fontSize: '14px' }}>
                      {new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                    <button
                      onClick={() => setPhotos(prev => prev.filter(x => x.date !== p.date))}
                      style={{ background: 'none', border: 'none', color: '#E07070', cursor: 'pointer', fontSize: '18px' }}
                    >🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Main view ──
  const todayStr = today.toISOString().split('T')[0];
  const displayDate = today.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div style={{ background: '#fff', minHeight: '100vh', paddingBottom: '100px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 16px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#333' }}>←</button>
          <span style={{ fontWeight: 700, fontSize: '16px', color: '#333' }}>Today: {displayDate}</span>
        </div>
        <span style={{ fontSize: '22px' }}>📅</span>
      </div>

      {/* Week calendar strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', padding: '0 12px 12px', borderBottom: '1px solid #f0f0f0' }}>
        {weekDays.map(d => {
          const iso = d.toISOString().split('T')[0];
          const isSelected = selectedDate === iso;
          const isToday = iso === todayStr;
          const hasPhoto = photos.some(p => p.date === iso);
          return (
            <div
              key={iso}
              onClick={() => setSelectedDate(iso)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                padding: '6px 2px', cursor: 'pointer', borderRadius: '8px',
                background: isSelected ? '#1a1a1a' : 'transparent',
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 700, color: isSelected ? '#fff' : '#999', marginBottom: '4px' }}>
                {DAY_NAMES[d.getDay()]}
              </span>
              <div style={{
                width: '32px', height: '32px', borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isSelected ? '#1a1a1a' : 'transparent',
                position: 'relative',
              }}>
                <span style={{ fontSize: '15px', fontWeight: 700, color: isSelected ? '#fff' : '#333' }}>
                  {d.getDate()}
                </span>
                {isToday && !isSelected && (
                  <span style={{
                    position: 'absolute', top: -2, right: -2,
                    width: '14px', height: '14px', borderRadius: '50%',
                    background: '#E07070', color: 'white',
                    fontSize: '8px', fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>{d.getDate()}</span>
                )}
              </div>
              {hasPhoto && (
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#E07070', marginTop: '3px' }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Photo area */}
      <div style={{ margin: '16px', borderRadius: '16px', border: '1px solid #f0f0f0', minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#fafafa' }}>
        {photoForDate ? (
          <img src={photoForDate.url} alt="bump" style={{ width: '100%', maxHeight: '360px', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 20px' }}>
            <PregnantSVG size={140} />
            <p style={{ marginTop: '16px', fontWeight: 700, fontSize: '16px', color: '#555' }}>Add Image</p>
          </div>
        )}
      </div>

      {/* Camera + Upload buttons */}
      <div style={{ display: 'flex', gap: '12px', padding: '0 16px', marginBottom: '16px' }}>
        <button
          onClick={() => {
            if (fileRef.current) {
              fileRef.current.accept = 'image/*';
              (fileRef.current as any).capture = 'environment';
              fileRef.current.click();
            }
          }}
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            background: '#2D4A2D', color: 'white', border: 'none', borderRadius: '12px',
            padding: '14px', fontWeight: 700, fontSize: '15px', cursor: 'pointer',
            fontFamily: 'Nunito, sans-serif',
          }}
        >
          <CameraIcon /> Camera
        </button>
        <button
          onClick={() => {
            if (fileRef.current) {
              fileRef.current.accept = 'image/*';
              fileRef.current.removeAttribute('capture');
              fileRef.current.click();
            }
          }}
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            background: '#2D4A2D', color: 'white', border: 'none', borderRadius: '12px',
            padding: '14px', fontWeight: 700, fontSize: '15px', cursor: 'pointer',
            fontFamily: 'Nunito, sans-serif',
          }}
        >
          <UploadIcon /> Upload
        </button>
        <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={handleFile} />
      </div>

      {/* Baby Bump Timeline CTA */}
      <div style={{ padding: '0 16px' }}>
        <button
          onClick={() => setView('timeline')}
          style={{
            width: '100%', background: '#FCE4EC', color: '#E07070', border: 'none',
            borderRadius: '50px', padding: '16px', fontWeight: 700, fontSize: '15px',
            cursor: 'pointer', fontFamily: 'Nunito, sans-serif',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          }}
        >
          Baby Bump Timeline →
        </button>
      </div>
    </div>
  );
};

// ── SVG Components ──

const PregnantSVG: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Hair */}
    <ellipse cx="50" cy="22" rx="18" ry="20" fill="#C4956A" />
    <path d="M32 22 Q28 50 35 70" stroke="#C4956A" strokeWidth="8" strokeLinecap="round" fill="none" />
    {/* Head */}
    <ellipse cx="50" cy="24" rx="14" ry="15" fill="#F5CBA7" />
    {/* Neck */}
    <rect x="45" y="37" width="10" height="8" rx="4" fill="#F5CBA7" />
    {/* Body */}
    <path d="M30 45 Q28 65 32 80 Q40 95 50 95 Q60 95 68 80 Q72 65 70 45 Q60 42 50 42 Q40 42 30 45Z" fill="#F48FB1" />
    {/* Bump */}
    <ellipse cx="50" cy="72" rx="18" ry="16" fill="#F8BBD9" />
    {/* Heart on bump */}
    <path d="M46 70 Q46 67 50 70 Q54 67 54 70 Q54 74 50 77 Q46 74 46 70Z" fill="white" opacity="0.8" />
    {/* Arms */}
    <path d="M30 50 Q20 58 22 68" stroke="#F5CBA7" strokeWidth="7" strokeLinecap="round" fill="none" />
    <path d="M70 50 Q80 58 78 68" stroke="#F5CBA7" strokeWidth="7" strokeLinecap="round" fill="none" />
  </svg>
);

const CameraIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);

const UploadIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);
