import { useState } from 'react';
import { BellRing, Calendar, ChevronLeft, ChevronRight, Crown, Sparkles } from 'lucide-react';
import {
  ETHIOPIAN_MONTHS_AM,
  ETHIOPIAN_MONTHS_EN,
  toEthiopianDate,
} from '@eotc/shared';
import { useApp } from '../context/AppContext.tsx';

interface MonthlyFeast {
  day: number;
  nameAm: string;
  nameEn: string;
  major?: boolean;
}

interface AnnualNegsFeast {
  month: number;
  day: number;
  titleAm: string;
  titleEn: string;
  noteAm: string;
  noteEn: string;
}

const EOTC_MONTHLY_FEASTS: MonthlyFeast[] = [
  { day: 1, nameAm: 'ልደታ (ቅድስት ማርያም)', nameEn: 'Lideta (St. Mary)', major: true },
  { day: 2, nameAm: 'ታዴዎስ ሐዋርያ / አባ ጉባ', nameEn: 'St. Thaddeus / Abba Guba' },
  { day: 3, nameAm: 'በዓታ ለማርያም', nameEn: 'Ba’eta Le-Mariam' },
  { day: 4, nameAm: 'ዮሐንስ ወልደ ነጐድጓድ', nameEn: 'St. John the Evangelist' },
  { day: 5, nameAm: 'ጴጥሮስ ወጳውሎስ / ገብረ መንፈስ ቅዱስ', nameEn: 'Sts. Peter & Paul / Abune Gebre Menfes Kidus', major: true },
  { day: 6, nameAm: 'ቁስቋም ማርያም / አርሴማ', nameEn: 'Qusquam / St. Arsema' },
  { day: 7, nameAm: 'ቅድስት ሥላሴ', nameEn: 'Holy Trinity (Selassie)', major: true },
  { day: 8, nameAm: 'ኪሩቤል / አባ ኪሮስ', nameEn: 'Cherubim / Abba Kiros' },
  { day: 9, nameAm: 'ቶማስ ሐዋርያ / 318ቱ ሊቃውንት', nameEn: 'St. Thomas / 318 Fathers' },
  { day: 10, nameAm: 'መስቀለ ክርስቶስ', nameEn: 'Holy Cross (Meskel)' },
  { day: 11, nameAm: 'ቅድስት ሐና / ያሬድ ካህን', nameEn: 'St. Anna / St. Yared' },
  { day: 12, nameAm: 'ቅዱስ ሚካኤል', nameEn: 'Archangel Michael', major: true },
  { day: 13, nameAm: 'እግዚአብሔር አብ / ሩፋኤል', nameEn: 'God the Father / St. Raphael' },
  { day: 14, nameAm: 'አቡነ አረጋዊ / ገብረ ክርስቶስ', nameEn: 'Abune Aregawi / Gebre Kristos' },
  { day: 15, nameAm: 'ቂርቆስና ኢየሉጣ', nameEn: 'Sts. Qirqos & Iyeluta' },
  { day: 16, nameAm: 'ኪዳነ ምሕረት', nameEn: 'Kidane Mihret (Covenant of Mercy)', major: true },
  { day: 17, nameAm: 'ቅዱስ እስጢፋኖስ', nameEn: 'St. Stephen Protomartyr' },
  { day: 18, nameAm: 'ፊልጶስ / ኤዎስጣቴዎስ', nameEn: 'St. Philip / Ewostatewos' },
  { day: 19, nameAm: 'ቅዱስ ገብርኤል', nameEn: 'Archangel Gabriel', major: true },
  { day: 20, nameAm: 'ጽንሰታ / ሕንጸታ ለማርያም', nameEn: 'Hintseta Le-Mariam' },
  { day: 21, nameAm: 'ቅድስት ድንግል ማርያም', nameEn: 'St. Mary Mother of God', major: true },
  { day: 22, nameAm: 'ደቅስዮስ / ዑራኤል', nameEn: 'Archangel Uriel' },
  { day: 23, nameAm: 'ቅዱስ ጊዮርጊስ', nameEn: 'St. George (Giyorgis)', major: true },
  { day: 24, nameAm: 'አቡነ ተክለ ሃይማኖት', nameEn: 'Abune Tekle Haymanot', major: true },
  { day: 25, nameAm: 'መርቆሬዎስ', nameEn: 'St. Mercurius' },
  { day: 26, nameAm: 'ዮሴፍና ቶማስ / ሰላማ', nameEn: 'St. Joseph / Abba Selama' },
  { day: 27, nameAm: 'መድኃኔዓለም', nameEn: 'Medhanialem (Savior of the World)', major: true },
  { day: 28, nameAm: 'አማኑኤል', nameEn: 'Emmanuel' },
  { day: 29, nameAm: 'በዓለ እግዚአብሔር (ወልድ)', nameEn: 'Beale Egziabher (Feast of the Son)', major: true },
  { day: 30, nameAm: 'ቅዱስ ማርቆስ ወንጌላዊ', nameEn: 'St. Mark the Evangelist' },
];

