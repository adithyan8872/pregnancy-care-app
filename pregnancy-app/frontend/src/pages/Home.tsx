import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { getBabySize, computeWeeksPregnant, daysUntilDue } from '../utils/pregnancy';
import { AIChatBot } from '../components/AIChatBot';
import api from '../utils/api';
import { ScheduleItem } from '../types';
import { WeeklyDetail } from './WeeklyDetail';
import { BumpTracking } from './BumpTracking';
import { MamaChat } from '../components/MamaChat';
import { WeeklyDetailPage } from './WeeklyDetailPage';
import { loadEvents, saveEvents } from './ProfilePage';
import type { CustomEvent } from './ProfilePage';

// ─── Constants ────────────────────────────────────────────────────────────────

const BABY_IMAGES: Record<number, string> = {
  4:  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=120&h=120&fit=crop',
  8:  'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=120&h=120&fit=crop',
  12: 'https://images.unsplash.com/photo-1566004100631-35d015d6a491?w=120&h=120&fit=crop',
  16: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=120&h=120&fit=crop',
  20: 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=120&h=120&fit=crop',
  24: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=120&h=120&fit=crop',
  28: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=120&h=120&fit=crop',
  32: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=120&h=120&fit=crop',
  36: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=120&h=120&fit=crop',
  40: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=120&h=120&fit=crop',
};

function getBabyImage(weeks: number): string {
  let closest = 4;
  for (const w of Object.keys(BABY_IMAGES).map(Number)) {
    if (weeks >= w) closest = w;
  }
  return BABY_IMAGES[closest];
}

const HELPFUL_READS = [
  { id: 1, titleKey: 'read1Title', image: 'https://images.unsplash.com/photo-1493836512294-502baa1986e2?w=400&h=220&fit=crop', article: `Perinatal depression affects 1 in 5 pregnant women. It's not a sign of weakness — it's a medical condition that needs care.\n\nSymptoms include persistent sadness, loss of interest, fatigue, and difficulty bonding with your baby. Hormonal changes, stress, and lack of support can all contribute.\n\nWhat helps:\n• Talk to your ASHA worker or doctor\n• Join a support group\n• Practice gentle yoga and breathing\n• Eat iron-rich foods — low iron worsens mood\n• Ask family for help with daily tasks\n\nRemember: seeking help is the bravest thing you can do for yourself and your baby.` },
  { id: 2, titleKey: 'read2Title', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&h=220&fit=crop', article: `Many women notice hair changes during pregnancy — some experience thicker, shinier hair while others face increased shedding.\n\nSafe tips:\n• Use mild, sulfate-free shampoos\n• Avoid chemical treatments in the first trimester\n• Massage scalp with coconut or sesame oil weekly\n• Eat protein-rich foods: eggs, dal, paneer\n• Stay hydrated — dehydration affects hair health\n\nPostpartum hair loss is normal and usually resolves within 6 months.` },
  { id: 3, titleKey: 'read3Title', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=220&fit=crop', article: `Good nutrition is the foundation of a healthy pregnancy.\n\nKey nutrients:\n• Iron: Ragi, spinach, jaggery, dates, drumstick leaves\n• Calcium: Milk, curd, sesame seeds, ragi\n• Folate: Green leafy vegetables, dal, citrus fruits\n• Protein: Dal, eggs, paneer, chicken, fish\n\nMeal tips:\n• Eat 5-6 small meals instead of 3 large ones\n• Pair iron-rich foods with Vitamin C (lemon juice)\n• Drink 8-10 glasses of water daily` },
  { id: 4, titleKey: 'read4Title', image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=220&fit=crop', article: `Exercise during pregnancy is safe and beneficial for most women.\n\nSafe exercises by trimester:\n\nTrimester 1: Walking 20-30 min, prenatal yoga, Kegel exercises\nTrimester 2: Swimming, stationary cycling, prenatal Pilates\nTrimester 3: Walking 15 min, gentle stretching, breathing exercises\n\nAvoid: Contact sports, exercises lying flat on back after 20 weeks\n\nAlways consult your doctor before starting any exercise program.` },
];

const EXPLORE_CARDS = [
  { id: 1, titleKey: 'explore1Title', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&h=180&fit=crop', tagKey: 'tagSafety' },
  { id: 2, titleKey: 'explore2Title', image: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=300&h=180&fit=crop', tagKey: 'tagTips' },
  { id: 3, titleKey: 'explore3Title', image: 'https://images.unsplash.com/photo-1491013516836-7db643ee125a?w=300&h=180&fit=crop', tagKey: 'tagNewborn' },
  { id: 4, titleKey: 'explore4Title', image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300&h=180&fit=crop', tagKey: 'tagWellness' },
];

const BADGE_MILESTONES = [
  { days: 3,  label: 'Beginner',     emoji: '🌱' },
  { days: 7,  label: 'Strong Mom',   emoji: '💪' },
  { days: 14, label: 'Healthy Hero', emoji: '🌟' },
  { days: 30, label: 'Super Mom',    emoji: '👑' },
];

const DEFAULT_SCHEDULE_FALLBACK: ScheduleItem[] = [
  { id: 'f1', profileId: '', week: 8,  title: '1st Antenatal Visit',  description: 'Blood tests, BP, weight, start supplements', completed: false },
  { id: 'f2', profileId: '', week: 12, title: 'First Trimester Scan', description: 'Nuchal translucency', completed: false },
  { id: 'f3', profileId: '', week: 16, title: '2nd Antenatal Visit',  description: 'FHR, fundal height', completed: false },
  { id: 'f4', profileId: '', week: 20, title: 'Anatomy Scan',         description: 'Anomaly scan', completed: false },
];

// ─── Streak Ring ──────────────────────────────────────────────────────────────

const StreakRing: React.FC<{ streak: number; max?: number }> = ({ streak, max = 10 }) => {
  const r = 36, cx = 44, cy = 44, stroke = 7;
  const circumference = 2 * Math.PI * r;
  const progress = Math.min(streak / max, 1);
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(progress), 100);
    return () => clearTimeout(t);
  }, [progress]);

  return (
    <div className="streak-ring" style={{ width: 88, height: 88 }}>
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#FCE4EC" strokeWidth={stroke} />
        <circle
          cx={cx} cy={cy} r={r} fill="none"
          stroke="url(#streakGrad)" strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - animated)}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
        <defs>
          <linearGradient id="streakGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--pink)" />
            <stop offset="100%" stopColor="var(--lavender)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="ring-label">
        <span className="animate-pulse" style={{ fontSize: '22px', lineHeight: 1 }}>🔥</span>
        <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--pink-dark)', lineHeight: 1 }}>{streak}</span>
      </div>
    </div>
  );
};

