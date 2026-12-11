import { useCurrentFrame } from 'remotion';
import { Screen } from '../screen';
import { EASE, lerp, ramp, type Rect } from '../tokens';

export type ScrollStop = { id: string; y: number };

function Piece({ id, y, u0, u1, s, clip }: { id: string; y: number; u0: number; u1: number; s: number; clip: Rect }) {
  return (
    <div style={{ position: 'absolute', left: 0, top: u0 - s, width: clip.w, height: Math.max(0, u1 - u0), overflow: 'hidden' }}>
      <Screen id={id} style={{ left: -clip.x, top: -(u0 + clip.y - y) }} />
    </div>
  );
}

export const scrollAt = (frame: number, stops: readonly ScrollStop[], from: number, dur: number, ease: (n: number) => number = EASE.inOut) =>
  lerp(stops[0].y, stops[stops.length - 1].y, ramp(frame, from, from + dur, ease));

export function ScrollSwap({ stops, clip, from, dur, ease = EASE.inOut }: { stops: readonly ScrollStop[]; clip: Rect; from: number; dur: number; ease?: (n: number) => number }) {
  const frame = useCurrentFrame();
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (stops.length < 2 || frame < from) return <Screen id={first.id} />;
  if (frame >= from + dur) return <Screen id={last.id} />;
  const p = ramp(frame, from, from + dur, ease);
  const s = lerp(first.y, last.y, p);
  let i = 0;
  while (i < stops.length - 2 && (stops[i + 1].y - s) * (stops[i + 1].y - stops[i].y) <= 0) i++;
  const [lo, hi] = stops[i].y <= stops[i + 1].y ? [stops[i], stops[i + 1]] : [stops[i + 1], stops[i]];
  const q = hi.y === lo.y ? 1 : (s - lo.y) / (hi.y - lo.y);
  const seam = lerp(lo.y + clip.h, hi.y, q);
  return (
    <>
      <Screen id={first.id} />
      <Screen id={last.id} style={{ opacity: p }} />
      <div style={{ position: 'absolute', left: clip.x, top: clip.y, width: clip.w, height: clip.h, overflow: 'hidden' }}>
        <Piece id={lo.id} y={lo.y} u0={s} u1={Math.min(lo.y + clip.h, seam + 1)} s={s} clip={clip} />
        <Piece id={hi.id} y={hi.y} u0={seam} u1={s + clip.h} s={s} clip={clip} />
      </div>
    </>
  );
}
