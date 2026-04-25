import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Home() {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    api.get('/profile').then(res => setProfile(res.data)).catch(console.error);
  }, []);

  // Mock calculation
  const week = 24;
  const babySize = "Papaya";

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-100">
        <h2 className="text-2xl font-bold text-gray-800">Hello, {profile?.name || 'Mom'}! 👋</h2>
        <p className="text-gray-500 mt-1">Here is your daily update.</p>
      </div>

      <div className="bg-gradient-to-br from-pink-500 to-lavender-500 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-lg font-semibold opacity-90">Week {week}</h3>
          <p className="text-3xl font-bold mt-2">You're doing great!</p>
          <p className="mt-4 opacity-90">Baby is the size of a {babySize} 🍈</p>
        </div>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100 flex flex-col items-center justify-center">
           <div className="w-16 h-16 rounded-full border-4 border-teal-500 flex items-center justify-center mb-2">
              <span className="font-bold text-teal-600">60%</span>
           </div>
           <span className="text-sm text-gray-600 font-medium">Pregnancy Progress</span>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100 flex flex-col justify-center gap-2">
           <button className="bg-pink-50 text-pink-600 p-2 rounded-lg text-sm font-medium hover:bg-pink-100 transition-colors">Log Kick</button>
           <button className="bg-lavender-100 text-lavender-500 p-2 rounded-lg text-sm font-medium hover:bg-lavender-200 transition-colors">Log Water</button>
        </div>
      </div>
    </div>
  );
}
