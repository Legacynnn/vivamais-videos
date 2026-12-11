import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp01 } from '../tokens';
import { GRAIN_TILE } from './ground-fx';

export const GRAIN_MAX = 0.06;

const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type GrainProps = { opacity?: number; seed?: number; step?: number; size?: number; still?: boolean; from?: number; to?: number };

export function Grain({ opacity = 0.04, seed = 7, step = 2, size = 240, still = false, from = 0, to }: GrainProps) {
  const frame = useCurrentFrame();
  if (frame < from || (to !== undefined && frame >= to)) return null;
  const tick = still ? 0 : Math.floor(frame / Math.max(1, step));
  const rand = mulberry32(seed * 7919 + tick * 104729);
  const x = Math.floor(rand() * size);
  const y = Math.floor(rand() * size);
  const a = Math.min(GRAIN_MAX, clamp01(opacity));
  return (
    <AbsoluteFill
      style={{
        backgroundImage: GRAIN_TILE,
        backgroundSize: `${size}px ${size}px`,
        backgroundPosition: `${x}px ${y}px`,
        mixBlendMode: 'multiply',
        opacity: a,
        pointerEvents: 'none',
        zIndex: 80,
      }}
    />
  );
}
