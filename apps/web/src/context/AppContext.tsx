import React, { createContext, useContext, useEffect, useState } from 'react';
import { t, type LanguageCode, type User } from '@eotc/shared';
import { api, getStoredToken, setStoredToken } from '../lib/api.ts';

export type PageRoute = 'home' | 'tithe' | 'charity' | 'sundaySchool' | 'reports' | 'portal' | 'login';
export type ThemeMode = 'day' | 'night';

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  tr: (key: string) => string;
  page: PageRoute;
  setPage: (page: PageRoute) => void;
  loginSuccess: (token: string, user: User) => void;
  logout: () => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  verifyModalOpen: boolean;
  setVerifyModalOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [lang, setLangState] = useState<LanguageCode>('am');
  const [theme, setTheme] = useState<ThemeMode>('day');
  const [page, setPage] = useState<PageRoute>('home');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'day' ? 'night' : 'day'));
  const [authModalOpen, setAuthModalOpenState] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }
    api
      .me()
      .then((res) => {
        setUser(res.user);
        setLangState(res.user.preferredLanguage);
      })
      .catch(() => {
        setStoredToken(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const setLang = (next: LanguageCode) => {
    setLangState(next);
    if (user) {
      api.updateMe({ preferredLanguage: next }).then((r) => setUser(r.user)).catch(() => {});
    }
  };

  const setAuthModalOpen = (open: boolean) => {
    if (open) {
      setPage('login');
      setAuthModalOpenState(false);
    } else {
      setAuthModalOpenState(false);
    }
  };

  const loginSuccess = (token: string, nextUser: User) => {
    setStoredToken(token);
    setUser(nextUser);
    setAuthModalOpenState(false);
    if (page === 'login') {
      setPage('home');
    }
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    if (page === 'portal') setPage('home');
  };

  const tr = (key: string) => t(lang, key);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        lang,
        setLang,
        theme,
        toggleTheme,
        tr,
        page,
        setPage,
        loginSuccess,
        logout,
        authModalOpen,
        setAuthModalOpen,
        verifyModalOpen,
        setVerifyModalOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
