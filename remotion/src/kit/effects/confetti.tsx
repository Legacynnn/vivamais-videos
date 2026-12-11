import { useCurrentFrame } from 'remotion';
import { COLOR, FPS, clamp01, type Pt } from '../tokens';

const PALETTE = [COLOR.violet500, COLOR.violet400, COLOR.violet600, COLOR.violet300, COLOR.iris400, COLOR.iris500, COLOR.azure500, COLOR.azure300, COLOR.white] as const;

const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type ConfettiProps = {
  at: Pt;
  from: number;
  count?: number;
  seed?: number;
  power?: number;
  spread?: number;
  direction?: number;
  gravity?: number;
  drag?: number;
  life?: number;
  size?: number;
};

type Piece = { vx: number; vy: number; w: number; h: number; color: string; round: boolean; rot: number; spin: number; flip: number; flipSpeed: number; delay: number };

export function Confetti({ at, from, count = 64, seed = 11, power = 1700, spread = 110, direction = -90, gravity = 2600, drag = 3.2, life = 78, size = 1 }: ConfettiProps) {
  const frame = useCurrentFrame();
  const age = frame - from;
  if (age < 0 || age > life + 6) return null;
  const rand = mulberry32(seed);
  const pieces: Piece[] = Array.from({ length: count }, () => {
    const a = ((direction + (rand() - 0.5) * spread) * Math.PI) / 180;
    const v = power * (0.35 + rand() * 0.65);
    const color = PALETTE[Math.floor(rand() * PALETTE.length)];
    const round = rand() < 0.28;
    const w = (round ? 12 : 10 + rand() * 8) * size;
    return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, w, h: round ? w : (20 + rand() * 12) * size * 0.6, color, round, rot: rand() * 360, spin: (rand() - 0.5) * 900, flip: rand() * 6.28, flipSpeed: 5 + rand() * 7, delay: Math.floor(rand() * 3) };
  });
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 70, overflow: 'hidden' }}>
      {pieces.map((p, i) => {
        if (age < p.delay) return null;
        const t = (age - p.delay) / FPS;
        const decay = 1 - Math.exp(-drag * t);
        const x = at.x + (p.vx * decay) / drag;
        const y = at.y + ((p.vy - gravity / drag) * decay) / drag + (gravity * t) / drag;
        const fade = 1 - clamp01((age - (life - 16)) / 16);
        const open = Math.abs(Math.cos(p.flip + p.flipSpeed * t));
        if (fade <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - p.w / 2,
              top: y - p.h / 2,
              width: p.w,
              height: p.h,
              borderRadius: p.round ? '50%' : 3 * size,
              background: p.color,
              boxShadow: p.color === COLOR.white ? `inset 0 0 0 1.5px ${COLOR.violet200}` : undefined,
              opacity: fade,
              transform: `rotate(${(p.rot + p.spin * t).toFixed(1)}deg) scaleY(${(0.25 + 0.75 * open).toFixed(3)})`,
            }}
          />
        );
      })}
    </div>
  );
}
