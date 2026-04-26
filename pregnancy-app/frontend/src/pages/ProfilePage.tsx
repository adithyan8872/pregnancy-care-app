import React, { useState, useEffect, useRef } from 'react';
import { useAppContext, Theme, FontStyle, LangCode } from '../context/AppContext';
import { LANGUAGES } from '../i18n';
import api from '../utils/api';
import { EmergencyContact, ScheduleItem } from '../types';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface CustomEvent { id: string; title: string; date: string; note: string; color: string; }
const EVENT_COLORS = ['#F48FB1','#CE93D8','#4DB6AC','#FFB74D','#66BB6A','#EF5350'];
export function loadEvents(): CustomEvent[] {
  try { return JSON.parse(localStorage.getItem('customEvents') || '[]'); } catch { return []; }
}
export function saveEvents(evs: CustomEvent[]) { localStorage.setItem('customEvents', JSON.stringify(evs)); }

// ── Mini Calendar ─────────────────────────────────────────────────────────────
const MiniCalendar: React.FC<{ events: CustomEvent[]; schedule: ScheduleItem[]; onDayClick: (d: string) => void; selectedDate: string; }> = ({ events, schedule, onDayClick, selectedDate }) => {
  const [viewDate, setViewDate] = useState(new Date());
  const year = viewDate.getFullYear(), month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const eventDates = new Set(events.map(e => e.date));
  const scheduleDates = new Set(schedule.filter(s => s.appointmentDate).map(s => s.appointmentDate!));
  const cells: (number|null)[] = [...Array(firstDay).fill(null), ...Array.from({length:daysInMonth},(_,i)=>i+1)];
  return (
    <div style={{ background: 'var(--white)', borderRadius: '16px', padding: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <button onClick={() => setViewDate(new Date(year, month-1, 1))} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: 'var(--pink-dark)' }}>‹</button>
        <span style={{ fontWeight: 800, fontSize: '15px' }}>{MONTHS[month]} {year}</span>
        <button onClick={() => setViewDate(new Date(year, month+1, 1))} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: 'var(--pink-dark)' }}>›</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px', marginBottom: '4px' }}>
        {DAYS.map(d => <div key={d} style={{ textAlign: 'center', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', padding: '4px 0' }}>{d}</div>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px' }}>
        {cells.map((day, i) => {
          if (!day) return <div key={i} />;
          const iso = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const isSel = iso === selectedDate, isToday = iso === today;
          return (
            <div key={i} onClick={() => onDayClick(iso)} style={{ textAlign: 'center', padding: '6px 2px', borderRadius: '8px', cursor: 'pointer', background: isSel ? 'var(--pink)' : isToday ? 'var(--pink-light)' : 'transparent', fontWeight: isToday||isSel ? 800 : 400, color: isSel ? 'white' : isToday ? 'var(--pink-dark)' : 'var(--text)', fontSize: '13px' }}>
              {day}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', marginTop: '2px' }}>
                {eventDates.has(iso) && <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: isSel ? 'white' : 'var(--pink)' }} />}
                {scheduleDates.has(iso) && <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: isSel ? 'white' : 'var(--teal)' }} />}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: '12px', marginTop: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
        <span><span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--pink)', marginRight: '4px' }} />My Events</span>
        <span><span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--teal)', marginRight: '4px' }} />Appointments</span>
      </div>
    </div>
  );
};

