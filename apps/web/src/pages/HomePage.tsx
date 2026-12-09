import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  GraduationCap,
  HandHeart,
  Headphones,
  HeartHandshake,
  Megaphone,
  Play,
  Users,
} from 'lucide-react';
import { formatEthiopianDate, type Announcement, type PlatformAnalytics } from '@eotc/shared';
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
  const { user, lang, tr, setPage, setVerifyModalOpen } = useApp();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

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

  const memberServices = [
    {
      label: tr('svcTithe'),
      icon: <HandHeart size={24} color="var(--green-accent)" />,
      action: () => setPage('tithe'),
    },
    {
      label: tr('svcCharity'),
      icon: <HeartHandshake size={24} color="#d49b27" />,
      action: () => setPage('charity'),
    },
    {
      label: tr('svcSunday'),
      icon: <GraduationCap size={24} color="#3b82f6" />,
      action: () => setPage('sundaySchool'),
    },
    {
      label: tr('svcKnowledge'),
      icon: <BookOpen size={24} color="#60a5fa" />,
      action: () => setPage('sundaySchool'),
    },
    {
      label: tr('svcSupport'),
      icon: <Headphones size={24} color="var(--green-accent)" />,
      action: () => setVerifyModalOpen(true),
    },
  ];

  const staffExtraServices = [
    {
      label: tr('svcReports'),
      icon: <FileText size={24} color="var(--green-accent)" />,
      action: () => setPage('reports'),
    },
    {
      label: tr('svcParishes'),
      icon: <Building2 size={24} color="var(--green-accent)" />,
      action: () => setPage('portal'),
    },
    {
      label: tr('svcMembers'),
      icon: <Users size={24} color="var(--green-accent)" />,
      action: () => setPage('portal'),
    },
  ];

  const quickServices = isStaff ? [...memberServices, ...staffExtraServices] : memberServices;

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
            <div className="news-list">
              {announcements.map((item) => (
                <div key={item.id} className="news-item">
                  <img src={item.imageUrl} alt={item.title} className="news-thumb" />
                  <div>
                    <h4 className="news-title">{lang === 'am' ? item.titleAm : item.title}</h4>
                    <div className="news-date">
                      <Calendar size={12} />
                      <span>{item.ethiopianDate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Column 2: Quick Services 4x2 Grid */}
          <section className="panel-card">
            <div className="panel-soft-header">
              <BarChart3 size={18} color="#0e5b37" />
              <span>{tr('quickServicesTitle')}</span>
            </div>
            <div className="services-grid">
              {quickServices.map((svc) => (
                <button key={svc.label} type="button" className="service-tile" onClick={svc.action}>
                  {svc.icon}
                  <span>{svc.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Column 3: Blessing Quote & Directory Card */}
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
      </section>
    </div>
  );
}
