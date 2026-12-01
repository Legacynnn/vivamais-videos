import { Easing } from 'remotion';
import { clamp01, progress } from '../../jornada/kit/motion';
import { V } from './Lift';

export const TAP_HOLD = 8;
export const TAP_ARRIVE = 12;
export const TAP_LEAVE = 6;
const RIPPLE = 14;
const PATH = Easing.bezier(0.42, 0, 0.2, 1);

export type Pt = { x: number; y: number };

export const isDown = (frame: number, T: number) => frame >= T - TAP_HOLD && frame < T;

export function pressedAt(frame: number, taps: readonly (readonly [number, string])[]): string | null {
  return taps.find(([T]) => isDown(frame, T))?.[1] ?? null;
}

function arc(from: Pt, to: Pt, u: number): Pt {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const bend = Math.min(0.18 * length, 80);
  const cx = (from.x + to.x) / 2 - ((to.y - from.y) / length) * bend;
  const cy = (from.y + to.y) / 2 + ((to.x - from.x) / length) * bend;
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return { x: a * from.x + b * cx + c * to.x, y: a * from.y + b * cy + c * to.y };
}

function Ripples({ at, frame, down, color }: { at: Pt; frame: number; down: number; color: string }) {
  return (
    <>
      {[down, down + 4].map((start) => {
        const u = (frame - start) / RIPPLE;
        if (u < 0 || u > 1) return null;
        const d = 64 + (180 - 64) * Easing.out(Easing.cubic)(u);
        return (
          <div
            key={start}
            style={{ position: 'absolute', left: at.x - d / 2, top: at.y - d / 2, width: d, height: d, borderRadius: '50%', boxShadow: `inset 0 0 0 3px ${color}`, opacity: (color === V.v500 ? 0.5 : 0.85) * (1 - u) }}
          />
        );
      })}
    </>
  );
}

function Arrow({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', filter: 'drop-shadow(0 4px 8px rgba(34,8,74,.28))' }}>
      <path d="M5 3l14 8.2-6.1 1.4 3.6 6.6-2.6 1.4-3.6-6.6L5.6 18.4z" fill="#17151e" stroke="white" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}

export type SwipeSpec = { to: Pt; move: readonly [number, number]; up: number };

export type Tone = 'light' | 'dark';

export function Tap({ T, at, frame, kind = 'finger', from, swipe, tone = 'light', exit = { x: 40, y: 70 } }: { T: number; at: Pt; frame: number; kind?: 'finger' | 'cursor'; from?: Pt; swipe?: SwipeSpec; tone?: Tone; exit?: Pt }) {
  const down = T - TAP_HOLD;
  const start = down - TAP_ARRIVE;
  const release = swipe ? swipe.up : T;
  const end = release + TAP_LEAVE;
  if (frame < start || frame >= end) return null;
  const origin = from ?? { x: at.x + 240, y: at.y + 320 };
  const travel = progress(frame, start, down, PATH);
  let point = frame < down ? arc(origin, at, travel) : at;
  if (swipe && frame >= swipe.move[0]) {
    const m = progress(frame, swipe.move[0], swipe.move[1], Easing.bezier(0.45, 0, 0.15, 1));
    point = { x: at.x + (swipe.to.x - at.x) * m, y: at.y + (swipe.to.y - at.y) * m };
  }
  const dragPoint = point;
  const leave = progress(frame, release, end, Easing.out(Easing.cubic));
  if (frame >= release) point = { x: point.x + exit.x * leave, y: point.y + exit.y * leave };
  const press = frame >= down && frame < release ? 1 - 0.18 * progress(frame, down, down + 4) : 0.82 + 0.18 * progress(frame, release, release + 4);
  const dragging = swipe && frame >= swipe.move[0] && frame < release;
  const scale = frame < down ? 1 : dragging ? 1.1 : press;
  const opacity = clamp01((frame - start) / 4) * (1 - leave);
  const trail = swipe && frame >= swipe.move[0] && frame < release + 8;
  const trailLen = Math.hypot(dragPoint.x - at.x, dragPoint.y - at.y);
  const dir = swipe ? Math.atan2(swipe.to.y - at.y, swipe.to.x - at.x) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 40 }}>
      <Ripples at={at} frame={frame} down={down} color={tone === 'dark' ? '#FFFFFF' : V.v500} />
      {trail ? (
        <div
          style={{
            position: 'absolute',
            left: at.x,
            top: at.y - 2.5,
            width: trailLen,
            height: 5,
            borderRadius: 3,
            transformOrigin: '0 50%',
            transform: `rotate(${dir}rad)`,
            background: V.v400,
            opacity: frame >= release ? 1 - progress(frame, release, release + 8) : 1,
          }}
        />
      ) : null}
      {kind === 'finger' ? (
        <div
          style={{
            position: 'absolute',
            left: point.x - 32,
            top: point.y - 32,
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: tone === 'dark' ? 'rgba(255,255,255,0.85)' : 'rgba(106,36,219,0.85)',
            boxShadow: `0 0 0 3px ${tone === 'dark' ? V.v600 : '#FFFFFF'}, 0 10px 24px rgba(34,8,74,.28)`,
            transform: `scale(${scale.toFixed(3)})`,
            opacity,
          }}
        />
      ) : (
        <div style={{ position: 'absolute', left: point.x - 10, top: point.y - 6, opacity, transform: `scale(${scale.toFixed(3)})`, transformOrigin: '10px 6px' }}>
          <Arrow size={48} />
        </div>
      )}
    </div>
  );
}
