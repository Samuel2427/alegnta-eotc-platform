import React, { createContext, useContext, useEffect, useState } from 'react';
import { t, type LanguageCode, type User } from '@eotc/shared';
import { getStoredToken, mobileApi, setStoredToken } from '../lib/api';

export type MobileScreen = 'home' | 'tithe' | 'charity' | 'sundaySchool' | 'more' | 'login';
export type ThemeMode = 'day' | 'night';

export interface Palette {
  bg: string;
  card: string;
  softSurface: string;
  border: string;
  text: string;
  textMuted: string;
  heading: string;
  greenBtn: string;
  greenBtnText: string;
  goldBtn: string;
  goldBtnText: string;
  inputBg: string;
  inputBorder: string;
  inputText: string;
  placeholder: string;
  badgeGreenBg: string;
  badgeGreenText: string;
  badgeGoldBg: string;
  badgeGoldText: string;
}

const DAY_PALETTE: Palette = {
  bg: '#F7F3E6',
  card: '#FFFFFF',
  softSurface: '#FCFAF4',
  border: '#E3DCC8',
  text: '#16241B',
  textMuted: '#5C6F62',
  heading: '#0A4629',
  greenBtn: '#0E5B37',
  greenBtnText: '#FFFFFF',
  goldBtn: '#D49B27',
  goldBtnText: '#FFFFFF',
  inputBg: '#FCFAF4',
  inputBorder: '#D5CCB4',
  inputText: '#16241B',
  placeholder: '#7D8E82',
  badgeGreenBg: '#E7F3EC',
  badgeGreenText: '#0A4629',
  badgeGoldBg: '#FBF3DF',
  badgeGoldText: '#8F5F05',
};

const NIGHT_PALETTE: Palette = {
  bg: '#07150E',
  card: '#0E2419',
  softSurface: '#133122',
  border: '#244F39',
  text: '#F7F3E8',
  textMuted: '#B6CABD',
  heading: '#FCE29C',
  greenBtn: '#1EA364',
  greenBtnText: '#FFFFFF',
  goldBtn: '#F2C357',
  goldBtnText: '#081C12',
  inputBg: '#163B29',
  inputBorder: '#3C825E',
  inputText: '#FFFFFF',
  placeholder: '#A9C7B6',
  badgeGreenBg: '#163D2A',
  badgeGreenText: '#73EBB0',
  badgeGoldBg: '#3A2B0D',
  badgeGoldText: '#FCE29C',
};

interface MobileAppContextValue {
  user: User | null;
  loading: boolean;
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  palette: Palette;
  tr: (key: string) => string;
  screen: MobileScreen;
  navigate: (next: MobileScreen) => void;
  intendedScreen: MobileScreen | null;
  loginSuccess: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
}

const MobileAppContext = createContext<MobileAppContextValue | null>(null);

export function MobileAppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<LanguageCode>('am');
  const [theme, setTheme] = useState<ThemeMode>('day');
  const [screen, setScreen] = useState<MobileScreen>('home');
  const [intendedScreen, setIntendedScreen] = useState<MobileScreen | null>(null);

  useEffect(() => {
    getStoredToken()
      .then(async (token) => {
        if (!token) return;
        const res = await mobileApi.me();
        setUser(res.user);
        setLangState(res.user.preferredLanguage);
      })
      .catch(() => setStoredToken(null))
      .finally(() => setLoading(false));
  }, []);

  const setLang = (next: LanguageCode) => {
    setLangState(next);
    if (user) {
      mobileApi.updateMe({ preferredLanguage: next }).then((r) => setUser(r.user)).catch(() => {});
    }
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'day' ? 'night' : 'day'));

  const navigate = (next: MobileScreen) => {
    if (!user && next !== 'home' && next !== 'login') {
      setIntendedScreen(next);
      setScreen('login');
      return;
    }
    setScreen(next);
  };

  const loginSuccess = async (token: string, nextUser: User) => {
    await setStoredToken(token);
    setUser(nextUser);
    const dest = intendedScreen ?? 'home';
    setIntendedScreen(null);
    setScreen(dest);
  };

  const logout = async () => {
    await setStoredToken(null);
    setUser(null);
    setIntendedScreen(null);
    setScreen('home');
  };

  const palette = theme === 'night' ? NIGHT_PALETTE : DAY_PALETTE;
  const tr = (key: string) => t(lang, key);

  return (
    <MobileAppContext.Provider
      value={{
        user,
        loading,
        lang,
        setLang,
        theme,
        toggleTheme,
        palette,
        tr,
        screen,
        navigate,
        intendedScreen,
        loginSuccess,
        logout,
      }}
    >
      {children}
    </MobileAppContext.Provider>
  );
}

export function useMobileApp(): MobileAppContextValue {
  const ctx = useContext(MobileAppContext);
  if (!ctx) throw new Error('useMobileApp must be used inside MobileAppProvider');
  return ctx;
}
