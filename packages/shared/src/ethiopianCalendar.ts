export interface EthiopianDate {
  year: number;
  month: number; // 1..13
  day: number;   // 1..30 (1..5/6 for Pagume)
  monthNameEn: string;
  monthNameAm: string;
}

export const ETHIOPIAN_MONTHS_EN = [
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Miazia',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagume',
] as const;

export const ETHIOPIAN_MONTHS_AM = [
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜን',
] as const;

/**
 * Converts a Gregorian Date to the Ethiopian Calendar (Ge'ez / Amete Mihret)
 * using Julian Day Number arithmetic.
 */
export function toEthiopianDate(date: Date = new Date()): EthiopianDate {
  const gy = date.getUTCFullYear();
  const gm = date.getUTCMonth() + 1;
  const gd = date.getUTCDate();

  const a = Math.floor((14 - gm) / 12);
  const y = gy + 4800 - a;
  const m = gm + 12 * a - 3;
  const jdn =
    gd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

  const ethiopianEpoch = 1724221;
  const r = (jdn - ethiopianEpoch) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);

  const year =
    4 * Math.floor((jdn - ethiopianEpoch) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460) +
    1;
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;

  return {
    year,
    month,
    day,
    monthNameEn: ETHIOPIAN_MONTHS_EN[month - 1] ?? 'Meskerem',
    monthNameAm: ETHIOPIAN_MONTHS_AM[month - 1] ?? 'መስከረም',
  };
}

export function formatEthiopianDate(date: Date = new Date(), lang: 'en' | 'am' = 'en'): string {
  const et = toEthiopianDate(date);
  if (lang === 'am') {
    return `${et.monthNameAm} ${et.day}፣ ${et.year} ዓ.ም.`;
  }
  return `${et.monthNameEn} ${et.day}, ${et.year} E.C.`;
}

export function getEthiopianMonthKey(date: Date = new Date()): string {
  const et = toEthiopianDate(date);
  return `${et.year}-${String(et.month).padStart(2, '0')}`;
}

