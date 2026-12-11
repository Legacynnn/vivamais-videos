import { Easing, useCurrentFrame } from 'remotion';
import { COLOR, DUR, EASE, clamp01, ramp, type Pt } from './tokens';

const arc = (from: Pt, to: Pt, u: number, bendMax = 80): Pt => {
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const bend = Math.min(0.18 * len, bendMax);
  const cx = (from.x + to.x) / 2 - ((to.y - from.y) / len) * bend;
  const cy = (from.y + to.y) / 2 + ((to.x - from.x) / len) * bend;
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return { x: a * from.x + b * cx + c * to.x, y: a * from.y + b * cy + c * to.y };
};

export function Ripples({ at, start, size = 1 }: { at: Pt; start: number; size?: number }) {
  const frame = useCurrentFrame();
  return (
    <>
      {[start, start + 4].map((s) => {
        const u = (frame - s) / DUR.ripple;
        if (u < 0 || u > 1) return null;
        const d = (64 + 116 * Easing.out(Easing.cubic)(u)) * size;
        return (
          <div
            key={s}
            style={{ position: 'absolute', left: at.x - d / 2, top: at.y - d / 2, width: d, height: d, borderRadius: '50%', boxShadow: `inset 0 0 0 ${3 * size}px ${COLOR.violet500}`, opacity: 0.55 * (1 - u) }}
          />
        );
      })}
    </>
  );
}

export type FingerMode = 'travel' | 'touch';

export const TOUCH_DOT = { appear: 14, settle: 6, press: 8, squeeze: 4, leave: 6, big: 1.25, small: 0.85, d: 64 };

function TouchDot({ T, at, size }: { T: number; at: Pt; size: number }) {
  const frame = useCurrentFrame();
  const start = T - TOUCH_DOT.appear;
  const down = T - TOUCH_DOT.press;
  const end = T + TOUCH_DOT.leave;
  if (frame < start || frame >= end) return null;
  const arrive = ramp(frame, start, start + TOUCH_DOT.settle);
  const scale =
    frame < down
      ? TOUCH_DOT.big + (1 - TOUCH_DOT.big) * arrive
      : frame < T
        ? 1 + (TOUCH_DOT.small - 1) * ramp(frame, down, down + TOUCH_DOT.squeeze)
        : TOUCH_DOT.small + (1 - TOUCH_DOT.small) * ramp(frame, T, T + TOUCH_DOT.squeeze);
  const d = TOUCH_DOT.d * size;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60 }}>
      <Ripples at={at} start={down} size={size} />
      <div
        style={{
          position: 'absolute',
          left: at.x - d / 2,
          top: at.y - d / 2,
          width: d,
          height: d,
          borderRadius: '50%',
          background: `${COLOR.violet500}8C`,
          boxShadow: `0 0 0 ${3 * size}px #FFFFFF, 0 ${4 * size}px ${14 * size}px rgba(34,8,74,.2)`,
          transform: `scale(${scale.toFixed(3)})`,
          opacity: clamp01((frame - start + 1) / TOUCH_DOT.settle) * (1 - clamp01((frame - T) / TOUCH_DOT.leave)),
        }}
      />
    </div>
  );
}

export function Finger({ T, at, from, size = 1, mode = 'travel' }: { T: number; at: Pt; from?: Pt; size?: number; mode?: FingerMode }) {
  if (mode === 'touch') return <TouchDot T={T} at={at} size={size} />;
  return <TravelFinger T={T} at={at} from={from} size={size} />;
}

function TravelFinger({ T, at, from, size }: { T: number; at: Pt; from?: Pt; size: number }) {
  const frame = useCurrentFrame();
  const down = T - DUR.tapHold;
  const start = down - DUR.tapArrive;
  const end = T + DUR.tapLeave;
  if (frame < start || frame >= end) return null;
  const origin = from ?? { x: at.x + 240 * size, y: at.y + 320 * size };
  const point = frame < down ? arc(origin, at, ramp(frame, start, down, EASE.path)) : at;
  const leave = ramp(frame, T, end, EASE.out);
  const pressed = frame >= down && frame < T;
  const scale = pressed ? 1 - 0.18 * ramp(frame, down, down + 4) : frame >= T ? 0.82 + 0.18 * ramp(frame, T, T + 4) : 1;
  const d = 64 * size;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60 }}>
      <Ripples at={at} start={down} size={size} />
      <div
        style={{
          position: 'absolute',
          left: point.x + 40 * leave * size - d / 2,
          top: point.y + 70 * leave * size - d / 2,
          width: d,
          height: d,
          borderRadius: '50%',
          background: 'rgba(106,36,219,0.85)',
          boxShadow: `0 0 0 ${3 * size}px #FFFFFF, 0 10px 24px rgba(34,8,74,.28)`,
          transform: `scale(${scale.toFixed(3)})`,
          opacity: clamp01((frame - start) / 4) * (1 - leave),
        }}
      />
    </div>
  );
}

export type Waypoint = { t: number; x: number; y: number; hold?: number };

function locate(frame: number, path: readonly Waypoint[]): Pt {
  const first = path[0];
  if (frame <= first.t) return first;
  for (let i = 1; i < path.length; i += 1) {
    const prev = path[i - 1];
    const next = path[i];
    const depart = prev.t + (prev.hold ?? 0);
    if (frame < depart) return prev;
    if (frame < next.t) return arc(prev, next, EASE.cursor(clamp01((frame - depart) / Math.max(1, next.t - depart))), 60);
  }
  return path[path.length - 1];
}

export function Cursor({ path, clicks = [], size = 1 }: { path: readonly Waypoint[]; clicks?: readonly number[]; size?: number }) {
  const frame = useCurrentFrame();
  const p = locate(frame, path);
  const appear = clamp01((frame - (path[0].t - 10)) / 6);
  if (appear <= 0) return null;
  const last = path[path.length - 1];
  const fade = 1 - clamp01((frame - (last.t + (last.hold ?? 0) + 14)) / 8);
  if (fade <= 0) return null;
  const down = clicks.find((c) => frame >= c - 3 && frame < c + 4);
  const scale = down === undefined ? 1 : 0.82;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 60 }}>
      {clicks.map((c) => (
        <Ripples key={c} at={locate(c, path)} start={c} size={size * 0.7} />
      ))}
      <div style={{ position: 'absolute', left: p.x - 4 * size, top: p.y - 3 * size, opacity: appear * fade, transform: `scale(${scale})`, transformOrigin: `${4 * size}px ${3 * size}px` }}>
        <svg width={44 * size} height={44 * size} viewBox="0 0 24 24" style={{ display: 'block', filter: 'drop-shadow(0 4px 8px rgba(34,8,74,.28))' }}>
          <path d="M5 3l14 8.2-6.1 1.4 3.6 6.6-2.6 1.4-3.6-6.6L5.6 18.4z" fill={COLOR.ink900} stroke="white" strokeWidth={1.6} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
