import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  GraduationCap,
  HandHeart,
  Headphones,
  HeartHandshake,
  Info,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Play,
  ShieldCheck,
  Smartphone,
  Users,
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
  const { user, lang, tr, setPage, setVerifyModalOpen } = useApp();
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

        {/* Monthly EOTC Church Feasts Calendar */}
        <ChurchFeastsCalendar />

        {/* Scrollable Home Showcase Sections (while keeping every standalone page) */}
        <div style={{ display: 'grid', gap: 28, marginBottom: 48 }}>
          {/* 1. Tithe & Offering Showcase */}
          <section className="card" style={{ padding: 26 }}>
            <div className="two-col" style={{ alignItems: 'center' }}>
              <div>
                <span className="badge badge-gold" style={{ marginBottom: 10 }}>
                  {lang === 'am' ? '01 · አሥራትና መባዕ' : '01 · Tithe & Offerings'}
                </span>
                <h2 style={{ margin: '0 0 10px', color: 'var(--heading-accent)', fontSize: '1.45rem' }}>
                  {lang === 'am'
                    ? 'ወርሃዊ አሥራትዎን፣ መባዕዎንና ስለትዎን በቀላሉ ያቅርቡ'
                    : 'Fulfill Your Monthly Tithe (Asrat), Offerings & Vows'}
                </h2>
                <p style={{ margin: '0 0 16px', color: 'var(--ink-500)', lineHeight: 1.7 }}>
                  {lang === 'am'
                    ? 'በቴሌብር፣ ሲቢኢ ብር፣ ቻፓ እና በቀጥታ የባንክ ዝውውር ለአጥቢያ ቤተ ክርስቲያንዎ ይክፈሉ — ወዲያውኑ በQR ኮድ የሚረጋገጥ ዲጂታል ደረሰኝ ያገኛሉ።'
                    : 'Send your tithe, Mebea, Silet, or building contributions directly to your parish via Ethiopian digital gateways with instant QR-verified receipts.'}
                </p>
                <div className="chip-row" style={{ marginBottom: 18 }}>
                  <span className="badge badge-green">
                    <Smartphone size={12} /> {lang === 'am' ? 'ቴሌብር *127#' : 'telebirr *127#'}
                  </span>
                  <span className="badge badge-green">
                    <Smartphone size={12} /> {lang === 'am' ? 'ሲቢኢ ብር *847#' : 'CBE Birr *847#'}
                  </span>
                  <span className="badge badge-green">
                    <CreditCard size={12} /> {lang === 'am' ? 'ቻፓ' : 'Chapa'}
                  </span>
                  <span className="badge badge-gold">
                    <Building2 size={12} /> {lang === 'am' ? 'የባንክ ዝውውር' : 'Bank Transfer'}
                  </span>
                </div>
                <button type="button" className="btn btn-gold" onClick={() => setPage('tithe')}>
                  <span>{lang === 'am' ? 'አሥራት ወይም መባዕ ይስጡ' : 'Give Tithe or Offering'}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
              <img
                src="/images/golden-cross.jpg"
                alt="Tithe and Offering"
                style={{ width: '100%', height: 250, objectFit: 'cover', borderRadius: 16 }}
              />
            </div>
          </section>

          {/* 2. Church Charity Support Showcase */}
          <section className="card" style={{ padding: 26 }}>
            <div className="two-col" style={{ alignItems: 'center' }}>
              <img
                src="/images/charity-aid.jpg"
                alt="Church Charity Support"
                style={{ width: '100%', height: 250, objectFit: 'cover', borderRadius: 16 }}
              />
              <div>
                <span className="badge badge-gold" style={{ marginBottom: 10 }}>
                  {lang === 'am' ? '02 · የበጎ አድራጎት ድጋፍ' : '02 · Church Charity Support'}
                </span>
                <h2 style={{ margin: '0 0 10px', color: 'var(--heading-accent)', fontSize: '1.45rem' }}>
                  {lang === 'am'
                    ? 'ለአብነት ተማሪዎች፣ ለአረጋውያን ካህናት እና ለተቸገሩ ቤተሰቦች አለኝታ ይሁኑ'
                    : 'Support Abinet Scholars, Retired Clergy & Vulnerable Families'}
                </h2>
                <p style={{ margin: '0 0 16px', color: 'var(--ink-500)', lineHeight: 1.7 }}>
                  {lang === 'am'
                    ? 'በየአህጉረ ስብከቱና በየአጥቢያው የተረጋገጡ የበጎ አድራጎት መርሐ ግብሮችን በመምረጥ ቀጥታ ድጋፍ ያድርጉ።'
                    : 'Contribute directly to verified diocesan and parish charity drives for Abinet schools, elder clergy stipends, orphans, and rural relief.'}
                </p>
                <div style={{ display: 'grid', gap: 6, marginBottom: 18, fontSize: '0.86rem', color: 'var(--ink-700)' }}>
                  <div><CheckCircle2 size={14} color="var(--green-accent)" style={{ verticalAlign: 'middle', marginRight: 6 }} />{lang === 'am' ? 'የአብነት ትምህርት ቤት ተማሪዎች ምግብና መጻሕፍት' : 'Abinet Traditional Scholars Meals & Books'}</div>
                  <div><CheckCircle2 size={14} color="var(--green-accent)" style={{ verticalAlign: 'middle', marginRight: 6 }} />{lang === 'am' ? 'የአረጋውያን ካህናት ወርሃዊ ድጋፍ' : 'Retired Clergy & Elders Monthly Care'}</div>
                  <div><CheckCircle2 size={14} color="var(--green-accent)" style={{ verticalAlign: 'middle', marginRight: 6 }} />{lang === 'am' ? 'ወላጅ አልባ ሕጻናት እና የገጠር አጥቢያ እርዳታ' : 'Orphan Family Aid & Rural Parish Relief'}</div>
                </div>
                <button type="button" className="btn btn-green" onClick={() => setPage('charity')}>
                  <span>{lang === 'am' ? 'በጎ አድራጎትን ይደግፉ' : 'Support Charity'}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </section>

          {/* 3. Sunday School Education & Certificates Showcase */}
          <section className="card" style={{ padding: 26 }}>
            <div className="two-col" style={{ alignItems: 'center' }}>
              <div>
                <span className="badge badge-gold" style={{ marginBottom: 10 }}>
                  {lang === 'am' ? '03 · ሰንበት ትምህርት ቤት' : '03 · Sunday School Education'}
                </span>
                <h2 style={{ margin: '0 0 10px', color: 'var(--heading-accent)', fontSize: '1.45rem' }}>
                  {lang === 'am'
                    ? 'በዕድሜና በዕውቀት ደረጃ የተመደበ ኦርቶዶክሳዊ ትምህርት'
                    : 'Age-Tailored Orthodox Courses, Quizzes & Certificates'}
                </h2>
                <p style={{ margin: '0 0 16px', color: 'var(--ink-500)', lineHeight: 1.7 }}>
                  {lang === 'am'
                    ? 'ዕድሜዎንና የዕውቀት ደረጃዎን በማስገባት መሠረተ ሃይማኖትን፣ የቅዱስ ያሬድ ዜማን፣ የቤተ ክርስቲያን ታሪክንና ግዕዝን ይማሩ፤ ፈተና ሲያልፉ በQR ኮድ የተረጋገጠ የምስክር ወረቀት ያውርዱ።'
                    : 'Enter your age and knowledge level to access tailored lessons in Dogma, St. Yared Zema, Church History, and Ge’ez — and earn QR-verified certificates.'}
                </p>
                <div className="chip-row" style={{ marginBottom: 18 }}>
                  <span className="badge badge-green"><BookOpen size={12} /> {lang === 'am' ? 'መሠረተ ሃይማኖት' : 'Dogma'}</span>
                  <span className="badge badge-green"><GraduationCap size={12} /> {lang === 'am' ? 'ዜማ እና መዝሙር' : 'Mezmur'}</span>
                  <span className="badge badge-gold"><Award size={12} /> {lang === 'am' ? 'የQR ምስክር ወረቀት' : 'QR Certificates'}</span>
                </div>
                <button type="button" className="btn btn-green" onClick={() => setPage('sundaySchool')}>
                  <span>{lang === 'am' ? 'ሰንበት ት/ቤት ይግቡ' : 'Enter Sunday School'}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
              <img
                src="/images/sunday-school.jpg"
                alt="Sunday School Education"
                style={{ width: '100%', height: 250, objectFit: 'cover', borderRadius: 16 }}
              />
            </div>
          </section>

          {/* 4. About Us & Contact Us Showcase */}
          <section
            className="card"
            style={{
              padding: 26,
              background: 'linear-gradient(125deg, #0a4629 0%, #0e5b37 65%, #147044 100%)',
              color: '#ffffff',
              borderColor: '#d49b27',
            }}
          >
            <div className="two-col" style={{ alignItems: 'center' }}>
              <div>
                <span className="badge badge-gold" style={{ marginBottom: 10 }}>
                  <ShieldCheck size={12} /> {lang === 'am' ? '04 · ስለ እኛ እና ያግኙን' : '04 · About & Support'}
                </span>
                <h2 style={{ margin: '0 0 10px', color: '#ffffff', fontSize: '1.45rem' }}>
                  {lang === 'am'
                    ? 'ስለ አለኝታ ራዕይ ይወቁ ወይም የድጋፍ ማዕከላችንን ያግኙ'
                    : 'Learn More About Alegnta or Reach Our Support Desk'}
                </h2>
                <p style={{ margin: '0 0 16px', color: 'rgba(255,255,255,0.88)', lineHeight: 1.7 }}>
                  {lang === 'am'
                    ? 'የቤተ ክርስቲያናችንን ታሪካዊ ፎቶዎችና ቪዲዮዎች ይመልከቱ፣ አስተዳደራዊ መዋቅሩን ይረዱ ወይም ለማንኛውም ጥያቄ የአራት ኪሎ ድጋፍ ቢሯችንን ያግኙ።'
                    : 'Explore our church heritage gallery and videos, review our governance structure, or message our Arat Kilo Patriarchate support desk.'}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button type="button" className="btn btn-gold" onClick={() => setPage('about')}>
                    <Info size={15} />
                    <span>{tr('navAbout')}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.35)' }}
                    onClick={() => setPage('contact')}
                  >
                    <Phone size={15} />
                    <span>{tr('navContact')}</span>
                  </button>
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(6, 32, 19, 0.55)',
                  border: '1px solid rgba(229, 179, 66, 0.45)',
                  borderRadius: 16,
                  padding: 18,
                  display: 'grid',
                  gap: 10,
                  fontSize: '0.88rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={16} color="#fce29c" />
                  <span>{lang === 'am' ? 'አራት ኪሎ፣ ጠቅላይ ቤተ ክህነት ግቢ፣ አዲስ አበባ' : 'Arat Kilo, EOTC Patriarchate, Addis Ababa'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={16} color="#fce29c" />
                  <span>+251 11 123 4567 / +251 911 200 001</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={16} color="#fce29c" />
                  <span>support@alegnta.org</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
