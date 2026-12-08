import type { CSSProperties, ReactNode } from 'react';
import { Img, useCurrentFrame } from 'remotion';
import { COLOR, EASE, FONT, ramp } from '../tokens';

export const CARD: CSSProperties = {
  background: COLOR.white,
  borderRadius: 32,
  boxShadow: '0 28px 64px rgba(34,8,74,.10), 0 4px 14px rgba(34,8,74,.06)',
};

export const TEXT = { fontFamily: FONT.body, color: COLOR.ink900 } as const;
export const DISPLAY = { fontFamily: FONT.display, fontWeight: 500, letterSpacing: '-0.03em', color: COLOR.ink900 } as const;

export function useEnter(from: number, len = 14, ease: (n: number) => number = EASE.out) {
  return ramp(useCurrentFrame(), from, from + len, ease);
}

export function Rise({ from, len = 14, dist = 28, style, children }: { from: number; len?: number; dist?: number; style?: CSSProperties; children: ReactNode }) {
  const p = useEnter(from, len);
  return <div style={{ opacity: p, transform: `translateY(${((1 - p) * dist).toFixed(2)}px)`, ...style }}>{children}</div>;
}

const PATHS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  calendar: 'M4 8.5h16M7 3.5v3M17 3.5v3M5.5 5.5h13a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V7a1.5 1.5 0 0 1 1.5-1.5z',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4',
  sparkle: 'M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9z',
  doc: 'M7 3.5h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1zM14 3.5v4h4M9 12.5h6M9 16h6',
  clock: 'M12 7v5l3 2M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
  star: 'M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.2 7.2 18.9l1-5.4-4-3.8 5.4-.7z',
  shield: 'M12 3.5l7 2.5v5.5c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 32, color = COLOR.violet600, stroke = 2 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Chip({ children, tone = 'soft', size = 28, style }: { children: ReactNode; tone?: 'soft' | 'solid' | 'plain'; size?: number; style?: CSSProperties }) {
  const tones = {
    soft: { background: COLOR.violet100, color: COLOR.violet700 },
    solid: { background: COLOR.violet500, color: '#FFFFFF' },
    plain: { background: COLOR.tile, color: COLOR.ink600 },
  } as const;
  return (
    <span style={{ ...TEXT, display: 'inline-flex', alignItems: 'center', gap: size * 0.3, fontWeight: 500, fontSize: size, lineHeight: 1, padding: `${size * 0.36}px ${size * 0.7}px`, borderRadius: 999, whiteSpace: 'nowrap', ...tones[tone], ...style }}>
      {children}
    </span>
  );
}

export function Avatar({ src, size = 120, style }: { src: string; size?: number; style?: CSSProperties }) {
  return <Img src={src} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, ...style }} />;
}

export const typed = (text: string, frame: number, from: number, cps = 1.1) => text.slice(0, Math.max(0, Math.min(text.length, Math.floor((frame - from) * cps))));
