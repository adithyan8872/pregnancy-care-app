import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Profile() {
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    blood_group: '',
    lmp_date: '',
    due_date: '',
    gravida: '',
    para: '',
    asha_worker_phone: ''
  });

  useEffect(() => {
    api.get('/profile').then(res => {
      if (res.data) {
        setProfile({
          ...res.data,
          asha_worker_phone: res.data.asha_worker_phone || ''
        });
      }
    }).catch(console.error);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    api.post('/profile', {
        ...profile,
        age: parseInt(profile.age as string) || 0,
        gravida: parseInt(profile.gravida as string) || 0,
        para: parseInt(profile.para as string) || 0
    }).then(() => alert('Profile saved!'))
      .catch(console.error);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-100">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input name="name" value={profile.name} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input type="number" name="age" value={profile.age} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
              <select name="blood_group" value={profile.blood_group} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500">
                 <option value="">Select</option>
                 <option value="A+">A+</option><option value="A-">A-</option>
                 <option value="B+">B+</option><option value="B-">B-</option>
                 <option value="O+">O+</option><option value="O-">O-</option>
                 <option value="AB+">AB+</option><option value="AB-">AB-</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">LMP</label>
              <input type="date" name="lmp_date" value={profile.lmp_date} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date (EDD)</label>
              <input type="date" name="due_date" value={profile.due_date} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gravida</label>
              <input type="number" name="gravida" value={profile.gravida} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" placeholder="Number of pregnancies" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Para</label>
              <input type="number" name="para" value={profile.para} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" placeholder="Number of viable births" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ASHA Worker Phone (For SOS Alerts)</label>
            <input type="tel" name="asha_worker_phone" value={profile.asha_worker_phone} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" placeholder="e.g., 9876543210" required />
          </div>
          
          <button type="submit" className="w-full bg-pink-500 text-white p-3 rounded-xl font-medium hover:bg-pink-600 transition-colors mt-4">
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
