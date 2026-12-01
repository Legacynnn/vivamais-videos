import { Easing, interpolate, spring } from 'remotion';
import { C } from './brand';
import { useFilmFrame } from './film';
import { clamp01, lerp } from './motion';
import { FRAME_DUR, ScreenLayer, useCamera, useRects, type CameraKey, type FrameKey, type Point, type Query, type Rect } from './pane';
import { PAGE_T, useSwap } from './swap';

export type PointerKey = {
  f: number;
  at?: Query;
  x?: number;
  y?: number;
  dx?: number;
  dy?: number;
  press?: boolean;
  down?: boolean;
  up?: boolean;
  move?: number;
  value?: number;
};

export const CURSOR_SIZE = 64;
const TIP = { x: (5 / 24) * CURSOR_SIZE, y: (3 / 24) * CURSOR_SIZE };
const DIP = { damping: 10, stiffness: 200, mass: 0.6 };
const DIP_FRAMES = 14;
const RIPPLE_FRAMES = 24;

function pointOf(key: PointerKey, rect: Rect | null): Point | null {
  if (rect) return { x: rect.x + Math.min(rect.w / 2, 60) + (key.dx ?? 0), y: rect.y + rect.h / 2 + (key.dy ?? 0) };
  if (key.x !== undefined && key.y !== undefined) return { x: key.x + (key.dx ?? 0), y: key.y + (key.dy ?? 0) };
  return null;
}

const DWELL = 7;
const AFTER_PRESS = 5;
const WIDE_K = 1.23;
const MAX_SPEED = 120;
const PATH = Easing.bezier(0.42, 0, 0.2, 1);

export const travelFrames = (screenDistance: number) => Math.min(30, Math.max(12, 10 + screenDistance / 60));

type Leg = { from: number; to: number; start: number; end: number };

const gap = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

function schedule(keys: readonly PointerKey[], points: readonly (Point | null)[], k: number): Leg[] {
  const legs: Leg[] = [];
  let last = -1;
  let free = Number.NEGATIVE_INFINITY;
  keys.forEach((key, index) => {
    const point = points[index];
    if (!point) return;
    const rest = key.f + (key.press ? AFTER_PRESS : 0);
    if (last < 0) {
      last = index;
      free = rest;
      return;
    }
    const distance = gap(points[last] as Point, point) * k;
    if (distance < 1) {
      last = index;
      free = Math.max(free, rest);
      return;
    }
    const arrive = key.press ? key.f - DWELL : key.f;
    const start = Math.max(free, arrive - travelFrames(distance));
    const end = Math.max(start + 1, arrive);
    legs.push({ from: last, to: index, start, end });
    last = index;
    free = Math.max(end, rest);
  });
  return legs;
}

function arc(from: Point, to: Point, u: number): Point {
  const length = gap(from, to);
  const bend = Math.min(0.12 * length, 48);
  const cx = (from.x + to.x) / 2 - ((to.y - from.y) / (length || 1)) * bend;
  const cy = (from.y + to.y) / 2 + ((to.x - from.x) / (length || 1)) * bend;
  const a = (1 - u) * (1 - u);
  const b = 2 * u * (1 - u);
  const c = u * u;
  return { x: a * from.x + b * cx + c * to.x, y: a * from.y + b * cy + c * to.y };
}

function locate(legs: readonly Leg[], points: readonly (Point | null)[], frame: number): { point: Point | null; leg: Leg | null; u: number } {
  const first = points.find(Boolean) ?? null;
  let current = legs.length > 0 ? (points[legs[0].from] as Point) : first;
  for (const leg of legs) {
    if (frame < leg.start) return { point: current, leg: null, u: 0 };
    if (frame < leg.end) {
      const u = PATH(clamp01((frame - leg.start) / (leg.end - leg.start)));
      return { point: arc(points[leg.from] as Point, points[leg.to] as Point, u), leg, u };
    }
    current = points[leg.to] as Point;
  }
  return { point: current, leg: null, u: 1 };
}

const numericPoints = (keys: readonly PointerKey[]) => keys.map((key) => (key.x !== undefined && key.y !== undefined ? { x: key.x + (key.dx ?? 0), y: key.y + (key.dy ?? 0) } : null));

export function pointerAt(keys: readonly PointerKey[], frame: number): Point | null {
  const points = numericPoints(keys);
  return locate(schedule(keys, points, WIDE_K), points, frame).point;
}

export function pointerLeg(keys: readonly PointerKey[], frame: number, usable: (index: number) => boolean = () => true) {
  const points = numericPoints(keys).map((point, index) => (usable(index) ? point : null));
  const legs = schedule(keys, points, WIDE_K);
  let last = -1;
  for (let index = 0; index < keys.length; index += 1) if (points[index] && keys[index].f <= frame) last = index;
  const { leg, u } = locate(legs, points, frame);
  if (leg) return { last: leg.from, next: leg.to, p: u };
  return { last, next: -1, p: 0 };
}

export type DragState = { down: boolean; downAt: number | null; upAt: number | null; value: number | null };

export function dragState(keys: readonly PointerKey[], frame: number): DragState {
  let downAt: number | null = null;
  let upAt: number | null = null;
  for (const key of keys) {
    if (key.down && key.f <= frame) {
      downAt = key.f;
      upAt = null;
    }
    if (key.up && key.f <= frame && downAt !== null) upAt = key.f;
  }
  const { last, next, p } = pointerLeg(keys, frame, (index) => keys[index].value !== undefined);
  const value = last < 0 ? null : next < 0 ? (keys[last].value as number) : lerp(keys[last].value as number, keys[next].value as number, p);
  return { down: downAt !== null && upAt === null, downAt, upAt, value };
}

