import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  HandHeart,
  HeartHandshake,
  Info,
  MapPin,
  Megaphone,
  Phone,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { formatEthiopianDate, type Announcement, type PlatformAnalytics } from '@eotc/shared';
import { ChurchFeastsCalendar } from '../components/ChurchFeastsCalendar.tsx';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../lib/api.ts';

const HERO_SLIDES = [
  {
    src: '/images/cathedral-hero.jpg',
    captionAm: 'መንበረ ጸባዖት ቅድስት ሥላሴ ካቴድራል · አዲስ አበባ',
    captionEn: 'Holy Trinity Cathedral · Addis Ababa',
  },
  {
    src: '/images/hero-lalibela.jpg',
    captionAm: 'ቅዱስ ላሊበላ ቤተ ጊዮርጊስ · ሰሜን ወሎ',
    captionEn: 'Bete Giyorgis Rock-Hewn Church · Lalibela',
  },
  {
    src: '/images/login-bg.jpg',
    captionAm: 'መንፈሳዊ አገልግሎትና ታማኝ አስተዳደር',
    captionEn: 'Sacred Stewardship & Spiritual Heritage',
  },
  {
    src: '/images/sunday-school.jpg',
    captionAm: 'የሰንበት ትምህርት ቤት ወጣቶች ትምህርት',
    captionEn: 'Senbet Timhirt Bet Youth Education',
  },
];