// ─── Inline Map + Hospital List for Home ─────────────────────────────────────
interface Clinic { id: number; lat: number; lon: number; name: string; type: string; distanceKm: number; }

const HomeMap: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapRef     = useRef<any>(null);
  const [loaded, setLoaded]   = useState(false);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const LAT = 13.0604, LON = 80.2496;

  function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
  }

  useEffect(() => {
    // Load Leaflet
    if (!(window as any).L) {
      const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(link);
      const script = document.createElement('script'); script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; script.onload = () => setLoaded(true); document.head.appendChild(script);
    } else { setLoaded(true); }

    // Fetch nearest hospitals via Overpass
    const q = `[out:json][timeout:15];(node["amenity"~"hospital|clinic|doctors|pharmacy"](around:4000,${LAT},${LON});way["amenity"~"hospital|clinic|doctors"](around:4000,${LAT},${LON}););out center 30;`;
    fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(q)}`)
      .then(r => r.json())
      .then(data => {
        const results: Clinic[] = (data.elements || [])
          .map((el: any) => {
            const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
            if (!lat || !lon) return null;
            return {
              id: el.id, lat, lon,
              name: el.tags?.name || el.tags?.['name:en'] || 'Health Facility',
              type: el.tags?.amenity || 'clinic',
              distanceKm: haversineKm(LAT, LON, lat, lon),
            };
          })
          .filter(Boolean)
          .sort((a: Clinic, b: Clinic) => a.distanceKm - b.distanceKm)
          .slice(0, 5); // nearest 5 only
        setClinics(results);
      }).catch(() => {});
  }, []);

  // Init map
  useEffect(() => {
    if (!loaded || !wrapperRef.current || mapRef.current) return;
    const L = (window as any).L;
    const map = L.map(wrapperRef.current, { zoomControl: false }).setView([LAT, LON], 15);
    mapRef.current = map;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(map);
    const pin = L.divIcon({ html: '<div style="width:12px;height:12px;background:#E91E8C;border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>', iconSize:[12,12], iconAnchor:[6,6], className:'' });
    L.marker([LAT, LON], { icon: pin }).addTo(map).bindPopup('<b>📍 Thousand Lights</b>');
  }, [loaded]);

  // Add clinic markers once clinics are fetched
  useEffect(() => {
    if (!loaded || !mapRef.current || clinics.length === 0) return;
    const L = (window as any).L;
    clinics.forEach(c => {
      const icon = L.divIcon({ html: '<div style="width:18px;height:18px;background:#4DB6AC;border:2px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px">🏥</div>', iconSize:[18,18], iconAnchor:[9,9], className:'' });
      L.marker([c.lat, c.lon], { icon }).addTo(mapRef.current).bindPopup(`<b>${c.name}</b><br><span style="color:#4DB6AC;text-transform:capitalize">${c.type}</span><br><span style="font-size:11px;color:#E91E8C">${c.distanceKm} km away</span>`);
    });
  }, [clinics, loaded]);

  // Pan map to selected clinic
  useEffect(() => {
    if (!mapRef.current || selectedId === null) return;
    const c = clinics.find(x => x.id === selectedId);
    if (c) mapRef.current.setView([c.lat, c.lon], 17);
  }, [selectedId]);

  useEffect(() => () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } }, []);

  const typeIcon  = (t: string) => t === 'hospital' ? '🏥' : t === 'pharmacy' ? '💊' : '🩺';
  const typeColor = (t: string) => t === 'hospital' ? '#E91E8C' : t === 'pharmacy' ? '#4DB6AC' : '#9C27B0';

  return (
    <>
      {/* Map */}
      <div ref={wrapperRef} style={{ width: '100%', height: '200px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #E0E0E0', background: '#E0F2F1' }}>
        {!loaded && (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <span style={{ fontSize: '24px' }}>🗺️</span>
            <span style={{ color: 'var(--teal)', fontSize: '13px', fontWeight: 700 }}>Loading map...</span>
          </div>
        )}
      </div>

      {/* Nearest 5 hospitals list */}
      {clinics.length > 0 && (
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '2px' }}>
            🏥 Nearest Facilities
          </p>
          {clinics.map((c, idx) => (
            <div
              key={c.id}
              onClick={() => setSelectedId(c.id === selectedId ? null : c.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 12px', borderRadius: '12px', cursor: 'pointer',
                background: selectedId === c.id ? 'var(--pink-light)' : 'var(--bg)',
                border: `1.5px solid ${selectedId === c.id ? 'var(--pink)' : '#EEEEEE'}`,
                transition: 'all 0.15s',
              }}
            >
              {/* Rank number */}
              <div style={{
                width: '24px', height: '24px', borderRadius: '50%', flexShrink: 0,
                background: idx === 0 ? 'var(--pink)' : 'var(--teal-light)',
                color: idx === 0 ? 'white' : 'var(--teal)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '11px', fontWeight: 800,
              }}>
                {idx + 1}
              </div>

              {/* Icon */}
              <div style={{
                width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
                background: typeColor(c.type) + '18',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px',
              }}>
                {typeIcon(c.type)}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.name}
                </p>
                <span style={{
                  fontSize: '10px', color: 'white',
                  background: typeColor(c.type),
                  padding: '1px 6px', borderRadius: '8px',
                  textTransform: 'capitalize', display: 'inline-block', marginTop: '2px',
                }}>
                  {c.type}
                </span>
              </div>

              {/* Distance + Maps link */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{ fontSize: '12px', fontWeight: 800, color: 'var(--pink-dark)' }}>{c.distanceKm} km</p>
                <a
                  href={`https://maps.google.com/?q=${c.lat},${c.lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  style={{ fontSize: '11px', color: 'var(--teal)', textDecoration: 'none', fontWeight: 600 }}
                >
                  Maps ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Loading state for list */}
      {clinics.length === 0 && loaded && (
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '10px' }}>
          Fetching nearby facilities...
        </p>
      )}
    </>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

