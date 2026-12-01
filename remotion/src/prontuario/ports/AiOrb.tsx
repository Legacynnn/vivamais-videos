import type { CSSProperties } from 'react';

export type AiOrbState = 'idle' | 'thinking' | 'writing' | 'asking' | 'listening';

type Tuning = { spinMs: number; spread: number; glow: number; accent: number };

const TUNING: Record<AiOrbState, Tuning> = {
  idle: { spinMs: 25000, spread: 1, glow: 0.35, accent: 0 },
  thinking: { spinMs: 1700, spread: 0.55, glow: 0.6, accent: 0 },
  writing: { spinMs: 7200, spread: 1.12, glow: 0.75, accent: 0.45 },
  listening: { spinMs: 7200, spread: 1.12, glow: 0.75, accent: 0.45 },
  asking: { spinMs: 15000, spread: 0.9, glow: 0.5, accent: 0.85 },
};

const VIOLET_600 = '#6A24DB';
const VIOLET_400 = '#9D6BF2';
const VIOLET_50 = '#F5F0FE';
const PURPLE = '#9531FF';
const AZURE = '#5A9AF0';
const IRIS = '#9681EB';
const BAR_ACCENT = '#D6C3FB';
const GLYPH = 'rgba(255,255,255,0.95)';
const SPARKLE_PATH =
  'M89.76 11.15C89.76 11.46 89.51 11.71 89.2 11.71H86.46C83.12 11.71 80.4 14.43 80.4 17.77V20.51C80.4 20.82 80.15 21.07 79.84 21.07C79.53 21.07 79.28 20.82 79.28 20.51V17.77C79.28 14.43 76.56 11.71 73.22 11.71H70.48C70.17 11.71 69.92 11.46 69.92 11.15C69.92 10.84 70.17 10.59 70.48 10.59H73.22C76.56 10.59 79.28 7.87 79.28 4.53V1.79C79.28 1.48 79.53 1.23 79.84 1.23C80.15 1.23 80.4 1.48 80.4 1.79V4.53C80.4 7.87 83.12 10.59 86.46 10.59H89.2C89.51 10.59 89.76 10.84 89.76 11.15Z';
const SPARKLE_BOX = '69.92 1.23 19.84 19.84';
const HEART_PATH =
  'M44.88 55.64C43.73 55.64 42.58 55.2 41.7 54.32L33.99 46.61C32.23 44.85 32.23 42 33.99 40.25C35.75 38.49 38.6 38.49 40.35 40.25L44.88 44.78L49.41 40.25C51.17 38.49 54.02 38.49 55.77 40.25C57.53 42.01 57.53 44.86 55.77 46.61L48.06 54.32C47.18 55.2 46.03 55.64 44.88 55.64Z';
const HEART_BOX = '32.17 36.43 25.42 21.71';
const BAR_MS = [420, 310, 520, 380];
const FPS = 30;

const rgba = (hex: string, alpha: number) => {
  const value = hex.replace('#', '');
  return `rgba(${parseInt(value.slice(0, 2), 16)}, ${parseInt(value.slice(2, 4), 16)}, ${parseInt(value.slice(4, 6), 16)}, ${alpha})`;
};

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

const abs: CSSProperties = { position: 'absolute' };
const fill: CSSProperties = { position: 'absolute', inset: 0 };

function Blob({ size, color, dx, dy, spread, opacity }: { size: number; color: string; dx: number; dy: number; spread: number; opacity: number }) {
  const diameter = size * 0.85;
  return (
    <div
      style={{
        ...abs,
        width: diameter,
        height: diameter,
        left: (size - diameter) / 2,
        top: (size - diameter) / 2,
        borderRadius: '50%',
        opacity,
        transform: `translate(${dx * size * spread}px, ${dy * size * spread}px)`,
        background: `radial-gradient(circle closest-side, ${rgba(color, 1)} 0%, ${rgba(color, 0.75)} 45%, ${rgba(color, 0)} 100%)`,
      }}
    />
  );
}

function Sparkle({ size, ms, fast }: { size: number; ms: number; fast: boolean }) {
  let turn: number;
  if (fast) turn = (ms % 1600) / 1600 * 360;
  else {
    const phase = ms % 3200;
    turn = phase < 2600 ? 0 : easeInOutCubic((phase - 2600) / 600) * 90;
  }
  const glyph = size * 0.46;
  return (
    <svg width={glyph} height={glyph} viewBox={SPARKLE_BOX} style={{ transform: `rotate(${turn}deg)` }}>
      <path d={SPARKLE_PATH} fill={GLYPH} />
    </svg>
  );
}