const ANNUAL_NEGS_FEASTS: AnnualNegsFeast[] = [
  { month: 1, day: 1, titleAm: 'ቅዱስ ዮሐንስ (እንቁጣጣሽ)', titleEn: 'St. John / Ethiopian New Year', noteAm: 'ዓመታዊ የንግሥ በዓልና የዘመን መለወጫ', noteEn: 'Annual Feast & New Year Blessing' },
  { month: 1, day: 17, titleAm: 'በዓለ መስቀል (ደመራ)', titleEn: 'Finding of the True Cross (Meskel)', noteAm: 'ታላቅ ዓመታዊ የንግሥ በዓል', noteEn: 'Great Annual Negs Feast of the Cross' },
  { month: 2, day: 14, titleAm: 'አቡነ አረጋዊ (ጥቅምት 14)', titleEn: 'Abune Aregawi Annual Negs', noteAm: 'በደብረ ዳሞና በአጥቢያዎች የሚከበር ንግሥ', noteEn: 'Annual Negs Commemoration' },
  { month: 2, day: 27, titleAm: 'መድኃኔዓለም (ጥቅምት 27)', titleEn: 'Medhanialem Annual Negs', noteAm: 'ዓመታዊ የመድኃኔዓለም ንግሥ በዓል', noteEn: 'Annual Negs Feast of the Savior' },
  { month: 3, day: 12, titleAm: 'ቅዱስ ሚካኤል (ኅዳር 12)', titleEn: 'St. Michael Annual Negs', noteAm: 'ታላቅ ዓመታዊ የቅዱስ ሚካኤል ንግሥ በዓል', noteEn: 'Great Annual Negs of Archangel Michael' },
  { month: 3, day: 21, titleAm: 'ጽዮን ማርያም (ኅዳር 21)', titleEn: 'St. Mary of Zion (Tsion Mariam)', noteAm: 'በአክሱም ጽዮንና በመላው ኢትዮጵያ የሚከበር ታላቅ ንግሥ', noteEn: 'Great Annual Feast of St. Mary of Zion' },
  { month: 4, day: 3, titleAm: 'በዓታ ለማርያም (ታኅሣሥ 3)', titleEn: 'Ba’eta Le-Mariam Annual Negs', noteAm: 'የእመቤታችን ወደ ቤተ መቅደስ መግባት ንግሥ', noteEn: 'Presentation of St. Mary Annual Negs' },
  { month: 4, day: 19, titleAm: 'ቅዱስ ገብርኤል (ታኅሣሥ 19)', titleEn: 'St. Gabriel Annual Negs (Kulubi)', noteAm: 'በቁልቢ እና በአጥቢያዎች የሚከበር ታላቅ ንግሥ', noteEn: 'Great Annual Negs of Archangel Gabriel' },
  { month: 4, day: 29, titleAm: 'በዓለ ልደት (ገና)', titleEn: 'Nativity of Our Lord (Genna)', noteAm: 'ታላቅ የጌታችን ልደት ዓመታዊ በዓል', noteEn: 'Great Annual Feast of the Nativity' },
  { month: 5, day: 11, titleAm: 'በዓለ ጥምቀት (ጥር 11)', titleEn: 'Epiphany (Timket)', noteAm: 'ታላቅ ዓመታዊ የጥምቀት በዓልና ታቦተ ሕግ መውጣት', noteEn: 'Great Annual Feast of Timket' },
  { month: 5, day: 21, titleAm: 'አስተርእዮ ማርያም (ጥር 21)', titleEn: 'Asterio Mariam Annual Negs', noteAm: 'ዓመታዊ የእመቤታችን የዕረፍት ንግሥ በዓል', noteEn: 'Dormition of St. Mary Annual Negs' },
  { month: 6, day: 16, titleAm: 'ኪዳነ ምሕረት (የካቲት 16)', titleEn: 'Kidane Mihret Annual Negs', noteAm: 'ታላቅ ዓመታዊ የኪዳነ ምሕረት ንግሥ', noteEn: 'Annual Negs of the Covenant of Mercy' },
  { month: 7, day: 27, titleAm: 'መድኃኔዓለም (መጋቢት 27)', titleEn: 'Medhanialem Annual Negs', noteAm: 'ዓመታዊ የመጋቢት መድኃኔዓለም ንግሥ', noteEn: 'Annual Negs of Medhanialem' },
  { month: 8, day: 23, titleAm: 'ቅዱስ ጊዮርጊስ (ሚያዝያ 23)', titleEn: 'St. George Annual Negs', noteAm: 'ታላቅ ዓመታዊ የቅዱስ ጊዮርጊስ ንግሥ በዓል', noteEn: 'Great Annual Negs of St. George' },
  { month: 9, day: 1, titleAm: 'ልደታ ለማርያም (ግንቦት 1)', titleEn: 'Nativity of St. Mary (Ginbot 1)', noteAm: 'ዓመታዊ የልደታ ለማርያም ንግሥ በዓል', noteEn: 'Annual Negs of St. Mary’s Birth' },
  { month: 9, day: 24, titleAm: 'አቡነ ተክለ ሃይማኖት (ግንቦት 24)', titleEn: 'Abune Tekle Haymanot Annual Negs', noteAm: 'ፍልሰተ ዓጽሙ — ዓመታዊ ንግሥ', noteEn: 'Annual Negs of Abune Tekle Haymanot' },
  { month: 10, day: 12, titleAm: 'ቅዱስ ሚካኤል (ሰኔ 12)', titleEn: 'St. Michael Annual Negs (Sene)', noteAm: 'ዓመታዊ የሰኔ ቅዱስ ሚካኤል ንግሥ', noteEn: 'Annual Negs of Archangel Michael' },
  { month: 11, day: 5, titleAm: 'ጴጥሮስ ወጳውሎስ (ሐምሌ 5)', titleEn: 'Sts. Peter & Paul Annual Negs', noteAm: 'ዓመታዊ የሐዋርያት ንግሥ በዓል', noteEn: 'Annual Negs of Sts. Peter & Paul' },
  { month: 11, day: 19, titleAm: 'ቅዱስ ገብርኤልና ቂርቆስ (ሐምሌ 19)', titleEn: 'St. Gabriel & St. Qirqos Annual Negs', noteAm: 'ዓመታዊ የሐምሌ 19 ንግሥ በዓል', noteEn: 'Great Annual Negs Feast' },
  { month: 12, day: 13, titleAm: 'ደብረ ታቦር (ቡሄ)', titleEn: 'Transfiguration (Debre Tabor / Buhe)', noteAm: 'ዓመታዊ የጌታችን የብርሃነ መለኮት በዓል', noteEn: 'Great Feast of the Transfiguration' },
  { month: 12, day: 16, titleAm: 'ፍልሰታ / ኪዳነ ምሕረት (ነሐሴ 16)', titleEn: 'Assumption of St. Mary (Filseta)', noteAm: 'ታላቅ ዓመታዊ የዕርገተ ማርያም ንግሥ በዓል', noteEn: 'Great Annual Feast of the Assumption' },
];

