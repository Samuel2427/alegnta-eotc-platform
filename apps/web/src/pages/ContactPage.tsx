import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function ContactPage() {
  const { user, lang } = useApp();
  const [name, setName] = useState(user?.fullName ?? '');
  const [contact, setContact] = useState(user?.email ?? '');
  const [topic, setTopic] = useState('TITHE');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setMessage('');
  };

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>{lang === 'am' ? 'ያግኙን — የአለኝታ ድጋፍ ማዕከል' : 'Contact Us — Alegnta Support Desk'}</h1>
          <p>
            {lang === 'am'
              ? 'ስለ አሥራት ደረሰኝ፣ ስለ በጎ አድራጎት ድጋፍ ወይም ስለ ሰንበት ትምህርት ቤት ማንኛውም ጥያቄ ካለዎት ያግኙን።'
              : 'Reach out to our parish support team for questions about tithe receipts, charity campaigns, or Sunday School.'}
          </p>
        </div>
      </div>

      <div className="two-col">
        <section className="card">
          <h2 className="card-title">
            <Phone size={20} />
            <span>{lang === 'am' ? 'የመገናኛ አድራሻዎች' : 'Support Channels'}</span>
          </h2>

          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <MapPin size={20} color="var(--green-accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ color: 'var(--heading-accent)' }}>
                  {lang === 'am' ? 'ዋና ቢሮ' : 'Head Office'}
                </strong>
                <div style={{ fontSize: '0.88rem', color: 'var(--ink-500)' }}>
                  {lang === 'am'
                    ? 'አራት ኪሎ፣ የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን ጠቅላይ ቤተ ክህነት ግቢ፣ አዲስ አበባ'
                    : 'Arat Kilo, EOTC Patriarchate Compound, Addis Ababa, Ethiopia'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Phone size={20} color="var(--green-accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ color: 'var(--heading-accent)' }}>
                  {lang === 'am' ? 'የስልክ መስመር' : 'Phone Support'}
                </strong>
                <div style={{ fontSize: '0.88rem', color: 'var(--ink-500)' }}>+251 11 123 4567 / +251 911 200 001</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Mail size={20} color="var(--green-accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ color: 'var(--heading-accent)' }}>
                  {lang === 'am' ? 'ኢሜይል' : 'Email'}
                </strong>
                <div style={{ fontSize: '0.88rem', color: 'var(--ink-500)' }}>support@alegnta.org</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Clock size={20} color="var(--green-accent)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ color: 'var(--heading-accent)' }}>
                  {lang === 'am' ? 'የአገልግሎት ሰዓት' : 'Service Hours'}
                </strong>
                <div style={{ fontSize: '0.88rem', color: 'var(--ink-500)' }}>
                  {lang === 'am'
                    ? 'ከሰኞ እስከ ቅዳሜ፡ 2:30 - 11:30 (በኢትዮጵያ ሰዓት አቆጣጠር)'
                    : 'Monday – Saturday: 8:30 AM – 5:30 PM EAT'}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">
            <Send size={20} />
            <span>{lang === 'am' ? 'መልእክት ይላኩ' : 'Send Us a Message'}</span>
          </h2>

          {sent && (
            <div className="alert-success" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={18} />
              <span>
                {lang === 'am'
                  ? 'መልእክትዎ በተሳካ ሁኔታ ተልኳል። የድጋፍ ቡድናችን በቅርቡ ያነጋግርዎታል።'
                  : 'Your message has been received. Our support team will respond shortly.'}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="field">
              <label>{lang === 'am' ? 'ሙሉ ስም' : 'Full Name'}</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label>{lang === 'am' ? 'ኢሜይል ወይም ስልክ' : 'Email or Phone'}</label>
              <input
                className="input"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label>{lang === 'am' ? 'ርዕሰ ጉዳይ' : 'Topic'}</label>
              <select className="select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="TITHE">{lang === 'am' ? 'አሥራትና ደረሰኝ' : 'Tithe & Digital Receipt'}</option>
                <option value="CHARITY">{lang === 'am' ? 'የበጎ አድራጎት ድጋፍ' : 'Charity Support'}</option>
                <option value="SUNDAY_SCHOOL">{lang === 'am' ? 'ሰንበት ትምህርት ቤት' : 'Sunday School'}</option>
                <option value="OTHER">{lang === 'am' ? 'ሌላ ጥያቄ' : 'General Inquiry'}</option>
              </select>
            </div>

            <div className="field">
              <label>{lang === 'am' ? 'መልእክት' : 'Message'}</label>
              <textarea
                className="textarea"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={lang === 'am' ? 'መልእክትዎን እዚህ ይጻፉ...' : 'Write your message here...'}
                required
              />
            </div>

            <button type="submit" className="btn btn-green">
              <Send size={15} />
              <span>{lang === 'am' ? 'መልእክት ላክ' : 'Send Message'}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
