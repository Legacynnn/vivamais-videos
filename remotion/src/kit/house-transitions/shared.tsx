import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Easing, useVideoConfig } from 'remotion';
import { EffectGround, groundById } from '../effects/effect-ground';
import { Ground, type GroundId } from '../scene';
import { COLOR, clamp01 } from '../tokens';

export type Dir = 'left' | 'right' | 'up' | 'down';
export type Pt2 = [number, number];

export const vec = (d: Dir) => ({ x: d === 'left' ? -1 : d === 'right' ? 1 : 0, y: d === 'up' ? -1 : d === 'down' ? 1 : 0 });

export const E = {
  reveal: Easing.bezier(0.6, 0, 0.12, 1),
  morph: Easing.bezier(0.32, 0.72, 0, 1),
  sweep: Easing.bezier(0.55, 0, 0.15, 1),
  out: Easing.bezier(0.22, 1, 0.36, 1),
  expoOut: Easing.bezier(0.16, 1, 0.3, 1),
  p3in: (t: number) => t * t * t,
  p4in: (t: number) => t * t * t * t,
  p4out: (t: number) => 1 - (1 - t) ** 4,
  p4inOut: (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4),
};

export const seg = (p: number, a: number, b: number, ease: (t: number) => number = (t) => t) => ease(clamp01((p - a) / (b - a)));

export const useUnit = () => {
  const { width, height } = useVideoConfig();
  return { w: width, h: height, s: Math.min(width, height) / 1080 };
};

export const SOFT_SHADOW = '0 24px 64px rgba(34,8,74,.14), 0 4px 16px rgba(34,8,74,.06)';

export function Backing({ ground = COLOR.tile, p }: { ground?: string; p?: number }) {
  // TransitionSeries wraps a scene in its exit presentation at progress 0 while it is still entering, so an opaque ground there would hide the scene before it.
  if (p !== undefined && p <= 0) return null;
  return <AbsoluteFill style={{ background: ground }} />;
}

const GROUND_IDS: readonly string[] = ['tile', 'white', 'mesh'];

export function MaskFill({ fill }: { fill?: string }) {
  if (!fill) return null;
  if (GROUND_IDS.includes(fill)) return <Ground id={fill as GroundId} />;
  if (fill.startsWith('fundo-') || groundById(fill)) return <EffectGround id={fill} drift={0} />;
  return <AbsoluteFill style={{ background: fill }} />;
}

export function Layer({ style, children }: { style?: CSSProperties; children?: ReactNode }) {
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
}

export const originAt = (pt: Pt2, w: number, h: number) => `${pt[0] * w}px ${pt[1] * h}px`;
