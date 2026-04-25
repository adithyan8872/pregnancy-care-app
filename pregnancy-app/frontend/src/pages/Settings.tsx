import React from 'react';
import { useAppContext, Theme, FontStyle, LangCode } from '../context/AppContext';
import { LANGUAGES } from '../i18n';

const THEMES: { id: Theme; emoji: string; key: string }[] = [
  { id: 'light',    emoji: '☀️', key: 'lightMode' },
  { id: 'dark',     emoji: '🌙', key: 'darkMode' },
  { id: 'maternal', emoji: '🌸', key: 'maternalMode' },
];
const FONTS: { id: FontStyle; key: string; preview: string }[] = [
  { id: 'default',    key: 'fontDefault',    preview: 'Aa' },
  { id: 'elegant',    key: 'fontElegant',    preview: 'Aa' },
  { id: 'accessible', key: 'fontAccessible', preview: 'Aa' },
];

export const Settings: React.FC = () => {
  const { showSettings, setShowSettings, t, language, setLanguage, theme, setTheme, fontStyle, setFontStyle, showToast } = useAppContext();

  if (!showSettings) return null;

  const save = () => { showToast(t('saveSettings'), 'success'); setShowSettings(false); };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'var(--bg)', overflowY: 'auto', maxWidth: '430px', margin: '0 auto' }}>
      <div className="p-4" style={{ paddingBottom: '100px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <button onClick={() => setShowSettings(false)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--text)' }}>←</button>
          <h1 className="hero-heading" style={{ fontSize: '26px' }}>⚙️ {t('settings')}</h1>
        </div>

        {/* Language */}
        <div className="card mb-4">
          <h3 style={{ marginBottom: '14px', fontSize: '16px' }}>🌐 {t('language')}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {LANGUAGES.map(lang => (
              <div key={lang.code} onClick={() => setLanguage(lang.code as LangCode)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '12px', cursor: 'pointer', background: language === lang.code ? 'linear-gradient(135deg, var(--pink), var(--lavender))' : 'var(--bg)', border: `2px solid ${language === lang.code ? 'transparent' : '#E0E0E0'}`, transition: 'all 0.2s' }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: '15px', color: language === lang.code ? 'white' : 'var(--text)' }}>{lang.native}</span>
                  <span style={{ fontSize: '12px', marginLeft: '8px', color: language === lang.code ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)' }}>{lang.label}</span>
                </div>
                {language === lang.code && <span style={{ color: 'white', fontSize: '18px' }}>✓</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="card mb-4">
          <h3 style={{ marginBottom: '14px', fontSize: '16px' }}>🎨 {t('theme')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            {THEMES.map(th => (
              <div key={th.id} onClick={() => setTheme(th.id)} style={{ padding: '16px 8px', borderRadius: '14px', textAlign: 'center', cursor: 'pointer', border: `2px solid ${theme === th.id ? 'var(--pink)' : '#E0E0E0'}`, background: th.id === 'dark' ? '#1A1A2E' : th.id === 'maternal' ? '#FFF0F5' : '#FFF8F9', transition: 'border-color 0.2s' }}>
                <div style={{ fontSize: '28px', marginBottom: '6px' }}>{th.emoji}</div>
                <p style={{ fontSize: '12px', fontWeight: 700, color: th.id === 'dark' ? '#E8E8F0' : 'var(--text)' }}>{t(th.key)}</p>
                {theme === th.id && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--pink)', margin: '6px auto 0' }} />}
              </div>
            ))}
          </div>
        </div>

        {/* Font */}
        <div className="card mb-6">
          <h3 style={{ marginBottom: '14px', fontSize: '16px' }}>🔤 {t('font')}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {FONTS.map(f => (
              <div key={f.id} onClick={() => setFontStyle(f.id)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderRadius: '12px', cursor: 'pointer', border: `2px solid ${fontStyle === f.id ? 'var(--pink)' : '#E0E0E0'}`, background: fontStyle === f.id ? 'var(--pink-light)' : 'var(--bg)', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: f.id === 'accessible' ? '22px' : f.id === 'elegant' ? '18px' : '16px', fontFamily: f.id === 'elegant' ? 'Georgia, serif' : 'inherit', fontWeight: 700, color: 'var(--pink-dark)' }}>{f.preview}</span>
                  <span style={{ fontWeight: 600, fontSize: '14px' }}>{t(f.key)}</span>
                </div>
                {fontStyle === f.id && <span style={{ color: 'var(--pink-dark)', fontSize: '18px' }}>✓</span>}
              </div>
            ))}
          </div>
        </div>

        <button className="btn btn-primary w-full" onClick={save}>{t('saveSettings')}</button>
      </div>
    </div>
  );
};
