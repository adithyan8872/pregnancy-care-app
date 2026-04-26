import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { EmergencyContact, AmbulanceDriver, AmbulanceAlert, SmsAlertResponse } from '../types';
import api from '../utils/api';

// ── OpenStreetMap for Emergency ───────────────────────────────────────────────
const EmergencyMap: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [clinics, setClinics] = useState<{id:number;lat:number;lon:number;name:string;type:string;address:string;distanceKm:number}[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const LAT = 13.0604, LON = 80.2496;

  function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371, dLat = (lat2-lat1)*Math.PI/180, dLon = (lon2-lon1)*Math.PI/180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
    return parseFloat((R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))).toFixed(2));
  }

  useEffect(() => {
    if (!(window as any).L) {
      const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(link);
      const script = document.createElement('script'); script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; script.onload = () => setLoaded(true); document.head.appendChild(script);
    } else { setLoaded(true); }

    const q = `[out:json][timeout:20];(node["amenity"~"hospital|clinic|doctors|pharmacy"](around:4000,${LAT},${LON});way["amenity"~"hospital|clinic|doctors"](around:4000,${LAT},${LON}););out center 30;`;
    setLoadingList(true);
    fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(q)}`)
      .then(r => r.json())
      .then(data => {
        const results = (data.elements || []).map((el: any) => {
          const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
          if (!lat || !lon) return null;
          const tags = el.tags || {};
          const address = [tags['addr:street'], tags['addr:city'] || tags['addr:suburb']].filter(Boolean).join(', ') || 'Chennai';
          return { id: el.id, lat, lon, name: tags.name || tags['name:en'] || 'Health Facility', type: tags.amenity || 'clinic', address, distanceKm: haversineKm(LAT, LON, lat, lon) };
        }).filter(Boolean).sort((a: any, b: any) => a.distanceKm - b.distanceKm);
        setClinics(results as any);
      }).catch(() => {}).finally(() => setLoadingList(false));
  }, []);

  useEffect(() => {
    if (!loaded || !wrapperRef.current || mapRef.current) return;
    const L = (window as any).L;
    const map = L.map(wrapperRef.current, { zoomControl: true }).setView([LAT, LON], 15);
    mapRef.current = map;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(map);
    const pin = L.divIcon({ html: '<div style="width:14px;height:14px;background:#E91E8C;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>', iconSize:[14,14], iconAnchor:[7,7], className:'' });
    L.marker([LAT, LON], { icon: pin }).addTo(map).bindPopup('<b>📍 Thousand Lights, Chennai</b>');
  }, [loaded]);

  useEffect(() => {
    if (!loaded || !mapRef.current || clinics.length === 0) return;
    const L = (window as any).L;
    clinics.forEach(c => {
      const icon = L.divIcon({ html: `<div style="width:20px;height:20px;background:${c.type==='hospital'?'#E91E8C':'#4DB6AC'};border:2px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;box-shadow:0 2px 6px rgba(0,0,0,0.25)">${c.type==='hospital'?'🏥':c.type==='pharmacy'?'💊':'🩺'}</div>`, iconSize:[20,20], iconAnchor:[10,10], className:'' });
      L.marker([c.lat, c.lon], { icon }).addTo(mapRef.current).bindPopup(`<b>${c.name}</b><br><span style="color:#4DB6AC;text-transform:capitalize">${c.type}</span>${c.address?`<br><span style="font-size:11px">${c.address}</span>`:''}<br><span style="font-size:11px;color:#E91E8C">${c.distanceKm} km away</span>`);
    });
  }, [clinics, loaded]);

  // Pan to selected
  useEffect(() => {
    if (!mapRef.current || selectedId === null) return;
    const c = clinics.find(x => x.id === selectedId);
    if (c) mapRef.current.setView([c.lat, c.lon], 17);
  }, [selectedId]);

  useEffect(() => () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } }, []);

  const typeIcon = (t: string) => t === 'hospital' ? '🏥' : t === 'pharmacy' ? '💊' : '🩺';
  const typeColor = (t: string) => t === 'hospital' ? '#E91E8C' : t === 'pharmacy' ? '#4DB6AC' : '#9C27B0';

  return (
    <div className="mb-4">
      {/* Map */}
      <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: '16px', marginBottom: '0' }}>
        <div ref={wrapperRef} style={{ width: '100%', height: '240px', background: '#E0F2F1' }}>
          {!loaded && (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <span style={{ fontSize: '28px' }}>🗺️</span>
              <span style={{ color: 'var(--teal)', fontSize: '13px', fontWeight: 700 }}>Loading map...</span>
            </div>
          )}
        </div>
        <div style={{ padding: '8px 12px', backgroundColor: 'var(--teal-light)', fontSize: '12px', color: 'var(--teal)' }}>
          📍 Hospitals & clinics near Thousand Lights, Chennai
        </div>
      </div>

      {/* Hospital List */}
      <div style={{ marginTop: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <p style={{ fontWeight: 800, fontSize: '14px', color: 'var(--text)' }}>🏥 Nearby Facilities</p>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {loadingList ? '⏳ Loading...' : `${clinics.length} found`}
          </span>
        </div>

        {!loadingList && clinics.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', padding: '16px 0' }}>
            No facilities found nearby.
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {clinics.map(c => (
            <div
              key={c.id}
              onClick={() => setSelectedId(c.id === selectedId ? null : c.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '12px 14px', borderRadius: '12px', cursor: 'pointer',
                background: selectedId === c.id ? '#FFF0F5' : 'var(--white)',
                border: `1.5px solid ${selectedId === c.id ? 'var(--pink)' : '#EEEEEE'}`,
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'all 0.15s',
              }}
            >
              <div style={{ width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0, background: typeColor(c.type) + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '17px' }}>
                {typeIcon(c.type)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.name}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '3px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '10px', color: 'white', background: typeColor(c.type), padding: '1px 6px', borderRadius: '8px', textTransform: 'capitalize' }}>{c.type}</span>
                  {c.address && <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>📍 {c.address}</span>}
                </div>
              </div>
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
      </div>
    </div>
  );
};

// ── Main EmergencyFAB ─────────────────────────────────────────────────────────
export const EmergencyFAB: React.FC = () => {
  const { profileId, profile, showToast, getUserLocation } = useAppContext();
  const [open, setOpen] = useState(false);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [nearbyDrivers, setNearbyDrivers] = useState<AmbulanceDriver[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<AmbulanceAlert[]>([]);
  const [sosTriggered, setSosTriggered] = useState(false);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [sosLoading, setSosLoading] = useState(false);
  const [smsResult, setSmsResult] = useState<SmsAlertResponse | null>(null);
  const [sosCooldown, setSosCooldown] = useState(0);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (open && profileId) {
      api.get(`/emergency/${profileId}`).then(res => setContacts(res.data)).catch(console.error);
      api.get(`/ambulance/alerts/${profileId}`).then(res => setActiveAlerts(res.data)).catch(console.error);
      loadNearbyDrivers();
    }
  }, [open, profileId]);

  useEffect(() => () => { if (cooldownRef.current) clearInterval(cooldownRef.current); }, []);

  const startCooldown = () => {
    setSosCooldown(60);
    cooldownRef.current = setInterval(() => {
      setSosCooldown(prev => {
        if (prev <= 1) { clearInterval(cooldownRef.current!); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const loadNearbyDrivers = async () => {
    setLoadingDrivers(true);
    try {
      const loc = await getUserLocation();
      const res = await api.get(`/ambulance/nearby?lat=${loc.lat}&lon=${loc.lon}&radiusKm=2`);
      setNearbyDrivers(res.data);
    } catch {
      console.error('Could not load nearby drivers');
    } finally {
      setLoadingDrivers(false);
    }
  };

  // ── TRIGGER SOS: sends SMS to ASHA + contacts AND alerts ambulance drivers ──
  const handleSOS = async () => {
    if (sosLoading || sosCooldown > 0) return;
    setSosLoading(true);
    setSosTriggered(true);
    setSmsResult(null);
    showToast('🚨 SOS Triggered! Sending alerts...', 'error');

    let loc = { lat: 13.0827, lon: 80.2707 };
    try { loc = await getUserLocation(); } catch { /* use default */ }

    const locationLink = `https://maps.google.com/?q=${loc.lat},${loc.lon}`;
    const extraInfo = `Blood Group: ${profile?.bloodGroup || 'Unknown'}. Due Date: ${profile?.dueDate || 'Unknown'}.`;

    // Run SMS alert + ambulance alert in parallel
    const [smsRes, ambulanceRes] = await Promise.allSettled([
      // 1. SMS to ASHA worker + emergency contacts
      api.post('/sms-alert/send', {
        profileId,
        alertType: 'emergency',
        latitude: loc.lat,
        longitude: loc.lon,
        extraInfo,
      }),
      // 2. Alert nearby ambulance drivers
      api.post('/ambulance/alert', {
        profileId,
        latitude: loc.lat,
        longitude: loc.lon,
      }),
    ]);

    // Handle SMS result
    if (smsRes.status === 'fulfilled') {
      const data: SmsAlertResponse = smsRes.value.data;
      setSmsResult(data);
      if (data.devMode) {
        showToast(`📱 SMS logged (Dev mode). ${data.recipientsNotified}/${data.totalRecipients} recipients.`, 'success');
      } else if (data.recipientsNotified > 0) {
        showToast(`✅ SMS sent to ${data.recipientsNotified} recipient(s)!`, 'success');
      } else {
        showToast('⚠️ No SMS recipients found. Add ASHA phone in Profile.', 'error');
      }
    } else {
      // SMS failed — show why
      const errMsg = (smsRes.reason as any)?.response?.data?.error || 'SMS failed';
      showToast(`⚠️ ${errMsg}`, 'error');
    }

    // Handle ambulance result
    if (ambulanceRes.status === 'fulfilled') {
      const data = ambulanceRes.value.data;
      setActiveAlerts(prev => [...prev, ...(data.alerts || [])]);
      if (data.driversNotified > 0) {
        setTimeout(() => showToast(`🚑 ${data.driversNotified} ambulance driver(s) notified!`, 'success'), 800);
      }
    }

    // Copy SOS message to clipboard
    const msg = `🚨 EMERGENCY: ${profile?.name} needs urgent help. Blood Group: ${profile?.bloodGroup}. Due: ${profile?.dueDate}. Location: ${locationLink}`;
    navigator.clipboard.writeText(msg).catch(() => {});

    setTimeout(() => showToast('📋 SOS message copied to clipboard!', 'success'), 1600);

    setSosLoading(false);
    startCooldown();
  };

  const handleShareLocation = async () => {
    try {
      const loc = await getUserLocation();
      const link = `https://maps.google.com/?q=${loc.lat},${loc.lon}`;
      const msg = `🚨 EMERGENCY: ${profile?.name} needs urgent help. Blood Group: ${profile?.bloodGroup}. Due: ${profile?.dueDate}. Location: ${link}`;
      await navigator.clipboard.writeText(msg);
      showToast('Location copied to clipboard!', 'success');
    } catch {
      showToast('Could not get location', 'error');
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'accepted' || status === 'on_the_way') return 'var(--amber)';
    if (status === 'reached') return 'var(--green)';
    return 'var(--text-muted)';
  };

  const getStatusLabel = (status: string) => {
    if (status === 'pending') return '⏳ Waiting';
    if (status === 'accepted') return '✅ Accepted';
    if (status === 'on_the_way') return '🚑 On the way';
    if (status === 'reached') return '📍 Reached';
    return status;
  };

  const hasAshaPhone = !!(profile?.ashaPhone);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{
          position: 'fixed', bottom: '80px', right: '20px',
          width: '60px', height: '60px', borderRadius: '30px',
          backgroundColor: 'var(--red)', color: 'white',
          border: 'none', fontSize: '28px',
          boxShadow: '0 4px 12px rgba(239, 83, 80, 0.5)',
          cursor: 'pointer', zIndex: 90,
          animation: 'pulse 2s infinite',
        }}
      >🚨</button>

      {open && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'var(--bg)', zIndex: 1000,
          padding: '24px', overflowY: 'auto', maxWidth: '430px', margin: '0 auto',
        }}>
          <div className="flex justify-between items-center mb-4">
            <h1 style={{ color: 'var(--red)', fontSize: '24px' }}>🚨 Emergency</h1>
            <button className="btn btn-outline" onClick={() => setOpen(false)}>Close</button>
          </div>

          {/* ── MAIN SOS BUTTON ── */}
          <div className="card mb-4" style={{ backgroundColor: '#FFEBEE', border: '2px solid var(--red)', textAlign: 'center' }}>
            <h3 className="mb-1" style={{ color: 'var(--red)' }}>🆘 SOS Alert</h3>
            <p className="text-muted mb-3" style={{ fontSize: '12px', lineHeight: 1.5 }}>
              Sends SMS to ASHA worker &amp; emergency contacts, alerts ambulance drivers, and copies your location.
            </p>

            {/* ASHA phone warning */}
            {!hasAshaPhone && (
              <div style={{ background: '#FFF8E1', border: '1px solid var(--amber)', borderRadius: '10px', padding: '8px 12px', marginBottom: '12px', fontSize: '12px', color: '#7B5800' }}>
                ⚠️ No ASHA phone saved. Go to <strong>Health → ASHA tab</strong> to add it. SMS will still go to emergency contacts.
              </div>
            )}

            <button
              className="btn w-full"
              style={{
                backgroundColor: sosLoading ? '#999' : sosTriggered && sosCooldown > 0 ? 'var(--green)' : 'var(--red)',
                color: 'white', fontSize: '18px', padding: '16px', fontWeight: 800,
                animation: !sosLoading && sosCooldown === 0 ? 'pulse 2s infinite' : 'none',
                cursor: sosLoading || sosCooldown > 0 ? 'not-allowed' : 'pointer',
                fontFamily: 'var(--app-font)',
              }}
              onClick={handleSOS}
              disabled={sosLoading || sosCooldown > 0}
            >
              {sosLoading
                ? '⏳ Sending alerts...'
                : sosCooldown > 0
                ? `✅ SOS SENT — wait ${sosCooldown}s`
                : '🚨 TRIGGER SOS'}
            </button>

            {/* SMS delivery result shown inline after trigger */}
            {smsResult && (
              <div style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '10px', background: 'var(--bg)', textAlign: 'left', fontSize: '12px' }}>
                <p style={{ fontWeight: 700, marginBottom: '6px', color: smsResult.recipientsNotified > 0 ? 'var(--green)' : 'var(--amber)' }}>
                  📱 SMS: {smsResult.devMode ? '🔧 Dev mode — ' : ''}{smsResult.recipientsNotified}/{smsResult.totalRecipients} delivered
                </p>
                {smsResult.results.map((r, i) => (
                  <p key={i} style={{ color: r.success ? 'var(--green)' : 'var(--red)', margin: '2px 0' }}>
                    {r.success ? '✓' : '✗'} {r.phone}
                    {r.rateLimited ? ' (rate limited)' : r.error ? ` — ${r.error}` : ''}
                  </p>
                ))}
                {smsResult.devMode && (
                  <p style={{ color: 'var(--text-muted)', marginTop: '6px', fontSize: '11px' }}>
                    Configure Twilio in <code>backend/.env</code> to send real SMS.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Helplines */}
          <h3 className="mb-2">📞 Helplines</h3>
          <div className="flex gap-2 mb-4">
            <a href="tel:104" className="btn btn-outline flex-1 text-center" style={{ textDecoration: 'none', fontSize: '14px' }}>104 Health</a>
            <a href="tel:108" className="btn btn-outline flex-1 text-center" style={{ textDecoration: 'none', fontSize: '14px' }}>108 Ambulance</a>
            <a href="tel:1091" className="btn btn-outline flex-1 text-center" style={{ textDecoration: 'none', fontSize: '14px' }}>1091 Women</a>
          </div>

          {/* Share Location */}
          <div className="card mb-4">
            <h3 className="mb-2">📍 Share Location</h3>
            <button className="btn w-full" style={{ backgroundColor: 'var(--teal)', color: 'white' }} onClick={handleShareLocation}>
              COPY SOS MESSAGE
            </button>
          </div>

          {/* Ambulance Drivers Nearby */}
          <h3 className="mb-2">🚑 Ambulance Drivers Nearby</h3>
          <div className="mb-4">
            {loadingDrivers ? (
              <div className="card text-center text-muted" style={{ fontSize: '14px' }}>Loading nearby drivers...</div>
            ) : nearbyDrivers.length === 0 ? (
              <div className="card text-center text-muted" style={{ fontSize: '14px' }}>No drivers found within 2km</div>
            ) : (
              nearbyDrivers.map(driver => (
                <div key={driver.id} className="card mb-2 flex justify-between items-center">
                  <div>
                    <p style={{ fontWeight: 700 }}>{driver.name}</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{driver.vehicleNumber}</p>
                    <p style={{ fontSize: '12px', color: driver.isAvailable ? 'var(--green)' : 'var(--red)' }}>
                      {driver.isAvailable ? '✅ Available' : '❌ Busy'} · {driver.distanceKm} km
                    </p>
                  </div>
                  <a href={`tel:${driver.phone}`} className="btn" style={{ backgroundColor: 'var(--green)', color: 'white', textDecoration: 'none', padding: '8px 14px', fontSize: '13px' }}>
                    📞 Call
                  </a>
                </div>
              ))
            )}
          </div>

          {/* Live Status */}
          {activeAlerts.length > 0 && (
            <>
              <h3 className="mb-2">📡 Live Status</h3>
              <div className="mb-4">
                {activeAlerts.map(alert => (
                  <div key={alert.id} className="card mb-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <p style={{ fontWeight: 700 }}>{alert.driver?.name || 'Driver'}</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{alert.driver?.vehicleNumber}</p>
                      </div>
                      <span style={{
                        backgroundColor: getStatusColor(alert.status),
                        color: 'white', fontSize: '12px', fontWeight: 700,
                        padding: '4px 10px', borderRadius: '12px',
                      }}>
                        {getStatusLabel(alert.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Emergency Contacts */}
          <h3 className="mb-2">👥 Quick Dial Contacts</h3>
          {contacts.map(c => (
            <div key={c.id} className="card mb-2 flex justify-between items-center">
              <div>
                <p style={{ fontWeight: 700 }}>{c.name}</p>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', backgroundColor: 'var(--teal-light)', padding: '2px 8px', borderRadius: '10px' }}>{c.role}</span>
                <p style={{ fontSize: '14px', marginTop: '4px' }}>{c.phone}</p>
              </div>
              <div className="flex gap-2">
                <a href={`tel:${c.phone}`} className="btn" style={{ backgroundColor: 'var(--green)', color: 'white', textDecoration: 'none', padding: '8px 12px', fontSize: '13px' }}>📞</a>
                <a href={`https://wa.me/${c.phone.replace(/\D/g, '')}`} className="btn" style={{ backgroundColor: '#25D366', color: 'white', textDecoration: 'none', padding: '8px 12px', fontSize: '13px' }}>💬</a>
              </div>
            </div>
          ))}
          {contacts.length === 0 && <p className="text-muted text-center p-4">No emergency contacts saved.</p>}

          {/* Nearby Hospitals Map + List */}
          <h3 className="mb-2 mt-4">🏥 Nearby Hospitals</h3>
          <EmergencyMap />
        </div>
      )}
    </>
  );
};
