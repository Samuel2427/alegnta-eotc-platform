import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

interface AlegntaLogoProps {
  size?: number;
  variant?: 'light' | 'dark';
}

export function AlegntaLogo({ size = 36, variant = 'light' }: AlegntaLogoProps) {
  const outerFill = variant === 'dark' ? 'url(#mEmerald)' : 'url(#mCream)';
  const wreathColor = variant === 'dark' ? '#e5b342' : '#0e5b37';

  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <Defs>
        <LinearGradient id="mGold" x1="12" y1="8" x2="68" y2="72" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#fde69a" />
          <Stop offset="50%" stopColor="#e5b342" />
          <Stop offset="100%" stopColor="#b98114" />
        </LinearGradient>
        <LinearGradient id="mEmerald" x1="20" y1="12" x2="60" y2="68" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#147a49" />
          <Stop offset="55%" stopColor="#0c5231" />
          <Stop offset="100%" stopColor="#07311d" />
        </LinearGradient>
        <RadialGradient id="mCream" cx="50%" cy="42%" r="55%">
          <Stop offset="0%" stopColor="#ffffff" />
          <Stop offset="100%" stopColor="#f6ebd2" />
        </RadialGradient>
      </Defs>

      <Circle cx="40" cy="40" r="37" fill={outerFill} stroke="url(#mGold)" strokeWidth="2.6" />
      <Circle cx="40" cy="40" r="32.8" stroke="#d49b27" strokeWidth="0.9" strokeDasharray="2.2 3" opacity={0.72} />

      <Path
        d="M17 50 C13 42, 13 31, 19 23 M17 44 L13 41 M15.5 37 L12 34 M16.5 30 L14 27"
        stroke={wreathColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={0.82}
      />
      <Path
        d="M63 50 C67 42, 67 31, 61 23 M63 44 L67 41 M64.5 37 L68 34 M63.5 30 L66 27"
        stroke={wreathColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={0.82}
      />

      <Path d="M17 58 A30 30 0 0 0 63 58" stroke="#0e5b37" strokeWidth="2.3" strokeLinecap="round" />
      <Path d="M20 60.5 A29 29 0 0 0 60 60.5" stroke="#e5b342" strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M24 62.7 A28 28 0 0 0 56 62.7" stroke="#b91c1c" strokeWidth="2" strokeLinecap="round" />

      <Path
        d="M40 13 C50 18.5 57 25 57 37.5 C57 47.5 49.5 54.5 40 58.5 C30.5 54.5 23 47.5 23 37.5 C23 25 30 18.5 40 13 Z"
        fill="url(#mEmerald)"
        stroke="url(#mGold)"
        strokeWidth="1.8"
      />

      <Path
        d="M40 19 L42.8 25.5 L40 28 L37.2 25.5 Z M40 48 L42.8 41.5 L40 39 L37.2 41.5 Z M27 33.5 L33.5 30.8 L36 33.5 L33.5 36.2 Z M53 33.5 L46.5 30.8 L44 33.5 L46.5 36.2 Z"
        fill="url(#mGold)"
      />
      <Rect x="38.2" y="24.5" width="3.6" height="18.5" rx="1.2" fill="url(#mGold)" />
      <Rect x="30.5" y="31.7" width="19" height="3.6" rx="1.2" fill="url(#mGold)" />
      <Circle cx="40" cy="33.5" r="3.4" fill="#0b4c2e" stroke="#fde69a" strokeWidth="1.3" />
      <Circle cx="40" cy="33.5" r="1.3" fill="#fde69a" />

      <Path d="M30 48.5 Q40 53.5 50 48.5" stroke="#fde69a" strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}
