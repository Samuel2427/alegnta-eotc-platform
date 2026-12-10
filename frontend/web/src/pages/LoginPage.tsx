import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Headphones,
  Home,
  Lock,
  Mail,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  Sun,
  User as UserIcon,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import type { Diocese, Parish } from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';
import { AlegntaLogo } from '../components/AlegntaLogo.tsx';

export function LoginPage() {
  const { lang, setLang, theme, toggleTheme, tr, setPage, intendedPage, loginSuccess, setVerifyModalOpen } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dioceseId, setDioceseId] = useState('dio-addis');
  const [parishId, setParishId] = useState('par-trinity');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getDioceses().then((res) => setDioceses(res.dioceses)).catch(() => {});
    api.getParishes().then((res) => setParishes(res.parishes)).catch(() => {});
  }, []);

  const filteredParishes = parishes.filter((p) => !dioceseId || p.dioceseId === dioceseId);

  const handleDioceseChange = (nextDioceseId: string) => {
    setDioceseId(nextDioceseId);
    const firstMatch = parishes.find((p) => p.dioceseId === nextDioceseId);
    if (firstMatch) setParishId(firstMatch.id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await api.login(email.trim().toLowerCase(), password);
        loginSuccess(res.token, res.user);
      } else {
        const res = await api.register({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          password,
          parishId,
          preferredLanguage: lang,
        });
        loginSuccess(res.token, res.user);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      if (msg.toLowerCase().includes('invalid')) {
        setError(
          lang === 'am'
            ? 'ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም። (ለሙከራ መለያ: member@alegnta.org / Password123!)'
            : 'Invalid email or password. (Demo member: member@alegnta.org / Password123!)',
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`login-screen ${theme === 'night' ? 'login-screen-night' : 'login-screen-day'}`}>
      <img
        src="/images/login-bg.jpg"
        alt="Ethiopian Orthodox Processional Cross and Holy Trinity Cathedral"
        className="login-bg-img"
      />
      <div className="login-bg-overlay" />

      {/* Translucent Top Bar */}
      <header className="login-topbar">
        <div className="container login-topbar-inner">
          <div className="brand" onClick={() => setPage('home')} style={{ color: '#fff' }}>
            <AlegntaLogo size={40} variant="dark" />
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>
                {tr('brandName')}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.78)', fontWeight: 600 }}>
                {tr('brandTagline')}
              </div>
            </div>
          </div>

          <nav className="login-nav-links">
            <button type="button" onClick={() => setPage('home')}>
              <Home size={14} />
              <span>{tr('navHome')}</span>
            </button>
            <button type="button" onClick={() => setPage('tithe')}>
              <Users size={14} />
              <span>{tr('navTithe')}</span>
            </button>
            <button type="button" onClick={() => setPage('sundaySchool')}>
              <BookOpen size={14} />
              <span>{tr('navSundaySchool')}</span>
            </button>
            <button type="button" onClick={() => setPage('charity')}>
              <Phone size={14} />
              <span>{tr('navCharity')}</span>
            </button>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={() => setLang(lang === 'am' ? 'en' : 'am')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                padding: '6px 12px',
                borderRadius: 999,
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Globe size={14} color="#e5b342" />
              <span>{lang === 'am' ? 'አማርኛ' : 'English'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.28)',
                background: theme === 'night' ? 'rgba(229,179,66,0.2)' : 'rgba(255,255,255,0.14)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              title={theme === 'day' ? 'Switch to Night Mode' : 'Switch to Day Mode'}
              aria-label="Toggle Day and Night mode"
            >
              {theme === 'day' ? <Moon size={15} /> : <Sun size={15} color="#fce29c" />}
            </button>

            <button
              type="button"
              onClick={() => setVerifyModalOpen(true)}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              title={tr('verifyReceipt')}
            >
              <Search size={15} />
            </button>

            <button
              type="button"
              className="btn btn-gold btn-sm"
              style={{ border: '1px solid #fce29c' }}
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              <UserIcon size={14} />
              <span>{lang === 'am' ? 'ግባ' : 'Sign In'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <div className="container login-main">
        {/* Left Inspirational Column */}
        <div className="login-left">
          <div className="login-pill-badge">
            <span>✝</span>
            <span>
              {lang === 'am' ? 'አለኝታ ዲጂታል ድጋፍ መድረክ' : 'Alegnta EOTC Digital Support Platform'}
            </span>
          </div>

          <h1 className="login-headline">
            <span style={{ display: 'block', color: '#ffffff' }}>
              {lang === 'am' ? 'መንፈሳዊ አገልግሎት' : 'Spiritual Service'}
            </span>
            <span style={{ display: 'block', color: '#e5b342' }}>
              {lang === 'am' ? 'በዲጂታል መንገድ' : 'The Digital Way'}
            </span>
          </h1>

          <p className="login-subtext">
            {lang === 'am'
              ? 'በአለኝታ የተማሪዎች እና የአባቶች ለምእመናን ሁሉ አገልግሎት በቀላሉ ይደርሱ!'
              : 'Access parish tithe stewardship, verified church charity support, and Sunday School courses from anywhere.'}
          </p>

          <div className="login-features">
            <div className="login-feature-item">
              <span className="login-feature-icon">
                <ShieldCheck size={16} />
              </span>
              <span>{lang === 'am' ? 'ደህንነት እና ግልጽነት' : 'Security & Full Transparency'}</span>
            </div>
            <div className="login-feature-item">
              <span className="login-feature-icon">
                <Zap size={16} />
              </span>
              <span>{lang === 'am' ? 'ፈጣን አገልግሎት' : 'Fast Digital Stewardship'}</span>
            </div>
            <div className="login-feature-item">
              <span className="login-feature-icon">
                <Headphones size={16} />
              </span>
              <span>{lang === 'am' ? 'ባለሙያ ድጋፍ' : 'Dedicated Parish Support'}</span>
            </div>
          </div>

          <div className="login-quote-block">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: 0.7, marginBottom: 8 }}>
              <span style={{ flex: 1, height: 1, background: 'rgba(229,179,66,0.45)' }} />
              <span style={{ color: '#e5b342', fontSize: '0.85rem' }}>✝</span>
              <span style={{ flex: 1, height: 1, background: 'rgba(229,179,66,0.45)' }} />
            </div>
            <div style={{ color: '#fce29c', fontWeight: 700, fontSize: '0.96rem', textAlign: 'center' }}>
              {lang === 'am' ? '“በእግዚአብሔር ስብሐት ይሁን!”' : '“Glory be to God in all service!”'}
            </div>
          </div>
        </div>

        {/* Right Floating Member Auth Card */}
        <div className="login-card-wrap">
          <div className="login-crest-badge" aria-hidden="true">
            <AlegntaLogo size={50} variant="light" />
          </div>

          <div className="login-card">
            <h2 className="login-card-title">
              {mode === 'login'
                ? lang === 'am'
                  ? 'እንኳን ደህና መጡ!'
                  : 'Welcome Back!'
                : lang === 'am'
                  ? 'አዲስ አባል ይመዝገቡ'
                  : 'Create Member Account'}
            </h2>
            <p className="login-card-subtitle">
              {mode === 'login'
                ? lang === 'am'
                  ? 'ወደ አባልነት መለያዎ ለመግባት አካውንትዎን ይጠቀሙ'
                  : 'Sign in with your member account'
                : lang === 'am'
                  ? 'ከአጥቢያ ቤተ ክርስቲያንዎ ጋር ይገናኙ'
                  : 'Connect with your Ethiopian Orthodox parish'}
            </p>

            {/* Pill Tab Switcher */}
            <div className="login-tabs">
              <button
                type="button"
                className={`login-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
              >
                <UserIcon size={14} />
                <span>{lang === 'am' ? 'መለያ ይግቡ (Sign In)' : 'Sign In'}</span>
              </button>
              <button
                type="button"
                className={`login-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setError('');
                  setMode('register');
                }}
              >
                <UserPlus size={14} />
                <span>{lang === 'am' ? 'አዲስ መዝገብ' : 'Register'}</span>
              </button>
            </div>

            {intendedPage && (
              <div className="alert-success" style={{ marginBottom: 12, textAlign: 'center' }}>
                {lang === 'am'
                  ? 'ይህንን አገልግሎት ለመጠቀም እባክዎ መጀመሪያ ይግቡ ወይም ይመዝገቡ።'
                  : 'Please sign in or register first to access this service.'}
              </div>
            )}

            {error && (
              <div className="alert-error" style={{ marginBottom: 12 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-grid" style={{ gap: 14 }}>
              {mode === 'register' && (
                <>
                  <div className="field">
                    <label>{lang === 'am' ? 'ሙሉ ስም' : 'Full Name'}</label>
                    <input
                      className="input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Abebe Kebede"
                      required
                    />
                  </div>
                  <div className="field">
                    <label>{lang === 'am' ? 'ስልክ ቁጥር' : 'Phone Number'}</label>
                    <input
                      className="input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+2519..."
                      required
                    />
                  </div>
                  <div className="grid-2-responsive">
                    <div className="field">
                      <label>{lang === 'am' ? 'ሀገረ ስብከት' : 'Diocese'}</label>
                      <select
                        className="select"
                        value={dioceseId}
                        onChange={(e) => handleDioceseChange(e.target.value)}
                      >
                        {dioceses.map((d) => (
                          <option key={d.id} value={d.id}>
                            {lang === 'am' ? d.nameAm : d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label>{lang === 'am' ? 'አጥቢያ ቤተ ክርስቲያን' : 'Home Parish'}</label>
                      <select className="select" value={parishId} onChange={(e) => setParishId(e.target.value)}>
                        {filteredParishes.map((p) => (
                          <option key={p.id} value={p.id}>
                            {lang === 'am' ? p.nameAm : p.name} ({p.city})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div className="field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Mail size={13} />
                  <span>{lang === 'am' ? 'ኢሜይል' : 'Email'}</span>
                </label>
                <div className="login-input-wrap">
                  <Mail size={16} className="login-field-icon" />
                  <input
                    type="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={lang === 'am' ? 'ኢሜይልዎን ያስገቡ' : 'Enter your email'}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Lock size={13} />
                  <span>{lang === 'am' ? 'የይለፍ ቃል' : 'Password'}</span>
                </label>
                <div className="login-input-wrap">
                  <Lock size={16} className="login-field-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={lang === 'am' ? 'የይለፍ ቃል ያስገቡ' : 'Enter your password'}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#5c6f62',
                      padding: 0,
                      display: 'inline-flex',
                    }}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-green"
                style={{ width: '100%', padding: '12px 18px', fontSize: '0.95rem', marginTop: 4 }}
                disabled={busy}
              >
                <span>
                  {busy
                    ? lang === 'am'
                      ? 'በመግባት ላይ...'
                      : 'Signing in...'
                    : mode === 'login'
                      ? lang === 'am'
                        ? 'ይግቡ'
                        : 'Sign In'
                      : lang === 'am'
                        ? 'ተመዝገብ'
                        : 'Create Account'}
                </span>
                <ArrowRight size={16} />
              </button>

              {mode === 'login' && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%' }}
                  disabled={busy}
                  onClick={async () => {
                    setError('');
                    setBusy(true);
                    try {
                      const res = await api.login('member@alegnta.org', 'Password123!');
                      loginSuccess(res.token, res.user);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Demo login failed');
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <ShieldCheck size={14} />
                  <span>
                    {lang === 'am'
                      ? 'በሙከራ አባል መለያ ይግቡ (member@alegnta.org)'
                      : 'Quick Demo Member Sign-In'}
                  </span>
                </button>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Bottom sweeping wave & tagline */}
      <svg className="login-bottom-wave" viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d="M0,45 C420,125 980,85 1440,55 L1440,120 L0,120 Z" fill="#d49b27" opacity="0.9" />
        <path d="M0,62 C440,132 1020,96 1440,68 L1440,120 L0,120 Z" fill="#08361f" />
      </svg>
      <div className="login-bottom-caption">
        EOTC Digital Support Platform &nbsp;|&nbsp;{' '}
        {lang === 'am' ? 'በአለኝታ ለቤተ ክርስቲያን አገልግሎት' : 'Serving Faith & Stewardship'}
      </div>
    </div>
  );
}
