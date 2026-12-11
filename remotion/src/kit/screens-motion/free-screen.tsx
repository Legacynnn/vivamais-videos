import type { ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { toCanvas, type Place } from '../devices';
import { MotionBlur } from '../effects/motion-blur';
import { SOFT_SHADOW } from '../house-transitions/shared';
import { Screen } from '../screen';
import { PANE_RADIUS, shotSize } from '../shots';
import { EASE, lerp, ramp, type Pt, type Rect } from '../tokens';

export type FreeSize = { w: number; h: number };
export type FreeView = Place & { pane?: Rect };
export type FreeKey = { at: number; dur?: number; view: FreeView };
export type FreeEnter = { kind: 'rise' | 'settle'; at: number; dur?: number };
export type FreeExit = { kind: 'drop' | 'left' | 'right'; at: number; dur?: number };

export type FreeScreenProps = {
  id?: string;
  children?: ReactNode;
  size?: FreeSize;
  path: readonly FreeKey[];
  window?: Rect;
  radius?: number;
  enter?: FreeEnter;
  exit?: FreeExit;
  overlay?: (place: Place) => ReactNode;
};

export const FREE_WINDOW: Rect = { x: 40, y: 404, w: 1000, h: 1476 };

export const FREE = { radius: 40, dur: 22, rise: 18, settle: 14, drop: 12, side: 12, settleScale: 1.04, settleBlur: 6, sideBlur: 10, samples: 16, shutter: 0.5, streak: 48 };

const PHONE_SIZE: FreeSize = { w: 402, h: 874 };

export const freeFull = (size: FreeSize = PHONE_SIZE, window: Rect = FREE_WINDOW): Place => {
  const k = Math.min(window.w / size.w, window.h / size.h);
  return { ox: window.x + window.w / 2 - (size.w / 2) * k, oy: window.y, k };
};

export const freeWide = (top: number, size: FreeSize = PHONE_SIZE, window: Rect = FREE_WINDOW): Place => {
  const k = window.w / size.w;
  return { ox: window.x, oy: window.y - top * k, k };
};

export const freePane = (pane: Rect, k: number, to: Pt): FreeView => ({ ox: to.x - (pane.x + pane.w / 2) * k, oy: to.y - (pane.y + pane.h / 2) * k, k, pane });

const mixRect = (a: Rect, b: Rect, p: number): Rect => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });

export function freeViewAt(frame: number, path: readonly FreeKey[], window: Rect = FREE_WINDOW, size?: FreeSize): FreeView {
  const cx = window.x + window.w / 2;
  const cy = window.y + window.h / 2;
  const whole = size ? { x: 0, y: 0, w: size.w, h: size.h } : undefined;
  let cur = path[0].view;
  for (let i = 1; i < path.length; i += 1) {
    const key = path[i];
    const t = (frame - key.at) / Math.max(1, key.dur ?? FREE.dur);
    if (t <= 0) continue;
    if (t >= 1) {
      cur = key.view;
      continue;
    }
    const to = key.view;
    const p = EASE.inOut(t);
    const k = Math.exp(lerp(Math.log(cur.k), Math.log(to.k), p));
    const sx = lerp((cx - cur.ox) / cur.k, (cx - to.ox) / to.k, p);
    const sy = lerp((cy - cur.oy) / cur.k, (cy - to.oy) / to.k, p);
    const a = cur.pane ?? whole;
    const b = to.pane ?? whole;
    const pane = a && b ? mixRect(a, b, p) : a ?? b;
    cur = pane ? { ox: cx - sx * k, oy: cy - sy * k, k, pane } : { ox: cx - sx * k, oy: cy - sy * k, k };
  }
  return cur;
}

export const freeMoving = (frame: number, path: readonly FreeKey[]) => path.slice(1).some((k) => frame > k.at && frame < k.at + (k.dur ?? FREE.dur));

const enterDur = (e: FreeEnter) => e.dur ?? (e.kind === 'rise' ? FREE.rise : FREE.settle);
const exitDur = (e: FreeExit) => e.dur ?? (e.kind === 'drop' ? FREE.drop : FREE.side);

