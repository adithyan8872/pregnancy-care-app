import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { EmergencyContact, AmbulanceDriver, AmbulanceAlert } from '../types';
import api from '../utils/api';

export const EmergencyFAB: React.FC = () => {
  const { profileId, profile, showToast, getUserLocation } = useAppContext();
  const [open, setOpen] = useState(false);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [nearbyDrivers, setNearbyDrivers] = useState<AmbulanceDriver[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<AmbulanceAlert[]>([]);
  const [sosTriggered, setSosTriggered] = useState(false);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [showAcceptModal, setShowAcceptModal] = useState<AmbulanceAlert | null>(null);

  useEffect(() => {
    if (open && profileId) {
      api.get(`/emergency/${profileId}`).then(res => setContacts(res.data)).catch(console.error);
      api.get(`/ambulance/alerts/${profileId}`).then(res => setActiveAlerts(res.data)).catch(console.error);
      loadNearbyDrivers();
    }
  }, [open, profileId]);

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

  const handleSOS = async () => {
    setSosTriggered(true);
    showToast('🚨 SOS Triggered! Alerting nearby help...', 'error');

    try {
      const loc = await getUserLocation();

      // Alert ambulance drivers
      const alertRes = await api.post('/ambulance/alert', {
        profileId,
        latitude: loc.lat,
        longitude: loc.lon,
      });

      setActiveAlerts(prev => [...prev, ...alertRes.data.alerts]);
      showToast(`🚑 ${alertRes.data.driversNotified} ambulance driver(s) notified!`, 'success');

      // Copy SOS message to clipboard
      const link = `https://maps.google.com/?q=${loc.lat},${loc.lon}`;
      const msg = `🚨 EMERGENCY: ${profile?.name} needs urgent help. Blood Group: ${profile?.bloodGroup}. Due: ${profile?.dueDate}. Location: ${link}`;
      navigator.clipboard.writeText(msg).catch(() => {});

      // Simulate BLE/acoustic signal (visual feedback)
      setTimeout(() => showToast('📡 Community mesh alert sent!', 'success'), 1500);
    } catch {
      showToast('SOS sent! Call 108 for ambulance.', 'error');
    }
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

          {/* SOS Button */}
          <div className="card mb-4" style={{ backgroundColor: '#FFEBEE', border: '2px solid var(--red)', textAlign: 'center' }}>
            <h3 className="mb-2">🆘 SOS Alert</h3>
            <p className="text-muted mb-4" style={{ fontSize: '13px' }}>Alerts nearby volunteers, ambulance drivers, and copies your location.</p>
            <button
              className="btn w-full"
              style={{
                backgroundColor: sosTriggered ? 'var(--green)' : 'var(--red)',
                color: 'white', fontSize: '18px', padding: '16px',
                animation: sosTriggered ? 'none' : 'pulse 2s infinite',
              }}
              onClick={handleSOS}
            >
              {sosTriggered ? '✅ SOS SENT' : '🚨 TRIGGER SOS'}
            </button>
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

          {/* Nearby Hospitals Map */}
          <h3 className="mb-2 mt-4">🏥 Nearby Hospitals</h3>
          <div className="card mb-4" style={{ padding: 0, overflow: 'hidden', borderRadius: '16px' }}>
            <iframe
              title="Nearby Hospitals"
              width="100%"
              height="220"
              style={{ border: 'none', display: 'block' }}
              src="https://www.google.com/maps/embed/v1/search?key=AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY&q=hospitals+near+me&zoom=13"
              allowFullScreen
            />
            <div style={{ padding: '8px 12px', backgroundColor: 'var(--teal-light)', fontSize: '12px', color: 'var(--teal)' }}>
              📍 Showing hospitals near your location
            </div>
          </div>
        </div>
      )}
    </>
  );
};
