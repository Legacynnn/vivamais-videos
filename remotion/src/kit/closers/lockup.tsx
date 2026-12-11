import type { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { COLOR, FONT, type Rect } from '../tokens';

export const LOCKUP_RATIO = 343.95 / 88.82;
export const SYMBOL_FRACTION = 89.77 / 343.95;

export const lockupSymbolRect = (lockupW: number, left: number, top: number): Rect => ({ x: left, y: top, w: lockupW * SYMBOL_FRACTION, h: lockupW / LOCKUP_RATIO });

export function Lockup({ width, reveal = 1, style }: { width: number; reveal?: number; style?: CSSProperties }) {
  const visible = SYMBOL_FRACTION + (1 - SYMBOL_FRACTION) * reveal;
  return (
    <div style={{ width, height: width / LOCKUP_RATIO, clipPath: `inset(0 ${((1 - visible) * 100).toFixed(3)}% 0 0)`, ...style }}>
      <Img src={staticFile('logos/lockup-violeta.svg')} style={{ width, height: width / LOCKUP_RATIO, display: 'block' }} />
    </div>
  );
}

export const UrlText = ({ text, size, opacity = 1, y = 0, style }: { text: string; size: number; opacity?: number; y?: number; style?: CSSProperties }) => (
  <div style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: size, letterSpacing: '-0.01em', color: COLOR.violet600, opacity, transform: `translateY(${y.toFixed(2)}px)`, whiteSpace: 'nowrap', ...style }}>{text}</div>
);
