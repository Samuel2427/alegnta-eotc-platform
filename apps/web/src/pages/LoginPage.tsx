import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  FileText,
  Globe,
  GraduationCap,
  Headphones,
  Home,
  KeyRound,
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
import type { Parish } from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

const DEMO_ACCOUNTS = [
  {
    email: 'member@alegnta.org',
    labelEn: 'Member Sign-In',
    labelAm: 'በአባልነት ይግቡ',
    name: 'Selamawit Tadesse',
    icon: <KeyRound size={16} color="#0e5b37" />,
  },
  {
    email: 'teacher@alegnta.org',
    labelEn: 'Teacher Sign-In',
    labelAm: 'በመምህርነት ይግቡ',
    name: 'Diakon Dawit Bekele',
    icon: <Users size={16} color="#0e5b37" />,
  },
  {
    email: 'parish@alegnta.org',
    labelEn: 'Treasurer Sign-In',
    labelAm: 'በገንዘብ ያዥ ይግቡ',
    name: 'Kesis Getachew Hailu',
    icon: <GraduationCap size={16} color="#0e5b37" />,
  },
  {
    email: 'admin@alegnta.org',
    labelEn: 'Admin Sign-In',
    labelAm: 'በአስተዳዳሪ ይግቡ',
    name: 'Megabi Haddis Tewodros',
    icon: <ShieldCheck size={16} color="#0e5b37" />,
  },
];

