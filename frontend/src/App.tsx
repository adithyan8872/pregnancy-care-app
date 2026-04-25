import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home as HomeIcon, Activity, Heart, BarChart2, User, Phone, MessageCircle } from 'lucide-react';

import Home from './pages/Home';
import Tracker from './pages/Tracker';
import Health from './pages/Health';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Emergency from './pages/Emergency';
import Chatbot from './pages/Chatbot';

function Navigation() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 w-full bg-white border-t border-pink-100 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center h-16">
        <Link to="/" className={`flex flex-col items-center ${isActive('/') ? 'text-pink-500' : 'text-gray-400'}`}>
          <HomeIcon size={24} />
          <span className="text-xs mt-1">Home</span>
        </Link>
        <Link to="/tracker" className={`flex flex-col items-center ${isActive('/tracker') ? 'text-pink-500' : 'text-gray-400'}`}>
          <Activity size={24} />
          <span className="text-xs mt-1">Tracker</span>
        </Link>
        <Link to="/health" className={`flex flex-col items-center ${isActive('/health') ? 'text-pink-500' : 'text-gray-400'}`}>
          <Heart size={24} />
          <span className="text-xs mt-1">Health</span>
        </Link>
        <Link to="/reports" className={`flex flex-col items-center ${isActive('/reports') ? 'text-pink-500' : 'text-gray-400'}`}>
          <BarChart2 size={24} />
          <span className="text-xs mt-1">Reports</span>
        </Link>
        <Link to="/profile" className={`flex flex-col items-center ${isActive('/profile') ? 'text-pink-500' : 'text-gray-400'}`}>
          <User size={24} />
          <span className="text-xs mt-1">Profile</span>
        </Link>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-pink-50 pb-20 font-sans">
        <header className="bg-white p-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
          <h1 className="text-xl font-bold text-pink-600">PregnancyCare</h1>
          <div className="flex gap-4">
             <Link to="/chatbot" className="text-pink-500"><MessageCircle size={24} /></Link>
             <Link to="/emergency" className="text-red-500"><Phone size={24} /></Link>
          </div>
        </header>
        <main className="p-4 max-w-md mx-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tracker" element={<Tracker />} />
            <Route path="/health" element={<Health />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/emergency" element={<Emergency />} />
            <Route path="/chatbot" element={<Chatbot />} />
          </Routes>
        </main>
        <Navigation />
      </div>
    </Router>
  );
}

export default App;