type Shift = { dx: number; dy: number; scale: number; blur: number };

function shiftAt(frame: number, enter: FreeEnter | undefined, exit: FreeExit | undefined, window: Rect, width: number, height: number): Shift {
  const s: Shift = { dx: 0, dy: 0, scale: 1, blur: 0 };
  if (enter) {
    const p = ramp(frame, enter.at, enter.at + enterDur(enter), EASE.out);
    if (enter.kind === 'rise') s.dy += (height - window.y) * (1 - p);
    else {
      s.scale *= lerp(FREE.settleScale, 1, p);
      s.blur += FREE.settleBlur * (1 - p);
    }
  }
  if (exit && frame > exit.at) {
    const p = ramp(frame, exit.at, exit.at + exitDur(exit), EASE.in);
    if (exit.kind === 'drop') s.dy += (height - window.y) * p;
    else {
      s.dx += (exit.kind === 'left' ? -(window.x + window.w) : width - window.x) * p;
      s.blur += FREE.sideBlur * ramp(frame, exit.at, exit.at + exitDur(exit), (n) => n);
    }
  }
  return s;
}

function Body({ id, children, size, path, window, radius, enter, exit, overlay }: FreeScreenProps & { size: FreeSize; window: Rect; radius: number }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (enter && frame < enter.at) return null;
  if (exit && frame >= exit.at + exitDur(exit)) return null;
  const view = freeViewAt(frame, path, window, size);
  const box = toCanvas(view.pane ?? { x: 0, y: 0, w: size.w, h: size.h }, view);
  const left = Math.max(box.x, window.x);
  const top = Math.max(box.y, window.y);
  const w = Math.min(box.x + box.w, window.x + window.w) - left;
  const h = Math.min(box.y + box.h, window.y + window.h) - top;
  if (w <= 0 || h <= 0) return null;
  const { dx, dy, scale, blur } = shiftAt(frame, enter, exit, window, width, height);
  const moved = dx !== 0 || dy !== 0 || scale !== 1;
  const r = view.pane ? PANE_RADIUS * view.k : radius;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: `${window.x + window.w / 2}px ${window.y + window.h / 2}px`,
        transform: moved ? `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${scale.toFixed(4)})` : undefined,
        filter: blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : undefined,
      }}
    >
      <div style={{ position: 'absolute', left, top, width: w, height: h, borderRadius: r, boxShadow: SOFT_SHADOW }} />
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${top}px ${width - left - w}px ${height - top - h}px ${left}px round ${r}px)` }}>
        <div style={{ position: 'absolute', left: view.ox, top: view.oy, width: size.w, height: size.h, transformOrigin: '0 0', transform: `scale(${view.k})` }}>
          {children ?? (id ? <Screen id={id} style={{ width: size.w, height: size.h }} /> : null)}
        </div>
      </div>
      {overlay?.(view)}
    </div>
  );
}

export function FreeScreen({ id, children, size, path, window = FREE_WINDOW, radius = FREE.radius, enter, exit, overlay }: FreeScreenProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const dims = size ?? (id ? shotSize(id) : PHONE_SIZE);
  const body = (
    <Body id={id} size={dims} path={path} window={window} radius={radius} enter={enter} exit={exit} overlay={overlay}>
      {children}
    </Body>
  );
  const spans: [number, number][] = [];
  if (enter?.kind === 'rise') spans.push([enter.at, enter.at + enterDur(enter)]);
  if (exit?.kind === 'drop') spans.push([exit.at + 1, exit.at + exitDur(exit)]);
  if (spans.length === 0) return body;
  const speed = Math.abs(shiftAt(frame + 0.5, enter, exit, window, width, height).dy - shiftAt(frame - 0.5, enter, exit, window, width, height).dy);
  return (
    <MotionBlur windows={spans} samples={FREE.samples} shutter={Math.min(FREE.shutter, FREE.streak / Math.max(1, speed))}>
      {body}
    </MotionBlur>
  );
}
