import React, { useId } from 'react';

interface AlegntaLogoProps {
  size?: number;
  variant?: 'light' | 'dark';
}

/**
 * Integrated Alegnta × EOTC Crest:
 * Combines the traditional Ethiopian Orthodox Tewahedo Church seal
 * (Lalibela cross, olive branches, liturgical tri-color ribbon)
 * with the modern Alegnta emerald sanctuary shield & open-gospel arc.
 */
export function AlegntaLogo({ size = 44, variant = 'light' }: AlegntaLogoProps) {
  const uid = useId().replace(/:/g, '');
  const goldId = `alegnta-gold-${uid}`;
  const emeraldId = `alegnta-emerald-${uid}`;
  const creamId = `alegnta-cream-${uid}`;

  const outerFill = variant === 'dark' ? `url(#${emeraldId})` : `url(#${creamId})`;
  const wreathColor = variant === 'dark' ? '#e5b342' : '#0e5b37';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <defs>
        <linearGradient id={goldId} x1="12" y1="8" x2="68" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde69a" />
          <stop offset="50%" stopColor="#e5b342" />
          <stop offset="100%" stopColor="#b98114" />
        </linearGradient>
        <linearGradient id={emeraldId} x1="20" y1="12" x2="60" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#147a49" />
          <stop offset="55%" stopColor="#0c5231" />
          <stop offset="100%" stopColor="#07311d" />
        </linearGradient>
        <radialGradient id={creamId} cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f6ebd2" />
        </radialGradient>
      </defs>

      {/* Outer EOTC Seal */}
      <circle cx="40" cy="40" r="37" fill={outerFill} stroke={`url(#${goldId})`} strokeWidth="2.6" />
      <circle
        cx="40"
        cy="40"
        r="32.8"
        stroke="#d49b27"
        strokeWidth="0.9"
        strokeDasharray="2.2 3"
        opacity="0.72"
      />

      {/* Traditional EOTC Olive Branches */}
      <path
        d="M17 50 C13 42, 13 31, 19 23 M17 44 L13 41 M15.5 37 L12 34 M16.5 30 L14 27"
        stroke={wreathColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M63 50 C67 42, 67 31, 61 23 M63 44 L67 41 M64.5 37 L68 34 M63.5 30 L66 27"
        stroke={wreathColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.82"
      />

      {/* Ethiopian Liturgical Tri-Color Ribbon Arc */}
      <path
        d="M17 58 A30 30 0 0 0 63 58"
        stroke="#0e5b37"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M20 60.5 A29 29 0 0 0 60 60.5"
        stroke="#e5b342"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M24 62.7 A28 28 0 0 0 56 62.7"
        stroke="#b91c1c"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* New Alegnta Sanctuary Shield / Arch */}
      <path
        d="M40 13 C50 18.5 57 25 57 37.5 C57 47.5 49.5 54.5 40 58.5 C30.5 54.5 23 47.5 23 37.5 C23 25 30 18.5 40 13 Z"
        fill={`url(#${emeraldId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
      />

      {/* Integrated EOTC Lalibela Processional Cross */}
      <path
        d="M40 19 L42.8 25.5 L40 28 L37.2 25.5 Z
           M40 48 L42.8 41.5 L40 39 L37.2 41.5 Z
           M27 33.5 L33.5 30.8 L36 33.5 L33.5 36.2 Z
           M53 33.5 L46.5 30.8 L44 33.5 L46.5 36.2 Z"
        fill={`url(#${goldId})`}
      />
      <rect x="38.2" y="24.5" width="3.6" height="18.5" rx="1.2" fill={`url(#${goldId})`} />
      <rect x="30.5" y="31.7" width="19" height="3.6" rx="1.2" fill={`url(#${goldId})`} />
      <circle cx="40" cy="33.5" r="3.4" fill="#0b4c2e" stroke="#fde69a" strokeWidth="1.3" />
      <circle cx="40" cy="33.5" r="1.3" fill="#fde69a" />

      {/* Open Gospel & Support Arc inside Shield Base */}
      <path
        d="M30 48.5 Q40 53.5 50 48.5"
        stroke="#fde69a"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
