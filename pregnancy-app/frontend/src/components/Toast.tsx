import React from 'react';
import { useAppContext } from '../context/AppContext';

export const Toast: React.FC = () => {
  const { toast } = useAppContext();

  if (!toast) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '90px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: toast.type === 'success' ? 'var(--green)' : 'var(--red)',
      color: 'white',
      padding: '12px 24px',
      borderRadius: '24px',
      zIndex: 1100,
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      animation: 'slideUp 0.3s ease-out',
      fontSize: '14px',
      fontWeight: 600,
      whiteSpace: 'nowrap'
    }}>
      {toast.msg}
      <style>{`
        @keyframes slideUp {
          from { transform: translate(-50%, 20px); opacity: 0; }
          to { transform: translate(-50%, 0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