export function HomePage() {
  const { user, lang, tr, setPage } = useApp();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [newsIndex, setNewsIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setNewsIndex((prev) => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [announcements.length]);

  const isStaff = Boolean(
    user && ['NATIONAL_ADMIN', 'DIOCESE_ADMIN', 'PARISH_ADMIN', 'TEACHER'].includes(user.role),
  );

  useEffect(() => {
    api.getAnnouncements().then((r) => setAnnouncements(r.announcements)).catch(() => { });
    if (isStaff) {
      api.getAnalyticsOverview().then(setAnalytics).catch(() => { });
    } else {
      setAnalytics(null);
    }
  }, [isStaff]);

  return (
    <div>
      {/* Hero Banner Slideshow */}
      <section className="hero-wrapper">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.captionEn}
            className={`hero-bg-photo ${idx === slideIndex ? 'active' : ''}`}
          />
        ))}
        <div className="hero-overlay" />

        <div className="container hero-content">
          <div className="hero-left">
            <div className="hero-date-chip">
              <Calendar size={14} />
              <span>{formatEthiopianDate(new Date(), lang)}</span>
              {analytics && (
                <span>
                  · {analytics.totals.totalParishes}{' '}
                  {lang === 'am' ? 'አጥቢያዎች' : 'Parishes'}
                </span>
              )}
            </div>

            <h1 className="hero-title">{tr('heroHeadline')}</h1>
            <h2 className="hero-subhead">{tr('heroSubhead')}</h2>
            <p className="hero-desc">{tr('heroDesc')}</p>

            <div className="hero-ctas">
              <button type="button" className="btn btn-gold" onClick={() => setPage('tithe')}>
                <Play size={14} fill="currentColor" />
                <span>{tr('heroPrimaryBtn')}</span>
                <ArrowRight size={15} />
              </button>
              <button type="button" className="btn btn-green" onClick={() => setPage(isStaff ? 'reports' : 'charity')}>
                <BookOpen size={15} />
                <span>{isStaff ? tr('heroSecondaryBtn') : tr('cardCharityTitle')}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="hero-right-controls">
            <div className="hero-verse-badge">
              <div>{tr('heroVerse')}</div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>
                {lang === 'am' ? HERO_SLIDES[slideIndex].captionAm : HERO_SLIDES[slideIndex].captionEn}
              </div>
            </div>

            <div className="hero-slider-bar">
              <button
                type="button"
                className="hero-slider-arrow"
                onClick={() =>
                  setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                aria-label="Previous slide"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="hero-slider-dots">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    className={`hero-slider-dot ${idx === slideIndex ? 'active' : ''}`}
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                className="hero-slider-arrow"
                onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Next slide"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <svg className="hero-wave" viewBox="0 0 1440 70" preserveAspectRatio="none">
          <path
            d="M0,25 C340,78 960,-10 1440,38 L1440,70 L0,70 Z"
            fill="#f7f3e6"
          />
        </svg>
      </section>

      {/* 3 Overlapping Feature Cards */}
      <section className="container">
        <div className="feature-cards-row">
          <article className="feature-card">
            <img src="/images/golden-cross.jpg" alt="Tithe and Offering" className="feature-card-img" />
            <div>
              <div className="feature-icon-badge">
                <HandHeart size={18} />
              </div>
              <h3>{tr('cardTitheTitle')}</h3>
              <p>{tr('cardTitheDesc')}</p>
              <button type="button" className="btn btn-green btn-sm" onClick={() => setPage('tithe')}>
                <span>{tr('learnMore')}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </article>

          <article className="feature-card">
            <img src="/images/charity-aid.jpg" alt="Church Charity Support" className="feature-card-img" />
            <div>
              <div className="feature-icon-badge">
                <HeartHandshake size={18} />
              </div>
              <h3>{tr('cardCharityTitle')}</h3>
              <p>{tr('cardCharityDesc')}</p>
              <button type="button" className="btn btn-green btn-sm" onClick={() => setPage('charity')}>
                <span>{tr('learnMore')}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </article>

          <article className="feature-card">
            <img src="/images/sunday-school.jpg" alt="Sunday School Education" className="feature-card-img" />
            <div>
              <div className="feature-icon-badge">
                <BookOpen size={18} />
              </div>
              <h3>{tr('cardSundayTitle')}</h3>
              <p>{tr('cardSundayDesc')}</p>
              <button
                type="button"
                className="btn btn-green btn-sm"
                onClick={() => setPage('sundaySchool')}
              >
                <span>{tr('learnMore')}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </article>
        </div>

        {/* Lower 3-Column Bento Grid */}
        <div className="bento-grid">
          {/* Column 1: News & Announcements */}
          <section className="panel-card">
            <div className="panel-green-header">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Megaphone size={17} />
                {tr('newsTitle')}
              </span>
              {isStaff && (
                <button
                  type="button"
                  onClick={() => setPage('reports')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fce29c',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  {tr('viewAll')} <ArrowRight size={13} />
                </button>
              )}
            </div>
            <div className="news-carousel">
              {announcements.length > 0 && (() => {
                const activeNews = announcements[newsIndex % announcements.length];
                return (
                  <>
                    <div key={activeNews.id} className="news-slide-card">
                      <img src={activeNews.imageUrl} alt={activeNews.title} className="news-slide-img" />
                      <div className="news-slide-body">
                        <div className="news-date" style={{ marginBottom: 6 }}>
                          <Calendar size={12} />
                          <span>{activeNews.ethiopianDate}</span>
                        </div>
                        <h4 className="news-title" style={{ fontSize: '0.95rem', lineHeight: 1.4 }}>
                          {lang === 'am' ? activeNews.titleAm : activeNews.title}
                        </h4>
                      </div>
                    </div>

                    {announcements.length > 1 && (
                      <div className="news-carousel-controls">
                        <button
                          type="button"
                          className="news-nav-btn"
                          onClick={() =>
                            setNewsIndex((prev) => (prev - 1 + announcements.length) % announcements.length)
                          }
                          aria-label="Previous announcement"
                        >
                          <ChevronLeft size={15} />
                        </button>
                        <div className="news-dots">
                          {announcements.map((a, idx) => (
                            <button
                              key={a.id}
                              type="button"
                              className={`news-dot ${idx === newsIndex % announcements.length ? 'active' : ''}`}
                              onClick={() => setNewsIndex(idx)}
                              aria-label={`Announcement ${idx + 1}`}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          className="news-nav-btn"
                          onClick={() => setNewsIndex((prev) => (prev + 1) % announcements.length)}
                          aria-label="Next announcement"
                        >
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </section>

          {/* Column 2: Blessing Quote & Directory Card */}
          <aside className="blessing-card">
            <img src="/images/golden-cross.jpg" alt="Golden Cross & Candle" className="blessing-bg" />
            <div className="blessing-content">
              <div>
                <p className="blessing-quote">{tr('blessingVerse')}</p>
                <div style={{ marginTop: 10, color: '#fce29c', fontWeight: 700, fontSize: '0.92rem' }}>
                  {tr('blessingRef')}
                </div>
              </div>

              {isStaff && analytics && (
                <div
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    borderRadius: 12,
                    padding: '10px 12px',
                    fontSize: '0.78rem',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 8,
                  }}
                >
                  <div>
                    <div style={{ opacity: 0.8 }}>{lang === 'am' ? 'አሥራትና ስጦታ' : 'Tithe & Gifts'}</div>
                    <strong style={{ fontSize: '0.95rem', color: '#fce29c' }}>
                      {(
                        analytics.totals.totalTitheEtb + analytics.totals.totalOfferingEtb
                      ).toLocaleString()}{' '}
                      ETB
                    </strong>
                  </div>
                  <div>
                    <div style={{ opacity: 0.8 }}>{lang === 'am' ? 'በጎ አድራጎት' : 'Charity Aid'}</div>
                    <strong style={{ fontSize: '0.95rem', color: '#fce29c' }}>
                      {analytics.totals.totalCharityRaisedEtb.toLocaleString()} ETB
                    </strong>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="btn btn-gold"
                onClick={() => setPage(isStaff ? 'portal' : 'tithe')}
              >
                <span>{isStaff ? tr('blessingBtn') : tr('heroPrimaryBtn')}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </aside>
        </div>

        {/* Monthly EOTC Church Feasts Calendar */}
        <ChurchFeastsCalendar />

        {/* Compact Summary Row Below Calendar */}
        <div className="home-compact-section">
          <div className="home-mini-grid">
            {/* 1. Tithe & Offering */}
            <article className="home-mini-item">
              <img
                src="/images/golden-cross.jpg"
                alt="Tithe and Offering"
                className="home-mini-img"
              />
              <div className="home-mini-body">
                <h3 className="home-mini-title">
                  {lang === 'am' ? 'አሥራትና መባዕ' : 'Tithe & Offerings'}
                </h3>
                <p className="home-mini-desc">
                  {lang === 'am'
                    ? 'በቴሌብር፣ ሲቢኢ ብርና ቻፓ በQR የተረጋገጠ ክፍያ።'
                    : 'Give via telebirr, CBE Birr & Chapa with QR receipts.'}
                </p>
                <button type="button" className="btn btn-gold btn-sm" onClick={() => setPage('tithe')}>
                  <span>{lang === 'am' ? 'ይስጡ' : 'Give'}</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </article>

            {/* 2. Charity Support */}
            <article className="home-mini-item">
              <img
                src="/images/charity-aid.jpg"
                alt="Church Charity Support"
                className="home-mini-img"
              />
              <div className="home-mini-body">
                <h3 className="home-mini-title">
                  {lang === 'am' ? 'የበጎ አድራጎት ድጋፍ' : 'Charity Support'}
                </h3>
                <p className="home-mini-desc">
                  {lang === 'am'
                    ? 'ለአብነት ተማሪዎች፣ ለአረጋውያን ካህናትና ለተቸገሩ ድጋፍ።'
                    : 'Direct aid for Abinet scholars, elder clergy & families.'}
                </p>
                <button type="button" className="btn btn-green btn-sm" onClick={() => setPage('charity')}>
                  <span>{lang === 'am' ? 'ይደግፉ' : 'Support'}</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </article>

            {/* 3. Sunday School */}
            <article className="home-mini-item">
              <img
                src="/images/sunday-school.jpg"
                alt="Sunday School Education"
                className="home-mini-img"
              />
              <div className="home-mini-body">
                <h3 className="home-mini-title">
                  {lang === 'am' ? 'ሰንበት ትምህርት ቤት' : 'Sunday School'}
                </h3>
                <p className="home-mini-desc">
                  {lang === 'am'
                    ? 'በዕድሜና በደረጃ የተመደቡ ትምህርቶችና የQR ምስክር ወረቀት።'
                    : 'Age-tailored Orthodox courses & QR certificates.'}
                </p>
                <button type="button" className="btn btn-green btn-sm" onClick={() => setPage('sundaySchool')}>
                  <span>{lang === 'am' ? 'ይማሩ' : 'Learn'}</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </article>
          </div>

          {/* Compact About & Support Strip */}
          <div className="home-support-strip">
            <div className="home-support-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fce29c', fontWeight: 800, fontSize: '0.88rem' }}>
                <ShieldCheck size={15} />
                <span>{lang === 'am' ? 'ስለ አለኝታ እና የድጋፍ ማዕከል' : 'About Alegnta & Support Desk'}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.76rem', color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={12} color="#fce29c" />
                  {lang === 'am' ? 'አራት ኪሎ፣ አዲስ አበባ' : 'Arat Kilo, Addis Ababa'}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Phone size={12} color="#fce29c" />
                  +251 11 123 4567
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="btn btn-gold btn-sm" onClick={() => setPage('about')}>
                <Info size={13} />
                <span>{tr('navAbout')}</span>
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.35)' }}
                onClick={() => setPage('contact')}
              >
                <Phone size={13} />
                <span>{tr('navContact')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
