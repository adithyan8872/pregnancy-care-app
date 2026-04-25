import React, { useState } from 'react';
import api from '../api';

export default function Tracker() {
  const [kickCount, setKickCount] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [duration, setDuration] = useState(0);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bmi, setBmi] = useState<number | null>(null);

  const logKick = () => {
    setKickCount(c => c + 1);
    api.post('/kicks', { user_id: 1, count: 1 }).catch(console.error);
  };

  const calculateBMI = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weight);
    const h = parseFloat(height) / 100; // cm to m
    if (w && h) {
      const b = w / (h * h);
      setBmi(b);
      api.post('/weight', { user_id: 1, weight: w, date: new Date().toISOString() }).catch(console.error);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Trackers</h2>
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-100 flex flex-col items-center">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Kick Counter</h3>
        <div className="text-4xl font-bold text-pink-500 mb-4">{kickCount}</div>
        <button onClick={logKick} className="w-32 h-32 rounded-full bg-pink-100 text-pink-600 border-4 border-pink-200 text-xl font-bold hover:bg-pink-200 transition-colors shadow-inner">
          Kick!
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-100">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Contraction Timer</h3>
        <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
           <span className="font-mono text-xl">{duration}s</span>
           <button onClick={() => setTimerRunning(!timerRunning)} className={`px-6 py-2 rounded-lg text-white font-medium ${timerRunning ? 'bg-red-500' : 'bg-teal-500'}`}>
              {timerRunning ? 'Stop' : 'Start'}
           </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-100">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">BMI Calculator</h3>
        <form onSubmit={calculateBMI} className="space-y-4">
          <div className="flex gap-4">
            <input type="number" placeholder="Weight (kg)" value={weight} onChange={e => setWeight(e.target.value)} className="flex-1 p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" required />
            <input type="number" placeholder="Height (cm)" value={height} onChange={e => setHeight(e.target.value)} className="flex-1 p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" required />
          </div>
          <button type="submit" className="w-full bg-pink-500 text-white p-3 rounded-xl font-medium hover:bg-pink-600 transition-colors">Calculate & Save</button>
        </form>
        {bmi && (
          <div className="mt-4 p-4 bg-pink-50 rounded-xl text-center">
             <span className="text-sm text-gray-600">Your BMI</span>
             <div className="text-2xl font-bold text-pink-600">{bmi.toFixed(1)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
