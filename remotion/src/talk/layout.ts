import type { Framing, Layout, TalkFormat } from './schema';

export type Box = { x: number; y: number; w: number; h: number; r: number };

export type Stage = { doctor: Box; app: Box; caption: { x: number; y: number; maxW: number } };

export const SIZE: Record<TalkFormat, { w: number; h: number }> = {
  '9:16': { w: 1080, h: 1920 },
  '16:9': { w: 1920, h: 1080 },
};

const box = (x: number, y: number, w: number, h: number, r = 0): Box => ({ x, y, w, h, r });

export function stage(format: TalkFormat, layout: Layout, split = 0.5): Stage {
  if (format === '9:16') {
    const seam = Math.round(1920 * split);
    switch (layout) {
      case 'full':
        return { doctor: box(0, 0, 1080, 1920), app: box(0, 0, 1080, 0), caption: { x: 540, y: 1330, maxW: 900 } };
      case 'split':
        return { doctor: box(0, seam, 1080, 1920 - seam), app: box(0, 0, 1080, seam), caption: { x: 540, y: seam, maxW: 940 } };
      case 'app':
        return { doctor: box(0, 1920, 1080, 0), app: box(0, 0, 1080, 1920), caption: { x: 540, y: 1560, maxW: 900 } };
      case 'pip':
        return { doctor: box(724, 1086, 296, 380, 36), app: box(0, 0, 1080, 1920), caption: { x: 540, y: 1560, maxW: 640 } };
    }
  }
  const edge = Math.round(1920 * (1 - split));
  switch (layout) {
    case 'full':
      return { doctor: box(0, 0, 1920, 1080), app: box(1920, 0, 0, 1080), caption: { x: 960, y: 930, maxW: 1400 } };
    case 'split':
      return { doctor: box(0, 0, edge, 1080), app: box(edge, 0, 1920 - edge, 1080), caption: { x: edge / 2, y: 930, maxW: edge - 120 } };
    case 'app':
      return { doctor: box(0, 0, 0, 1080), app: box(0, 0, 1920, 1080), caption: { x: 960, y: 985, maxW: 1400 } };
    case 'pip':
      return { doctor: box(1512, 600, 340, 412, 32), app: box(0, 0, 1920, 1080), caption: { x: 760, y: 985, maxW: 1200 } };
  }
}

export function defaultFraming(format: TalkFormat, layout: Layout): Framing {
  if (format === '9:16') {
    if (layout === 'split') return { x: 0.49, y: 0.42, zoom: 1.3 };
    if (layout === 'pip') return { x: 0.49, y: 0.4, zoom: 1.5 };
    return { x: 0.49, y: 0.45, zoom: 1 };
  }
  if (layout === 'split') return { x: 0.49, y: 0.45, zoom: 1.12 };
  if (layout === 'pip') return { x: 0.49, y: 0.4, zoom: 2.2 };
  return { x: 0.5, y: 0.5, zoom: 1 };
}

export const PUNCH = 1.2;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const lerpBox = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t), r: lerp(a.r, b.r, t) });

export const lerpFraming = (a: Framing, b: Framing, t: number): Framing => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), zoom: lerp(a.zoom, b.zoom, t) });

export function cover(target: { w: number; h: number }, src: { w: number; h: number }, f: Framing) {
  const s = Math.max(target.w / src.w, target.h / src.h) * Math.max(1, f.zoom);
  const w = src.w * s;
  const h = src.h * s;
  const left = Math.min(0, Math.max(target.w - w, target.w / 2 - f.x * w));
  const top = Math.min(0, Math.max(target.h - h, target.h / 2 - f.y * h));
  return { left, top, w, h };
}
