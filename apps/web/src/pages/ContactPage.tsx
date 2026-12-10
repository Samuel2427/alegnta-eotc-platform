import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquareHeart,
  Phone,
  QrCode,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

const FAQS = [
  {
    qAm: 'በቴሌብር ወይም በChapa የከፈልኩት አሥራት ደረሰኝ እንዴት አገኛለሁ?',
    qEn: 'How do I get my digital QR receipt after paying via telebirr or Chapa?',
    aAm: 'ክፍያውን እንዳረጋገጡ ወዲያውኑ በQR ኮድ የተደገፈ ዲጂታል ደረሰኝ ይከፈትልዎታል። እንዲሁም ሁልጊዜ በ"አሥራት እና መባዕ" ገጽ ላይ ያለፉትን ደረሰኞችዎን ማየትና ማተም ይችላሉ።',
    aEn: 'As soon as your payment is verified, a scannable QR digital receipt opens immediately. You can also view and print all past receipts anytime in the Tithe & Offering page.',
  },
  {
    qAm: 'የሰንበት ት/ቤት የምስክር ወረቀቴ ትክክለኛ መሆኑን እንዴት ማረጋገጥ ይቻላል?',
    qEn: 'How can someone verify that my Sunday School certificate is authentic?',
    aAm: 'በምስክር ወረቀቱ ላይ ያለውን QR ኮድ በስልክ ስካን በማድረግ ወይም በላይኛው ፍለጋ (🔍) ላይ የምስክር ወረቀቱን ፎቶ ወይም ኮድ (STB-...) በማስገባት ኦሪጅናል መሆኑን ማረጋገጥ ይቻላል።',
    aEn: 'Scan the QR code on the certificate or upload the certificate image / enter its STB-... code in the top Verify modal (🔍) to confirm it is system-issued.',
  },
  {
    qAm: 'የበጎ አድራጎት ድጋፌ ለታለመለት ዓላማ መድረሱን እንዴት አውቃለሁ?',
    qEn: 'How do I know my charity donation reaches the intended beneficiaries?',
    aAm: 'ሁሉም የበጎ አድራጎት መርሐ ግብሮች በአጥቢያውና በሀገረ ስብከቱ ኦዲት ኮሚቴ የተረጋገጡ ሲሆኑ የወጪ መዝገቡም በአስተዳደር ቁጥጥር ሥር ይመዘገባል።',
    aEn: 'Every charity campaign is verified by the diocese or parish audit committee, and every disbursement is logged with official approval references.',
  },
];