export function ChurchFeastsCalendar() {
  const { lang } = useApp();
  const todayEt = toEthiopianDate(new Date());
  const [selectedMonth, setSelectedMonth] = useState(todayEt.month); // 1..13
  const [selectedDay, setSelectedDay] = useState(todayEt.day);

  const daysInMonth = selectedMonth === 13 ? 5 : 30;
  const visibleFeasts = EOTC_MONTHLY_FEASTS.slice(0, daysInMonth);
  const activeFeast =
    visibleFeasts.find((f) => f.day === selectedDay) ?? visibleFeasts[0];

  const todaysNegs = ANNUAL_NEGS_FEASTS.find(
    (n) => n.month === todayEt.month && n.day === todayEt.day,
  );
  const monthNegsList = ANNUAL_NEGS_FEASTS.filter((n) => n.month === selectedMonth);
  const activeNegs = ANNUAL_NEGS_FEASTS.find(
    (n) => n.month === selectedMonth && n.day === activeFeast.day,
  );

  const monthLabel =
    lang === 'am'
      ? `${ETHIOPIAN_MONTHS_AM[selectedMonth - 1]} ${todayEt.year} ዓ.ም.`
      : `${ETHIOPIAN_MONTHS_EN[selectedMonth - 1]} ${todayEt.year} E.C.`;

  return (
    <section className="card" style={{ padding: 24, marginBottom: 28 }}>
      {/* Live Annual Negs Feast Notification Banner */}
      {todaysNegs ? (
        <div className="negs-alert-banner" style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="negs-crown-icon">
              <Crown size={20} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#ffffff' }}>
                {lang === 'am'
                  ? `🔔 ዛሬ ዓመታዊ የንግሥ በዓል ነው — ${todaysNegs.titleAm}`
                  : `🔔 Today is an Annual Negs Feast — ${todaysNegs.titleEn}`}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#fce29c' }}>
                {lang === 'am' ? todaysNegs.noteAm : todaysNegs.noteEn}
              </div>
            </div>
          </div>
          <span className="badge badge-gold">
            {lang === 'am' ? 'ዓመታዊ ንግሥ' : 'Annual Negs'}
          </span>
        </div>
      ) : monthNegsList.length > 0 ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'var(--gold-100)',
            border: '1px solid #d49b27',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-text)', fontWeight: 700, fontSize: '0.84rem' }}>
            <BellRing size={16} />
            <span>
              {lang === 'am'
                ? `በ${ETHIOPIAN_MONTHS_AM[selectedMonth - 1]} ወር ዓመታዊ የንግሥ በዓላት፦ `
                : `Annual Negs Feasts in ${ETHIOPIAN_MONTHS_EN[selectedMonth - 1]}: `}
              {monthNegsList
                .map((n) => `${n.day} (${lang === 'am' ? n.titleAm : n.titleEn})`)
                .join(' · ')}
            </span>
          </div>
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <h2 className="card-title" style={{ margin: '0 0 4px' }}>
            <Calendar size={20} />
            <span>
              {lang === 'am'
                ? 'ወርሃዊ እና ዓመታዊ የቤተ ክርስቲያን በዓላት ቀን መቁጠሪያ'
                : 'Monthly & Annual Negs Church Feasts Calendar'}
            </span>
          </h2>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-500)' }}>
            {lang === 'am'
              ? 'በወርቅና ዘውድ ምልክት የተለዩት ዓመታዊ የንግሥ በዓላት ናቸው'
              : 'Dates marked with a royal crown highlight Annual Negs Feasts'}
          </p>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => {
              const prev = selectedMonth === 1 ? 13 : selectedMonth - 1;
              setSelectedMonth(prev);
              setSelectedDay(1);
            }}
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <span
            className="badge badge-gold"
            style={{ fontSize: '0.86rem', padding: '6px 14px' }}
          >
            {monthLabel}
          </span>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => {
              const next = selectedMonth === 13 ? 1 : selectedMonth + 1;
              setSelectedMonth(next);
              setSelectedDay(1);
            }}
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Selected / Today Highlight Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          padding: '10px 14px',
          borderRadius: 12,
          background: activeNegs ? 'var(--gold-100)' : 'var(--green-100)',
          border: activeNegs ? '1.5px solid #d49b27' : '1px solid var(--border-soft)',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {activeNegs ? <Crown size={17} color="#b87f14" /> : <Sparkles size={16} color="#d49b27" />}
          <div>
            <strong style={{ color: 'var(--heading-accent)', fontSize: '0.92rem' }}>
              {lang === 'am'
                ? `${ETHIOPIAN_MONTHS_AM[selectedMonth - 1]} ${activeFeast.day} — ${activeNegs ? activeNegs.titleAm : activeFeast.nameAm}`
                : `${ETHIOPIAN_MONTHS_EN[selectedMonth - 1]} ${activeFeast.day} — ${activeNegs ? activeNegs.titleEn : activeFeast.nameEn}`}
            </strong>
            {activeNegs && (
              <div style={{ fontSize: '0.78rem', color: 'var(--gold-text)', fontWeight: 600 }}>
                {lang === 'am' ? activeNegs.noteAm : activeNegs.noteEn}
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {activeNegs && (
            <span className="badge badge-gold">
              👑 {lang === 'am' ? 'ዓመታዊ የንግሥ በዓል' : 'Annual Negs Feast'}
            </span>
          )}
          {selectedMonth === todayEt.month && activeFeast.day === todayEt.day && (
            <span className="badge badge-green">
              {lang === 'am' ? 'ዛሬ' : 'Today'}
            </span>
          )}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="feast-calendar-grid">
        {visibleFeasts.map((feast) => {
          const isToday = selectedMonth === todayEt.month && feast.day === todayEt.day;
          const isSelected = feast.day === selectedDay;
          const negs = ANNUAL_NEGS_FEASTS.find(
            (n) => n.month === selectedMonth && n.day === feast.day,
          );
          return (
            <button
              key={feast.day}
              type="button"
              onClick={() => setSelectedDay(feast.day)}
              className={`feast-day-cell ${negs ? 'annual-negs' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
            >
              <div className="feast-day-top">
                <span className="feast-day-num">{feast.day}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {negs && (
                    <span className="feast-negs-pill">
                      👑 {lang === 'am' ? 'ንግሥ' : 'Negs'}
                    </span>
                  )}
                  {isToday ? (
                    <span className="feast-today-dot">{lang === 'am' ? 'ዛሬ' : 'Today'}</span>
                  ) : !negs && feast.major ? (
                    <span style={{ color: '#d49b27', fontSize: '0.78rem', fontWeight: 800 }}>✝</span>
                  ) : null}
                </div>
              </div>
              <div className="feast-day-name">
                {negs
                  ? lang === 'am'
                    ? negs.titleAm
                    : negs.titleEn
                  : lang === 'am'
                    ? feast.nameAm
                    : feast.nameEn}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
