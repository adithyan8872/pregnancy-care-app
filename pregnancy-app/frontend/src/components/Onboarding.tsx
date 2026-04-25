import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import api from '../utils/api';

export const Onboarding: React.FC = () => {
  const { setProfileId, setProfile, setLanguage, setApiKey } = useAppContext();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '', age: '', lmpDate: '', bloodGroup: 'O+', gravida: 1, language: 'en', emerName: '', emerPhone: '', apiKey: ''
  });

  const handleNext = () => setStep(s => s + 1);
  
  const handleComplete = async () => {
    setLoading(true);
    try {
      const res = await api.post('/profile', {
        name: formData.name,
        age: parseInt(formData.age),
        lmpDate: formData.lmpDate,
        bloodGroup: formData.bloodGroup,
        gravida: formData.gravida,
        language: formData.language,
      });
      const profile = res.data;
      
      if (formData.emerName && formData.emerPhone) {
        await api.post(`/emergency/${profile.profileId}`, {
          name: formData.emerName,
          phone: formData.emerPhone,
          role: 'relative'
        });
      }
      
      setLanguage(formData.language as 'en' | 'hi');
      if (formData.apiKey) setApiKey(formData.apiKey);
      
      setProfile(profile);
      setProfileId(profile.profileId);
    } catch (err) {
      console.error(err);
      alert('Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'var(--bg)', zIndex: 1000,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px'
    }}>
      <div className="card w-full text-center" style={{ maxWidth: '360px' }}>
        {step === 1 && (
          <>
            <h1 style={{ color: 'var(--pink-dark)', fontSize: '32px', marginBottom: '16px' }}>MamaCare 🤰</h1>
            <p className="mb-4 text-muted">Your caring pregnancy companion.</p>
            <button className="btn btn-primary w-full" onClick={handleNext}>Get Started</button>
          </>
        )}
        {step === 2 && (
          <>
            <h2 className="mb-4">Personal Details</h2>
            <input type="text" className="input-field" placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            <input type="number" className="input-field" placeholder="Age" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} />
            <button className="btn btn-primary w-full" onClick={handleNext} disabled={!formData.name || !formData.age}>Next</button>
          </>
        )}
        {step === 3 && (
          <>
            <h2 className="mb-4">Medical Details</h2>
            <label style={{ display: 'block', textAlign: 'left', marginBottom: '4px' }}>Last Menstrual Period (LMP)</label>
            <input type="date" className="input-field" value={formData.lmpDate} onChange={e => setFormData({...formData, lmpDate: e.target.value})} />
            <select className="input-field" value={formData.bloodGroup} onChange={e => setFormData({...formData, bloodGroup: e.target.value})}>
              <option value="A+">A+</option><option value="A-">A-</option>
              <option value="B+">B+</option><option value="B-">B-</option>
              <option value="O+">O+</option><option value="O-">O-</option>
              <option value="AB+">AB+</option><option value="AB-">AB-</option>
            </select>
            <button className="btn btn-primary w-full" onClick={handleNext} disabled={!formData.lmpDate}>Next</button>
          </>
        )}
        {step === 4 && (
          <>
            <h2 className="mb-4">Pregnancy Info</h2>
            <label style={{ display: 'block', textAlign: 'left', marginBottom: '4px' }}>Number of pregnancies (Gravida)</label>
            <input type="number" className="input-field" value={formData.gravida} onChange={e => setFormData({...formData, gravida: parseInt(e.target.value)})} min="1" />
            <select className="input-field" value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})}>
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>
            <button className="btn btn-primary w-full" onClick={handleNext}>Next</button>
          </>
        )}
        {step === 5 && (
          <>
            <h2 className="mb-4">Setup Complete</h2>
            <p className="mb-4 text-muted" style={{ fontSize: '14px' }}>Optional: Add Emergency Contact & AI Key</p>
            <input type="text" className="input-field" placeholder="Emergency Contact Name" value={formData.emerName} onChange={e => setFormData({...formData, emerName: e.target.value})} />
            <input type="tel" className="input-field" placeholder="Emergency Contact Phone" value={formData.emerPhone} onChange={e => setFormData({...formData, emerPhone: e.target.value})} />
            <input type="password" className="input-field" placeholder="Anthropic API Key (Optional)" value={formData.apiKey} onChange={e => setFormData({...formData, apiKey: e.target.value})} />
            <button className="btn btn-primary w-full" onClick={handleComplete} disabled={loading}>{loading ? 'Saving...' : 'Finish'}</button>
          </>
        )}
      </div>
    </div>
  );
};
