import React from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { Onboarding } from './components/Onboarding';
import { BottomNav } from './components/BottomNav';
import { EmergencyFAB } from './components/EmergencyFAB';
import { Toast } from './components/Toast';
import { Home } from './pages/Home';
import { Tracker } from './pages/Tracker';
import { Health } from './pages/Health';
import { Reports } from './pages/Reports';
import { ProfilePage } from './pages/ProfilePage';
import { Settings } from './pages/Settings';

const AppContent: React.FC = () => {
  const { profileId, activeTab } = useAppContext();
  if (!profileId) return <Onboarding />;
  return (
    <>
      <div style={{ minHeight: '100vh' }}>
        {activeTab === 'home'    && <Home />}
        {activeTab === 'tracker' && <Tracker />}
        {activeTab === 'health'  && <Health />}
        {activeTab === 'reports' && <Reports />}
        {activeTab === 'profile' && <ProfilePage />}
      </div>
      <EmergencyFAB />
      <BottomNav />
      <Toast />
      {/* Settings rendered as overlay when needed — accessed from Profile */}
      <Settings />
    </>
  );
};

const App: React.FC = () => (
  <AppProvider>
    <AppContent />
  </AppProvider>
);

export default App;