export function ContactPage() {
  const { user, lang, setVerifyModalOpen } = useApp();
  const [name, setName] = useState(user?.fullName ?? '');
  const [contact, setContact] = useState(user?.email ?? '');
  const [parish, setParish] = useState(user?.parishName ?? '');
  const [topic, setTopic] = useState<'TITHE' | 'CHARITY' | 'SUNDAY_SCHOOL' | 'TECH'>('TITHE');
  const [message, setMessage] = useState('');
  const [ticketCode, setTicketCode] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const topics = [
    { id: 'TITHE' as const, labelAm: 'አሥራትና ደረሰኝ', labelEn: 'Tithe & Receipt' },
    { id: 'CHARITY' as const, labelAm: 'በጎ አድራጎት', labelEn: 'Charity Aid' },
    { id: 'SUNDAY_SCHOOL' as const, labelAm: 'ሰንበት ት/ቤት', labelEn: 'Sunday School' },
    { id: 'TECH' as const, labelAm: 'የቴክኒክ ድጋፍ', labelEn: 'Technical Help' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = `TKT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketCode(code);
    setMessage('');
  };

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>{lang === 'am' ? 'ያግኙን — የአለኝታ ድጋፍ ማዕከል' : 'Contact Us — Alegnta Support Desk'}</h1>
          <p>
            {lang === 'am'
              ? 'ስለ አሥራት ደረሰኝ፣ ስለ በጎ አድራጎት ድጋፍ ወይም ስለ ሰንበት ትምህርት ቤት ማንኛውም ጥያቄ ካለዎት በደስታ እንረዳዎታለን።'
              : 'Our parish support team is here to assist you with tithe receipts, charity drives, and Sunday School courses.'}
          </p>
        </div>
        <button type="button" className="btn btn-gold" onClick={() => setVerifyModalOpen(true)}>
          <QrCode size={16} />
          <span>{lang === 'am' ? 'ደረሰኝ / ሰነድ አረጋግጥ' : 'Verify Receipt / Cert'}</span>
        </button>
      </div>

      {/* 4 Quick Support Highlight Cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <a href="tel:+251111234567" className="stat-card contact-highlight-card">
          <div className="contact-card-accent" style={{ background: '#0e5b37' }} />
          <div className="contact-card-head">
            <span className="contact-card-icon" style={{ background: 'var(--green-100)', color: 'var(--green-accent)' }}>
              <Phone size={20} />
            </span>
            <span className="badge badge-green">{lang === 'am' ? 'ቀጥታ ይደውሉ' : 'Call Now'}</span>
          </div>
          <div className="stat-label">{lang === 'am' ? 'የስልክ መስመር' : 'Phone Helpline'}</div>
          <div className="stat-value" style={{ fontSize: '1.12rem' }}>+251 11 123 4567</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-500)', marginTop: 4 }}>+251 911 200 001</div>
        </a>

        <a href="mailto:support@alegnta.org" className="stat-card contact-highlight-card">
          <div className="contact-card-accent" style={{ background: '#d49b27' }} />
          <div className="contact-card-head">
            <span className="contact-card-icon" style={{ background: 'var(--gold-100)', color: 'var(--gold-text)' }}>
              <Mail size={20} />
            </span>
            <span className="badge badge-gold">{lang === 'am' ? 'ኢሜይል ላክ' : 'Email'}</span>
          </div>
          <div className="stat-label">{lang === 'am' ? 'ኢሜይል' : 'Email Support'}</div>
          <div className="stat-value" style={{ fontSize: '1.08rem' }}>support@alegnta.org</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-500)', marginTop: 4 }}>
            {lang === 'am' ? 'በ24 ሰዓት ውስጥ ምላሽ' : 'Replies within 24 hours'}
          </div>
        </a>

        <div className="stat-card contact-highlight-card">
          <div className="contact-card-accent" style={{ background: '#0e5b37' }} />
          <div className="contact-card-head">
            <span className="contact-card-icon" style={{ background: 'var(--green-100)', color: 'var(--green-accent)' }}>
              <MapPin size={20} />
            </span>
            <span className="badge badge-green">{lang === 'am' ? 'አዲስ አበባ' : 'Addis Ababa'}</span>
          </div>
          <div className="stat-label">{lang === 'am' ? 'ዋና ቢሮ' : 'Headquarters'}</div>
          <div className="stat-value" style={{ fontSize: '1.08rem' }}>
            {lang === 'am' ? 'አራት ኪሎ፣ አዲስ አበባ' : 'Arat Kilo, Addis Ababa'}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-500)', marginTop: 4 }}>
            {lang === 'am' ? 'ጠቅላይ ቤተ ክህነት ግቢ' : 'EOTC Patriarchate Compound'}
          </div>
        </div>

        <div className="stat-card contact-highlight-card">
          <div className="contact-card-accent" style={{ background: '#d49b27' }} />
          <div className="contact-card-head">
            <span className="contact-card-icon" style={{ background: 'var(--gold-100)', color: 'var(--gold-text)' }}>
              <Clock size={20} />
            </span>
            <span className="badge badge-gold">{lang === 'am' ? 'ክፍት' : 'Open'}</span>
          </div>
          <div className="stat-label">{lang === 'am' ? 'የአገልግሎት ሰዓት' : 'Service Hours'}</div>
          <div className="stat-value" style={{ fontSize: '1.08rem' }}>
            {lang === 'am' ? 'ሰኞ – ቅዳሜ' : 'Mon – Sat'}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-500)', marginTop: 4 }}>
            {lang === 'am' ? '2:30 – 11:30 (በኢትዮጵያ ሰዓት)' : '8:30 AM – 5:30 PM EAT'}
          </div>
        </div>
      </div>

      <div className="two-col">
        {/* Left Column: Office Card + Regional Desks + FAQ */}
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <img
              src="/images/cathedral-hero.jpg"
              alt="EOTC Patriarchate & Cathedral"
              style={{ width: '100%', height: 170, objectFit: 'cover', display: 'block' }}
            />
            <div style={{ padding: 20 }}>
              <h2 className="card-title" style={{ marginBottom: 10 }}>
                <Building2 size={20} />
                <span>{lang === 'am' ? 'የአህጉረ ስብከት የድጋፍ መስኮቶች' : 'Regional Diocese Support Desks'}</span>
              </h2>
              <div style={{ display: 'grid', gap: 10, fontSize: '0.86rem' }}>
                {[
                  {
                    nameAm: 'የአዲስ አበባ ሀገረ ስብከት',
                    nameEn: 'Addis Ababa Diocese',
                    info: 'Arat Kilo · +251 11 123 4567',
                  },
                  {
                    nameAm: 'የማዕከላዊ ጎንደር ሀገረ ስብከት',
                    nameEn: 'Central Gondar Diocese',
                    info: 'Piassa, Gondar · +251 58 111 2233',
                  },
                  {
                    nameAm: 'የባሕር ዳር ሀገረ ስብከት',
                    nameEn: 'Bahir Dar Diocese',
                    info: 'St. George Square · +251 58 220 4455',
                  },
                  {
                    nameAm: 'የሲዳማ እና ሐዋሳ ሀገረ ስብከት',
                    nameEn: 'Sidama & Hawassa Diocese',
                    info: 'St. Gabriel Ave · +251 46 220 7788',
                  },
                ].map((d) => (
                  <div
                    key={d.nameEn}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 6,
                      padding: '8px 12px',
                      borderRadius: 10,
                      background: 'var(--cream-50)',
                      border: '1px solid var(--border-soft)',
                    }}
                  >
                    <strong style={{ color: 'var(--heading-accent)' }}>
                      {lang === 'am' ? d.nameAm : d.nameEn}
                    </strong>
                    <span style={{ color: 'var(--ink-500)', fontSize: '0.8rem' }}>{d.info}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Interactive FAQ */}
          <section className="card">
            <h2 className="card-title">
              <HelpCircle size={20} />
              <span>{lang === 'am' ? 'ተደጋጋሚ ጥያቄዎች (FAQ)' : 'Frequently Asked Questions'}</span>
            </h2>
            <div style={{ display: 'grid', gap: 10 }}>
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    style={{
                      border: '1px solid var(--border-soft)',
                      borderRadius: 12,
                      background: 'var(--cream-50)',
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      style={{
                        width: '100%',
                        background: 'none',
                        border: 'none',
                        padding: '12px 14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: 'var(--heading-accent)',
                        fontWeight: 700,
                        fontSize: '0.88rem',
                      }}
                    >
                      <span>{lang === 'am' ? item.qAm : item.qEn}</span>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {isOpen && (
                      <div
                        style={{
                          padding: '0 14px 12px',
                          fontSize: '0.84rem',
                          color: 'var(--ink-500)',
                          lineHeight: 1.65,
                        }}
                      >
                        {lang === 'am' ? item.aAm : item.aEn}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Polished Message Form */}
        <section className="card">
          <h2 className="card-title">
            <MessageSquareHeart size={20} />
            <span>{lang === 'am' ? 'ቀጥታ መልእክት ይላኩልን' : 'Send Us a Direct Message'}</span>
          </h2>
          <p style={{ margin: '0 0 16px', fontSize: '0.86rem', color: 'var(--ink-500)' }}>
            {lang === 'am'
              ? 'ጉዳይዎን ይምረጡና መልእክትዎን ይጻፉ — የድጋፍ ቡድናችን በተመዘገበ የትኬት ቁጥር ይከታተልልዎታል።'
              : 'Select a topic and send your inquiry — our support desk will follow up with a tracking reference.'}
          </p>

          {ticketCode && (
            <div className="alert-success" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
              <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
              <div>
                <strong>
                  {lang === 'am'
                    ? 'መልእክትዎ በተሳካ ሁኔታ ተልኳል!'
                    : 'Your message has been received!'}
                </strong>
                <div style={{ fontSize: '0.8rem', marginTop: 2 }}>
                  {lang === 'am' ? 'የድጋፍ መለያ ቁጥር፦ ' : 'Support Ticket ID: '}
                  <strong style={{ fontFamily: 'monospace' }}>{ticketCode}</strong>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="field">
              <label>{lang === 'am' ? 'የጥያቄ ርዕሰ ጉዳይ' : 'Select Topic'}</label>
              <div className="chip-row">
                {topics.map((tp) => (
                  <button
                    key={tp.id}
                    type="button"
                    className={`choice-chip ${topic === tp.id ? 'selected' : ''}`}
                    onClick={() => setTopic(tp.id)}
                  >
                    {lang === 'am' ? tp.labelAm : tp.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>{lang === 'am' ? 'ሙሉ ስም' : 'Full Name'}</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'am' ? 'ሙሉ ስምዎን ያስገቡ' : 'Your full name'}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label>{lang === 'am' ? 'ኢሜይል ወይም ስልክ' : 'Email or Phone'}</label>
                <input
                  className="input"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="09... / email"
                  required
                />
              </div>
              <div className="field">
                <label>{lang === 'am' ? 'አጥቢያ ቤተ ክርስቲያን (አማራጭ)' : 'Parish (Optional)'}</label>
                <input
                  className="input"
                  value={parish}
                  onChange={(e) => setParish(e.target.value)}
                  placeholder={lang === 'am' ? 'ለምሳሌ ቅድስት ሥላሴ' : 'e.g. Holy Trinity'}
                />
              </div>
            </div>

            <div className="field">
              <label>{lang === 'am' ? 'ዝርዝር መልእክት' : 'Message Details'}</label>
              <textarea
                className="textarea"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={lang === 'am' ? 'መልእክትዎን ወይም ጥያቄዎን እዚህ ይጻፉ...' : 'Write your message or question here...'}
                required
              />
            </div>

            <button type="submit" className="btn btn-gold">
              <Send size={15} />
              <span>{lang === 'am' ? 'መልእክት ላክ' : 'Send Message'}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
