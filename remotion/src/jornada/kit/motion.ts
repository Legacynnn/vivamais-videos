import { Easing, interpolate } from 'remotion';

export const EASE = {
  nudge: Easing.bezier(0.6, 0, 0.18, 1),
  out: Easing.bezier(0.22, 1, 0.36, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  cursor: Easing.bezier(0.45, 0, 0.15, 1),
  morph: Easing.bezier(0.32, 0.72, 0, 1),
  power4In: Easing.bezier(0.895, 0.03, 0.685, 0.22),
  power4Out: Easing.bezier(0.165, 0.84, 0.44, 1),
};

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const progress = (frame: number, from: number, to: number, ease: (n: number) => number = EASE.out) =>
  ease(clamp01((frame - from) / Math.max(1, to - from)));

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// Piecewise-linear map from film frames to a component clock; repeat a frame to jump.
export function clock(frame: number, points: readonly (readonly [number, number])[]): number {
  if (points.length === 0) return 0;
  if (frame <= points[0][0]) return points[0][1];
  for (let index = 1; index < points.length; index += 1) {
    const [f1, t1] = points[index];
    const [f0, t0] = points[index - 1];
    if (frame < f1) return f1 === f0 ? t1 : t0 + ((t1 - t0) * (frame - f0)) / (f1 - f0);
  }
  return points[points.length - 1][1];
}

export const TYPE_RATE = 1.4;

const PAUSE_AFTER = new Set([' ', ',', '.', '?', ':']);

function keyWait(char: string, index: number, rate: number) {
  const jitter = ((index * 9301 + char.charCodeAt(0) * 49297 + 233) % 233280) / 233280;
  const base = rate * (0.55 + jitter * 0.9);
  return PAUSE_AFTER.has(char) ? base + rate * 1.6 : base;
}

function keyTimes(text: string, rate: number): number[] {
  const out: number[] = [];
  let at = 0;
  for (let index = 0; index < text.length; index += 1) {
    out.push(at);
    at += keyWait(text.charAt(index), index, rate);
  }
  out.push(at);
  return out;
}

export const typedEnd = (text: string, from: number, rate = TYPE_RATE) => from + keyTimes(text, rate)[text.length];

export function typed(text: string, frame: number, from: number, to?: number, rate = TYPE_RATE): string {
  if (frame < from) return '';
  const times = keyTimes(text, rate);
  const natural = times[text.length];
  const scale = to === undefined || natural === 0 ? 1 : (to - from) / natural;
  const local = (frame - from) / scale;
  let count = 0;
  while (count < text.length && times[count] <= local) count += 1;
  return text.slice(0, count);
}

export function words(text: string, frame: number, from: number, perWord: number): string {
  const all = text.split(' ');
  const count = Math.floor((frame - from) / perWord) + 1;
  if (frame < from) return '';
  return all.slice(0, Math.max(0, count)).join(' ');
}

export const fade = (frame: number, from: number, length = 8) =>
  interpolate(frame, [from, from + length], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export function arrive(frame: number, born: number, distance = 14, length = 12) {
  const p = progress(frame, born, born + length);
  return { opacity: p, transform: `translateY(${String((1 - p) * distance)}px)` };
}
