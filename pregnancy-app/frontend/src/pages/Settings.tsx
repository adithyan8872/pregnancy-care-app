import React from 'react';
import { useAppContext, Theme, FontStyle, LangCode } from '../context/AppContext';
import { LANGUAGES } from '../i18n';

const THEMES: { id: Theme; emoji: string; key: string; bg: string; textColor: string }[] = [
  { id: 'light',    emoji: '☀️', key: 'lightMode',    bg: '#FFF8F9', textColor: '#2D1B2E' },
  { id: 'dark',     emoji: '🌙', key: 'darkMode',     bg: '#1A1A2E', textColor: '#E8E8F0' },
  { id: 'maternal', emoji: '🌸', key: 'maternalMode', bg: '#FFF0F5', textColor: '#3D1A2E' },
];

const FONTS: { id: FontStyle; key: string; sample: string; family: string; size: string }[] = [
  { id: 'default',    key: 'fontDefault',    sample: 'Aa', family: 'Nunito, sans-serif',  size: '16px' },
  { id: 'elegant',    key: 'fontElegant',    sample: 'Aa', family: 'Georgia, serif',       size: '16px' },
  { id: 'accessible', key: 'fontAccessible', sample: 'Aa', family: 'Nunito, sans-serif',  size: '19px' },
];

// ── Reusable section wrapper ──────────────────────────────────────────────────
const Section: React.FC<{ icon: string; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div style={{ marginBottom: '24px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', paddingLeft: '4px' }}>
      <span style={{ fontSize: '18px' }}>{icon}</span>
      <p style={{ fontSize: '13px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {title}
      </p>
    </div>
    <div style={{ background: 'var(--white)', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--card-shadow)' }}>
      {children}
    </div>
  </div>
);

// ── Row item ──────────────────────────────────────────────────────────────────
const Row: React.FC<{
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onClick?: () => void;
  active?: boolean;
  last?: boolean;
}> = ({ label, sublabel, right, onClick, active, last }) => (
  <div
    onClick={onClick}
    style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 16px',
      borderBottom: last ? 'none' : '1px solid var(--nav-border, #F0F0F0)',
      cursor: onClick ? 'pointer' : 'default',
      background: active ? 'var(--pink-light)' : 'transparent',
      transition: 'background 0.15s',
    }}
  >
    <div>
      <p style={{ fontWeight: active ? 700 : 500, fontSize: '15px', color: active ? 'var(--pink-dark)' : 'var(--text)' }}>
        {label}
      </p>
      {sublabel && <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{sublabel}</p>}
    </div>
    {right ?? (active && <span style={{ color: 'var(--pink-dark)', fontSize: '18px', fontWeight: 700 }}>✓</span>)}
  </div>
);

export const Settings: React.FC = () => {
  const {
    showSettings, setShowSettings,
    t, language, setLanguage,
    theme, setTheme,
    fontStyle, setFontStyle,
    showToast,
  } = useAppContext();

  if (!showSettings) return null;

  const save = () => {
    showToast(t('saveSettings'), 'success');
    setShowSettings(false);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'var(--bg)', overflowY: 'auto',
      maxWidth: '430px', margin: '0 auto',
    }}>
      <div style={{ padding: '0 0 100px' }}>

        {/* ── Header ── */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 10,
          background: 'var(--bg)',
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '16px 16px 12px',
          borderBottom: '1px solid var(--nav-border, #F0F0F0)',
        }}>
          <button
            onClick={() => setShowSettings(false)}
            style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--text)', padding: '4px' }}
          >←</button>
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)' }}>⚙️ {t('settings')}</h1>
        </div>

        <div style={{ padding: '20px 16px 0' }}>

          {/* ── 🌐 Language ── */}
          <Section icon="🌐" title={t('language')}>
            {LANGUAGES.map((lang, i) => (
              <Row
                key={lang.code}
                label={lang.native}
                sublabel={lang.label}
                active={language === lang.code}
                last={i === LANGUAGES.length - 1}
                onClick={() => setLanguage(lang.code as LangCode)}
              />
            ))}
          </Section>

          {/* ── 🎨 Appearance — Theme ── */}
          <Section icon="🎨" title={t('theme')}>
            {THEMES.map((th, i) => (
              <div
                key={th.id}
                onClick={() => setTheme(th.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '14px 16px',
                  borderBottom: i < THEMES.length - 1 ? '1px solid var(--nav-border, #F0F0F0)' : 'none',
                  cursor: 'pointer',
                  background: theme === th.id ? 'var(--pink-light)' : 'transparent',
                  transition: 'background 0.15s',
                }}
              >
                {/* Theme preview swatch */}
                <div style={{
                  width: '40px', height: '40px', borderRadius: '10px',
                  background: th.bg, border: `2px solid ${theme === th.id ? 'var(--pink)' : '#E0E0E0'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px', flexShrink: 0,
                }}>
                  {th.emoji}
                </div>
                <p style={{ flex: 1, fontWeight: theme === th.id ? 700 : 500, fontSize: '15px', color: theme === th.id ? 'var(--pink-dark)' : 'var(--text)' }}>
                  {t(th.key)}
                </p>
                {theme === th.id && <span style={{ color: 'var(--pink-dark)', fontSize: '18px', fontWeight: 700 }}>✓</span>}
              </div>
            ))}
          </Section>

          {/* ── 🔤 Font ── */}
          <Section icon="🔤" title={t('font')}>
            {FONTS.map((f, i) => (
              <div
                key={f.id}
                onClick={() => setFontStyle(f.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '14px 16px',
                  borderBottom: i < FONTS.length - 1 ? '1px solid var(--nav-border, #F0F0F0)' : 'none',
                  cursor: 'pointer',
                  background: fontStyle === f.id ? 'var(--pink-light)' : 'transparent',
                  transition: 'background 0.15s',
                }}
              >
                {/* Font preview */}
                <div style={{
                  width: '40px', height: '40px', borderRadius: '10px',
                  border: `2px solid ${fontStyle === f.id ? 'var(--pink)' : '#E0E0E0'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: f.family, fontSize: f.size, fontWeight: 700,
                  color: fontStyle === f.id ? 'var(--pink-dark)' : 'var(--text-muted)',
                  flexShrink: 0,
                }}>
                  {f.sample}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: fontStyle === f.id ? 700 : 500, fontSize: '15px', color: fontStyle === f.id ? 'var(--pink-dark)' : 'var(--text)', fontFamily: f.family }}>
                    {t(f.key)}
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {f.family.split(',')[0]}
                  </p>
                </div>
                {fontStyle === f.id && <span style={{ color: 'var(--pink-dark)', fontSize: '18px', fontWeight: 700 }}>✓</span>}
              </div>
            ))}
          </Section>

          {/* ── ℹ️ About ── */}
          <Section icon="ℹ️" title="About">
            <Row label="MamaCare" sublabel="Maternal Health Tracker v1.0" last />
          </Section>

          {/* Save button */}
          <button
            className="btn btn-primary w-full"
            onClick={save}
            style={{ marginTop: '8px', padding: '16px', fontSize: '16px', borderRadius: '14px' }}
          >
            {t('saveSettings')}
          </button>
        </div>
      </div>
    </div>
  );
};
