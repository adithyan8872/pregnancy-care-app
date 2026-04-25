import React from 'react';
import { useAppContext } from '../context/AppContext';
import { TabId } from '../types';

const TAB_CONFIG: { id: TabId; icon: string; key: string; activeColor: string; activeBg: string }[] = [
  { id: 'home',    icon: '🏠', key: 'home',    activeColor: '#E91E8C', activeBg: '#FCE4EC' },
  { id: 'tracker', icon: '📊', key: 'tracker', activeColor: '#4DB6AC', activeBg: '#E0F2F1' },
  { id: 'health',  icon: '🥗', key: 'health',  activeColor: '#66BB6A', activeBg: '#E8F5E9' },
  { id: 'reports', icon: '📋', key: 'reports', activeColor: '#7E57C2', activeBg: '#EDE7F6' },
  { id: 'profile', icon: '👤', key: 'profile', activeColor: '#FF7043', activeBg: '#FBE9E7' },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, t } = useAppContext();

  return (
    <div style={{
      position: 'fixed', bottom: 0, width: '100%', maxWidth: '430px',
      backgroundColor: 'var(--nav-bg, var(--white))',
      borderTop: '1px solid var(--nav-border, #E0E0E0)',
      display: 'flex', justifyContent: 'space-around',
      padding: '8px 0 10px', zIndex: 100,
    }}>
      {TAB_CONFIG.map(tab => {
        const isActive = activeTab === tab.id;
        return (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              cursor: 'pointer', minWidth: '52px', padding: '6px 8px',
              borderRadius: '14px',
              background: isActive ? tab.activeBg : 'transparent',
              transition: 'background 0.2s',
            }}
          >
            <span style={{
              fontSize: '22px',
              filter: isActive ? 'none' : 'grayscale(80%) opacity(0.55)',
              marginBottom: '2px',
              transition: 'filter 0.2s, transform 0.15s',
              transform: isActive ? 'scale(1.15)' : 'scale(1)',
              display: 'block',
            }}>
              {tab.icon}
            </span>
            <span style={{
              fontSize: '10px',
              fontWeight: isActive ? 800 : 600,
              color: isActive ? tab.activeColor : 'var(--text-muted)',
              transition: 'color 0.2s',
            }}>
              {t(tab.key)}
            </span>
          </div>
        );
      })}
    </div>
  );
};