function Orbiters({ size, ms }: { size: number; ms: number }) {
  const radius = size * 0.24;
  const dot = size * 0.13;
  return (
    <div style={{ ...abs, width: size, height: size, left: 0, top: 0, transform: `rotate(${(ms % 1400) / 1400 * 360}deg)` }}>
      {[-1, 1].map((side) => (
        <svg key={side} width={dot} height={dot} viewBox={SPARKLE_BOX} style={{ ...abs, left: size / 2 + side * radius - dot / 2, top: size / 2 - dot / 2 }}>
          <path d={SPARKLE_PATH} fill={GLYPH} />
        </svg>
      ))}
    </div>
  );
}

function Bars({ size, ms }: { size: number; ms: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: size * 0.045 }}>
      {BAR_MS.map((duration, index) => {
        const level = 0.66 + 0.34 * Math.cos((Math.PI * ms) / duration);
        return (
          <div
            key={duration}
            style={{ width: Math.max(size * 0.065, 1.5), height: size * 0.3, borderRadius: size, background: index === 2 ? BAR_ACCENT : GLYPH, transform: `scaleY(${level})` }}
          />
        );
      })}
    </div>
  );
}

function Heart({ size, ms }: { size: number; ms: number }) {
  const p = ms % 1400;
  let scale = 1;
  if (p < 85) scale = 1 + 0.16 * (p / 85);
  else if (p < 170) scale = 1.16 - 0.16 * ((p - 85) / 85);
  else if (p < 255) scale = 1 + 0.12 * ((p - 170) / 85);
  else if (p < 365) scale = 1.12 - 0.12 * ((p - 255) / 110);
  return (
    <svg width={size * 0.44} height={size * 0.38} viewBox={HEART_BOX} style={{ transform: `scale(${scale})` }}>
      <path d={HEART_PATH} fill={GLYPH} />
    </svg>
  );
}

export function AiOrb({ size, state, t }: { size: number; state: AiOrbState; t: number }) {
  const tuning = TUNING[state];
  const ms = (t / FPS) * 1000;
  const spin = ((ms % tuning.spinMs) / tuning.spinMs) * 360;
  const ripple = (ms % 1800) / 1800;
  const halo = size * 1.6;

  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, flexShrink: 0 }}>
      <div
        style={{
          ...abs,
          width: halo,
          height: halo,
          left: -size * 0.3,
          top: -size * 0.3,
          borderRadius: '50%',
          opacity: tuning.glow,
          pointerEvents: 'none',
          background: `radial-gradient(circle closest-side, ${rgba(VIOLET_400, 1)} 0%, ${rgba(VIOLET_400, 0)} 65%)`,
        }}
      />
      <div
        style={{
          ...fill,
          borderRadius: size,
          boxSizing: 'border-box',
          border: `1.5px solid ${IRIS}`,
          opacity: tuning.accent * (1 - ripple) * 0.55,
          transform: `scale(${1 + 0.55 * ripple})`,
          pointerEvents: 'none',
        }}
      />
      <div style={{ ...fill, borderRadius: size, background: VIOLET_50, boxShadow: `0 ${size * 0.08}px ${size * 0.24}px ${rgba(VIOLET_600, 0.35)}` }}>
        <div style={{ ...fill, borderRadius: size, overflow: 'hidden' }}>
          <div style={{ ...fill, transform: `rotate(${spin}deg)` }}>
            <Blob size={size} color={AZURE} dx={-0.16} dy={0.12} spread={tuning.spread} opacity={0.7} />
            <Blob size={size} color={PURPLE} dx={0.16} dy={0} spread={tuning.spread} opacity={0.85} />
            <Blob size={size} color={VIOLET_400} dx={0} dy={-0.17} spread={tuning.spread} opacity={0.9} />
            <Blob size={size} color={IRIS} dx={0.04} dy={0.17} spread={tuning.spread} opacity={tuning.accent} />
          </div>
          <div
            style={{
              ...fill,
              borderRadius: size,
              background: `radial-gradient(ellipse 38% 30% at 32% 22%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 100%), radial-gradient(circle closest-side at 50% 52%, rgba(255,255,255,0) 52%, rgba(255,255,255,0.5) 81%, rgba(255,255,255,0.85) 100%)`,
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.7)',
            }}
          />
        </div>
      </div>
      <div style={{ ...fill, display: 'flex', alignItems: 'center', justifyContent: 'center', filter: `drop-shadow(0 0 ${Math.max(size * 0.04, 1)}px ${rgba(VIOLET_600, 0.45)})` }}>
        {state === 'idle' || state === 'thinking' ? <Sparkle size={size} ms={ms} fast={state === 'thinking'} /> : null}
        {state === 'thinking' ? <Orbiters size={size} ms={ms} /> : null}
        {state === 'writing' || state === 'listening' ? <Bars size={size} ms={ms} /> : null}
        {state === 'asking' ? <Heart size={size} ms={ms} /> : null}
      </div>
    </span>
  );
}
