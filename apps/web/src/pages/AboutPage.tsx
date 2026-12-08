import { BookOpen, HandHeart, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function AboutPage() {
  const { lang, setPage } = useApp();

  const pillars = [
    {
      icon: <HandHeart size={22} color="var(--green-accent)" />,
      titleEn: 'Transparent Tithe & Offering',
      titleAm: 'ግልጽ የአሥራትና መባዕ አስተዳደር',
      descEn:
        'Enabling faithful members to fulfill their monthly Asrat, Mebea, and Silet through trusted Ethiopian digital payment channels with instant verifiable QR receipts.',
      descAm:
        'ምእመናን ወርሃዊ አሥራታቸውን፣ መባዓቸውንና ስለታቸውን በቴሌብር፣ ሲቢኢ ብርና ቻፓ ከተረጋገጠ ዲጂታል ደረሰኝ ጋር በቀላሉ እንዲያቀርቡ ያስችላል።',
    },
    {
      icon: <HeartHandshake size={22} color="#d49b27" />,
      titleEn: 'Church Charity & Abinet Support',
      titleAm: 'የበጎ አድራጎት እና የአብነት ት/ቤት ድጋፍ',
      descEn:
        'Connecting compassionate donors directly with Abinet traditional schools, retired clergy, orphans, and rural parishes in need.',
      descAm:
        'ለአብነት ትምህርት ቤት ተማሪዎች፣ ለአረጋውያን ካህናት፣ ለወላጅ አልባ ሕጻናት እና ለገጠር አጥቢያዎች ቀጥታ ድጋፍ እንዲደርስ ያደርጋል።',
    },
    {
      icon: <BookOpen size={22} color="var(--green-accent)" />,
      titleEn: 'Sunday School Digital Education',
      titleAm: 'የሰንበት ትምህርት ቤት ዲጂታል ትምህርት',
      descEn:
        'Preserving and teaching Tewahedo Dogma, St. Yared Zema, Church History, and Ge’ez through structured lessons, quizzes, and certificates.',
      descAm:
        'መሠረተ ሃይማኖትን፣ የቅዱስ ያሬድን ዜማ፣ የቤተ ክርስቲያንን ታሪክና ግዕዝን በተደራጀ ኦንላይን ትምህርትና ፈተና ያስተምራል።',
    },
  ];

  return (
    <div className="container page-shell">
      <div className="page-header">
        <div>
          <h1>{lang === 'am' ? 'ስለ አለኝታ መድረክ' : 'About Alegnta Platform'}</h1>
          <p>
            {lang === 'am'
              ? 'ለኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን አገልግሎት የተዘጋጀ ብሔራዊ ዲጂታል መድረክ።'
              : 'A national digital stewardship, charity, and Sunday School platform for the Ethiopian Orthodox Tewahedo Church.'}
          </p>
        </div>
        <button type="button" className="btn btn-gold" onClick={() => setPage('tithe')}>
          <Sparkles size={16} />
          <span>{lang === 'am' ? 'አሥራት ይስጡ' : 'Give Tithe'}</span>
        </button>
      </div>

      <div className="two-col" style={{ marginBottom: 24 }}>
        <section className="card">
          <h2 className="card-title">
            <ShieldCheck size={20} />
            <span>{lang === 'am' ? 'ራዕያችን እና ተልዕኳችን' : 'Our Mission & Vision'}</span>
          </h2>
          <p style={{ color: 'var(--ink-700)', lineHeight: 1.75, marginTop: 0 }}>
            {lang === 'am'
              ? 'አለኝታ የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን ምእመናን ከአጥቢያ ቤተ ክርስቲያናቸው ጋር በታማኝነት፣ በግልጽነት እና በመንፈሳዊ ኅብረት እንዲገናኙ የተገነባ ብሔራዊ ዲጂታል መድረክ ነው።'
              : 'Alegnta is built to unite Ethiopian Orthodox Tewahedo Church faithful with their home parishes through transparent stewardship, verified charitable outreach, and accessible spiritual education.'}
          </p>
          <p style={{ color: 'var(--ink-500)', lineHeight: 1.75, marginBottom: 0 }}>
            {lang === 'am'
              ? 'በየትኛውም ቦታ የሚገኙ ምእመናን ወርሃዊ አሥራታቸውን መክፈል፣ የተቸገሩ ወገኖችን መርዳት እና የሰንበት ትምህርት ቤት ትምህርቶችን መከታተል እንዲችሉ ዘመናዊ ቴክኖሎጂን ከቤተ ክርስቲያን ሥርዓት ጋር አዋሕዷል።'
              : 'Wherever members live, they can faithfully submit their monthly tithe, support verified parish charity drives, and grow in Orthodox teaching through structured digital courses.'}
          </p>
        </section>

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <img
            src="/images/cathedral-hero.jpg"
            alt="Holy Trinity Cathedral"
            style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }}
          />
          <div style={{ padding: 18 }}>
            <h3 style={{ margin: '0 0 6px', color: 'var(--heading-accent)' }}>
              {lang === 'am' ? '“በአንድ ክርስቲያን ለነፍስ አንድነት”' : '“United in One Spirit for the Church”'}
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-500)' }}>
              {lang === 'am'
                ? 'እያንዳንዱ አስተዋጽኦ በቀጥታ ለተመረጠው አጥቢያ ወይም የበጎ አድራጎት መርሐ ግብር በተረጋገጠ ደረሰኝ ይመዘገባል።'
                : 'Every contribution is recorded directly for the selected parish or charity initiative with a verifiable receipt.'}
            </p>
          </div>
        </section>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20,
        }}
      >
        {pillars.map((p) => (
          <article key={p.titleEn} className="card">
            <div style={{ marginBottom: 10 }}>{p.icon}</div>
            <h3 style={{ margin: '0 0 8px', color: 'var(--heading-accent)', fontSize: '1.08rem' }}>
              {lang === 'am' ? p.titleAm : p.titleEn}
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-500)', lineHeight: 1.65 }}>
              {lang === 'am' ? p.descAm : p.descEn}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
