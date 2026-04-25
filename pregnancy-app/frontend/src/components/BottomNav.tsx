import React from 'react';
import { useAppContext } from '../context/AppContext';
import { TabId } from '../types';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, t } = useAppContext();

  const tabs: { id: TabId; icon: string; key: string }[] = [
    { id: 'home',     icon: '🏠', key: 'home' },
    { id: 'tracker',  icon: '📊', key: 'tracker' },
    { id: 'health',   icon: '🥗', key: 'health' },
    { id: 'reports',  icon: '📋', key: 'reports' },
    { id: 'profile',  icon: '👤', key: 'profile' },
    { id: 'settings', icon: '⚙️', key: 'settings' },
  ];

  return (
    <div style={{
      position: 'fixed', bottom: 0, width: '100%', maxWidth: '430px',
      backgroundColor: 'var(--nav-bg, var(--white))',
      borderTop: '1px solid var(--nav-border, #E0E0E0)',
      display: 'flex', justifyContent: 'space-around',
      padding: '8px 0', zIndex: 100,
    }}>
      {tabs.map(tab => (
        <div key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          cursor: 'pointer', color: activeTab === tab.id ? 'var(--pink-dark)' : 'var(--text-muted)',
          minWidth: '44px',
        }}>
          <span style={{ fontSize: '20px', filter: activeTab === tab.id ? 'none' : 'grayscale(100%) opacity(0.6)', marginBottom: '2px' }}>{tab.icon}</span>
          <span style={{ fontSize: '10px', fontWeight: activeTab === tab.id ? 700 : 600 }}>{t(tab.key)}</span>
        </div>
      ))}
    </div>
  );
};
