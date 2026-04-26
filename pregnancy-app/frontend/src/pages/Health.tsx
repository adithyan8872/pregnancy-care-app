import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import api from '../utils/api';
import { ScheduleItem } from '../types';

export const Health: React.FC = () => {
  const { t } = useAppContext();
  const [subTab, setSubTab] = useState<'diet' | 'exercise' | 'schedule' | 'asha'>('diet');
  const { profileId } = useAppContext();

  const tabs: { id: typeof subTab; label: string }[] = [
    { id: 'diet', label: t('diet') },
    { id: 'exercise', label: t('exercise') },
    { id: 'schedule', label: t('schedule') },
    { id: 'asha', label: 'ASHA' },
  ];

  return (
    <div className="p-4" style={{ paddingBottom: '100px' }}>
      <h1 className="mb-4 hero-heading" style={{ fontSize: '28px' }}>{t('health')}</h1>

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

      {subTab === 'diet' && <DietTab profileId={profileId} />}
      {subTab === 'exercise' && <ExerciseTab />}
      {subTab === 'schedule' && <ScheduleTab profileId={profileId} />}
      {subTab === 'asha' && <AshaTab profileId={profileId} />}
    </div>
  );
};

const DietTab: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { showToast, t } = useAppContext();
  const [summary, setSummary] = useState({ totals: { ironMg: 0, calciumMg: 0, folateMcg: 0 }, goals: { ironMg: 27, calciumMg: 1000, folateMcg: 600 } });

  useEffect(() => {
    api.get(`/diet/${profileId}/today/summary`).then(res => setSummary(res.data)).catch(console.error);
  }, [profileId]);

  const logDemoFood = async () => {
    try {
      await api.post(`/diet/${profileId}`, { meal: 'Lunch', foods: ['Spinach', 'Dal'], ironMg: 5, calciumMg: 150, folateMcg: 100 });
      const res = await api.get(`/diet/${profileId}/today/summary`);
      setSummary(res.data);
      showToast(t('foodLoggedSuccess'), 'success');
    } catch {
      showToast(t('foodLogFailed'), 'error');
    }
  };

  const renderBar = (label: string, current: number, max: number, color: string, unit: string) => {
    const percent = Math.min(100, (current / max) * 100);
    return (
      <div className="mb-3">
        <div className="flex justify-between mb-2" style={{ fontSize: '13px' }}>
          <span style={{ fontWeight: 700 }}>{label}</span>
          <span className="text-muted">{current} / {max} {unit}</span>
        </div>
        <div style={{ height: '8px', backgroundColor: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ width: `${percent}%`, height: '100%', backgroundColor: color, transition: 'width 0.5s ease-out', borderRadius: '4px' }} />
        </div>
      </div>
    );
  };

  const ironFoods = [
    { name: 'Spinach', qty: '1 cup 🥬', iron: '6.4mg' },
    { name: 'Ragi', qty: '2 servings 🌾', iron: '3.9mg' },
    { name: 'Jaggery', qty: '1 tbsp 🍯', iron: '2.7mg' },
    { name: 'Dates', qty: '5 pieces 🌴', iron: '1.5mg' },
    { name: 'Drumstick Leaves', qty: '½ cup 🌿', iron: '7mg' },
    { name: 'Pomegranate', qty: '1 medium 🍎', iron: '0.9mg' },
  ];

  return (
    <div>
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg, var(--red), var(--amber))', color: 'white' }}>
        <h2 className="mb-2">🩸 {t('antiAnemiaPlan')}</h2>
        <p style={{ fontSize: '13px', marginBottom: '16px' }}>{t('ironRichFoods')}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {ironFoods.map(f => (
            <div key={f.name} className="flex justify-between items-center" style={{ backgroundColor: 'rgba(255,255,255,0.15)', padding: '8px 12px', borderRadius: '12px' }}>
              <span style={{ fontWeight: 700, fontSize: '14px' }}>{f.name}</span>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '12px', opacity: 0.9 }}>{f.qty}</p>
                <p style={{ fontSize: '11px', opacity: 0.8 }}>Iron: {f.iron}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card mb-6">
        <h3 className="mb-4">{t('todaysNutrition')}</h3>
        {renderBar('Iron', summary.totals.ironMg, summary.goals.ironMg, 'var(--red)', 'mg')}
        {renderBar('Calcium', summary.totals.calciumMg, summary.goals.calciumMg, 'var(--teal)', 'mg')}
        {renderBar('Folate', summary.totals.folateMcg, summary.goals.folateMcg, 'var(--green)', 'mcg')}
        <button className="btn btn-outline w-full mt-4" onClick={logDemoFood}>{t('logDemoFood')}</button>
      </div>

      <div className="card">
        <h3 className="mb-4">{t('recommendedMealPlan')}</h3>
        {[
          { meal: 'Breakfast', items: 'Ragi porridge + banana + milk' },
          { meal: 'Mid-morning', items: 'Dates + almonds' },
          { meal: 'Lunch', items: 'Dal + rice + spinach sabzi + curd' },
          { meal: 'Evening', items: 'Pomegranate juice + roasted chana' },
          { meal: 'Dinner', items: 'Roti + paneer/chicken curry + salad' },
        ].map(m => (
          <div key={m.meal} className="flex gap-3 mb-3 items-start">
            <div style={{ backgroundColor: 'var(--pink-light)', color: 'var(--pink-dark)', padding: '4px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: 700, flexShrink: 0 }}>{m.meal}</div>
            <p style={{ fontSize: '14px', lineHeight: 1.5 }}>{m.items}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const EXERCISES = [
  {
    trimester: 1,
    color: 'var(--teal)',
    items: [
      { name: 'Walking', duration: '20 min/day', benefits: 'Boosts circulation, reduces fatigue', safety: 'Safe for all. Wear supportive shoes.' },
      { name: 'Prenatal Yoga', duration: '30 min, 3x/week', benefits: 'Reduces stress, improves flexibility', safety: 'Avoid deep twists and inversions.' },
      { name: 'Kegel Exercises', duration: '10 reps, 3x/day', benefits: 'Strengthens pelvic floor, prevents leakage', safety: 'Always safe. Can be done anywhere.' },
      { name: 'Pelvic Tilts', duration: '10 reps, 2x/day', benefits: 'Relieves back pain', safety: 'Stop if you feel pain.' },
    ],
  },
  {
    trimester: 2,
    color: 'var(--amber)',
    items: [
      { name: 'Swimming', duration: '30 min, 3x/week', benefits: 'Full body workout, reduces swelling', safety: 'Avoid diving. Use pool with clean water.' },
      { name: 'Stationary Cycling', duration: '20 min/day', benefits: 'Cardio without joint stress', safety: 'Keep resistance low. Stay hydrated.' },
      { name: 'Prenatal Pilates', duration: '30 min, 2x/week', benefits: 'Core strength, posture improvement', safety: 'Avoid exercises on your back after 20 weeks.' },
      { name: 'Modified Squats', duration: '10 reps, 2 sets', benefits: 'Strengthens legs, prepares for labor', safety: 'Hold a chair for balance.' },
    ],
  },
  {
    trimester: 3,
    color: 'var(--pink)',
    items: [
      { name: 'Walking', duration: '15 min/day', benefits: 'Maintains fitness, aids baby positioning', safety: 'Walk slowly. Rest if tired.' },
      { name: 'Gentle Stretching', duration: '15 min/day', benefits: 'Reduces muscle tension', safety: 'Never stretch to the point of pain.' },
      { name: 'Breathing Exercises', duration: '10 min, 2x/day', benefits: 'Prepares for labor, reduces anxiety', safety: 'Always safe.' },
      { name: 'Birth Ball Exercises', duration: '20 min/day', benefits: 'Relieves back pain, helps baby engage', safety: 'Ensure ball is properly inflated.' },
    ],
  },
];

const ExerciseTab: React.FC = () => {
  const { t } = useAppContext();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div>
      <h2 className="mb-4">{t('safeExercises')}</h2>
      {EXERCISES.map(group => (
        <div key={group.trimester} className="card mb-4" style={{ borderLeft: `4px solid ${group.color}` }}>
          <h3 className="mb-3" style={{ color: group.color }}>{t('trimester')} {group.trimester}</h3>
          {group.items.map(ex => (
            <div key={ex.name} style={{ marginBottom: '8px' }}>
              <div className="flex justify-between items-center" style={{ cursor: 'pointer', padding: '8px', backgroundColor: '#fafafa', borderRadius: '8px' }} onClick={() => setExpanded(expanded === ex.name ? null : ex.name)}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '14px' }}>{ex.name}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>⏱ {ex.duration}</p>
                </div>
                <span style={{ color: 'var(--text-muted)' }}>{expanded === ex.name ? '▲' : '▼'}</span>
              </div>
              {expanded === ex.name && (
                <div style={{ padding: '10px 12px', backgroundColor: '#f5f5f5', borderRadius: '0 0 8px 8px', fontSize: '13px' }}>
                  <p className="mb-2"><span style={{ fontWeight: 700, color: 'var(--green)' }}>✅ {t('benefits')}:</span> {ex.benefits}</p>
                  <p><span style={{ fontWeight: 700, color: 'var(--amber)' }}>⚠️ {t('safety')}:</span> {ex.safety}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

const ScheduleTab: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { showToast, t } = useAppContext();
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);

  useEffect(() => {
    api.get(`/schedule/${profileId}`).then(res => setSchedule(res.data)).catch(console.error);
  }, [profileId]);

  const handleToggle = async (id: string, current: boolean) => {
    try {
      const res = await api.patch(`/schedule/${profileId}/${id}`, { completed: !current });
      setSchedule(schedule.map(s => s.id === id ? res.data : s));
      showToast(current ? t('markedIncomplete') : t('markedComplete'), 'success');
    } catch { console.error('Toggle failed'); }
  };

  const handleDateChange = async (id: string, date: string) => {
    try {
      const res = await api.patch(`/schedule/${profileId}/${id}`, { appointmentDate: date });
      setSchedule(schedule.map(s => s.id === id ? res.data : s));
    } catch { console.error('Date change failed'); }
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', left: '20px', top: 0, bottom: 0, width: '2px', backgroundColor: 'var(--pink-light)', zIndex: 0 }} />
      {schedule.map(item => (
        <div key={item.id} className="card mb-4" style={{ position: 'relative', zIndex: 1, marginLeft: '40px' }}>
          <div style={{
            position: 'absolute', left: '-30px', top: '16px', width: '20px', height: '20px',
            borderRadius: '10px', backgroundColor: item.completed ? 'var(--green)' : 'var(--pink)',
            border: '4px solid var(--bg)',
          }} />
          <div className="flex justify-between items-start mb-2">
            <h3 style={{ textDecoration: item.completed ? 'line-through' : 'none', color: item.completed ? 'var(--text-muted)' : 'var(--text)', fontSize: '15px' }}>
              {t('week')} {item.week}: {item.title}
            </h3>
            <input type="checkbox" checked={item.completed} onChange={() => handleToggle(item.id, item.completed)} style={{ width: '20px', height: '20px', cursor: 'pointer' }} />
          </div>
          <p className="text-muted mb-3" style={{ fontSize: '13px' }}>{item.description}</p>
          <input type="date" className="input-field" style={{ marginBottom: 0, padding: '8px', fontSize: '14px' }}
            value={item.appointmentDate || ''} onChange={e => handleDateChange(item.id, e.target.value)} />
        </div>
      ))}
    </div>
  );
};

const AshaTab: React.FC<{ profileId: string }> = ({ profileId }) => {
  const { profile, setProfile, showToast, t } = useAppContext();
  const [ashaName, setAshaName] = useState(profile?.ashaName || '');
  const [ashaPhone, setAshaPhone] = useState(profile?.ashaPhone || '');
  const [saving, setSaving] = useState(false);

  // Sync local state when profile loads from context
  useEffect(() => {
    if (profile) {
      setAshaName(profile.ashaName || '');
      setAshaPhone(profile.ashaPhone || '');
    }
  }, [profile]);

  const handleSave = async () => {
    if (!profileId) {
      showToast('Profile not found. Please restart the app.', 'error');
      return;
    }
    setSaving(true);
    try {
      // Build the update payload — merge with cached profile so no fields are lost
      const cached = (() => { try { return JSON.parse(localStorage.getItem('pregnancyProfile') || 'null'); } catch { return null; } })();
      const base = profile || cached || {};
      const res = await api.put(`/profile/${profileId}`, { ...base, ashaName, ashaPhone });
      setProfile(res.data);
      showToast(t('saveAshaDetails') + ' ✅', 'success');
    } catch (err: any) {
      // Backend may be down — save locally so data isn't lost
      const cached = (() => { try { return JSON.parse(localStorage.getItem('pregnancyProfile') || 'null'); } catch { return null; } })();
      if (cached) {
        const updated = { ...cached, ashaName, ashaPhone };
        localStorage.setItem('pregnancyProfile', JSON.stringify(updated));
        setProfile(updated);
        showToast('Saved locally ✅ (backend offline)', 'success');
      } else {
        showToast('Failed to save. Please try again.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg, var(--teal-light), var(--lavender-light))' }}>
        <div style={{ fontSize: '48px', textAlign: 'center', marginBottom: '12px' }}>👩‍⚕️</div>
        <h2 className="text-center mb-2">{t('ashaWorker')}</h2>
        <p className="text-muted text-center" style={{ fontSize: '13px' }}>
          ASHA (Accredited Social Health Activist) workers provide free maternal health support at your doorstep.
        </p>
      </div>
      <div className="card mb-4">
        <h3 className="mb-4">{t('ashaContactDetails')}</h3>
        <label className="text-muted" style={{ fontSize: '12px' }}>{t('ashaWorkerName')}</label>
        <input type="text" className="input-field" placeholder={t('ashaWorkerName')} value={ashaName} onChange={e => setAshaName(e.target.value)} />
        <label className="text-muted" style={{ fontSize: '12px' }}>{t('phoneNumber')}</label>
        <input type="tel" className="input-field" placeholder="+91 XXXXX XXXXX" value={ashaPhone} onChange={e => setAshaPhone(e.target.value)} />
        <button className="btn btn-primary w-full" onClick={handleSave} disabled={saving}>
          {saving ? t('saving') : t('saveAshaDetails')}
        </button>
      </div>
      {ashaPhone && (
        <div className="card mb-4">
          <h3 className="mb-3">{t('contactAshaWorker')} {ashaName || t('asha')}</h3>
          <div className="flex gap-3">
            <a href={`tel:${ashaPhone}`} className="btn flex-1 text-center" style={{ backgroundColor: 'var(--teal)', color: 'white', textDecoration: 'none' }}>
              📞 {t('callAsha')}
            </a>
            <a href={`https://wa.me/${ashaPhone.replace(/\D/g, '')}`} className="btn flex-1 text-center" style={{ backgroundColor: '#25D366', color: 'white', textDecoration: 'none' }}>
              💬 {t('whatsapp')}
            </a>
          </div>
        </div>
      )}
      <div className="card" style={{ backgroundColor: '#E8F5E9' }}>
        <h3 className="mb-3" style={{ color: '#2E7D32' }}>{t('whatAshaDo')}</h3>
        {[
          '🏠 Home visits during pregnancy',
          '💊 Distribute iron & folic acid tablets',
          '🏥 Accompany to antenatal checkups',
          '👶 Support during delivery',
          '🍼 Breastfeeding counseling',
          '💉 Immunization reminders',
        ].map(item => (
          <p key={item} style={{ fontSize: '14px', marginBottom: '8px' }}>{item}</p>
        ))}
      </div>
    </div>
  );
};
