import { useState } from 'react';
import {
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  HandHeart,
  HeartHandshake,
  Play,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

const VIDEO_ITEMS = [
  {
    id: 'stewardship',
    titleAm: 'የአለኝታ ራዕይ እና የቤተ ክርስቲያን አገልግሎት',
    titleEn: 'Alegnta Vision & Parish Stewardship',
    descAm: 'አሥራትን፣ በጎ አድራጎትንና የሰንበት ትምህርት ቤትን በአንድ ዲጂታል መድረክ ማስተሳሰር።',
    descEn: 'Connecting tithe stewardship, church charity, and Sunday School education across parishes.',
    embedUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    poster: '/images/cathedral-hero.jpg',
    duration: '04:20',
  },
  {
    id: 'heritage',
    titleAm: 'የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን ቅርስና ዜማ',
    titleEn: 'Sacred Heritage, Lalibela & St. Yared Zema',
    descAm: 'ከቅዱስ ላሊበላ እስከ ቅዱስ ያሬድ ዜማ — የዘመናት መንፈሳዊ ቅርስና የአብነት ትምህርት ቤቶች።',
    descEn: 'Preserving centuries of liturgical heritage, rock-hewn churches, and Abinet traditional schools.',
    embedUrl: 'https://www.youtube.com/embed/5qap5aO4i9A',
    poster: '/images/hero-lalibela.jpg',
    duration: '06:15',
  },
  {
    id: 'charity',
    titleAm: 'የበጎ አድራጎት እና የሰንበት ት/ቤት ተልዕኮ',
    titleEn: 'Church Charity & Sunday School Mission',
    descAm: 'ለአረጋውያን ካህናት፣ ለአብነት ተማሪዎችና ለታዳጊ ወጣቶች የሚደረግ መንፈሳዊና ማኅበራዊ ድጋፍ።',
    descEn: 'Supporting retired clergy, Abinet scholars, and youth spiritual formation.',
    embedUrl: 'https://www.youtube.com/embed/DWcJFNfaw9c',
    poster: '/images/charity-aid.jpg',
    duration: '05:05',
  },
];

const GALLERY_PHOTOS = [
  {
    src: '/images/cathedral-hero.jpg',
    titleAm: 'መንበረ ጸባዖት ቅድስት ሥላሴ ካቴድራል',
    titleEn: 'Holy Trinity Cathedral, Addis Ababa',
    captionAm: 'የቤተ ክርስቲያናችን ታሪካዊ ካቴድራል እና የምእመናን የጸሎት ማዕከል።',
    captionEn: 'Historic cathedral and center of liturgical worship and parish life.',
  },
  {
    src: '/images/hero-lalibela.jpg',
    titleAm: 'ቅዱስ ላሊበላ ቤተ ጊዮርጊስ',
    titleEn: 'Bete Giyorgis, Lalibela',
    captionAm: 'ከአንድ ወጥ ድንጋይ የተፈለፈለ ድንቅ መንፈሳዊ ቅርስ።',
    captionEn: 'Monolithic rock-hewn sanctuary testifying to centuries of Ethiopian faith.',
  },
  {
    src: '/images/golden-cross.jpg',
    titleAm: 'መስቀል እና መብራት — የአምልኮ ሥርዓት',
    titleEn: 'Sacred Cross & Sanctuary Light',
    captionAm: 'በጸሎትና በቅዱስ ቁርባን ሕይወት የምንታደስበት መንፈሳዊ ምልክት።',
    captionEn: 'Symbol of redemption, blessing, and faithful stewardship.',
  },
  {
    src: '/images/charity-aid.jpg',
    titleAm: 'የቤተ ክርስቲያን በጎ አድራጎት',
    titleEn: 'Parish Charity & Elder Care',
    captionAm: 'አረጋውያንን፣ ወላጅ አልባ ሕጻናትን እና የተቸገሩ ወገኖችን መደገፍ።',
    captionEn: 'Serving elders, orphans, and vulnerable families with dignity.',
  },
  {
    src: '/images/sunday-school.jpg',
    titleAm: 'የሰንበት ትምህርት ቤት ወጣቶች',
    titleEn: 'Sunday School Youth Education',
    captionAm: 'ታዳጊዎችና ወጣቶች በቅዱሳት መጻሕፍትና በመዝሙር የሚታነጹበት።',
    captionEn: 'Nurturing youth in Orthodox dogma, hymns, and church history.',
  },
  {
    src: '/images/login-bg.jpg',
    titleAm: 'የመስቀል በዓልና የምሽት ጸሎት',
    titleEn: 'Processional Cross & Evening Prayer',
    captionAm: 'በአንድነትና በመንፈሳዊ ኅብረት ቤተ ክርስቲያንን ማገልገል።',
    captionEn: 'United in one spirit for the service of the Church.',
  },
];

export function AboutPage() {
  const { lang, setPage } = useApp();
  const [selectedVideo, setSelectedVideo] = useState(VIDEO_ITEMS[0]);
  const [playEmbed, setPlayEmbed] = useState(false);

  const scriptures = [
    {
      refAm: 'ሚልክያስ 3:10',
      refEn: 'Malachi 3:10',
      textAm: '“በቤቴ ውስጥ መብል እንዲሆን አሥራቱን ሁሉ ወደ ጎተራ አግቡ”',
      textEn: '“Bring the whole tithe into the storehouse, that there may be food in My house.”',
      pillarAm: 'አሥራትና መባዕ',
      pillarEn: 'Tithe & Offering',
    },
    {
      refAm: 'ምሳሌ 19:17',
      refEn: 'Proverbs 19:17',
      textAm: '“ለድሆች ቸርነትን የሚያደርግ ለእግዚአብሔር ያበድራል”',
      textEn: '“Whoever is kind to the needy lends to the LORD, and He will reward them.”',
      pillarAm: 'በጎ አድራጎት',
      pillarEn: 'Church Charity',
    },
    {
      refAm: 'ምሳሌ 22:6',
      refEn: 'Proverbs 22:6',
      textAm: '“ልጅን በሚሄድበት መንገድ ምራው፥ በሸመገለም ጊዜ ከእርሱ ፈቀቅ አይልም”',
      textEn: '“Train up a child in the way he should go; even when he is old he will not depart from it.”',
      pillarAm: 'ሰንበት ት/ቤት',
      pillarEn: 'Sunday School',
    },
  ];

  const pillars = [
    {
      icon: <HandHeart size={22} color="var(--green-accent)" />,
      titleEn: 'Transparent Tithe & Offering',
      titleAm: 'ግልጽ የአሥራትና መባዕ አስተዳደር',
      descEn:
        'Enabling faithful members to fulfill their monthly Asrat, Mebea, and Silet through telebirr, CBE Birr, Chapa, and bank transfers with instant QR-verified digital receipts.',
      descAm:
        'ምእመናን ወርሃዊ አሥራታቸውን፣ መባዓቸውንና ስለታቸውን በቴሌብር፣ ሲቢኢ ብር፣ ቻፓና ባንክ ከተረጋገጠ የQR ዲጂታል ደረሰኝ ጋር በቀላሉ እንዲያቀርቡ ያስችላል።',
      action: () => setPage('tithe'),
      btnAm: 'አሥራት ይስጡ',
      btnEn: 'Give Tithe',
    },
    {
      icon: <HeartHandshake size={22} color="#d49b27" />,
      titleEn: 'Church Charity & Abinet Support',
      titleAm: 'የበጎ አድራጎት እና የአብነት ት/ቤት ድጋፍ',
      descEn:
        'Connecting compassionate donors directly with Abinet traditional schools, retired clergy, orphans, and rural parishes in need with full disbursement accountability.',
      descAm:
        'ለአብነት ትምህርት ቤት ተማሪዎች፣ ለአረጋውያን ካህናት፣ ለወላጅ አልባ ሕጻናት እና ለገጠር አጥቢያዎች ቀጥታ ድጋፍ እንዲደርስ ያደርጋል።',
      action: () => setPage('charity'),
      btnAm: 'በጎ አድራጎት ይደግፉ',
      btnEn: 'Support Charity',
    },
    {
      icon: <BookOpen size={22} color="var(--green-accent)" />,
      titleEn: 'Sunday School Digital Education',
      titleAm: 'የሰንበት ትምህርት ቤት ዲጂታል ትምህርት',
      descEn:
        'Structured age-appropriate courses in Tewahedo Dogma, St. Yared Zema, Church History, and Ge’ez with mezmur audio, graded quizzes, and certificates.',
      descAm:
        'በዕድሜና በዕውቀት ደረጃ የተመደበ መሠረተ ሃይማኖት፣ የቅዱስ ያሬድ ዜማ፣ የቤተ ክርስቲያን ታሪክና ግዕዝ ከፈተናና ከምስክር ወረቀት ጋር።',
      action: () => setPage('sundaySchool'),
      btnAm: 'ሰንበት ት/ቤት ይግቡ',
      btnEn: 'Open Sunday School',
    },
  ];

  const structureLevels = [
    {
      step: '01',
      titleAm: 'መንበረ ፓትርያርክ ጠቅላይ ቤተ ክህነት',
      titleEn: 'Holy Patriarchate (National Level)',
      descAm: 'ብሔራዊ መመሪያ፣ የበጎ አድራጎት ኦዲት እና የሰንበት ት/ቤቶች ሥርዓተ ትምህርት ማስተባበሪያ።',
      descEn: 'National oversight, charity audit standards, and unified Sunday School curriculum.',
    },
    {
      step: '02',
      titleAm: 'አህጉረ ስብከት (Dioceses)',
      titleEn: 'Regional Dioceses (Hagere Sibket)',
      descAm: 'በክልሎችና በከተሞች የሚገኙ አጥቢያዎችንና የአብነት ት/ቤቶችን መደገፍና መከታተል።',
      descEn: 'Coordinating parishes, rural relief drives, and Abinet schools across regions.',
    },
    {
      step: '03',
      titleAm: 'አጥቢያ አብያተ ክርስቲያናት (Parishes)',
      titleEn: 'Local Parishes (Atbia / Debir)',
      descAm: 'የምእመናን አሥራትና መባዕ መቀበያ፣ የሰንበት ት/ቤት ክፍሎች እና የአጥቢያ በጎ አድራጎት ኮሚቴ።',
      descEn: 'Direct parish tithe stewardship, Sunday School classes, and local family aid.',
    },
  ];

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>{lang === 'am' ? 'ስለ አለኝታ — የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን መድረክ' : 'About Alegnta — EOTC National Digital Platform'}</h1>
          <p>
            {lang === 'am'
              ? 'ሃይማኖታዊ እሴታችንን ጠብቀን፣ ታማኝ አገልግሎትን፣ በጎ አድራጎትንና መንፈሳዊ ትምህርትን በዘመናዊ መንገድ እናስተሳስራለን።'
              : 'Preserving Apostolic Orthodox values while uniting parish stewardship, verified charity, and Sunday School education.'}
          </p>
        </div>
        <button type="button" className="btn btn-gold" onClick={() => setPage('tithe')}>
          <Sparkles size={16} />
          <span>{lang === 'am' ? 'አሥራት ይስጡ' : 'Give Tithe'}</span>
        </button>
      </div>

      {/* Mission & Heritage Split */}
      <div className="two-col" style={{ marginBottom: 24 }}>
        <section className="card">
          <h2 className="card-title">
            <ShieldCheck size={20} />
            <span>{lang === 'am' ? 'ራዕያችን፣ ተልዕኳችንና ሃይማኖታዊ መሠረታችን' : 'Our Mission, Vision & Spiritual Foundation'}</span>
          </h2>
          <p style={{ color: 'var(--ink-700)', lineHeight: 1.8, marginTop: 0 }}>
            {lang === 'am'
              ? 'የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን ከዘመነ ሐዋርያት ጀምሮ ለሀገራችንና ለዓለም የእምነት፣ የትምህርት፣ የሥነ ምግባርና የበጎ አድራጎት መሠረት ሆና ኖራለች። “አለኝታ” ይህንን ታላቅ መንፈሳዊ አገልግሎት በዘመናዊ ዲጂታል ሥርዓት በማገዝ ምእመናን ከአጥቢያ ቤተ ክርስቲያናቸው ጋር በቀጥታ እንዲተሳሰሩ ያደርጋል።'
              : 'Since Apostolic times, the Ethiopian Orthodox Tewahedo Church has stood as a pillar of faith, sacred scholarship, and compassionate care. Alegnta strengthens this sacred bond by enabling faithful members everywhere to connect directly with their home parish.'}
          </p>
          <p style={{ color: 'var(--ink-500)', lineHeight: 1.8, marginBottom: 14 }}>
            {lang === 'am'
              ? 'ምእመናን በሀገር ውስጥም ሆነ በውጭ ሀገር ሆነው ወርሃዊ አሥራታቸውን (10%)፣ መባዓቸውንና ስለታቸውን በታማኝነት እንዲያቀርቡ፣ የአብነት ት/ቤቶችንና አረጋውያንን እንዲረዱ፣ እንዲሁም ልጆቻቸውና ወጣቶች በሰንበት ት/ቤት ሥርዓተ ትምህርት እንዲታነጹ ተዘጋጅቷል።'
              : 'Whether at home or abroad, members can faithfully submit their monthly tithe, offerings, and vows, support Abinet scholars and elders, and study structured Sunday School courses.'}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {[
              lang === 'am' ? 'እያንዳንዱ ክፍያ በተረጋገጠ QR ዲጂታል ደረሰኝ ይደገፋል' : 'Every contribution generates a verifiable QR digital receipt',
              lang === 'am' ? 'የበጎ አድራጎት ገንዘብ ለታለመለት ዓላማ ብቻ በኦዲት ይደርሳል' : 'Charity aid is tracked with transparent parish audit records',
              lang === 'am' ? 'በዕድሜና በዕውቀት ደረጃ የተመደበ ኦርቶዶክሳዊ የሰንበት ት/ቤት ትምህርት' : 'Age-tailored Orthodox Sunday School courses with quizzes & certificates',
            ].map((point) => (
              <div key={point} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: 'var(--ink-700)', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="var(--green-accent)" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <img
            src="/images/cathedral-hero.jpg"
            alt="Holy Trinity Cathedral"
            style={{ width: '100%', height: 250, objectFit: 'cover', display: 'block' }}
          />
          <div style={{ padding: 20 }}>
            <h3 style={{ margin: '0 0 8px', color: 'var(--heading-accent)', fontSize: '1.15rem' }}>
              {lang === 'am' ? '“በአንድ ክርስቲያን ለነፍስ አንድነት”' : '“United in One Spirit for the Church”'}
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-500)', lineHeight: 1.65 }}>
              {lang === 'am'
                ? 'ቤተ ክርስቲያናችን በፍቅር፣ በጸሎትና በታማኝ አገልግሎት ትታነጻለች። የእርስዎ አሥራትና በጎ ሥራ የብዙ ነፍሳት አለኝታ ይሆናል።'
                : 'Our Church is built through prayer, love, and faithful stewardship. Your tithe and charity become a refuge for countless souls.'}
            </p>
          </div>
        </section>
      </div>

      {/* Scripture Foundations */}
      <section style={{ marginBottom: 26 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {scriptures.map((s) => (
            <div
              key={s.refEn}
              className="card"
              style={{
                borderLeft: '4px solid #d49b27',
                background: 'var(--cream-50)',
              }}
            >
              <span className="badge badge-gold" style={{ marginBottom: 8 }}>
                {lang === 'am' ? s.pillarAm : s.pillarEn}
              </span>
              <p style={{ margin: '0 0 8px', fontWeight: 700, color: 'var(--heading-accent)', lineHeight: 1.55 }}>
                {lang === 'am' ? s.textAm : s.textEn}
              </p>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-500)', fontWeight: 700 }}>
                — {lang === 'am' ? s.refAm : s.refEn}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Spiritual & Educational Video Section */}
      <section className="card" style={{ marginBottom: 26 }}>
        <h2 className="card-title">
          <Video size={20} />
          <span>{lang === 'am' ? 'መንፈሳዊ እና የአገልግሎት ቪዲዮዎች' : 'Spiritual & Platform Video Showcase'}</span>
        </h2>

        <div className="two-col">
          <div>
            <div
              style={{
                position: 'relative',
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid var(--border-soft)',
                background: '#081c12',
                aspectRatio: '16 / 9',
              }}
            >
              {playEmbed ? (
                <iframe
                  src={`${selectedVideo.embedUrl}?autoplay=1`}
                  title={selectedVideo.titleEn}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                  <img
                    src={selectedVideo.poster}
                    alt={selectedVideo.titleEn}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.78 }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(6,30,18,0.15) 0%, rgba(6,30,18,0.82) 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 18,
                      textAlign: 'center',
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-gold"
                      style={{ borderRadius: '50%', width: 62, height: 62, padding: 0, marginBottom: 12 }}
                      onClick={() => setPlayEmbed(true)}
                      aria-label="Play video"
                    >
                      <Play size={24} fill="currentColor" />
                    </button>
                    <div style={{ color: '#ffffff', fontWeight: 800, fontSize: '1.02rem' }}>
                      {lang === 'am' ? selectedVideo.titleAm : selectedVideo.titleEn}
                    </div>
                    <div style={{ color: '#fce29c', fontSize: '0.8rem', marginTop: 4 }}>
                      {selectedVideo.duration} · {lang === 'am' ? 'ቪዲዮውን ለመክፈት ይጫኑ' : 'Click to watch'}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <p style={{ margin: '10px 0 0', fontSize: '0.86rem', color: 'var(--ink-500)' }}>
              {lang === 'am' ? selectedVideo.descAm : selectedVideo.descEn}
            </p>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {VIDEO_ITEMS.map((v) => {
              const active = v.id === selectedVideo.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setSelectedVideo(v);
                    setPlayEmbed(false);
                  }}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '104px 1fr',
                    gap: 12,
                    alignItems: 'center',
                    textAlign: 'left',
                    padding: 10,
                    borderRadius: 14,
                    cursor: 'pointer',
                    border: active ? '2px solid #d49b27' : '1px solid var(--border-soft)',
                    background: active ? 'var(--green-100)' : 'var(--cream-50)',
                  }}
                >
                  <img
                    src={v.poster}
                    alt={v.titleEn}
                    style={{ width: 104, height: 68, borderRadius: 10, objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--heading-accent)', marginBottom: 4 }}>
                      {lang === 'am' ? v.titleAm : v.titleEn}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-500)' }}>
                      <Play size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {v.duration}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Photo Gallery */}
      <section className="card" style={{ marginBottom: 26 }}>
        <h2 className="card-title">
          <Camera size={20} />
          <span>{lang === 'am' ? 'የቤተ ክርስቲያን እና የአገልግሎት ፎቶዎች' : 'Church & Ministry Photo Gallery'}</span>
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {GALLERY_PHOTOS.map((photo) => (
            <figure
              key={photo.src}
              style={{
                margin: 0,
                borderRadius: 14,
                overflow: 'hidden',
                border: '1px solid var(--border-soft)',
                background: 'var(--cream-50)',
              }}
            >
              <img
                src={photo.src}
                alt={photo.titleEn}
                style={{ width: '100%', height: 175, objectFit: 'cover', display: 'block' }}
              />
              <figcaption style={{ padding: 12 }}>
                <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--heading-accent)', marginBottom: 4 }}>
                  {lang === 'am' ? photo.titleAm : photo.titleEn}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-500)', lineHeight: 1.5 }}>
                  {lang === 'am' ? photo.captionAm : photo.captionEn}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Hierarchical Structure */}
      <section className="card" style={{ marginBottom: 26 }}>
        <h2 className="card-title">
          <Building2 size={20} />
          <span>{lang === 'am' ? 'የቤተ ክርስቲያን አስተዳደራዊ መዋቅር' : 'Ecclesiastical Governance Structure'}</span>
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: 16,
          }}
        >
          {structureLevels.map((lvl) => (
            <div
              key={lvl.step}
              style={{
                padding: 16,
                borderRadius: 14,
                border: '1px solid var(--border-soft)',
                background: 'var(--cream-50)',
              }}
            >
              <span className="badge badge-green" style={{ marginBottom: 8 }}>
                {lvl.step}
              </span>
              <h3 style={{ margin: '0 0 6px', fontSize: '1rem', color: 'var(--heading-accent)' }}>
                {lang === 'am' ? lvl.titleAm : lvl.titleEn}
              </h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-500)', lineHeight: 1.6 }}>
                {lang === 'am' ? lvl.descAm : lvl.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Core Pillars */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20,
        }}
      >
        {pillars.map((p) => (
          <article key={p.titleEn} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>{p.icon}</div>
            <h3 style={{ margin: 0, color: 'var(--heading-accent)', fontSize: '1.08rem' }}>
              {lang === 'am' ? p.titleAm : p.titleEn}
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-500)', lineHeight: 1.65, flex: 1 }}>
              {lang === 'am' ? p.descAm : p.descEn}
            </p>
            <button type="button" className="btn btn-green btn-sm" style={{ alignSelf: 'flex-start' }} onClick={p.action}>
              {lang === 'am' ? p.btnAm : p.btnEn}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
