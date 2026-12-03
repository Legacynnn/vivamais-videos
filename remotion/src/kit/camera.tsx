import type { ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { DUR, EASE, clamp01, lerp, type Rect } from './tokens';

export type CameraKey = { at: number; focus?: Rect; dur?: number; radius?: number };

export const PANE_SCALE_CAP = 2.5;

type State = { cx: number; cy: number; k: number; l: number; t: number; r: number; b: number; rad: number };

const stateFor = (key: CameraKey, w: number, h: number): State =>
  key.focus
    ? {
        cx: key.focus.x + key.focus.w / 2,
        cy: key.focus.y + key.focus.h / 2,
        k: Math.min(PANE_SCALE_CAP, w / key.focus.w, h / key.focus.h),
        l: key.focus.x,
        t: key.focus.y,
        r: w - key.focus.x - key.focus.w,
        b: h - key.focus.y - key.focus.h,
        rad: key.radius ?? 0,
      }
    : { cx: w / 2, cy: h / 2, k: 1, l: 0, t: 0, r: 0, b: 0, rad: 0 };

export function cameraAt(frame: number, keys: readonly CameraKey[], w: number, h: number): State {
  let cur = stateFor(keys[0], w, h);
  for (let i = 1; i < keys.length; i += 1) {
    const key = keys[i];
    const to = stateFor(key, w, h);
    const p = EASE.inOut(clamp01((frame - key.at) / (key.dur ?? DUR.camera)));
    cur = {
      cx: lerp(cur.cx, to.cx, p),
      cy: lerp(cur.cy, to.cy, p),
      k: lerp(cur.k, to.k, p),
      l: lerp(cur.l, to.l, p),
      t: lerp(cur.t, to.t, p),
      r: lerp(cur.r, to.r, p),
      b: lerp(cur.b, to.b, p),
      rad: lerp(cur.rad, to.rad, p),
    };
  }
  return cur;
}

export const isMoving = (frame: number, keys: readonly CameraKey[]) =>
  keys.slice(1).some((k) => frame >= k.at && frame < k.at + (k.dur ?? DUR.camera));

export function Camera({ keys, children, overlay }: { keys: readonly CameraKey[]; children: ReactNode; overlay?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = cameraAt(frame, keys, width, height);
  const matte = s.l + s.t + s.r + s.b > 0.5;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: '0 0',
        transform: `translate(${(width / 2 - s.cx * s.k).toFixed(2)}px, ${(height / 2 - s.cy * s.k).toFixed(2)}px) scale(${s.k.toFixed(4)})`,
      }}
    >
      <div style={{ position: 'absolute', inset: 0, clipPath: matte ? `inset(${s.t.toFixed(2)}px ${s.r.toFixed(2)}px ${s.b.toFixed(2)}px ${s.l.toFixed(2)}px round ${s.rad.toFixed(2)}px)` : undefined }}>{children}</div>
      {overlay}
    </div>
  );
}
