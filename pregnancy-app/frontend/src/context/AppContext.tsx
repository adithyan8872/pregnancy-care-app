import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, TabId } from '../types';
import api from '../utils/api';
import { LangCode, tr } from '../i18n';

export type { LangCode };
export type Theme = 'light' | 'dark' | 'maternal';
export type FontStyle = 'default' | 'elegant' | 'accessible';

interface AppContextType {
  profile: Profile | null;
  profileId: string;
  language: LangCode;
  apiKey: string;
  activeTab: TabId;
  demoMode: boolean;
  theme: Theme;
  fontStyle: FontStyle;
  showSettings: boolean;
  setProfile: (p: Profile | null) => void;
  setProfileId: (id: string) => void;
  setLanguage: (lang: LangCode) => void;
  setApiKey: (key: string) => void;
  setActiveTab: (tab: TabId) => void;
  setDemoMode: (v: boolean) => void;
  setTheme: (t: Theme) => void;
  setFontStyle: (f: FontStyle) => void;
  setShowSettings: (v: boolean) => void;
  t: (key: string) => string;
  showToast: (msg: string, type: 'success' | 'error') => void;
  toast: { msg: string; type: 'success' | 'error' } | null;
  getUserLocation: () => Promise<{ lat: number; lon: number }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEMO_LAT = 13.0827;
const DEMO_LON = 80.2707;

// ── Theme CSS vars ────────────────────────────────────────────────────────────
const THEME_VARS: Record<Theme, Record<string, string>> = {
  light: {
    '--bg': '#FFF8F9', '--white': '#FFFFFF', '--text': '#2D1B2E',
    '--text-muted': '#8B6B8F', '--card-shadow': '0 2px 16px rgba(244,143,177,0.15)',
    '--input-bg': '#FFFFFF', '--nav-bg': '#FFFFFF', '--nav-border': '#E0E0E0',
  },
  dark: {
    '--bg': '#1A1A2E', '--white': '#16213E', '--text': '#E8E8F0',
    '--text-muted': '#9090B0', '--card-shadow': '0 2px 16px rgba(0,0,0,0.4)',
    '--input-bg': '#0F3460', '--nav-bg': '#16213E', '--nav-border': '#2A2A4A',
  },
  maternal: {
    '--bg': '#FFF0F5', '--white': '#FFF5F8', '--text': '#3D1A2E',
    '--text-muted': '#9B6B7F', '--card-shadow': '0 2px 16px rgba(244,100,150,0.2)',
    '--input-bg': '#FFF5F8', '--nav-bg': '#FFF0F5', '--nav-border': '#F8C0D0',
  },
};

const FONT_VARS: Record<FontStyle, Record<string, string>> = {
  default:    { '--app-font': "'Nunito', sans-serif", '--base-size': '16px' },
  elegant:    { '--app-font': "'Georgia', 'DM Serif Display', serif", '--base-size': '16px' },
  accessible: { '--app-font': "'Nunito', sans-serif", '--base-size': '19px' },
};

function applyTheme(theme: Theme, font: FontStyle) {
  const root = document.documentElement;
  Object.entries(THEME_VARS[theme]).forEach(([k, v]) => root.style.setProperty(k, v));
  Object.entries(FONT_VARS[font]).forEach(([k, v]) => root.style.setProperty(k, v));
  root.setAttribute('data-theme', theme);
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfileState] = useState<Profile | null>(() => {
    try { const c = localStorage.getItem('pregnancyProfile'); return c ? JSON.parse(c) : null; } catch { return null; }
  });
  const [profileId, setProfileIdState] = useState<string>(localStorage.getItem('pregnancyProfileId') || '');
  const [language, setLanguageState] = useState<LangCode>((localStorage.getItem('appLanguage') as LangCode) || 'en');
  const [apiKey, setApiKeyState] = useState<string>(localStorage.getItem('anthropicApiKey') || '');
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [demoMode, setDemoModeState] = useState<boolean>(localStorage.getItem('demoMode') === 'true');
  const [theme, setThemeState] = useState<Theme>((localStorage.getItem('appTheme') as Theme) || 'light');
  const [fontStyle, setFontStyleState] = useState<FontStyle>((localStorage.getItem('appFont') as FontStyle) || 'default');
  const [showSettings, setShowSettingsState] = useState(false);

  // Apply theme + font on mount and changes
  useEffect(() => { applyTheme(theme, fontStyle); }, [theme, fontStyle]);

  const setProfile = (p: Profile | null) => {
    setProfileState(p);
    if (p) localStorage.setItem('pregnancyProfile', JSON.stringify(p));
    else localStorage.removeItem('pregnancyProfile');
  };
  const setProfileId = (id: string) => { setProfileIdState(id); localStorage.setItem('pregnancyProfileId', id); };
  const setLanguage = (lang: LangCode) => { setLanguageState(lang); localStorage.setItem('appLanguage', lang); };
  const setApiKey = (key: string) => { setApiKeyState(key); localStorage.setItem('anthropicApiKey', key); };
  const setDemoMode = (v: boolean) => { setDemoModeState(v); localStorage.setItem('demoMode', String(v)); };
  const setTheme = (t: Theme) => { setThemeState(t); localStorage.setItem('appTheme', t); };
  const setFontStyle = (f: FontStyle) => { setFontStyleState(f); localStorage.setItem('appFont', f); };
  const setShowSettings = (v: boolean) => setShowSettingsState(v);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const t = (key: string) => tr(language, key);

  const getUserLocation = (): Promise<{ lat: number; lon: number }> => {
    if (demoMode) return Promise.resolve({ lat: DEMO_LAT, lon: DEMO_LON });
    return new Promise(resolve => {
      if (!navigator.geolocation) { resolve({ lat: DEMO_LAT, lon: DEMO_LON }); return; }
      navigator.geolocation.getCurrentPosition(
        pos => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => resolve({ lat: DEMO_LAT, lon: DEMO_LON })
      );
    });
  };

  useEffect(() => {
    if (!profileId) return;
    api.get(`/profile/${profileId}`)
      .then(res => setProfile(res.data))
      .catch(() => {
        const cached = localStorage.getItem('pregnancyProfile');
        if (!cached) return;
        try {
          const p: Profile = JSON.parse(cached);
          api.post('/profile', p)
            .then(res => { setProfile(res.data); setProfileId(res.data.profileId); })
            .catch(() => { if (cached) setProfileState(JSON.parse(cached)); });
        } catch { /* ignore */ }
      });
  }, [profileId]);

  return (
    <AppContext.Provider value={{
      profile, profileId, language, apiKey, activeTab, demoMode, theme, fontStyle, showSettings,
      setProfile, setProfileId, setLanguage, setApiKey, setActiveTab, setDemoMode,
      setTheme, setFontStyle, setShowSettings, t, showToast, toast, getUserLocation,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
};
