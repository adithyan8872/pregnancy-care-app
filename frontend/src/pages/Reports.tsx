import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import api from '../api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function Reports() {
  const [fhrData, setFhrData] = useState<any[]>([]);
  const [bpmInput, setBpmInput] = useState('');

  useEffect(() => {
    fetchFHR();
  }, []);

  const fetchFHR = () => {
    api.get('/fhr').then(res => {
      setFhrData(res.data.reverse()); // chronological order
    }).catch(console.error);
  };

  const addFHR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bpmInput) return;
    api.post('/fhr', { user_id: 1, bpm: parseInt(bpmInput) }).then(() => {
      setBpmInput('');
      fetchFHR();
    }).catch(console.error);
  };

  const chartData = {
    labels: fhrData.map(d => new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
    datasets: [
      {
        label: 'Fetal Heart Rate (BPM)',
        data: fhrData.map(d => d.bpm),
        borderColor: 'rgb(236, 72, 153)', // pink-500
        backgroundColor: 'rgba(236, 72, 153, 0.5)',
        tension: 0.3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
    },
    scales: {
      y: { min: 100, max: 200 }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Reports</h2>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-pink-100">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Log Fetal Heart Rate</h3>
        <form onSubmit={addFHR} className="flex gap-4">
          <input 
            type="number" 
            placeholder="BPM (e.g., 140)" 
            value={bpmInput} 
            onChange={e => setBpmInput(e.target.value)} 
            className="flex-1 p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-pink-500" 
            required 
          />
          <button type="submit" className="bg-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-pink-600 transition-colors">
            Add
          </button>
        </form>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">FHR Trend</h3>
        {fhrData.length > 0 ? (
          <Line data={chartData} options={chartOptions} />
        ) : (
          <p className="text-gray-500 text-sm text-center py-10">No FHR data logged yet.</p>
        )}
      </div>
    </div>
  );
}
