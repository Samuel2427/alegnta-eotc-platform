import React from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  Globe,
  HeartHandshake,
  Home,
  Info,
  LogOut,
  Moon,
  Phone,
  Plus,
  Search,
  Sparkles,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { formatEthiopianDate } from '@eotc/shared';
import { useApp, type PageRoute } from '../context/AppContext.tsx';
import { AuthModal } from './AuthModal.tsx';
import { VerifyReceiptModal } from './VerifyReceiptModal.tsx';

function EotcCrestSvg() {
  return (
    <svg width="42" height="42" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#fbf3df" stroke="#d49b27" strokeWidth="2.5" />
      <path
        d="M32 10 L35 25 L50 28 L35 31 L32 52 L29 31 L14 28 L29 25 Z"
        fill="#0e5b37"
      />
      <circle cx="32" cy="28" r="5" fill="#d49b27" />
      <path
        d="M20 44 C24 49, 40 49, 44 44"
        fill="none"
        stroke="#d49b27"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    user,
    lang,
    setLang,
    theme,
    toggleTheme,
    tr,
    page,
    setPage,
    logout,
    setAuthModalOpen,
    setVerifyModalOpen,
  } = useApp();

  const isStaff = Boolean(
    user && ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(user.role),
  );

  const navItems: Array<{ id: PageRoute; labelKey: string; icon: React.ReactNode }> = [
    { id: 'home', labelKey: 'navHome', icon: <Home size={15} /> },
    { id: 'tithe', labelKey: 'navTithe', icon: <Sparkles size={15} /> },
    { id: 'charity', labelKey: 'navCharity', icon: <HeartHandshake size={15} /> },
    { id: 'sundaySchool', labelKey: 'navSundaySchool', icon: <Calendar size={15} /> },
    ...(user
      ? [
          { id: 'about' as PageRoute, labelKey: 'navAbout', icon: <Info size={15} /> },
          { id: 'contact' as PageRoute, labelKey: 'navContact', icon: <Phone size={15} /> },
        ]
      : []),
    ...(isStaff
      ? [
          { id: 'reports' as PageRoute, labelKey: 'navReports', icon: <BarChart3 size={15} /> },
          { id: 'portal' as PageRoute, labelKey: 'navPortal', icon: <Info size={15} /> },
        ]
      : []),
  ];

  const todayEt = formatEthiopianDate(new Date(), lang);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="topbar no-print">
        <div className="container topbar-inner">
          <div className="brand" onClick={() => setPage('home')}>
            <EotcCrestSvg />
            <div>
              <div className="brand-title">{tr('brandName')}</div>
              <div className="brand-subtitle">{tr('brandTagline')}</div>
            </div>
          </div>

          <nav className="nav-links" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${page === item.id ? 'active' : ''}`}
                onClick={() => setPage(item.id)}
              >
                {item.icon}
                <span>{tr(item.labelKey)}</span>
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="lang-btn"
              onClick={() => setLang(lang === 'am' ? 'en' : 'am')}
              title="Switch Language"
            >
              <Globe size={14} color="#0e5b37" />
              <span>{lang === 'am' ? 'አማርኛ' : 'English'}</span>
            </button>

            <button
              type="button"
              className="icon-circle-btn"
              onClick={toggleTheme}
              title={theme === 'day' ? 'Switch to Night Mode' : 'Switch to Day Mode'}
            >
              {theme === 'day' ? <Moon size={16} /> : <Sun size={16} color="#e5b342" />}
            </button>

            <button
              type="button"
              className="icon-circle-btn"
              onClick={() => setVerifyModalOpen(true)}
              title={tr('verifyReceipt')}
            >
              <Search size={16} />
            </button>

            {user ? (
              <>
                <button
                  type="button"
                  className="btn btn-green btn-sm"
                  onClick={() => setPage(isStaff ? 'portal' : 'tithe')}
                  title={user.email}
                >
                  <UserIcon size={14} />
                  <span>{user.fullName.split(' ')[0]}</span>
                </button>
                <button
                  type="button"
                  className="icon-circle-btn"
                  onClick={logout}
                  title={tr('navSignOut')}
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-green btn-sm"
                  onClick={() => setAuthModalOpen(true)}
                >
                  <UserIcon size={14} />
                  <span>{tr('navSignIn')}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => setPage('tithe')}
                >
                  <span>{tr('navRegister')}</span>
                  <Plus size={14} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Secondary Quick Nav */}
        <div
          className="container"
          style={{
            display: 'flex',
            gap: 6,
            overflowX: 'auto',
            paddingBottom: 8,
            scrollbarWidth: 'none',
          }}
        >
          <span
            style={{
              fontSize: '0.74rem',
              color: 'var(--green-accent)',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '2px 8px',
              background: 'var(--green-100)',
              borderRadius: 999,
            }}
          >
            <BookOpen size={12} />
            {todayEt}
          </span>
          {user && user.role !== 'MEMBER' && (
            <span
              style={{
                fontSize: '0.74rem',
                color: 'var(--gold-text)',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                padding: '2px 10px',
                background: 'var(--gold-100)',
                borderRadius: 999,
              }}
            >
              {user.role.replace('_', ' ')} · {user.parishName || 'National'}
            </span>
          )}
          {user && user.role === 'MEMBER' && user.parishName && (
            <span
              style={{
                fontSize: '0.74rem',
                color: 'var(--gold-text)',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                padding: '2px 10px',
                background: 'var(--gold-100)',
                borderRadius: 999,
              }}
            >
              {user.parishName}
            </span>
          )}
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="footer no-print">
        <div className="container footer-inner">
          <div>{tr('footerCopy')}</div>
          <div style={{ color: '#fce29c', fontWeight: 600 }}>{tr('footerMotto')}</div>
          <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem' }}>
            <button
              type="button"
              onClick={() => setPage('charity')}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              {tr('navCharity')}
            </button>
            <button
              type="button"
              onClick={() => setPage('sundaySchool')}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              {tr('navSundaySchool')}
            </button>
            <button
              type="button"
              onClick={() => setPage('about')}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              {tr('navAbout')}
            </button>
            <button
              type="button"
              onClick={() => setPage('contact')}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              {tr('navContact')}
            </button>
            <button
              type="button"
              onClick={() => setVerifyModalOpen(true)}
              style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
            >
              {tr('verifyReceipt')}
            </button>
          </div>
        </div>
      </footer>

      <AuthModal />
      <VerifyReceiptModal />
    </div>
  );
}
