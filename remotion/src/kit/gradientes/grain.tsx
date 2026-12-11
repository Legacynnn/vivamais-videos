import { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';
import { EZ, G, cover, gradPresentation, hash, mix, useDims } from './shared';

export type GradGrainProps = { direction?: 'diagonal' | 'up' | 'down' };
export const GRAD_GRAIN_FRAMES = 28;

const SCALE = 0.5;
const noiseCache = new Map<string, Float32Array>();

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const LUT = (() => {
  const stops = [
    [0, rgb(G.v800)],
    [0.28, rgb(G.v600)],
    [0.52, rgb(G.v500)],
    [0.78, rgb(G.i400)],
    [1, rgb(G.a400)],
  ] as const;
  const out = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i += 1) {
    const t = i / 255;
    let k = 0;
    while (k < stops.length - 2 && t > stops[k + 1][0]) k += 1;
    const [t0, c0] = stops[k];
    const [t1, c1] = stops[k + 1];
    const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    for (let ch = 0; ch < 3; ch += 1) out[i * 3 + ch] = mix(c0[ch], c1[ch], u);
  }
  return out;
})();

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

function makeNoise(cw: number, ch: number, salt: number) {
  const key = `${cw}x${ch}:${salt}`;
  const hit = noiseCache.get(key);
  if (hit) return hit;
  const out = new Float32Array(cw * ch);
  const layers = [
    { cell: 28, wt: 0.3 },
    { cell: 9, wt: 0.3 },
    { cell: 1, wt: 0.4 },
  ];
  for (const { cell, wt } of layers) {
    const gw = Math.ceil(cw / cell) + 2;
    const grid = new Float32Array(gw * (Math.ceil(ch / cell) + 2));
    for (let i = 0; i < grid.length; i += 1) grid[i] = hash(i * 1.37 + cell * 91 + salt * 17);
    for (let y = 0; y < ch; y += 1) {
      const gy = y / cell;
      const y0 = Math.floor(gy);
      const fy = cell === 1 ? 0 : smooth(gy - y0);
      for (let x = 0; x < cw; x += 1) {
        const gx = x / cell;
        const x0 = Math.floor(gx);
        const fx = cell === 1 ? 0 : smooth(gx - x0);
        const a = grid[y0 * gw + x0];
        const b = grid[y0 * gw + x0 + 1];
        const c = grid[(y0 + 1) * gw + x0];
        const d = grid[(y0 + 1) * gw + x0 + 1];
        out[y * cw + x] += wt * mix(mix(a, b, fx), mix(c, d, fx), fy);
      }
    }
  }
  let lo = 1;
  let hi = 0;
  for (let i = 0; i < out.length; i += 1) {
    if (out[i] < lo) lo = out[i];
    if (out[i] > hi) hi = out[i];
  }
  for (let i = 0; i < out.length; i += 1) out[i] = (out[i] - lo) / (hi - lo);
  noiseCache.set(key, out);
  return out;
}

export function GrainOverlay({ p, direction = 'diagonal' }: { p: number } & GradGrainProps) {
  const { w, h } = useDims();
  const ref = useRef<HTMLCanvasElement>(null);
  const cw = Math.round(w * SCALE);
  const ch = Math.round(h * SCALE);
  const { a, b } = cover(p, 0.08);
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const n1 = makeNoise(cw, ch, 1);
    const n2 = makeNoise(cw, ch, 2);
    const img = ctx.createImageData(cw, ch);
    const spread = 0.7;
    const soft = 0.09;
    const prog1 = EZ.soft(a) * (1 + spread + soft);
    const prog2 = EZ.soft(b) * (1 + spread + soft);
    const opening = b > 0;
    const dirX = direction === 'diagonal' ? 0.5 : 0;
    const dirY = direction === 'up' ? -1 : direction === 'down' ? 1 : -0.5;
    const norm = Math.abs(dirX) * cw + Math.abs(dirY) * ch;
    for (let y = 0; y < ch; y += 1) {
      for (let x = 0; x < cw; x += 1) {
        const i = y * cw + x;
        let g = (dirX * (x - cw / 2) + dirY * (y - ch / 2)) / norm + 0.5;
        g = Math.min(1, Math.max(0, g));
        const front = 1 - g;
        const t = opening ? prog2 : prog1;
        const noise = opening ? n2[i] : n1[i];
        let alpha = smooth((t - front * spread - noise) / soft);
        if (opening) alpha = 1 - alpha;
        const o = i * 4;
        if (alpha <= 0) {
          img.data[o + 3] = 0;
          continue;
        }
        const idx = Math.min(255, Math.max(0, Math.round((g * 0.82 + n2[i] * 0.18) * 255))) * 3;
        const lum = 0.9 + 0.2 * n1[i];
        img.data[o] = Math.min(255, LUT[idx] * lum);
        img.data[o + 1] = Math.min(255, LUT[idx + 1] * lum);
        img.data[o + 2] = Math.min(255, LUT[idx + 2] * lum);
        img.data[o + 3] = alpha * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [cw, ch, a, b, direction]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={cw} height={ch} style={{ width: '100%', height: '100%', display: 'block' }} />
    </AbsoluteFill>
  );
}

export const gradGrain = gradPresentation<GradGrainProps>(GrainOverlay);
