import type { CSSProperties } from 'react';
import { useVideoConfig } from 'remotion';
import { COLOR, DUR, EASE, FONT, FORMATS, ramp, type Format } from '../tokens';

export function useLayout() {
  const { width, height } = useVideoConfig();
  const f: Format = FORMATS[width > height ? '16:9' : width / height > 0.7 ? '4:5' : '9:16'];
  return { width, height, f, padX: f.padX, maxW: width - f.padX * 2 };
}

export const fitSize = (chars: number, size: number, maxW: number) => Math.min(size, maxW / Math.max(1, chars) / 0.54);

export const displayStyle = (size: number): CSSProperties => ({
  fontFamily: FONT.display,
  fontWeight: 500,
  fontSize: size,
  letterSpacing: '-0.035em',
  lineHeight: 1.1,
  color: COLOR.ink900,
  whiteSpace: 'nowrap',
});

export const bodyStyle = (size: number, color: string = COLOR.ink600, weight = 400): CSSProperties => ({
  fontFamily: FONT.body,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.3,
  color,
});

export const SHADOW = '0 40px 80px rgba(34,8,74,.14), 0 8px 24px rgba(34,8,74,.08)';

export const enter = (frame: number, from: number, len = 16) => ramp(frame, from, from + len, EASE.out);

export const leave = (frame: number, to?: number) => (to === undefined ? 0 : ramp(frame, to, to + DUR.textOut, EASE.in));

export const alive = (frame: number, from: number, to?: number) => frame >= from && (to === undefined || frame < to + DUR.textOut);

export function useCount(frame: number, value: number, at: number, over: number, decimals: number) {
  const p = ramp(frame, at, at + over, EASE.inOut);
  return (value * p).toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