// ── Nearby Map (Thousand Lights, Chennai — fixed location) ───────────────────
const NearbyMap: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [clinics, setClinics] = useState<{id:number;lat:number;lon:number;name:string;type:string;address:string;distanceKm:number}[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loadingList, setLoadingList] = useState(true);

  const LAT = 13.0604, LON = 80.2496;

  function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
    return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(2));
  }

  useEffect(() => {
    if (!(window as any).L) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => setLoaded(true);
      document.head.appendChild(script);
    } else { setLoaded(true); }

    const q = `[out:json][timeout:20];(node["amenity"~"hospital|clinic|doctors|pharmacy"](around:4000,${LAT},${LON});way["amenity"~"hospital|clinic|doctors"](around:4000,${LAT},${LON}););out center 30;`;
    setLoadingList(true);
    fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(q)}`)
      .then(r => r.json())
      .then(data => {
        const results = (data.elements || [])
          .map((el: any) => {
            const lat = el.lat ?? el.center?.lat;
            const lon = el.lon ?? el.center?.lon;
            if (!lat || !lon) return null;
            const tags = el.tags || {};
            const street = tags['addr:street'] || '';
            const city = tags['addr:city'] || tags['addr:suburb'] || '';
            const address = [street, city].filter(Boolean).join(', ') || 'Chennai';
            return {
              id: el.id,
              lat, lon,
              name: tags.name || tags['name:en'] || 'Health Facility',
              type: tags.amenity || 'clinic',
              address,
              distanceKm: haversineKm(LAT, LON, lat, lon),
            };
          })
          .filter(Boolean)
          .sort((a: any, b: any) => a.distanceKm - b.distanceKm);
        setClinics(results as any);
      })
      .catch(() => {})
      .finally(() => setLoadingList(false));
  }, []);

  useEffect(() => {
    if (!loaded || !wrapperRef.current || mapRef.current) return;
    const L = (window as any).L;
    const map = L.map(wrapperRef.current, { zoomControl: true }).setView([LAT, LON], 15);
    mapRef.current = map;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(map);
    const pinIcon = L.divIcon({ html: '<div style="width:14px;height:14px;background:#E91E8C;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>', iconSize:[14,14], iconAnchor:[7,7], className:'' });
    L.marker([LAT, LON], { icon: pinIcon }).addTo(map).bindPopup('<b>📍 Thousand Lights, Chennai</b>');
  }, [loaded]);

  useEffect(() => {
    if (!loaded || !mapRef.current || clinics.length === 0) return;
    const L = (window as any).L;
    clinics.forEach(c => {
      const icon = L.divIcon({ html: `<div style="width:20px;height:20px;background:${c.type==='hospital'?'#E91E8C':'#4DB6AC'};border:2px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;box-shadow:0 2px 6px rgba(0,0,0,0.25)">${c.type==='hospital'?'🏥':c.type==='pharmacy'?'💊':'🩺'}</div>`, iconSize:[20,20], iconAnchor:[10,10], className:'' });
      L.marker([c.lat, c.lon], { icon }).addTo(mapRef.current)
        .bindPopup(`<b>${c.name}</b><br><span style="color:#4DB6AC;text-transform:capitalize">${c.type}</span>${c.address ? `<br><span style="font-size:11px;color:#666">${c.address}</span>` : ''}<br><span style="font-size:11px;color:#E91E8C">${c.distanceKm} km away</span>`);
    });
  }, [clinics, loaded]);

  // Pan map to selected clinic
  useEffect(() => {
    if (!mapRef.current || selectedId === null) return;
    const c = clinics.find(x => x.id === selectedId);
    if (c) mapRef.current.setView([c.lat, c.lon], 17);
  }, [selectedId]);

  useEffect(() => () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } }, []);

  const typeIcon = (type: string) => type === 'hospital' ? '🏥' : type === 'pharmacy' ? '💊' : '🩺';
  const typeColor = (type: string) => type === 'hospital' ? 'var(--red)' : type === 'pharmacy' ? 'var(--teal)' : 'var(--lavender)';

  return (
    <div>
      {/* Map */}
      <div ref={wrapperRef} style={{ width: '100%', height: '240px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #E0E0E0', background: '#E0F2F1' }}>
        {!loaded && (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '8px' }}>
            <div style={{ fontSize: '28px' }}>🗺️</div>
            <p style={{ color: 'var(--teal)', fontSize: '13px', fontWeight: 700 }}>Loading map...</p>
          </div>
        )}
      </div>

      {/* Hospital List */}
      <div style={{ marginTop: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <p style={{ fontWeight: 800, fontSize: '15px' }}>🏥 Nearby Hospitals & Clinics</p>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {loadingList ? 'Loading...' : `${clinics.length} found`}
          </span>
        </div>

        {loadingList && (
          <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
            ⏳ Fetching nearby facilities...
          </div>
        )}

        {!loadingList && clinics.length === 0 && (
          <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
            No facilities found nearby.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto', paddingRight: '2px' }}>
          {clinics.map(c => (
            <div
              key={c.id}
              onClick={() => setSelectedId(c.id === selectedId ? null : c.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '12px 14px', borderRadius: '12px', cursor: 'pointer',
                background: selectedId === c.id ? 'var(--pink-light)' : 'var(--bg)',
                border: `1.5px solid ${selectedId === c.id ? 'var(--pink)' : '#E8E8E8'}`,
                transition: 'all 0.15s',
              }}
            >
              {/* Icon */}
              <div style={{
                width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
                background: selectedId === c.id ? 'var(--pink)' : typeColor(c.type) + '22',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
              }}>
                {typeIcon(c.type)}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.name}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: 'white', background: typeColor(c.type), padding: '1px 7px', borderRadius: '8px', textTransform: 'capitalize' }}>
                    {c.type}
                  </span>
                  {c.address && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>📍 {c.address}</span>
                  )}
                </div>
              </div>

              {/* Distance + Maps */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--pink-dark)' }}>{c.distanceKm} km</p>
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
      </div>
    </div>
  );
};

// ── Settings Panel (embedded) ─────────────────────────────────────────────────
const THEMES: { id: Theme; emoji: string; label: string }[] = [
  { id: 'light', emoji: '☀️', label: 'Light' },
  { id: 'dark',  emoji: '🌙', label: 'Dark' },
  { id: 'maternal', emoji: '🌸', label: 'Maternal' },
];
const FONTS: { id: FontStyle; label: string }[] = [
  { id: 'default',    label: 'Default' },
  { id: 'elegant',    label: 'Elegant' },
  { id: 'accessible', label: 'Large' },
];
const SettingsPanel: React.FC = () => {
  const { language, setLanguage, theme, setTheme, fontStyle, setFontStyle, showToast } = useAppContext();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Language */}
      <div>
        <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>🌐 Language</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {LANGUAGES.map(l => (
            <div key={l.code} onClick={() => setLanguage(l.code as LangCode)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: '10px', cursor: 'pointer', background: language === l.code ? 'linear-gradient(135deg, var(--pink), var(--lavender))' : 'var(--bg)', border: `1.5px solid ${language === l.code ? 'transparent' : '#E0E0E0'}`, transition: 'all 0.2s' }}>
              <span style={{ fontWeight: 700, fontSize: '14px', color: language === l.code ? 'white' : 'var(--text)' }}>{l.native} <span style={{ fontWeight: 400, fontSize: '12px', opacity: 0.8 }}>{l.label}</span></span>
              {language === l.code && <span style={{ color: 'white' }}>✓</span>}
            </div>
          ))}
        </div>
      </div>
      {/* Theme */}
      <div>
        <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>🎨 Theme</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          {THEMES.map(th => (
            <div key={th.id} onClick={() => setTheme(th.id)} style={{ padding: '12px 6px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', border: `2px solid ${theme === th.id ? 'var(--pink)' : '#E0E0E0'}`, background: th.id === 'dark' ? '#1A1A2E' : th.id === 'maternal' ? '#FFF0F5' : '#FFF8F9', transition: 'border-color 0.2s' }}>
              <div style={{ fontSize: '22px', marginBottom: '4px' }}>{th.emoji}</div>
              <p style={{ fontSize: '11px', fontWeight: 700, color: th.id === 'dark' ? '#E8E8F0' : 'var(--text)' }}>{th.label}</p>
            </div>
          ))}
        </div>
      </div>
      {/* Font */}
      <div>
        <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>🔤 Font</p>
        <div style={{ display: 'flex', gap: '8px' }}>
          {FONTS.map(f => (
            <div key={f.id} onClick={() => setFontStyle(f.id)} style={{ flex: 1, padding: '10px 6px', borderRadius: '10px', textAlign: 'center', cursor: 'pointer', border: `2px solid ${fontStyle === f.id ? 'var(--pink)' : '#E0E0E0'}`, background: fontStyle === f.id ? 'var(--pink-light)' : 'var(--bg)', transition: 'all 0.2s' }}>
              <p style={{ fontSize: f.id === 'accessible' ? '16px' : f.id === 'elegant' ? '14px' : '13px', fontFamily: f.id === 'elegant' ? 'Georgia,serif' : 'inherit', fontWeight: 700, color: 'var(--pink-dark)' }}>Aa</p>
              <p style={{ fontSize: '10px', marginTop: '2px', color: 'var(--text-muted)' }}>{f.label}</p>
            </div>
          ))}
        </div>
      </div>
      <button className="btn btn-primary w-full" onClick={() => showToast('Settings saved!', 'success')}>Save Settings</button>
    </div>
  );
};

// ── Government Schemes Data ───────────────────────────────────────────────────
const GOV_SCHEMES = [
  {
    id: 'pmmvy',
    name: 'PMMVY',
    fullName: 'Pradhan Mantri Matru Vandana Yojana',
    tagline: '₹5,000 maternity benefit for first pregnancy',
    color: '#1565C0',
    bg: '#E3F2FD',
    emoji: '🏛️',
    url: 'https://wcd.nic.in/schemes/pradhan-mantri-matru-vandana-yojana',
    description: 'PMMVY is a maternity benefit programme under the Ministry of Women and Child Development. It provides cash incentives to pregnant and lactating mothers.',
    benefits: [
      '₹3,000 on early registration of pregnancy and at least one antenatal check-up',
      '₹2,000 after registration of birth and first cycle of vaccination',
      'Total benefit: ₹5,000 directly to bank account',
    ],
    eligibility: [
      'All pregnant women and lactating mothers (except those in regular employment with Central/State Government)',
      'First live birth only',
      'Age 19 years and above',
    ],
    howToApply: 'Visit your nearest Anganwadi Centre or health facility. Carry Aadhaar card, bank passbook, and MCP card. Your ASHA worker can help you apply.',
    documents: ['Aadhaar Card', 'Bank Account Passbook', 'MCP (Mother & Child Protection) Card', 'Mobile Number'],
  },
  {
    id: 'jsy',
    name: 'JSY',
    fullName: 'Janani Suraksha Yojana',
    tagline: 'Free institutional delivery + cash incentive',
    color: '#2E7D32',
    bg: '#E8F5E9',
    emoji: '🏥',
    url: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309',
    description: 'JSY is a safe motherhood intervention under the National Health Mission (NHM). It promotes institutional delivery among poor pregnant women to reduce maternal and neonatal mortality.',
    benefits: [
      'Rural BPL women: ₹1,400 cash assistance',
      'Urban BPL women: ₹1,000 cash assistance',
      'Free delivery at government health facilities',
      'Free caesarean section if required',
      'ASHA worker receives ₹600 (rural) / ₹400 (urban) for facilitating delivery',
    ],
    eligibility: [
      'All pregnant women delivering in government health facilities',
      'BPL (Below Poverty Line) families get higher cash benefits',
      'SC/ST women regardless of BPL status',
      'All women in Low Performing States (LPS)',
    ],
    howToApply: 'Register at your nearest PHC, CHC, or government hospital. Your ASHA worker will assist with registration and accompany you to the facility.',
    documents: ['JSY Card', 'Aadhaar Card', 'BPL Card (if applicable)', 'Bank Account Details'],
  },
  {
    id: 'jssk',
    name: 'JSSK',
    fullName: 'Janani Shishu Suraksha Karyakram',
    tagline: 'Free ANC, delivery, medicines & transport',
    color: '#6A1B9A',
    bg: '#F3E5F5',
    emoji: '💊',
    url: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=842&lid=310',
    description: 'JSSK entitles all pregnant women delivering in public health institutions to absolutely free and zero expense delivery, including caesarean section, and free treatment for sick newborns up to 30 days after birth.',
    benefits: [
      'Free and cashless delivery (normal and C-section)',
      'Free drugs and consumables',
      'Free diagnostics (blood tests, ultrasound)',
      'Free diet during hospital stay (up to 3 days for normal, 7 days for C-section)',
      'Free blood transfusion if required',
      'Free transport from home to facility and back',
      'Free treatment for sick newborns up to 30 days',
    ],
    eligibility: [
      'All pregnant women delivering at government health facilities',
      'All sick newborns up to 30 days of age treated at government facilities',
      'No income or BPL criteria — universal entitlement',
    ],
    howToApply: 'Simply go to any government hospital or PHC for delivery. All services are free — you should not be charged anything. If charged, contact the District Health Officer.',
    documents: ['Aadhaar Card', 'Any government ID', 'No BPL card required'],
  },
  {
    id: 'poshan',
    name: 'POSHAN Abhiyaan',
    fullName: "Prime Minister's Overarching Scheme for Holistic Nourishment",
    tagline: 'Nutrition support for pregnant & lactating mothers',
    color: '#E65100',
    bg: '#FFF3E0',
    emoji: '🥗',
    url: 'https://poshanabhiyaan.gov.in',
    description: "POSHAN Abhiyaan (National Nutrition Mission) aims to reduce malnutrition in India. It provides nutritional support to pregnant women, lactating mothers, and children under 6 years.",
    benefits: [
      'Supplementary nutrition through Anganwadi Centres',
      'Iron and Folic Acid (IFA) tablets',
      'Calcium supplements',
      'Nutrition counselling and education',
      'Growth monitoring for children',
      'Convergence with ICDS, NHM, and other schemes',
    ],
    eligibility: [
      'All pregnant and lactating women',
      'Children aged 0–6 years',
      'Adolescent girls (in select districts)',
    ],
    howToApply: 'Visit your nearest Anganwadi Centre. Register with the Anganwadi Worker (AWW) who will enrol you and provide supplementary nutrition and supplements.',
    documents: ['Aadhaar Card', 'Pregnancy confirmation from doctor/ANM'],
  },
  {
    id: 'pmjay',
    name: 'PM-JAY (Ayushman Bharat)',
    fullName: 'Pradhan Mantri Jan Arogya Yojana',
    tagline: '₹5 lakh health cover per family per year',
    color: '#00695C',
    bg: '#E0F2F1',
    emoji: '🛡️',
    url: 'https://pmjay.gov.in',
    description: 'Ayushman Bharat PM-JAY is the world\'s largest health insurance scheme. It provides health cover of ₹5 lakh per family per year for secondary and tertiary care hospitalisation.',
    benefits: [
      '₹5,00,000 health cover per family per year',
      'Covers pre and post hospitalisation expenses',
      'Covers maternity and newborn care',
      'Cashless treatment at empanelled hospitals',
      'No cap on family size or age',
      'Pre-existing conditions covered from day one',
    ],
    eligibility: [
      'Families identified in SECC 2011 database',
      'All enrolled RSBY beneficiaries',
      'Check eligibility at pmjay.gov.in or call 14555',
    ],
    howToApply: 'Check eligibility online at pmjay.gov.in or visit nearest Common Service Centre (CSC). Get your Ayushman Card made — it is free.',
    documents: ['Aadhaar Card', 'Ration Card', 'Mobile Number'],
  },
  {
    id: 'rch',
    name: 'RCH Programme',
    fullName: 'Reproductive and Child Health Programme',
    tagline: 'Free antenatal care, immunisation & family planning',
    color: '#AD1457',
    bg: '#FCE4EC',
    emoji: '👶',
    url: 'https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=819&lid=220',
    description: 'The RCH Programme under NHM provides comprehensive reproductive and child health services including antenatal care, safe delivery, postnatal care, immunisation, and family planning services — all free at government facilities.',
    benefits: [
      'Free antenatal check-ups (minimum 4 ANC visits)',
      'Free iron, folic acid, and calcium tablets',
      'Free tetanus toxoid vaccination',
      'Free postnatal care for mother and newborn',
      'Free immunisation for children',
      'Free family planning services and counselling',
    ],
    eligibility: [
      'All pregnant women',
      'All children under 5 years',
      'Women of reproductive age (15–49 years)',
    ],
    howToApply: 'Register at your nearest Sub-Centre, PHC, or CHC. Your ASHA worker or ANM will guide you through the process and schedule your ANC visits.',
    documents: ['Aadhaar Card', 'MCP Card (issued at registration)'],
  },
];

// ── Scheme Detail Page ────────────────────────────────────────────────────────
const SchemeDetail: React.FC<{ scheme: typeof GOV_SCHEMES[0]; onBack: () => void }> = ({ scheme, onBack }) => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'var(--bg)', overflowY: 'auto', maxWidth: '430px', margin: '0 auto' }}>
    {/* Header */}
    <div style={{ background: scheme.bg, padding: '20px 16px 24px' }}>
      <button onClick={onBack} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: scheme.color, marginBottom: '12px', display: 'block' }}>←</button>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
        <span style={{ fontSize: '36px' }}>{scheme.emoji}</span>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: scheme.color }}>{scheme.name}</h1>
          <p style={{ fontSize: '13px', color: scheme.color, opacity: 0.8, fontWeight: 600 }}>{scheme.fullName}</p>
        </div>
      </div>
      <p style={{ fontSize: '14px', color: scheme.color, fontWeight: 600, background: 'rgba(255,255,255,0.6)', padding: '8px 12px', borderRadius: '10px', display: 'inline-block' }}>
        {scheme.tagline}
      </p>
    </div>

    <div style={{ padding: '20px 16px 100px' }}>
      {/* Description */}
      <p style={{ fontSize: '14px', lineHeight: 1.75, color: 'var(--text)', marginBottom: '24px' }}>{scheme.description}</p>

      {/* Benefits */}
      <div className="card mb-4" style={{ borderLeft: `4px solid ${scheme.color}` }}>
        <h3 style={{ color: scheme.color, marginBottom: '12px', fontSize: '16px' }}>✅ Benefits</h3>
        {scheme.benefits.map((b, i) => (
          <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '8px', alignItems: 'flex-start' }}>
            <span style={{ color: scheme.color, fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>•</span>
            <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text)' }}>{b}</p>
          </div>
        ))}
      </div>

      {/* Eligibility */}
      <div className="card mb-4" style={{ borderLeft: `4px solid ${scheme.color}` }}>
        <h3 style={{ color: scheme.color, marginBottom: '12px', fontSize: '16px' }}>👤 Eligibility</h3>
        {scheme.eligibility.map((e, i) => (
          <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '8px', alignItems: 'flex-start' }}>
            <span style={{ color: scheme.color, fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>•</span>
            <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text)' }}>{e}</p>
          </div>
        ))}
      </div>

      {/* Documents */}
      <div className="card mb-4" style={{ borderLeft: `4px solid ${scheme.color}` }}>
        <h3 style={{ color: scheme.color, marginBottom: '12px', fontSize: '16px' }}>📄 Documents Required</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {scheme.documents.map((d, i) => (
            <span key={i} style={{ background: scheme.bg, color: scheme.color, padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>{d}</span>
          ))}
        </div>
      </div>

      {/* How to Apply */}
      <div className="card mb-6" style={{ background: scheme.bg }}>
        <h3 style={{ color: scheme.color, marginBottom: '10px', fontSize: '16px' }}>📝 How to Apply</h3>
        <p style={{ fontSize: '14px', lineHeight: 1.75, color: scheme.color }}>{scheme.howToApply}</p>
      </div>

      {/* Official link */}
      <a
        href={scheme.url}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          background: scheme.color, color: 'white',
          padding: '14px', borderRadius: '14px',
          textDecoration: 'none', fontWeight: 700, fontSize: '15px',
        }}
      >
        🌐 Visit Official Website ↗
      </a>
    </div>
  </div>
);

// ── Government Schemes Section ────────────────────────────────────────────────
const GovSchemesSection: React.FC = () => {
  const [activeScheme, setActiveScheme] = React.useState<typeof GOV_SCHEMES[0] | null>(null);

  if (activeScheme) return <SchemeDetail scheme={activeScheme} onBack={() => setActiveScheme(null)} />;

  return (
    <div className="card mb-4" style={{ backgroundColor: '#E3F2FD', padding: '20px' }}>
      <h3 style={{ color: '#1565C0', marginBottom: '16px', fontSize: '17px', fontWeight: 800 }}>🏛️ Government Schemes</h3>
      {GOV_SCHEMES.map((s, i) => (
        <div
          key={s.id}
          style={{
            paddingBottom: i < GOV_SCHEMES.length - 1 ? '16px' : '0',
            marginBottom: i < GOV_SCHEMES.length - 1 ? '16px' : '0',
            borderBottom: i < GOV_SCHEMES.length - 1 ? '1px solid rgba(21,101,192,0.15)' : 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '16px' }}>{s.emoji}</span>
            <h4 style={{ color: s.color, fontSize: '15px', fontWeight: 800 }}>{s.name}</h4>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px', lineHeight: 1.5 }}>{s.tagline}</p>
          <button
            onClick={() => setActiveScheme(s)}
            style={{
              background: 'none', border: 'none', padding: 0,
              fontSize: '13px', color: 'var(--pink-dark)', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'var(--app-font)',
              textDecoration: 'underline',
            }}
          >
            Learn More →
          </button>
        </div>
      ))}
    </div>
  );
};

// ── Main Profile Page ─────────────────────────────────────────────────────────
export const ProfilePage: React.FC = () => {
  const { profile, profileId, setProfile, language, setLanguage, apiKey, setApiKey, setShowSettings, t } = useAppContext();
  const cachedProfile = (() => { try { return JSON.parse(localStorage.getItem('pregnancyProfile') || 'null'); } catch { return null; } })();
  const activeProfile = profile || cachedProfile;
  const displayId = activeProfile?.profileId || profileId || '—';

  const [expanded, setExpanded] = useState<string | null>('personal');
  const [formData, setFormData] = useState<any>(activeProfile || {});
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [newContact, setNewContact] = useState({ name: '', phone: '', role: 'relative' });
  const [tempApiKey, setTempApiKey] = useState(apiKey);

  const [customEvents, setCustomEvents] = useState<CustomEvent[]>(loadEvents);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', note: '', color: EVENT_COLORS[0] });
  const [viewEvent, setViewEvent] = useState<CustomEvent | null>(null);
  const [editEvent, setEditEvent] = useState<CustomEvent | null>(null);

  useEffect(() => { if (profile) setFormData(profile); }, [profile]);
  useEffect(() => {
    if (profileId) {
      api.get(`/emergency/${profileId}`).then(res => setContacts(res.data)).catch(() => {});
      api.get(`/schedule/${profileId}`).then(res => setSchedule(res.data)).catch(() => {});
    }
  }, [profileId]);

  const toggle = (s: string) => setExpanded(expanded === s ? null : s);
  const saveProfile = async () => { try { const res = await api.put(`/profile/${profileId}`, formData); setProfile(res.data); alert('Saved!'); } catch { alert('Saved locally only'); } };
  const addContact = async () => { if (!newContact.name || !newContact.phone) return; try { const res = await api.post(`/emergency/${profileId}`, newContact); setContacts([...contacts, res.data]); setNewContact({ name: '', phone: '', role: 'relative' }); } catch {} };
  const deleteContact = async (id: string) => { try { await api.delete(`/emergency/${profileId}/${id}`); } catch {} setContacts(contacts.filter(c => c.id !== id)); };
  const copyId = () => { navigator.clipboard.writeText(displayId).catch(() => {}); alert('Copied!'); };

  const addCustomEvent = () => {
    if (!newEvent.title) return;
    const ev: CustomEvent = { id: Date.now().toString(), date: selectedDate, title: newEvent.title, note: newEvent.note, color: newEvent.color };
    const updated = [...customEvents, ev];
    setCustomEvents(updated); saveEvents(updated);
    setNewEvent({ title: '', note: '', color: EVENT_COLORS[0] }); setShowAddEvent(false);
  };
  const deleteCustomEvent = (id: string) => {
    const updated = customEvents.filter(e => e.id !== id);
    setCustomEvents(updated); saveEvents(updated); setViewEvent(null); setEditEvent(null);
  };
  const saveEditEvent = () => {
    if (!editEvent) return;
    const updated = customEvents.map(e => e.id === editEvent.id ? editEvent : e);
    setCustomEvents(updated); saveEvents(updated); setEditEvent(null); setViewEvent(null);
  };

  const eventsOnDate = customEvents.filter(e => e.date === selectedDate);
  const scheduleOnDate = schedule.filter(s => s.appointmentDate === selectedDate);
  const today = new Date().toISOString().split('T')[0];
  const upcomingCustom = customEvents.filter(e => e.date >= today).sort((a,b) => a.date.localeCompare(b.date));
  const upcomingSchedule = schedule.filter(s => s.appointmentDate && s.appointmentDate >= today).sort((a,b) => (a.appointmentDate||'').localeCompare(b.appointmentDate||''));

  return (
    <div className="p-4" style={{ paddingBottom: '100px' }}>
      <h1 className="mb-4 hero-heading" style={{ fontSize: '28px' }}>Profile</h1>
      <div className="card mb-4 text-center" style={{ background: 'linear-gradient(135deg, var(--pink), var(--lavender))', color: 'white' }}>
        <p style={{ fontSize: '14px', opacity: 0.9, marginBottom: '6px' }}>Profile ID</p>
        <p style={{ fontFamily: 'monospace', fontSize: '20px', fontWeight: 800, letterSpacing: '2px', marginBottom: '12px' }}>{displayId}</p>
        <button className="btn" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', padding: '8px 16px', fontSize: '14px' }} onClick={copyId}>Copy ID</button>
      </div>

      {/* Personal Info */}
      <div className="card mb-4 p-0">
        <div className="p-4 flex justify-between items-center" onClick={() => toggle('personal')} style={{ cursor: 'pointer' }}>
          <h3 style={{ fontSize: '16px' }}>👤 Personal Information</h3>
          <span>{expanded === 'personal' ? '▲' : '▼'}</span>
        </div>
        {expanded === 'personal' && (
          <div className="p-4 pt-0" style={{ borderTop: '1px solid #eee' }}>
            <label className="text-muted" style={{ fontSize: '12px' }}>Name</label>
            <input type="text" className="input-field" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
            <div className="flex gap-2">
              <div style={{ flex: 1 }}><label className="text-muted" style={{ fontSize: '12px' }}>Age</label><input type="number" className="input-field" value={formData.age || ''} onChange={e => setFormData({...formData, age: parseInt(e.target.value)})} /></div>
              <div style={{ flex: 1 }}><label className="text-muted" style={{ fontSize: '12px' }}>Blood Group</label><select className="input-field" value={formData.bloodGroup || 'O+'} onChange={e => setFormData({...formData, bloodGroup: e.target.value})}>{['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(g => <option key={g}>{g}</option>)}</select></div>
            </div>
            <div className="flex gap-2 mb-4">
              <div style={{ flex: 1 }}><label className="text-muted" style={{ fontSize: '12px' }}>Gravida</label><input type="number" className="input-field" value={formData.gravida || 1} onChange={e => setFormData({...formData, gravida: parseInt(e.target.value)})} /></div>
              <div style={{ flex: 1 }}><label className="text-muted" style={{ fontSize: '12px' }}>Para</label><input type="number" className="input-field" value={formData.para || 0} onChange={e => setFormData({...formData, para: parseInt(e.target.value)})} /></div>
            </div>
            <h4 className="mb-2">ASHA Worker Details</h4>
            <input type="text" className="input-field" placeholder="ASHA Name" value={formData.ashaName || ''} onChange={e => setFormData({...formData, ashaName: e.target.value})} />
            <input type="tel" className="input-field" placeholder="ASHA Phone" value={formData.ashaPhone || ''} onChange={e => setFormData({...formData, ashaPhone: e.target.value})} />
            {formData.ashaPhone && <div className="flex gap-2 mb-4"><a href={`tel:${formData.ashaPhone}`} className="btn flex-1 text-center" style={{ backgroundColor: 'var(--teal)', color: 'white', textDecoration: 'none' }}>📞 Call ASHA</a><a href={`https://wa.me/${formData.ashaPhone}`} className="btn flex-1 text-center" style={{ backgroundColor: '#25D366', color: 'white', textDecoration: 'none' }}>💬 WhatsApp</a></div>}
            <button className="btn btn-primary w-full mt-2" onClick={saveProfile}>Save Profile</button>
          </div>
        )}
      </div>

      {/* Emergency Contacts */}
      <div className="card mb-4 p-0">
        <div className="p-4 flex justify-between items-center" onClick={() => toggle('emer')} style={{ cursor: 'pointer' }}>
          <h3 style={{ fontSize: '16px' }}>🚨 Emergency Contacts</h3>
          <span>{expanded === 'emer' ? '▲' : '▼'}</span>
        </div>
        {expanded === 'emer' && (
          <div className="p-4 pt-0" style={{ borderTop: '1px solid #eee' }}>
            {contacts.map(c => (
              <div key={c.id} className="flex justify-between items-center mb-3 p-3" style={{ backgroundColor: '#fafafa', borderRadius: '8px' }}>
                <div><p style={{ fontWeight: 700 }}>{c.name}</p><span style={{ fontSize: '12px', color: 'var(--teal)', padding: '2px 6px', backgroundColor: 'var(--teal-light)', borderRadius: '4px' }}>{c.role}</span><p className="text-muted" style={{ fontSize: '14px', marginTop: '4px' }}>{c.phone}</p></div>
                <button className="btn btn-outline" style={{ color: 'var(--red)', borderColor: 'var(--red)', padding: '6px 12px' }} onClick={() => deleteContact(c.id)}>Delete</button>
              </div>
            ))}
            <div className="mt-4 p-4" style={{ border: '1px dashed var(--pink)', borderRadius: '8px' }}>
              <h4 className="mb-3">Add Contact</h4>
              <input type="text" className="input-field" placeholder="Name" value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} />
              <input type="tel" className="input-field" placeholder="Phone" value={newContact.phone} onChange={e => setNewContact({...newContact, phone: e.target.value})} />
              <select className="input-field" value={newContact.role} onChange={e => setNewContact({...newContact, role: e.target.value})}><option value="relative">Relative</option><option value="ambulance">Ambulance</option><option value="asha">ASHA Worker</option></select>
              <button className="btn btn-primary w-full mt-2" onClick={addContact}>Add Contact</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Calendar & Events (above API Settings) ── */}
      <div className="card mb-4 p-0">
        <div className="p-4 flex justify-between items-center" onClick={() => toggle('calendar')} style={{ cursor: 'pointer' }}>
          <h3 style={{ fontSize: '16px' }}>📅 Calendar & Events</h3>
          <span>{expanded === 'calendar' ? '▲' : '▼'}</span>
        </div>
        {expanded === 'calendar' && (
          <div className="p-4 pt-0" style={{ borderTop: '1px solid #eee' }}>
            <MiniCalendar events={customEvents} schedule={schedule} onDayClick={setSelectedDate} selectedDate={selectedDate} />
            <div style={{ marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <p style={{ fontWeight: 700, fontSize: '14px' }}>{new Date(selectedDate+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</p>
                <button onClick={() => setShowAddEvent(true)} style={{ background: 'var(--pink)', color: 'white', border: 'none', borderRadius: '20px', padding: '6px 14px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>+ Add</button>
              </div>
              {eventsOnDate.length === 0 && scheduleOnDate.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '12px 0' }}>No events on this day</p>}
              {scheduleOnDate.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: 'var(--teal-light)', borderRadius: '10px', marginBottom: '8px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--teal)', flexShrink: 0 }} />
                  <div><p style={{ fontWeight: 700, fontSize: '13px' }}>Week {s.week}: {s.title}</p><p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.description}</p></div>
                </div>
              ))}
              {eventsOnDate.map(ev => (
                <div key={ev.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: 'var(--bg)', borderRadius: '10px', marginBottom: '8px', cursor: 'pointer', borderLeft: `4px solid ${ev.color}` }}>
                  <div style={{ flex: 1 }} onClick={() => setViewEvent(ev)}><p style={{ fontWeight: 700, fontSize: '13px' }}>{ev.title}</p>{ev.note && <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{ev.note}</p>}</div>
                  <button onClick={() => setEditEvent({...ev})} style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer' }}>✏️</button>
                  <button onClick={() => deleteCustomEvent(ev.id)} style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer' }}>🗑️</button>
                </div>
              ))}
            </div>
            {showAddEvent && (
              <div style={{ marginTop: '12px', padding: '16px', background: 'var(--pink-light)', borderRadius: '12px' }}>
                <p style={{ fontWeight: 700, marginBottom: '10px', fontSize: '14px' }}>New Event — {selectedDate}</p>
                <input className="input-field" placeholder="Event title *" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} />
                <input className="input-field" placeholder="Note (optional)" value={newEvent.note} onChange={e => setNewEvent({...newEvent, note: e.target.value})} />
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  {EVENT_COLORS.map(c => <div key={c} onClick={() => setNewEvent({...newEvent, color: c})} style={{ width: '28px', height: '28px', borderRadius: '50%', background: c, cursor: 'pointer', border: newEvent.color === c ? '3px solid #333' : '2px solid transparent' }} />)}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-primary" style={{ flex: 1, padding: '10px' }} onClick={addCustomEvent}>Save</button>
                  <button className="btn btn-outline" style={{ flex: 1, padding: '10px' }} onClick={() => setShowAddEvent(false)}>Cancel</button>
                </div>
              </div>
            )}
            {(upcomingCustom.length > 0 || upcomingSchedule.length > 0) && (
              <div style={{ marginTop: '20px' }}>
                <p style={{ fontWeight: 800, fontSize: '15px', marginBottom: '10px' }}>📋 All Upcoming Events</p>
                {upcomingSchedule.map(s => (
                  <div key={s.id} style={{ display: 'flex', gap: '12px', padding: '10px 12px', background: 'var(--teal-light)', borderRadius: '10px', marginBottom: '8px', alignItems: 'center' }}>
                    <div style={{ textAlign: 'center', minWidth: '44px', background: 'var(--teal)', borderRadius: '8px', padding: '4px' }}><p style={{ color: 'white', fontSize: '11px', fontWeight: 700 }}>{s.appointmentDate?.split('-')[2]}</p><p style={{ color: 'white', fontSize: '9px' }}>{s.appointmentDate ? new Date(s.appointmentDate+'T00:00:00').toLocaleDateString('en-IN',{month:'short'}) : ''}</p></div>
                    <div><p style={{ fontWeight: 700, fontSize: '13px' }}>Week {s.week}: {s.title}</p><p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.description}</p></div>
                  </div>
                ))}
                {upcomingCustom.map(ev => (
                  <div key={ev.id} style={{ display: 'flex', gap: '12px', padding: '10px 12px', background: 'var(--bg)', borderRadius: '10px', marginBottom: '8px', alignItems: 'center', borderLeft: `4px solid ${ev.color}` }}>
                    <div style={{ textAlign: 'center', minWidth: '44px', background: ev.color, borderRadius: '8px', padding: '4px' }}><p style={{ color: 'white', fontSize: '11px', fontWeight: 700 }}>{ev.date.split('-')[2]}</p><p style={{ color: 'white', fontSize: '9px' }}>{new Date(ev.date+'T00:00:00').toLocaleDateString('en-IN',{month:'short'})}</p></div>
                    <div style={{ flex: 1 }}><p style={{ fontWeight: 700, fontSize: '13px' }}>{ev.title}</p>{ev.note && <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{ev.note}</p>}</div>
                    <button onClick={() => setEditEvent({...ev})} style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer' }}>✏️</button>
                    <button onClick={() => deleteCustomEvent(ev.id)} style={{ background: 'none', border: 'none', fontSize: '16px', cursor: 'pointer' }}>🗑️</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* API Settings */}
      <div className="card mb-4 p-0">
        <div className="p-4 flex justify-between items-center" onClick={() => toggle('api')} style={{ cursor: 'pointer' }}>
          <h3 style={{ fontSize: '16px' }}>⚙️ API Settings</h3>
          <span>{expanded === 'api' ? '▲' : '▼'}</span>
        </div>
        {expanded === 'api' && (
          <div className="p-4 pt-0" style={{ borderTop: '1px solid #eee' }}>
            <p className="text-muted mb-4" style={{ fontSize: '14px' }}>Stored locally for AI ChatBot.</p>
            <input type="password" className="input-field" placeholder="Anthropic API Key" value={tempApiKey} onChange={e => setTempApiKey(e.target.value)} />
            <button className="btn btn-primary w-full" onClick={() => { setApiKey(tempApiKey); alert('Saved!'); }}>Save Key</button>
          </div>
        )}
      </div>

      {/* ── Settings — same accordion style as API Settings ── */}
      <div className="card mb-4 p-0">
        <div className="p-4 flex justify-between items-center" onClick={() => setShowSettings(true)} style={{ cursor: 'pointer' }}>
          <h3 style={{ fontSize: '16px' }}>⚙️ {t('settings')}</h3>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>▶</span>
        </div>
      </div>

      {/* Government Schemes */}
      <GovSchemesSection />

      {/* Event view modal */}
      {viewEvent && !editEvent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 3000, display: 'flex', alignItems: 'flex-end' }} onClick={() => setViewEvent(null)}>
          <div style={{ background: 'var(--white)', borderRadius: '24px 24px 0 0', width: '100%', padding: '24px', maxWidth: '430px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ width: '40px', height: '4px', background: '#eee', borderRadius: '2px', margin: '0 auto 20px' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}><div style={{ width: '14px', height: '14px', borderRadius: '50%', background: viewEvent.color }} /><h3 style={{ fontSize: '18px' }}>{viewEvent.title}</h3></div>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '8px' }}>📅 {new Date(viewEvent.date+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
            {viewEvent.note && <p style={{ fontSize: '14px', lineHeight: 1.6, marginBottom: '16px' }}>{viewEvent.note}</p>}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { setEditEvent({...viewEvent}); }}>✏️ Edit</button>
              <button className="btn btn-outline" style={{ flex: 1, color: 'var(--red)', borderColor: 'var(--red)' }} onClick={() => deleteCustomEvent(viewEvent.id)}>🗑️ Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Event edit modal */}
      {editEvent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 3000, display: 'flex', alignItems: 'flex-end' }} onClick={() => setEditEvent(null)}>
          <div style={{ background: 'var(--white)', borderRadius: '24px 24px 0 0', width: '100%', padding: '24px', maxWidth: '430px', margin: '0 auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ width: '40px', height: '4px', background: '#eee', borderRadius: '2px', margin: '0 auto 16px' }} />
            <p style={{ fontWeight: 700, fontSize: '16px', marginBottom: '14px' }}>✏️ Edit Event</p>
            <input className="input-field" placeholder="Title *" value={editEvent.title} onChange={e => setEditEvent({...editEvent, title: e.target.value})} />
            <input className="input-field" type="date" value={editEvent.date} onChange={e => setEditEvent({...editEvent, date: e.target.value})} />
            <input className="input-field" placeholder="Note" value={editEvent.note} onChange={e => setEditEvent({...editEvent, note: e.target.value})} />
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
              {EVENT_COLORS.map(c => <div key={c} onClick={() => setEditEvent({...editEvent, color: c})} style={{ width: '28px', height: '28px', borderRadius: '50%', background: c, cursor: 'pointer', border: editEvent.color === c ? '3px solid #333' : '2px solid transparent' }} />)}
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={saveEditEvent}>Save Changes</button>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setEditEvent(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
