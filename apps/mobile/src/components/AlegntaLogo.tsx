import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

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
        <LinearGradient id="mCrossGold" x1="24" y1="16" x2="56" y2="52" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#fff6cc" />
          <Stop offset="45%" stopColor="#f5c953" />
          <Stop offset="100%" stopColor="#d49b27" />
        </LinearGradient>
        <LinearGradient id="mEmerald" x1="20" y1="12" x2="60" y2="68" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#147a49" />
          <Stop offset="55%" stopColor="#0b4a2c" />
          <Stop offset="100%" stopColor="#062817" />
        </LinearGradient>
        <RadialGradient id="mCream" cx="50%" cy="42%" r="55%">
          <Stop offset="0%" stopColor="#ffffff" />
          <Stop offset="100%" stopColor="#f6ebd2" />
        </RadialGradient>
      </Defs>

      <Circle cx="40" cy="40" r="37" fill={outerFill} stroke="url(#mGold)" strokeWidth="2.6" />
      <Circle cx="40" cy="40" r="32.8" stroke="#d49b27" strokeWidth="0.9" strokeDasharray="2.2 3" opacity={0.72} />

      <Path
        d="M16.5 50 C12.5 42, 12.5 31, 18.5 23 M16.5 44 L12.5 41 M15 37 L11.5 34 M16 30 L13.5 27"
        stroke={wreathColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={0.82}
      />
      <Path
        d="M63.5 50 C67.5 42, 67.5 31, 61.5 23 M63.5 44 L67.5 41 M65 37 L68.5 34 M64 30 L66.5 27"
        stroke={wreathColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={0.82}
      />

      <Path d="M17 58 A30 30 0 0 0 63 58" stroke="#0e5b37" strokeWidth="2.3" strokeLinecap="round" />
      <Path d="M20 60.5 A29 29 0 0 0 60 60.5" stroke="#e5b342" strokeWidth="2.2" strokeLinecap="round" />
      <Path d="M24 62.7 A28 28 0 0 0 56 62.7" stroke="#b91c1c" strokeWidth="2" strokeLinecap="round" />

      <Path
        d="M40 12 C51 17.5 58 24.5 58 37.5 C58 48 50 55.5 40 59.5 C30 55.5 22 48 22 37.5 C22 24.5 29 17.5 40 12 Z"
        fill="url(#mEmerald)"
        stroke="url(#mGold)"
        strokeWidth="1.8"
      />

      <Path
        d="M32 25 L48 41 M48 25 L32 41"
        stroke="#e5b342"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={0.45}
      />

      <Path
        d="M40 16.5 L44.2 21.2 L42.5 22.8 L42.5 30.5 L50.2 30.5 L51.8 28.8 L56.5 33 L51.8 37.2 L50.2 35.5 L42.5 35.5 L42.5 44.5 L44.2 46.2 L40 51 L35.8 46.2 L37.5 44.5 L37.5 35.5 L29.8 35.5 L28.2 37.2 L23.5 33 L28.2 28.8 L29.8 30.5 L37.5 30.5 L37.5 22.8 L35.8 21.2 Z"
        fill="url(#mCrossGold)"
        stroke="#062817"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      <Circle cx="40" cy="33" r="4.2" fill="#0b4a2c" stroke="#fff6cc" strokeWidth="1.4" />
      <Circle cx="40" cy="33" r="1.7" fill="#fff6cc" />

      <Path d="M30 51.5 Q40 56 50 51.5" stroke="#fde69a" strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}
