import { Easing } from 'remotion';
import brand from '../../../brand/tokens.json';

const c = brand.color;

export const COLOR = {
  violet50: c.violet['50'],
  violet100: c.violet['100'],
  violet200: c.violet['200'],
  violet300: c.violet['300'],
  violet400: c.violet['400'],
  violet500: c.violet['500'],
  violet600: c.violet['600'],
  violet700: c.violet['700'],
  violet800: c.violet['800'],
  iris300: c.iris['300'],
  iris400: c.iris['400'],
  iris500: c.iris['500'],
  azure300: c.azure['300'],
  azure500: c.azure['500'],
  ink900: c.ink['900'],
  ink600: c.ink['600'],
  ink500: c.ink['500'],
  ink200: c.ink['200'],
  ink100: c.ink['100'],
  tile: '#F6F5F9',
  white: '#FDFCFF',
} as const;

export const FONT = {
  display: "'Space Grotesk', sans-serif",
  body: "'DM Sans', sans-serif",
} as const;

export const ACCENT_GRADIENT = `linear-gradient(90deg, ${COLOR.violet600} 0%, ${COLOR.iris500} 55%, ${COLOR.azure500} 100%)`;

export type FormatId = '9:16' | '16:9' | '4:5';

export type Format = {
  id: FormatId;
  w: number;
  h: number;
  padX: number;
  headline: { y: number; size: number; h: number };
  caption: { size: number };
  safeBottom: number;
};

export const FORMATS: Record<FormatId, Format> = {
  '9:16': { id: '9:16', w: 1080, h: 1920, padX: 88, headline: { y: 236, size: 64, h: 136 }, caption: { size: 34 }, safeBottom: 1500 },
  '16:9': { id: '16:9', w: 1920, h: 1080, padX: 120, headline: { y: 64, size: 64, h: 110 }, caption: { size: 30 }, safeBottom: 1020 },
  '4:5': { id: '4:5', w: 1080, h: 1350, padX: 80, headline: { y: 96, size: 60, h: 120 }, caption: { size: 30 }, safeBottom: 1290 },
};

export const FPS = 30;

export const EASE = {
  out: Easing.bezier(0.22, 1, 0.36, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  cursor: Easing.bezier(0.45, 0, 0.15, 1),
  path: Easing.bezier(0.42, 0, 0.2, 1),
  pop: Easing.bezier(0.2, 0.8, 0.2, 1),
  morph: Easing.bezier(0.32, 0.72, 0, 1),
};

export const DUR = {
  textIn: 12,
  textOut: 8,
  tapHold: 8,
  tapArrive: 12,
  tapLeave: 6,
  ripple: 14,
  popOut: 14,
  popBack: 12,
  camera: 20,
  swapOut: 6,
  swapGap: 2,
  swapIn: 8,
  container: 22,
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const ramp = (frame: number, from: number, to: number, ease: (n: number) => number = EASE.out) =>
  ease(clamp01((frame - from) / Math.max(1, to - from)));

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export type Rect = { x: number; y: number; w: number; h: number };
export type Pt = { x: number; y: number };