const warned = new Set<string>();

function audit(keys: readonly PointerKey[], points: readonly (Point | null)[], legs: readonly Leg[], k: number, camera: readonly CameraKey[] | undefined) {
  for (const leg of legs) {
    const speed = (gap(points[leg.from] as Point, points[leg.to] as Point) * k * 1.6) / (leg.end - leg.start);
    const id = `speed:${String(keys[leg.to].f)}`;
    if (speed > MAX_SPEED && !warned.has(id)) {
      warned.add(id);
      console.warn(`[audit] cursor leg to f${String(keys[leg.to].f)} peaks ~${speed.toFixed(0)} px/f`);
    }
  }
  if (!camera) return;
  const moves = camera.filter((key): key is FrameKey => 'frame' in key).map((key, index, list) => (index === 0 ? null : { from: Math.max(list[index - 1].f, key.f - (key.dur ?? FRAME_DUR)), to: key.f, frame: key.frame, same: list[index - 1].frame === key.frame })).filter((move): move is { from: number; to: number; frame: string; same: boolean } => move !== null && !move.same);
  for (const key of keys) {
    if (!key.press) continue;
    for (const move of moves) {
      const id = `cam:${String(key.f)}:${String(move.to)}`;
      if (key.f > move.from - 10 && key.f < move.to + 10 && !warned.has(id)) {
        warned.add(id);
        console.warn(`[audit] press f${String(key.f)} within 10 f of camera move [${String(move.from)}, ${String(move.to)}] → ${move.frame}`);
      }
    }
  }
}

export function pressAt(keys: readonly PointerKey[], frame: number): number {
  let local = -1;
  for (const key of keys) if (key.press && frame >= key.f && frame - key.f < RIPPLE_FRAMES) local = frame - key.f;
  return local;
}

function Arrow() {
  return (
    <svg width={CURSOR_SIZE} height={CURSOR_SIZE} viewBox="0 0 24 24" fill="none" style={{ display: 'block', overflow: 'visible', filter: 'drop-shadow(0 6px 10px rgb(23 21 30 / 0.3))' }}>
      <path d="M5 3L5 19L9.5 14.5L12.5 21L15 20L12 13.5L18.5 13.5L5 3Z" fill="#ffffff" stroke="#000000" strokeWidth={1.2} strokeLinejoin="round" />
    </svg>
  );
}

export function Cursor({ keys, from = keys[0]?.f ?? 0, to = Number.POSITIVE_INFINITY, finger = false }: { keys: readonly PointerKey[]; from?: number; to?: number; finger?: boolean }) {
  const frame = useFilmFrame();
  const camera = useCamera();
  const rects = useRects(keys.map((key) => key.at));
  if (frame < from || frame > to) return null;
  const swap = useSwap();
  const points = keys.map((key, index) => pointOf(key, rects[index]));
  const legs = schedule(keys, points, WIDE_K);
  audit(keys, points, legs, WIDE_K, camera.keys);
  if (swap) {
    const settle = swap.kind === 'page' ? PAGE_T : swap.T;
    if (swap.kind === 'film') return null;
    if (swap.role === 'entering' && swap.t < settle) return null;
    if (swap.role === 'exiting' && swap.t >= settle) return null;
  }
  const pane = locate(legs, points, frame).point;
  if (!pane) return null;
  const at = camera.toBox(pane);
  const drag = dragState(keys, frame);
  const local = drag.down ? -1 : pressAt(keys, frame);
  const dip = local >= 0 ? spring({ frame: local, fps: 30, config: DIP, durationInFrames: DIP_FRAMES }) : 0;
  const scale = drag.down ? 0.9 : 1 - dip * 0.18;
  const pressKey = local >= 0 ? keys.findIndex((key) => key.press && frame - key.f === local) : -1;
  const pressPoint = pressKey >= 0 && points[pressKey] ? camera.toBox(points[pressKey] as Point) : at;
  const radius = interpolate(local, [0, RIPPLE_FRAMES], [4, 60], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ripple = local >= 0 ? interpolate(local, [0, RIPPLE_FRAMES], [0.6, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  return (
    <ScreenLayer z={90}>
      {ripple > 0 ? (
        <svg width={160} height={160} style={{ position: 'absolute', left: pressPoint.x - 80, top: pressPoint.y - 80, overflow: 'visible' }}>
          <circle cx={80} cy={80} r={radius} fill="none" stroke={C.violet500} strokeWidth={2} opacity={ripple} />
        </svg>
      ) : null}
      {drag.down ? <span style={{ position: 'absolute', left: at.x - 5, top: at.y - 5, width: 10, height: 10, borderRadius: 5, background: C.violet500 }} /> : null}
      {finger ? (
        <span style={{ position: 'absolute', left: at.x - 32, top: at.y - 32, width: 64, height: 64, borderRadius: '50%', background: 'rgb(255 255 255 / 0.55)', border: '3px solid rgb(255 255 255 / 0.9)', boxShadow: '0 10px 24px rgb(23 21 30 / 0.3)', transform: `scale(${scale.toFixed(4)})` }} />
      ) : (
        <div style={{ position: 'absolute', left: at.x - TIP.x, top: at.y - TIP.y, transformOrigin: `${TIP.x}px ${TIP.y}px`, transform: `scale(${scale.toFixed(4)})` }}>
          <Arrow />
        </div>
      )}
    </ScreenLayer>
  );
}
