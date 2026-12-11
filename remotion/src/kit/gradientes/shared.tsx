import { useId, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import brand from '../../../../brand/tokens.json';
import { clamp01 } from '../tokens';
import { GRAIN_TILE } from '../effects/ground-fx';

const c = brand.color;

export const G = {
  v50: c.violet['50'],
  v100: c.violet['100'],
  v200: c.violet['200'],
  v300: c.violet['300'],
  v400: c.violet['400'],
  v500: c.violet['500'],
  v600: c.violet['600'],
  v700: c.violet['700'],
  v800: c.violet['800'],
  v950: c.violet['950'],
  i200: c.iris['200'],
  i300: c.iris['300'],
  i400: c.iris['400'],
  i500: c.iris['500'],
  a100: c.azure['100'],
  a200: c.azure['200'],
  a300: c.azure['300'],
  a400: c.azure['400'],
  a500: c.azure['500'],
  white: '#FDFCFF',
} as const;

export type Pt2 = [number, number];
export type Dir = 'left' | 'right' | 'up' | 'down';

export const EZ = {
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  soft: Easing.bezier(0.45, 0, 0.2, 1),
  out: Easing.bezier(0.22, 1, 0.36, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  expo: Easing.bezier(0.16, 1, 0.3, 1),
  expoIn: Easing.bezier(0.7, 0, 0.84, 0),
};

export const seg = (p: number, a: number, b: number, ease: (t: number) => number = (t) => t) => ease(clamp01((p - a) / (b - a)));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const hex2rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const useDims = () => {
  const { width: w, height: h } = useVideoConfig();
  return { w, h, s: Math.min(w, h) / 1080, d: Math.hypot(w, h), portrait: h >= w };
};

export const cover = (p: number, dwell = 0.07, cut = 0.5) => ({ a: seg(p, 0, cut - dwell), b: seg(p, cut + dwell, 1) });

export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type FillTone = 'deep' | 'bright' | 'soft';

const tones = (angle: number, phase: number, tone: FillTone) => {
  const sh = phase;
  if (tone === 'soft') {
    return [
      `radial-gradient(70% 55% at ${28 + sh * 30}% ${18 + sh * 14}%, ${hex2rgba(G.a200, 0.9)} 0%, transparent 70%)`,
      `radial-gradient(75% 60% at ${80 - sh * 28}% ${86 - sh * 16}%, ${hex2rgba(G.i200, 0.95)} 0%, transparent 72%)`,
      `linear-gradient(${angle}deg, ${G.v200} 0%, ${G.v100} 42%, ${G.v50} 72%, ${G.white} 100%)`,
    ].join(', ');
  }
  if (tone === 'bright') {
    return [
      `radial-gradient(60% 50% at ${18 + sh * 30}% ${14 + sh * 14}%, ${hex2rgba(G.a300, 0.8)} 0%, transparent 70%)`,
      `radial-gradient(65% 55% at ${86 - sh * 25}% ${90 - sh * 14}%, ${hex2rgba(G.v300, 0.6)} 0%, transparent 70%)`,
      `linear-gradient(${angle}deg, ${G.v600} 0%, ${G.i500} 52%, ${G.a400} 100%)`,
    ].join(', ');
  }
  return [
    `radial-gradient(52% 38% at ${14 + sh * 30}% ${10 + sh * 14}%, ${hex2rgba(G.a400, 0.85)} 0%, transparent 72%)`,
    `radial-gradient(60% 42% at ${90 - sh * 22}% ${90 - sh * 12}%, ${hex2rgba(G.i300, 0.75)} 0%, transparent 72%)`,
    `radial-gradient(40% 30% at ${84 - sh * 20}% ${14 + sh * 10}%, ${hex2rgba(G.v300, 0.5)} 0%, transparent 70%)`,
    `radial-gradient(70% 50% at ${6 + sh * 10}% 94%, ${hex2rgba(G.v950, 0.6)} 0%, transparent 75%)`,
    `linear-gradient(${angle}deg, ${G.v800} 0%, ${G.v600} 36%, ${G.v500} 62%, ${G.i400} 100%)`,
  ].join(', ');
};

export function Grain({ amount = 0.2 }: { amount?: number }) {
  const frame = useCurrentFrame();
  const x = Math.floor(hash(frame + 1) * 240);
  const y = Math.floor(hash(frame + 91) * 240);
  return <div style={{ position: 'absolute', inset: 0, backgroundImage: GRAIN_TILE, backgroundSize: '240px', backgroundPosition: `${x}px ${y}px`, mixBlendMode: 'overlay', opacity: amount, pointerEvents: 'none' }} />;
}

export function Fill({ angle = 135, phase = 0, tone = 'deep', style, children }: { angle?: number; phase?: number; tone?: FillTone; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: tones(angle, phase, tone), ...style }}>
      <Grain amount={tone === 'soft' ? 0.1 : 0.2} />
      {children}
    </div>
  );
}

export const useSafeId = (prefix: string) => `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

export const mapPath = (d: string, fx: (x: number) => number, fy: (y: number) => number) => {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) ?? [];
  const out: string[] = [];
  let cmd = '';
  let idx = 0;
  for (const t of tokens) {
    if (/[a-zA-Z]/.test(t)) {
      cmd = t;
      idx = 0;
      out.push(t);
      continue;
    }
    const v = Number(t);
    if (cmd === 'H') out.push(String(fx(v)));
    else if (cmd === 'V') out.push(String(fy(v)));
    else out.push(String(idx % 2 === 0 ? fx(v) : fy(v)));
    idx += 1;
  }
  return out.join(' ');
};

export function Blurred({ p, samples = 7, spread, render }: { p: number; samples?: number; spread: number; render: (p: number) => ReactNode }) {
  const items = Array.from({ length: samples }, (_, i) => clamp01(p + (i / (samples - 1) - 0.5) * spread));
  return (
    <AbsoluteFill style={{ isolation: 'isolate' }}>
      {items.map((q, i) => (
        <AbsoluteFill key={i} style={{ opacity: 1 / (i + 1) }}>
          {render(q)}
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
}

export type OverlayComponent<O extends Record<string, unknown>> = ComponentType<{ p: number } & O>;

export function gradPresentation<O extends Record<string, unknown>>(Overlay: OverlayComponent<O>, cut = 0.5) {
  function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<O>) {
    const after = p >= cut;
    if (presentationDirection === 'exiting') return <AbsoluteFill style={{ visibility: after ? 'hidden' : 'visible', isolation: 'isolate', zIndex: 0 }}>{children}</AbsoluteFill>;
    return (
      <>
        <AbsoluteFill style={{ visibility: after ? 'visible' : 'hidden', isolation: 'isolate', zIndex: 0 }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ zIndex: 1000 }}>
          <Overlay p={p} {...(passedProps as O)} />
        </AbsoluteFill>
      </>
    );
  }
  return (props: O = {} as O): TransitionPresentation<O> => ({ component: Presentation, props });
}