export function LoginPage() {
  const { lang, setLang, tr, setPage, loginSuccess, setVerifyModalOpen } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [email, setEmail] = useState('member@alegnta.org');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [duskMode, setDuskMode] = useState(true);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+2519');
  const [parishId, setParishId] = useState('par-trinity');
  const [commitment, setCommitment] = useState('1500');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getParishes().then((res) => setParishes(res.parishes)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await api.login(email, password);
        loginSuccess(res.token, res.user);
      } else {
        const res = await api.register({
          fullName,
          email,
          phone,
          password,
          parishId,
          preferredLanguage: lang,
          monthlyTitheCommitmentEtb: Number(commitment) || 0,
        });
        loginSuccess(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string) => {
    setError('');
    setBusy(true);
    try {
      const res = await api.login(demoEmail, 'Password123!');
      loginSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`login-screen ${duskMode ? '' : 'login-screen-bright'}`}>
      <img
        src="/images/login-bg.jpg"
        alt="Ethiopian Orthodox Processional Cross and Holy Trinity Cathedral"
        className="login-bg-img"
      />
      <div className="login-bg-overlay" />

      {/* Translucent Dark Emerald Top Bar */}
      <header className="login-topbar">
        <div className="container login-topbar-inner">
          <div className="brand" onClick={() => setPage('home')} style={{ color: '#fff' }}>
            <svg width="38" height="38" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="30" fill="#093a22" stroke="#d49b27" strokeWidth="2.5" />
              <path d="M32 10 L35 25 L50 28 L35 31 L32 52 L29 31 L14 28 L29 25 Z" fill="#e5b342" />
              <circle cx="32" cy="28" r="4.5" fill="#093a22" />
            </svg>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>
                {tr('brandName')}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>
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
              <span>{lang === 'am' ? 'አገልግሎቶች' : 'Services'}</span>
            </button>
            <button type="button" onClick={() => setPage('sundaySchool')}>
              <BookOpen size={14} />
              <span>{lang === 'am' ? 'የተለያዩ መረጃዎች' : 'Sunday School'}</span>
            </button>
            <button type="button" onClick={() => setPage('reports')}>
              <FileText size={14} />
              <span>{lang === 'am' ? 'ጥያቄዎች' : 'Reports'}</span>
            </button>
            <button type="button" onClick={() => setPage('charity')}>
              <Phone size={14} />
              <span>{lang === 'am' ? 'ድጋፍ' : 'Support'}</span>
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
              onClick={() => setDuskMode((v) => !v)}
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
              title="Toggle Twilight Contrast"
            >
              {duskMode ? <Moon size={15} /> : <Sun size={15} color="#fce29c" />}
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

        {/* Right Floating White Auth Card */}
        <div className="login-card-wrap">
          <div className="login-crest-badge" aria-hidden="true">
            <svg width="48" height="48" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="29" fill="#ffffff" stroke="#e5b342" strokeWidth="3" />
              <path d="M32 11 L35 25 L49 28 L35 31 L32 51 L29 31 L15 28 L29 25 Z" fill="#d49b27" />
              <path
                d="M17 44 C22 50, 42 50, 47 44"
                fill="none"
                stroke="#0e5b37"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="login-card">
            <h2 style={{ margin: '10px 0 4px', textAlign: 'center', color: '#0a4629', fontSize: '1.45rem', fontWeight: 800 }}>
              {mode === 'login'
                ? lang === 'am'
                  ? 'እንኳን ደህና መጡ!'
                  : 'Welcome Back!'
                : lang === 'am'
                  ? 'አዲስ አባል ይመዝገቡ'
                  : 'Create Member Account'}
            </h2>
            <p style={{ margin: '0 0 18px', textAlign: 'center', color: '#5c6f62', fontSize: '0.82rem' }}>
              {mode === 'login'
                ? lang === 'am'
                  ? 'ወደ መለያዎ ለመግባት አካውንትዎን ይጠቀሙ'
                  : 'Sign in with your email to access your parish account'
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

            {error && (
              <div className="alert-error" style={{ marginBottom: 12 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-grid" style={{ gap: 12 }}>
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
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="field">
                      <label>{lang === 'am' ? 'ስልክ ቁጥር' : 'Phone'}</label>
                      <input
                        className="input"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="field">
                      <label>{lang === 'am' ? 'ወርሃዊ አሥራት (ETB)' : 'Monthly Tithe'}</label>
                      <input
                        className="input"
                        type="number"
                        min={0}
                        value={commitment}
                        onChange={(e) => setCommitment(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label>{lang === 'am' ? 'አጥቢያ ቤተ ክርስቲያን' : 'Home Parish'}</label>
                    <select className="select" value={parishId} onChange={(e) => setParishId(e.target.value)}>
                      {parishes.map((p) => (
                        <option key={p.id} value={p.id}>
                          {lang === 'am' ? p.nameAm : p.name} ({p.city})
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Mail size={13} color="#5c6f62" />
                  <span>{lang === 'am' ? 'ኢሜይል' : 'Email'}</span>
                </label>
                <div className="login-input-wrap">
                  <Mail size={16} color="#5c6f62" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="member@alegnta.org"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Lock size={13} color="#5c6f62" />
                  <span>{lang === 'am' ? 'የይለፍ ቃል' : 'Password'}</span>
                </label>
                <div className="login-input-wrap">
                  <Lock size={16} color="#5c6f62" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••"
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
            </form>

            {/* Quick Demo Role Login Grid */}
            <div style={{ marginTop: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.75rem',
                  color: '#5c6f62',
                  fontWeight: 600,
                  marginBottom: 10,
                }}
              >
                <span style={{ flex: 1, height: 1, background: '#e3dcc8' }} />
                <span>
                  {lang === 'am'
                    ? 'ወይም በእነዚህ መንገዶች ይግቡ (Password123!)'
                    : 'Or quick sign-in (Password123!)'}
                </span>
                <span style={{ flex: 1, height: 1, background: '#e3dcc8' }} />
              </div>

              <div className="login-demo-grid">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    className="login-demo-btn"
                    disabled={busy}
                    onClick={() => quickDemoLogin(acc.email)}
                  >
                    <span className="login-demo-icon">{acc.icon}</span>
                    <span>
                      <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#0a4629' }}>
                        {lang === 'am' ? acc.labelAm : acc.labelEn}
                      </div>
                      <div style={{ fontSize: '0.71rem', color: '#5c6f62' }}>{acc.name}</div>
                    </span>
                  </button>
                ))}
              </div>
            </div>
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
