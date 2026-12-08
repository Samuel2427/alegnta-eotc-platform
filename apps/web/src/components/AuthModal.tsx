import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserPlus, X } from 'lucide-react';
import type { Parish } from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

const DEMO_ACCOUNTS = [
  {
    email: 'member@alegnta.org',
    labelEn: 'Faithful Member',
    labelAm: 'ምእመን (ተማሪ)',
    name: 'Selamawit Tadesse',
  },
  {
    email: 'teacher@alegnta.org',
    labelEn: 'Sunday School Teacher',
    labelAm: 'የሰንበት ት/ቤት መምህር',
    name: 'Diakon Dawit Bekele',
  },
  {
    email: 'parish@alegnta.org',
    labelEn: 'Parish Treasurer',
    labelAm: 'የአጥቢያ ገንዘብ ያዥ',
    name: 'Kesis Getachew Hailu',
  },
  {
    email: 'admin@alegnta.org',
    labelEn: 'Patriarchate National Admin',
    labelAm: 'ብሔራዊ ጠቅላይ አስተዳዳሪ',
    name: 'Megabi Haddis Tewodros',
  },
];

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginSuccess, lang } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+2519');
  const [parishId, setParishId] = useState('par-trinity');
  const [commitment, setCommitment] = useState('1500');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (authModalOpen && parishes.length === 0) {
      api.getParishes().then((res) => setParishes(res.parishes)).catch(() => {});
    }
  }, [authModalOpen, parishes.length]);

  if (!authModalOpen) return null;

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
    <div className="modal-backdrop" onClick={() => setAuthModalOpen(false)}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, color: '#0a4629', fontSize: '1.25rem' }}>
              {mode === 'login'
                ? lang === 'am'
                  ? 'ወደ አለኝታ ይግቡ'
                  : 'Sign In to Alegnta'
                : lang === 'am'
                  ? 'አዲስ አባል ይመዝገቡ'
                  : 'Register Member Account'}
            </h2>
            <div style={{ fontSize: '0.8rem', color: '#5c6f62' }}>
              {lang === 'am'
                ? 'አሥራት፣ በጎ አድራጎት እና ሰንበት ት/ቤት'
                : 'Tithe Stewardship, Charity & Sunday School'}
            </div>
          </div>
          <button className="icon-circle-btn" onClick={() => setAuthModalOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="chip-row" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`choice-chip ${mode === 'login' ? 'selected' : ''}`}
            onClick={() => setMode('login')}
          >
            {lang === 'am' ? 'መግቢያ' : 'Sign In'}
          </button>
          <button
            type="button"
            className={`choice-chip ${mode === 'register' ? 'selected' : ''}`}
            onClick={() => setMode('register')}
          >
            <UserPlus size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {lang === 'am' ? 'አዲስ ምዝገባ' : 'Create Account'}
          </button>
        </div>

        {error && (
          <div className="alert-error" style={{ marginBottom: 12 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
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
                  placeholder="+251911000000"
                  required
                />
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
              <div className="field">
                <label>{lang === 'am' ? 'ወርሃዊ የአሥራት ዕቅድ (ብር)' : 'Monthly Tithe Goal (ETB)'}</label>
                <input
                  className="input"
                  type="number"
                  min={0}
                  value={commitment}
                  onChange={(e) => setCommitment(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="field">
            <label>{lang === 'am' ? 'ኢሜይል' : 'Email'}</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@alegnta.org"
              required
            />
          </div>

          <div className="field">
            <label>{lang === 'am' ? 'የይለፍ ቃል' : 'Password'}</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-green" disabled={busy}>
            {busy
              ? lang === 'am'
                ? 'በመግባት ላይ...'
                : 'Signing in...'
              : mode === 'login'
                ? lang === 'am'
                  ? 'ግባ'
                  : 'Sign In'
                : lang === 'am'
                  ? 'ተመዝገብ'
                  : 'Register Account'}
          </button>
        </form>

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #e3dcc8' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#5c6f62', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={15} color="#0e5b37" />
            {lang === 'am'
              ? 'በአንድ ጠቅታ የሙከራ መለያዎችን ይሞክሩ (Password123!)'
              : 'Quick Role Demo Sign-In (Password123!)'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                className="btn btn-outline btn-sm"
                style={{ justifyContent: 'flex-start', textAlign: 'left', borderRadius: 10, padding: '8px 10px' }}
                disabled={busy}
                onClick={() => quickDemoLogin(acc.email)}
              >
                <div>
                  <div style={{ fontSize: '0.76rem', color: '#0e5b37', fontWeight: 800 }}>
                    {lang === 'am' ? acc.labelAm : acc.labelEn}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#5c6f62', fontWeight: 500 }}>{acc.name}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
