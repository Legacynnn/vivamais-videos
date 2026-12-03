import { useCurrentFrame, useVideoConfig } from 'remotion';
import { toCanvas, type Place } from './devices';
import { Crop } from './screen';
import { COLOR, DUR, EASE, clamp01, lerp, ramp, type Rect } from './tokens';

export const POP_GAP = 40;

export type PopSide = 'below' | 'above';

export function popPhase(frame: number, from: number, to: number) {
  const end = to + DUR.popBack;
  const active = frame >= from && frame < end;
  const p = !active ? 0 : frame < to ? ramp(frame, from, from + DUR.popOut, EASE.pop) : 1 - ramp(frame, to, end, EASE.inOut);
  const outline = active ? ramp(frame, from - 6, from, EASE.out) * (1 - ramp(frame, end - 4, end, EASE.out)) : 0;
  return { active, p, outline, hidden: active && frame >= from };
}

export function Pop({ place, shot, rect, from, to, scale = 1.6, side = 'below', radius = 12, dx = 0, y }: { place: Place; shot: string; rect: Rect; from: number; to: number; scale?: number; side?: PopSide; radius?: number; dx?: number; y?: number }) {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const end = to + DUR.popBack;
  const ph = { active: frame >= from - 6 && frame < end, outline: ramp(frame, from - 6, from, EASE.out) * (1 - ramp(frame, end - 4, end, EASE.out)) };
  const out = popPhase(frame, from, to);
  const slot = toCanvas(rect, place);
  const cw = rect.w * place.k * scale;
  const ch = rect.h * place.k * scale;
  const tx = Math.min(width - 40 - cw, Math.max(40, (width - cw) / 2 + dx));
  const ty = y ?? (side === 'below' ? slot.y + slot.h + POP_GAP : slot.y - POP_GAP - ch);
  const p = out.p;
  const card = { x: lerp(slot.x, tx, p), y: lerp(slot.y, ty, p), w: lerp(slot.w, cw, p), h: lerp(slot.h, ch, p) };
  if (!ph.active) return null;
  const below = ty >= slot.y + slot.h - 1;
  const a = below ? [slot.x + slot.w, slot.y + slot.h] : [slot.x + slot.w, slot.y];
  const b = below ? [slot.x, slot.y + slot.h] : [slot.x, slot.y];
  const cA = below ? [card.x + card.w, card.y] : [card.x + card.w, card.y + card.h];
  const cB = below ? [card.x, card.y] : [card.x, card.y + card.h];
  const beam = clamp01(p * 3);
  const r = radius * place.k;
  return (
    <>
      <div style={{ position: 'absolute', left: slot.x - 2, top: slot.y - 2, width: slot.w + 4, height: slot.h + 4, borderRadius: r + 1, boxSizing: 'border-box', border: `2px dashed ${COLOR.violet400}`, background: out.hidden ? COLOR.white : 'transparent', opacity: ph.outline, zIndex: 10 }} />
      {out.hidden && p > 0.001 ? (
        <svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0, zIndex: 11, opacity: beam, overflow: 'visible', pointerEvents: 'none' }}>
          <polygon points={[a, b, cB, cA].map(([x, y2]) => `${x.toFixed(1)},${y2.toFixed(1)}`).join(' ')} fill="rgba(126,59,237,0.12)" />
          <line x1={a[0]} y1={a[1]} x2={cA[0]} y2={cA[1]} stroke={COLOR.violet400} strokeWidth={3} />
          <line x1={b[0]} y1={b[1]} x2={cB[0]} y2={cB[1]} stroke={COLOR.violet400} strokeWidth={3} />
        </svg>
      ) : null}
      {out.hidden ? (
        <div
          style={{
            position: 'absolute',
            left: card.x,
            top: card.y,
            width: card.w,
            height: card.h,
            borderRadius: Math.max(r, p > 0.5 ? 20 : 0),
            overflow: 'hidden',
            background: COLOR.white,
            boxShadow: `0 0 0 1.5px ${COLOR.violet300}, 0 24px 60px rgba(34,8,74,${(0.2 * p).toFixed(3)})`,
            zIndex: 12,
          }}
        >
          <Crop id={shot} rect={rect} k={card.w / rect.w} />
        </div>
      ) : null}
    </>
  );
}
