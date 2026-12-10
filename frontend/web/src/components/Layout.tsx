import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  Code2,
  ExternalLink,
  Globe,
  HeartHandshake,
  Home,
  Info,
  LayoutGrid,
  LogOut,
  Mail,
  MapPin,
  Moon,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { formatEthiopianDate } from '@eotc/shared';
import { useApp, type PageRoute } from '../context/AppContext.tsx';
import { AuthModal } from './AuthModal.tsx';
import { VerifyReceiptModal } from './VerifyReceiptModal.tsx';
import { AlegntaLogo } from './AlegntaLogo.tsx';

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
            <AlegntaLogo size={42} variant={theme === 'night' ? 'dark' : 'light'} />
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

            <button
              type="button"
              className="icon-circle-btn mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={lang === 'am' ? 'ማውጫ ክፈት' : 'Open navigation menu'}
              title={lang === 'am' ? 'ማውጫ' : 'Menu'}
            >
              {mobileMenuOpen ? <X size={17} /> : <MoreVertical size={17} />}
            </button>
          </div>
        </div>

        {/* Ethiopian Date & Parish Strip */}
        <div
          className="container topbar-meta-strip"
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
        <div className="container">
          <div className="footer-grid">
            {/* Brand & Mission */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <AlegntaLogo size={44} variant="dark" />
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                    {tr('brandName')}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#fce29c', fontWeight: 600 }}>
                    {tr('brandTagline')}
                  </div>
                </div>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: 'rgba(255,255,255,0.82)', lineHeight: 1.65 }}>
                {lang === 'am'
                  ? 'ለኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን ምእመናን የአሥራትና መባዕ አስተዳደር፣ የበጎ አድራጎት ድጋፍ እና የሰንበት ት/ቤት ትምህርት የሚያቀርብ ብሔራዊ ዲጂታል መድረክ።'
                  : 'A unified national digital platform for transparent tithe & offering stewardship, verified church charity support, and Sunday School education.'}
              </p>
              <div style={{ color: '#fce29c', fontWeight: 700, fontSize: '0.86rem' }}>
                {tr('footerMotto')}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="footer-heading">
                {lang === 'am' ? 'ዋና አገልግሎቶች' : 'Platform Services'}
              </h4>
              <div className="footer-links-col">
                <button type="button" onClick={() => setPage('home')}>{tr('navHome')}</button>
                <button type="button" onClick={() => setPage('tithe')}>{tr('navTithe')}</button>
                <button type="button" onClick={() => setPage('charity')}>{tr('navCharity')}</button>
                <button type="button" onClick={() => setPage('sundaySchool')}>{tr('navSundaySchool')}</button>
                {user && (
                  <>
                    <button type="button" onClick={() => setPage('about')}>{tr('navAbout')}</button>
                    <button type="button" onClick={() => setPage('contact')}>{tr('navContact')}</button>
                  </>
                )}
              </div>
            </div>

            {/* Contact & Verification */}
            <div>
              <h4 className="footer-heading">
                {lang === 'am' ? 'ድጋፍ እና መገናኛ' : 'Support & Contact'}
              </h4>
              <div className="footer-contact-list">
                <div>
                  <MapPin size={15} color="#fce29c" />
                  <span>
                    {lang === 'am'
                      ? 'አራት ኪሎ፣ ጠቅላይ ቤተ ክህነት ግቢ፣ አዲስ አበባ'
                      : 'Arat Kilo, EOTC Patriarchate, Addis Ababa'}
                  </span>
                </div>
                <div>
                  <Phone size={15} color="#fce29c" />
                  <span>+251 11 123 4567</span>
                </div>
                <div>
                  <Mail size={15} color="#fce29c" />
                  <span>support@alegnta.org</span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                style={{ marginTop: 12 }}
                onClick={() => setVerifyModalOpen(true)}
              >
                <Search size={14} />
                <span>{tr('verifyReceipt')}</span>
              </button>
            </div>

            {/* Developer Information */}
            <div>
              <h4 className="footer-heading">
                {lang === 'am' ? 'የገንቢ መረጃ' : 'Developer Info'}
              </h4>
              <div className="footer-contact-list">
                <div>
                  <Code2 size={15} color="#fce29c" />
                  <span>Samuel (@Samuel2427)</span>
                </div>
                <div>
                  <UserIcon size={15} color="#fce29c" />
                  <span>
                    {lang === 'am'
                      ? 'የዌብ እና ሞባይል መተግበሪያ ገንቢ'
                      : 'Full-Stack Web & Mobile Developer'}
                  </span>
                </div>
                <div>
                  <Globe size={15} color="#fce29c" />
                  <span>React · Expo · Node.js · Chapa</span>
                </div>
              </div>
              <a
                href="https://github.com/Samuel2427/alegnta-eotc-platform"
                target="_blank"
                rel="noreferrer"
                className="btn btn-gold btn-sm"
                style={{ marginTop: 12, textDecoration: 'none' }}
              >
                <ExternalLink size={14} />
                <span>{lang === 'am' ? 'GitHub ላይ ይመልከቱ' : 'View on GitHub'}</span>
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <div>{tr('footerCopy')}</div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)' }}>
              <span>Telebirr</span>
              <span>·</span>
              <span>CBE Birr</span>
              <span>·</span>
              <span>Chapa</span>
            </div>
          </div>
        </div>
      </footer>

      <AuthModal />
      <VerifyReceiptModal />

      {/* Mobile Interactive App Sheet (2-column icon-card menu) */}
      {mobileMenuOpen && (
        <div
          className="mobile-sheet-backdrop no-print"
          onClick={() => setMobileMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'am' ? 'የመተግበሪያ ማውጫ' : 'App Menu'}
        >
          <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-sheet-header">
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.02rem', color: 'var(--heading-accent)' }}>
                  {lang === 'am' ? 'የአለኝታ ማውጫ' : 'Alegnta Menu'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--ink-500)' }}>
                  {lang === 'am' ? 'አገልግሎት ይምረጡ' : 'Choose a service or tool'}
                </div>
              </div>
              <button
                type="button"
                className="icon-circle-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mobile-sheet-grid">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-sheet-card ${page === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setPage(item.id);
                    setMobileMenuOpen(false);
                  }}
                >
                  <span className="mobile-sheet-icon">{item.icon}</span>
                  <span>{tr(item.labelKey)}</span>
                </button>
              ))}

              <button
                type="button"
                className="mobile-sheet-card"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setVerifyModalOpen(true);
                }}
              >
                <span className="mobile-sheet-icon">
                  <Search size={18} />
                </span>
                <span>{tr('verifyReceipt')}</span>
              </button>
            </div>

            <div className="mobile-sheet-footer">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setLang(lang === 'am' ? 'en' : 'am')}
              >
                <Globe size={14} />
                <span>{lang === 'am' ? 'Switch to English' : 'ወደ አማርኛ ቀይር'}</span>
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={toggleTheme}
              >
                {theme === 'day' ? <Moon size={14} /> : <Sun size={14} />}
                <span>
                  {theme === 'day'
                    ? lang === 'am'
                      ? 'የማታ ገጽታ'
                      : 'Night Mode'
                    : lang === 'am'
                      ? 'የቀን ገጽታ'
                      : 'Day Mode'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom App Tab Bar (shown <= 1080px) */}
      <nav className="mobile-bottom-bar no-print" aria-label="Bottom App Navigation">
        <button
          type="button"
          className={`mobile-tab-btn ${page === 'home' && !mobileMenuOpen ? 'active' : ''}`}
          onClick={() => {
            setMobileMenuOpen(false);
            setPage('home');
          }}
        >
          <Home size={19} />
          <span>{tr('navHome')}</span>
        </button>
        <button
          type="button"
          className={`mobile-tab-btn ${page === 'tithe' && !mobileMenuOpen ? 'active' : ''}`}
          onClick={() => {
            setMobileMenuOpen(false);
            setPage('tithe');
          }}
        >
          <Sparkles size={19} />
          <span>{lang === 'am' ? 'አሥራት' : 'Tithe'}</span>
        </button>
        <button
          type="button"
          className={`mobile-tab-btn ${page === 'charity' && !mobileMenuOpen ? 'active' : ''}`}
          onClick={() => {
            setMobileMenuOpen(false);
            setPage('charity');
          }}
        >
          <HeartHandshake size={19} />
          <span>{lang === 'am' ? 'በጎ አድራጎት' : 'Charity'}</span>
        </button>
        <button
          type="button"
          className={`mobile-tab-btn ${page === 'sundaySchool' && !mobileMenuOpen ? 'active' : ''}`}
          onClick={() => {
            setMobileMenuOpen(false);
            setPage('sundaySchool');
          }}
        >
          <Calendar size={19} />
          <span>{lang === 'am' ? 'ትምህርት' : 'School'}</span>
        </button>
        <button
          type="button"
          className={`mobile-tab-btn ${mobileMenuOpen ? 'active' : ''}`}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          <LayoutGrid size={19} />
          <span>{lang === 'am' ? 'ተጨማሪ' : 'More'}</span>
        </button>
      </nav>
    </div>
  );
}