type SubPage = 'home' | 'bump' | 'weekly' | 'babyDetail' | 'momDetail';

export const Home: React.FC = () => {
  const { profile, profileId, setActiveTab, t } = useAppContext();
  const [showChat, setShowChat] = useState(false);
  const [showMamaChat, setShowMamaChat] = useState(false);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [customEvents, setCustomEvents] = useState<CustomEvent[]>(() => loadEvents());
  const [showEventManager, setShowEventManager] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CustomEvent | null>(null);
  const EVENT_COLORS = ['#F48FB1','#CE93D8','#4DB6AC','#FFB74D','#66BB6A','#EF5350'];
  const [selectedRead, setSelectedRead] = useState<typeof HELPFUL_READS[0] | null>(null);
  const [subPage, setSubPage] = useState<SubPage>('home');
  const [streak, setStreak] = useState(0);
  const [badgeBounce, setBadgeBounce] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (profileId) {
      api.get(`/schedule/${profileId}`)
        .then(res => setSchedule(res.data))
        .catch(() => setSchedule(DEFAULT_SCHEDULE_FALLBACK));
      api.get(`/streak/${profileId}`).then(res => {
        setStreak(res.data.streak ?? 0);
      }).catch(() => setStreak(3));
    }
  }, [profileId]);

  useEffect(() => {
    if (streak > 0) {
      setBadgeBounce(true);
      const t = setTimeout(() => setBadgeBounce(false), 700);
      return () => clearTimeout(t);
    }
  }, [streak]);

  // Fallback profile so UI always renders even if backend lost data (in-memory store restart)
  const activeProfile = profile ?? {
    id: '', profileId, name: 'Mom', age: 25, bloodGroup: 'O+',
    lmpDate: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 210 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    gravida: 1, para: 0, language: 'en', ashaName: '', ashaPhone: '',
    createdAt: '', updatedAt: '',
  };

  const weeks = computeWeeksPregnant(activeProfile.lmpDate);

  if (subPage === 'bump') return <BumpTracking onBack={() => setSubPage('home')} />;
  if (subPage === 'weekly') return <WeeklyDetail weeks={weeks} onBack={() => setSubPage('home')} />;
  if (subPage === 'babyDetail') return <WeeklyDetailPage weeks={weeks} initialTab="baby" onBack={() => setSubPage('home')} />;
  if (subPage === 'momDetail')  return <WeeklyDetailPage weeks={weeks} initialTab="mom"  onBack={() => setSubPage('home')} />;
  const daysLeft = daysUntilDue(activeProfile.dueDate);
  const baby = getBabySize(weeks);
  const babyImg = getBabyImage(weeks);
  const trimester = weeks < 13 ? 1 : weeks < 27 ? 2 : 3;

  const tips = [
    t('tip1'), t('tip2'), t('tip3'), t('tip4'), t('tip5'),
    t('tip6'), t('tip7'), t('tip8'), t('tip9'), t('tip10'),
  ];
  const dailyTip = tips[new Date().getDay() % tips.length];
  const upcomingTasks = schedule.filter(s => !s.completed).slice(0, 2);
  const trimesterColors = ['#f0c0d0ff', '#E8F5E9', '#E3F2FD'];
  const trimesterBg = trimesterColors[trimester - 1];

  // Streak badge
  const BADGE_MILESTONES_T = [
    { days: 3,  label: t('badgeBeginner'),    emoji: '🌱' },
    { days: 7,  label: t('badgeStrongMom'),   emoji: '💪' },
    { days: 14, label: t('badgeHealthyHero'), emoji: '🌟' },
    { days: 30, label: t('badgeSuperMom'),    emoji: '👑' },
  ];
  const earnedBadge = [...BADGE_MILESTONES_T].reverse().find(b => streak >= b.days);
  const streakMsg = streak >= 7 ? t('greatJob') : t('keepGoing');

  // Dashboard slider cards data
  const sliderCards = [
    {
      id: 'weekly',
      render: () => (
        <div
          className="card card-hover"
          style={{ minWidth: '260px', background: 'linear-gradient(135deg, #FCE4EC, #F3E5F5)', padding: '20px', borderRadius: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}
          onClick={() => setSubPage('weekly')}
        >
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--pink-dark)', letterSpacing: '1px' }}>{t('weeklyUpdateLabel')}</span>
          <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: '52px', color: 'var(--pink-dark)', lineHeight: 1 }}>{weeks}</div>
          <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--text-muted)' }}>{t('weeksLabel')}</div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>{t('weeklyUpdate')}</p>
          <button className="btn btn-primary" style={{ marginTop: '8px', padding: '8px 20px', fontSize: '13px' }}>{t('openBtn')} →</button>
        </div>
      ),
    },
    {
      id: 'growth',
      render: () => (
        <div
          className="card card-hover"
          style={{ minWidth: '260px', background: `linear-gradient(135deg, ${trimesterBg}, var(--lavender-light))`, padding: '20px', borderRadius: '20px' }}
          onClick={() => {}}
        >
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--pink-dark)', letterSpacing: '1px' }}>{t('babyGrowthLabel')}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
            <div style={{ position: 'relative' }}>
              <img src={babyImg} alt={baby.name} style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', border: '3px solid white', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              <div style={{ position: 'absolute', bottom: -4, right: -4, fontSize: '22px' }}>{baby.emoji}</div>
            </div>
            <div>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '4px' }}>
                <span style={{ backgroundColor: 'var(--pink)', color: 'white', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px' }}>Week {weeks}</span>
                <span style={{ backgroundColor: 'var(--teal)', color: 'white', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px' }}>T{trimester}</span>
              </div>
              <p style={{ fontWeight: 800, fontSize: '14px', color: 'var(--pink-dark)' }}>{t('babySize')} {baby.name}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{daysLeft} {t('daysToGo')}</p>
            </div>
          </div>
          <div style={{ marginTop: '12px', height: '5px', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(100, (weeks / 40) * 100)}%`, height: '100%', background: 'linear-gradient(90deg, var(--pink), var(--lavender))', borderRadius: '3px', transition: 'width 1s ease-out' }} />
          </div>
          <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right' }}>{weeks}/40 {t('weeksSlash')}</p>
        </div>
      ),
    },
    {
      id: 'streak',
      render: () => (
        <div
          className="card"
          style={{ minWidth: '260px', background: 'linear-gradient(135deg, #FFF8E1, #FFF3E0)', padding: '20px', borderRadius: '20px' }}
        >
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--amber)', letterSpacing: '1px' }}>{t('dailyStreakLabel')}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '10px' }}>
            <StreakRing streak={streak} max={10} />
            <div>
              <p style={{ fontWeight: 800, fontSize: '16px', color: 'var(--text)' }}>{streakMsg}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{streak} {t('dayStreak')}</p>
              {earnedBadge && (
                <div className={badgeBounce ? 'animate-bounce' : ''} style={{ marginTop: '8px', display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: 'var(--amber)', color: 'white', padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 700 }}>
                  {earnedBadge.emoji} {earnedBadge.label}
                </div>
              )}
            </div>
          </div>
          <div style={{ marginTop: '12px', display: 'flex', gap: '6px' }}>
            {BADGE_MILESTONES_T.map(b => (
              <div key={b.days} style={{ flex: 1, textAlign: 'center', opacity: streak >= b.days ? 1 : 0.3, transition: 'opacity 0.3s' }}>
                <div style={{ fontSize: '18px' }}>{b.emoji}</div>
                <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-muted)' }}>{b.days}d</div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4" style={{ paddingBottom: '100px' }}>
      {showChat && <AIChatBot onClose={() => setShowChat(false)} />}
      {showMamaChat && <MamaChat onClose={() => setShowMamaChat(false)} />}

      {/* Article Modal */}
      {selectedRead && (
        <div className="animate-fade" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 2000, display: 'flex', alignItems: 'flex-end' }} onClick={() => setSelectedRead(null)}>
          <div className="animate-fade-slide" style={{ backgroundColor: 'var(--white)', borderRadius: '24px 24px 0 0', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <img src={selectedRead.image} alt={selectedRead.title} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '24px 24px 0 0' }} />
            <div style={{ padding: '20px' }}>
              <h2 style={{ marginBottom: '16px', color: 'var(--pink-dark)' }}>{t(selectedRead.titleKey)}</h2>
              <p style={{ lineHeight: 1.8, whiteSpace: 'pre-line', color: 'var(--text)', fontSize: '15px' }}>{selectedRead.article}</p>
              <button className="btn btn-primary w-full" style={{ marginTop: '24px' }} onClick={() => setSelectedRead(null)}>{t('closeBtn')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="hero-heading" style={{ fontSize: '28px' }}>{t('hello')}, {activeProfile.name} 👋</h1>
        <div style={{ backgroundColor: 'var(--teal-light)', color: 'var(--teal)', padding: '4px 12px', borderRadius: '20px', fontWeight: 700, fontSize: '14px' }}>
          T{trimester}
        </div>
      </div>

      {/* ── Horizontal Dashboard Slider ── */}
      <div
        ref={sliderRef}
        className="scroll-x mb-6"
        style={{ paddingLeft: '2px', paddingRight: '16px' }}
      >
        {sliderCards.map(c => (
          <div key={c.id}>{c.render()}</div>
        ))}
      </div>

      {/* ── More about week X — Baby growth & Mom changes ── */}
      <div className="card mb-6" style={{ background: 'var(--white)' }}>
        <p style={{ fontWeight: 800, fontSize: '16px', marginBottom: '16px', color: 'var(--text)' }}>
          {t('weeklyUpdate')} {t('week')} {weeks}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {/* Baby growth */}
          <div
            onClick={() => setSubPage('babyDetail')}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
          >
            <div style={{
              width: '110px', height: '110px', borderRadius: '50%',
              background: '#F5F5F5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '56px',
              transition: 'transform 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
            >
              🤰
            </div>
            <p style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text)', textAlign: 'center' }}>{t('babyGrowth')}</p>
          </div>

          {/* Mom changes */}
          <div
            onClick={() => setSubPage('momDetail')}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
          >
            <div style={{
              width: '110px', height: '110px', borderRadius: '50%',
              background: '#F5F5F5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '56px',
              transition: 'transform 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
              onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
            >
              🫀
            </div>
            <p style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text)', textAlign: 'center' }}>{t('momChanges')}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
        <div className="card card-hover text-center" onClick={() => setActiveTab('tracker')} style={{ cursor: 'pointer', padding: '16px' }}>
          <div style={{ fontSize: '28px', marginBottom: '6px' }}>⚖️</div>
          <p style={{ fontWeight: 700, fontSize: '13px' }}>{t('bmiTrackerLabel')}</p>
        </div>
        <div className="card card-hover text-center" onClick={() => setShowMamaChat(true)} style={{ cursor: 'pointer', backgroundColor: 'var(--lavender-light)', padding: '16px' }}>
          <div style={{ fontSize: '28px', marginBottom: '6px' }}>🤖</div>
          <p style={{ fontWeight: 700, fontSize: '13px', color: 'var(--lavender)' }}>{t('aiChatbotLabel')}</p>
        </div>
        {trimester >= 3 && (
          <>
            <div
              className="card card-hover text-center"
              onClick={() => { localStorage.setItem('trackerDeepLink', 'kick'); setActiveTab('tracker'); }}
              style={{ cursor: 'pointer', padding: '16px', backgroundColor: 'var(--pink-light)' }}
            >
              <div style={{ fontSize: '28px', marginBottom: '6px' }}>👶</div>
              <p style={{ fontWeight: 700, fontSize: '13px', color: 'var(--pink-dark)' }}>{t('kickCounterLabel')}</p>
            </div>
            <div
              className="card card-hover text-center"
              onClick={() => { localStorage.setItem('trackerDeepLink', 'contraction'); setActiveTab('tracker'); }}
              style={{ cursor: 'pointer', padding: '16px', backgroundColor: '#FFF3E0' }}
            >
              <div style={{ fontSize: '28px', marginBottom: '6px' }}>⏱️</div>
              <p style={{ fontWeight: 700, fontSize: '13px', color: 'var(--amber)' }}>{t('contractionTimerLabel')}</p>
            </div>
          </>
        )}
      </div>

      {/* Daily Tip */}
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg, var(--pink), var(--lavender))', color: 'white' }}>
        <h3 className="mb-2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>💡 {t('todaysTipLabel')}</h3>
        <p style={{ fontSize: '14px', lineHeight: 1.6 }}>{dailyTip}</p>
      </div>

      {/* Helpful Reads */}
      <div className="flex justify-between items-center mb-3">
        <h3 style={{ fontSize: '18px', fontWeight: 800 }}>📚 {t('helpfulReadsLabel')}</h3>
      </div>
      <div className="scroll-x mb-6">
        {HELPFUL_READS.map(read => (
          <div
            key={read.id}
            onClick={() => setSelectedRead(read)}
            style={{ minWidth: '200px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', cursor: 'pointer', transition: 'transform 0.2s', flexShrink: 0 }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.03)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <div style={{ position: 'relative' }}>
              <img src={read.image} alt={read.title} style={{ width: '200px', height: '130px', objectFit: 'cover', display: 'block' }} />
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.7))', padding: '20px 10px 10px' }}>
                <p style={{ color: 'white', fontWeight: 700, fontSize: '13px', lineHeight: 1.3 }}>{t(read.titleKey)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Explore */}
      <div className="flex justify-between items-center mb-3">
        <h3 style={{ fontSize: '18px', fontWeight: 800 }}>🔍 {t('exploreLabel')}</h3>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
        {EXPLORE_CARDS.map(card => (
          <div key={card.id} style={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', cursor: 'pointer', transition: 'transform 0.2s' }} onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.03)')} onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}>
            <div style={{ position: 'relative' }}>
              <img src={card.image} alt={card.title} style={{ width: '100%', height: '110px', objectFit: 'cover', display: 'block' }} />
              <div style={{ position: 'absolute', top: '8px', left: '8px', backgroundColor: 'var(--pink)', color: 'white', fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px' }}>{t(card.tagKey)}</div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.65))', padding: '16px 8px 8px' }}>
                <p style={{ color: 'white', fontWeight: 700, fontSize: '12px', lineHeight: 1.3 }}>{t(card.titleKey)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Baby Bump Card (below Explore) ── */}
      <div
        className="card-hover mb-6"
        onClick={() => setSubPage('bump')}
        style={{ background: '#D8EDD4', borderRadius: '20px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer', overflow: 'hidden' }}
      >
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 800, fontSize: '17px', color: '#2D4A2D', marginBottom: '8px' }}>{t('babyBump')}</p>
          <p style={{ fontSize: '13px', color: '#4A6741', lineHeight: 1.5, marginBottom: '16px' }}>{t('babyBumpSub')}</p>
          <button style={{ background: '#E07070', color: 'white', border: 'none', borderRadius: '50px', padding: '10px 22px', fontWeight: 700, fontSize: '14px', cursor: 'pointer', fontFamily: 'Nunito, sans-serif' }}>{t('startTracking')}</button>
        </div>
        <div style={{ flexShrink: 0, width: '130px', height: '130px', position: 'relative' }}>
          <svg width="130" height="130" viewBox="0 0 130 130">
            {['#F5E6D3','#E8D5C4','#F0DDD0','#E5D0C0','#F5E6D3','#E8D5C4','#F0DDD0','#E5D0C0'].map((color, i) => {
              const a = (i * 45) * Math.PI / 180, na = ((i+1)*45) * Math.PI / 180;
              const r1=38,r2=62,cx=65,cy=65;
              const x1=cx+r1*Math.cos(a-Math.PI/2),y1=cy+r1*Math.sin(a-Math.PI/2);
              const x2=cx+r2*Math.cos(a-Math.PI/2),y2=cy+r2*Math.sin(a-Math.PI/2);
              const x3=cx+r2*Math.cos(na-Math.PI/2),y3=cy+r2*Math.sin(na-Math.PI/2);
              const x4=cx+r1*Math.cos(na-Math.PI/2),y4=cy+r1*Math.sin(na-Math.PI/2);
              return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}A${r2} ${r2} 0 0 1 ${x3} ${y3}L${x4} ${y4}A${r1} ${r1} 0 0 0 ${x1} ${y1}Z`} fill={color} stroke="#D8EDD4" strokeWidth="2"/>;
            })}
            {['🤰','🌱','💛','🌸','🤱','⭐','🌿','💕'].map((e,i)=>{
              const ma=((i*45)+22.5)*Math.PI/180-Math.PI/2;
              return <text key={i} x={65+50*Math.cos(ma)} y={65+50*Math.sin(ma)} textAnchor="middle" dominantBaseline="middle" fontSize="13">{e}</text>;
            })}
            <circle cx="65" cy="65" r="37" fill="#D8EDD4"/>
            <circle cx="65" cy="65" r="34" fill="white"/>
            <text x="65" y="60" textAnchor="middle" dominantBaseline="middle" fontSize="18">❤️</text>
            <text x="72" y="72" textAnchor="middle" dominantBaseline="middle" fontSize="12">🩷</text>
          </svg>
        </div>
      </div>

      {/* Upcoming Schedule */}
      <div className="flex justify-between items-center mb-3">
        <h3 style={{ fontSize: '18px', fontWeight: 800 }}>📅 {t('upcomingLabel')}</h3>
        <button className="btn" style={{ padding: '4px 12px', fontSize: '12px', backgroundColor: 'var(--pink-light)', color: 'var(--pink-dark)' }} onClick={() => setShowEventManager(true)}>{t('viewAllLabel')}</button>
      </div>
      <div className="flex flex-col gap-3">
        {upcomingTasks.map(task => (
          <div key={task.id} className="card flex items-center" style={{ padding: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '20px', backgroundColor: 'var(--pink-light)', color: 'var(--pink-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, marginRight: '12px', flexShrink: 0 }}>W{task.week}</div>
            <div><p style={{ fontWeight: 700, fontSize: '14px' }}>{task.title}</p><p className="text-muted" style={{ fontSize: '12px' }}>{task.description}</p></div>
          </div>
        ))}
        {customEvents.filter(e => e.date >= new Date().toISOString().split('T')[0]).slice(0,2).map(ev => (
          <div key={ev.id} className="card flex items-center" style={{ padding: '12px', borderLeft: `4px solid ${ev.color}` }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '20px', backgroundColor: ev.color + '22', color: ev.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', marginRight: '12px', flexShrink: 0 }}>📌</div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: '14px' }}>{ev.title}</p>
              <p className="text-muted" style={{ fontSize: '12px' }}>{new Date(ev.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}{ev.note ? ` · ${ev.note}` : ''}</p>
            </div>
          </div>
        ))}
        {upcomingTasks.length === 0 && customEvents.filter(e => e.date >= new Date().toISOString().split('T')[0]).length === 0 && (
          <p className="text-muted">{t('allCaughtUpLabel')}</p>
        )}
      </div>

      {/* ── Nearby Map (Thousand Lights, Chennai) ── */}
      <div className="card mt-6" style={{ marginTop: '32px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '4px' }}>🗺️ {t('nearbyHospitals')}</h3>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>{t('nearbyHospitalsSubtitle')}</p>
        <HomeMap />
      </div>

      {/* ── Event Manager Modal ── */}
      {showEventManager && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 2500, display: 'flex', alignItems: 'flex-end' }} onClick={() => { setShowEventManager(false); setEditingEvent(null); }}>
          <div style={{ background: 'var(--white)', borderRadius: '24px 24px 0 0', width: '100%', maxHeight: '85vh', overflowY: 'auto', padding: '24px', maxWidth: '430px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ width: '40px', height: '4px', background: '#eee', borderRadius: '2px', margin: '0 auto 16px' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>📋 {t('allUpcoming')}</h3>
              <button onClick={() => setShowEventManager(false)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
            </div>

            {/* Edit form */}
            {editingEvent && (
              <div style={{ padding: '16px', background: 'var(--pink-light)', borderRadius: '12px', marginBottom: '16px' }}>
                <p style={{ fontWeight: 700, fontSize: '14px', marginBottom: '10px' }}>✏️ Edit Event</p>
                <input className="input-field" placeholder="Title *" value={editingEvent.title} onChange={e => setEditingEvent({...editingEvent, title: e.target.value})} />
                <input className="input-field" type="date" value={editingEvent.date} onChange={e => setEditingEvent({...editingEvent, date: e.target.value})} />
                <input className="input-field" placeholder="Note" value={editingEvent.note} onChange={e => setEditingEvent({...editingEvent, note: e.target.value})} />
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  {EVENT_COLORS.map(c => <div key={c} onClick={() => setEditingEvent({...editingEvent, color: c})} style={{ width: '26px', height: '26px', borderRadius: '50%', background: c, cursor: 'pointer', border: editingEvent.color === c ? '3px solid #333' : '2px solid transparent' }} />)}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-primary" style={{ flex: 1, padding: '10px' }} onClick={() => {
                    const updated = customEvents.map(e => e.id === editingEvent!.id ? editingEvent! : e);
                    setCustomEvents(updated); saveEvents(updated); setEditingEvent(null);
                  }}>Save</button>
                  <button className="btn btn-outline" style={{ flex: 1, padding: '10px' }} onClick={() => setEditingEvent(null)}>Cancel</button>
                </div>
              </div>
            )}

            {/* Schedule items */}
            {schedule.filter(s => s.appointmentDate).map(s => (
              <div key={s.id} style={{ display: 'flex', gap: '12px', padding: '12px', background: 'var(--teal-light)', borderRadius: '12px', marginBottom: '8px', alignItems: 'center' }}>
                <div style={{ textAlign: 'center', minWidth: '44px', background: 'var(--teal)', borderRadius: '8px', padding: '4px' }}>
                  <p style={{ color: 'white', fontSize: '11px', fontWeight: 700 }}>{s.appointmentDate?.split('-')[2]}</p>
                  <p style={{ color: 'white', fontSize: '9px' }}>{s.appointmentDate ? new Date(s.appointmentDate+'T00:00:00').toLocaleDateString('en-IN',{month:'short'}) : ''}</p>
                </div>
                <div><p style={{ fontWeight: 700, fontSize: '13px' }}>Week {s.week}: {s.title}</p><p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.description}</p></div>
              </div>
            ))}

            {/* Custom events */}
            {customEvents.length === 0 && schedule.filter(s => s.appointmentDate).length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>No events yet. Add them from Profile → Calendar.</p>
            )}
            {customEvents.sort((a,b) => a.date.localeCompare(b.date)).map(ev => (
              <div key={ev.id} style={{ display: 'flex', gap: '12px', padding: '12px', background: 'var(--bg)', borderRadius: '12px', marginBottom: '8px', alignItems: 'center', borderLeft: `4px solid ${ev.color}` }}>
                <div style={{ textAlign: 'center', minWidth: '44px', background: ev.color, borderRadius: '8px', padding: '4px' }}>
                  <p style={{ color: 'white', fontSize: '11px', fontWeight: 700 }}>{ev.date.split('-')[2]}</p>
                  <p style={{ color: 'white', fontSize: '9px' }}>{new Date(ev.date+'T00:00:00').toLocaleDateString('en-IN',{month:'short'})}</p>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: '13px' }}>{ev.title}</p>
                  {ev.note && <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{ev.note}</p>}
                </div>
                <button onClick={() => setEditingEvent({...ev})} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>✏️</button>
                <button onClick={() => { const u = customEvents.filter(e => e.id !== ev.id); setCustomEvents(u); saveEvents(u); }} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>🗑️</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
