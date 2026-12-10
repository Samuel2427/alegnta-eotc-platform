import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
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

export function ChurchFeastsCalendar() {
  const { lang } = useApp();
  const todayEt = toEthiopianDate(new Date());
  const [selectedMonth, setSelectedMonth] = useState(todayEt.month); // 1..13
  const [selectedDay, setSelectedDay] = useState(todayEt.day);

  const daysInMonth = selectedMonth === 13 ? 5 : 30;
  const visibleFeasts = EOTC_MONTHLY_FEASTS.slice(0, daysInMonth);
  const activeFeast =
    visibleFeasts.find((f) => f.day === selectedDay) ?? visibleFeasts[0];

  const monthLabel =
    lang === 'am'
      ? `${ETHIOPIAN_MONTHS_AM[selectedMonth - 1]} ${todayEt.year} ዓ.ም.`
      : `${ETHIOPIAN_MONTHS_EN[selectedMonth - 1]} ${todayEt.year} E.C.`;

  return (
    <section className="card" style={{ padding: 24, marginBottom: 28 }}>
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
                ? 'ወርሃዊ የቤተ ክርስቲያን በዓላት ቀን መቁጠሪያ'
                : 'Monthly EOTC Church Feasts Calendar'}
            </span>
          </h2>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-500)' }}>
            {lang === 'am'
              ? 'በየወሩ ከ1 እስከ 30 የሚከበሩ የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን በዓላት'
              : 'Monthly saints and liturgical commemorations observed across days 1–30'}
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
          background: 'var(--green-100)',
          border: '1px solid var(--border-soft)',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={16} color="#d49b27" />
          <strong style={{ color: 'var(--heading-accent)', fontSize: '0.92rem' }}>
            {lang === 'am'
              ? `${ETHIOPIAN_MONTHS_AM[selectedMonth - 1]} ${activeFeast.day} — ${activeFeast.nameAm}`
              : `${ETHIOPIAN_MONTHS_EN[selectedMonth - 1]} ${activeFeast.day} — ${activeFeast.nameEn}`}
          </strong>
        </div>
        {selectedMonth === todayEt.month && activeFeast.day === todayEt.day && (
          <span className="badge badge-gold">
            {lang === 'am' ? 'የዛሬ በዓል' : 'Today’s Feast'}
          </span>
        )}
      </div>

      {/* Calendar Grid */}
      <div className="feast-calendar-grid">
        {visibleFeasts.map((feast) => {
          const isToday = selectedMonth === todayEt.month && feast.day === todayEt.day;
          const isSelected = feast.day === selectedDay;
          return (
            <button
              key={feast.day}
              type="button"
              onClick={() => setSelectedDay(feast.day)}
              className={`feast-day-cell ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
            >
              <div className="feast-day-top">
                <span className="feast-day-num">{feast.day}</span>
                {isToday ? (
                  <span className="feast-today-dot">{lang === 'am' ? 'ዛሬ' : 'Today'}</span>
                ) : feast.major ? (
                  <span style={{ color: '#d49b27', fontSize: '0.78rem', fontWeight: 800 }}>✝</span>
                ) : null}
              </div>
              <div className="feast-day-name">
                {lang === 'am' ? feast.nameAm : feast.nameEn}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
