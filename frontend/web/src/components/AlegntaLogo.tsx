import React, { useId } from 'react';

interface AlegntaLogoProps {
  size?: number;
  variant?: 'light' | 'dark';
}

/**
 * Integrated Alegnta × EOTC Crest:
 * Features a bold, high-contrast Ethiopian Orthodox Tewahedo Cross (Meskel)
 * centered inside the Alegnta emerald sanctuary shield, framed by the
 * traditional EOTC olive wreath and Ethiopian tri-color liturgical ribbon.
 */
export function AlegntaLogo({ size = 44, variant = 'light' }: AlegntaLogoProps) {
  const uid = useId().replace(/:/g, '');
  const goldId = `alegnta-gold-${uid}`;
  const crossGoldId = `alegnta-cross-gold-${uid}`;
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
        <linearGradient id={crossGoldId} x1="24" y1="16" x2="56" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff6cc" />
          <stop offset="45%" stopColor="#f5c953" />
          <stop offset="100%" stopColor="#d49b27" />
        </linearGradient>
        <linearGradient id={emeraldId} x1="20" y1="12" x2="60" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#147a49" />
          <stop offset="55%" stopColor="#0b4a2c" />
          <stop offset="100%" stopColor="#062817" />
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
        d="M16.5 50 C12.5 42, 12.5 31, 18.5 23 M16.5 44 L12.5 41 M15 37 L11.5 34 M16 30 L13.5 27"
        stroke={wreathColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M63.5 50 C67.5 42, 67.5 31, 61.5 23 M63.5 44 L67.5 41 M65 37 L68.5 34 M64 30 L66.5 27"
        stroke={wreathColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.82"
      />

      {/* Ethiopian Liturgical Tri-Color Ribbon Arc */}
      <path d="M17 58 A30 30 0 0 0 63 58" stroke="#0e5b37" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M20 60.5 A29 29 0 0 0 60 60.5" stroke="#e5b342" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 62.7 A28 28 0 0 0 56 62.7" stroke="#b91c1c" strokeWidth="2" strokeLinecap="round" />

      {/* New Alegnta Sanctuary Shield / Arch */}
      <path
        d="M40 12 C51 17.5 58 24.5 58 37.5 C58 48 50 55.5 40 59.5 C30 55.5 22 48 22 37.5 C22 24.5 29 17.5 40 12 Z"
        fill={`url(#${emeraldId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
      />

      {/* Subtle Diagonal Lalibela Rays Behind Center */}
      <path
        d="M32 25 L48 41 M48 25 L32 41"
        stroke="#e5b342"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Bold High-Contrast EOTC Meskel (Ethiopian Orthodox Cross) */}
      <path
        d="M40 16.5
           L44.2 21.2 L42.5 22.8 L42.5 30.5
           L50.2 30.5 L51.8 28.8 L56.5 33
           L51.8 37.2 L50.2 35.5 L42.5 35.5
           L42.5 44.5 L44.2 46.2 L40 51
           L35.8 46.2 L37.5 44.5 L37.5 35.5
           L29.8 35.5 L28.2 37.2 L23.5 33
           L28.2 28.8 L29.8 30.5 L37.5 30.5
           L37.5 22.8 L35.8 21.2 Z"
        fill={`url(#${crossGoldId})`}
        stroke="#062817"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Cross Center Medallion */}
      <circle cx="40" cy="33" r="4.2" fill="#0b4a2c" stroke="#fff6cc" strokeWidth="1.4" />
      <circle cx="40" cy="33" r="1.7" fill="#fff6cc" />

      {/* Open Gospel & Support Arc inside Shield Base */}
      <path d="M30 51.5 Q40 56 50 51.5" stroke="#fde69a" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
