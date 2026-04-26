import React from 'react';
import { useAppContext } from '../context/AppContext';
import { TabId } from '../types';

// Each tab has its own color identity
const TAB_CONFIG: {
  id: TabId;
  icon: string;
  key: string;
  color: string;       // active icon/label color
  bg: string;          // active pill background
  glow: string;        // active glow shadow
}[] = [
  {
    id: 'home',
    icon: '🏠',
    key: 'home',
    color: '#2563EB',                          // blue
    bg: 'rgba(37,99,235,0.12)',
    glow: '0 0 12px rgba(37,99,235,0.35)',
  },
  {
    id: 'tracker',
    icon: '📊',
    key: 'tracker',
    color: '#7C3AED',                          // purple
    bg: 'rgba(124,58,237,0.12)',
    glow: '0 0 12px rgba(124,58,237,0.35)',
  },
  {
    id: 'health',
    icon: '🥗',
    key: 'health',
    color: '#059669',                          // green
    bg: 'rgba(5,150,105,0.12)',
    glow: '0 0 12px rgba(5,150,105,0.35)',
  },
  {
    id: 'reports',
    icon: '📋',
    key: 'reports',
    color: '#D97706',                          // amber
    bg: 'rgba(217,119,6,0.12)',
    glow: '0 0 12px rgba(217,119,6,0.35)',
  },
  {
    id: 'profile',
    icon: '👤',
    key: 'profile',
    color: '#0D9488',                          // teal
    bg: 'rgba(13,148,136,0.12)',
    glow: '0 0 12px rgba(13,148,136,0.35)',
  },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, t } = useAppContext();

  return (
    <>
      {/* Keyframe for bounce */}
      <style>{`
        @keyframes navBounce {
          0%   { transform: scale(1); }
          40%  { transform: scale(1.28); }
          70%  { transform: scale(0.96); }
          100% { transform: scale(1.15); }
        }
        .nav-icon-active  { animation: navBounce 0.32s ease forwards; }
        .nav-icon-default { transform: scale(1); transition: transform 0.2s; }
      `}</style>

      <div style={{
        position: 'fixed', bottom: 0, width: '100%', maxWidth: '430px',
        backgroundColor: 'var(--nav-bg, var(--white))',
        borderTop: '1px solid var(--nav-border, #E8E8E8)',
        display: 'flex', justifyContent: 'space-around',
        padding: '6px 4px 10px',
        zIndex: 100,
        backdropFilter: 'blur(8px)',
      }}>
        {TAB_CONFIG.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                cursor: 'pointer', flex: 1,
                padding: '6px 4px',
                background: 'none', border: 'none',
                fontFamily: 'var(--app-font)',
              }}
            >
              {/* Icon pill */}
              <div style={{
                width: '44px', height: '32px',
                borderRadius: '16px',
                background: isActive ? tab.bg : 'transparent',
                boxShadow: isActive ? tab.glow : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '3px',
                transition: 'background 0.25s, box-shadow 0.25s',
              }}>
                <span
                  className={isActive ? 'nav-icon-active' : 'nav-icon-default'}
                  style={{
                    fontSize: '20px',
                    display: 'block',
                    filter: isActive ? 'none' : 'grayscale(70%) opacity(0.5)',
                    transition: 'filter 0.2s',
                  }}
                >
                  {tab.icon}
                </span>
              </div>

              {/* Label */}
              <span style={{
                fontSize: '10px',
                fontWeight: isActive ? 800 : 500,
                color: isActive ? tab.color : 'var(--text-muted)',
                transition: 'color 0.2s, font-weight 0.2s',
                letterSpacing: isActive ? '0.01em' : '0',
              }}>
                {t(tab.key)}
              </span>

              {/* Active dot indicator */}
              <div style={{
                width: isActive ? '4px' : '0px',
                height: '4px',
                borderRadius: '2px',
                background: tab.color,
                marginTop: '2px',
                transition: 'width 0.25s ease',
              }} />
            </button>
          );
        })}
      </div>
    </>
  );
};
