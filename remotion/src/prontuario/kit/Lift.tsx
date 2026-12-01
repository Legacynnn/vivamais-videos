import { useLayoutEffect, useState, type ReactNode, type RefObject } from 'react';
import { Easing, continueRender, delayRender } from 'remotion';
import { measure, type Rect } from '../../jornada/kit/pane';
import { clamp01, progress } from '../../jornada/kit/motion';

export const LIFT_OUT = 14;
export const LIFT_BACK = 12;
export const SLOT_IN = 6;
export const LIFT_GAP = 40;
export const SAFE_BOTTOM = 1500;
export const LANE_BOTTOM = 396;

const OUT_EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const BACK_EASE = Easing.bezier(0.65, 0, 0.35, 1);

export const V = { v50: '#f5f0fe', v300: '#bc9cf7', v400: '#9d6ff2', v500: '#7e3bed', v600: '#6a24db' };

export type LiftSpec = {
  id: string;
  slot: number;
  out: number;
  back: number;
  side: 'below' | 'above' | 'at';
  scale: number;
  radius: number;
  h?: number;
  y?: number;
  ghost?: boolean;
};

export type Device = { ox: number; oy: number; k: number };

export const toCanvas = (rect: Rect, d: Device): Rect => ({ x: d.ox + rect.x * d.k, y: d.oy + rect.y * d.k, w: rect.w * d.k, h: rect.h * d.k });

export function liftPhase(frame: number, spec: LiftSpec) {
  const end = spec.back + LIFT_BACK;
  const active = frame >= spec.slot && frame < end;
  const p = frame < spec.out ? 0 : frame < spec.back ? progress(frame, spec.out, spec.out + LIFT_OUT, OUT_EASE) : 1 - progress(frame, spec.back, end, BACK_EASE);
  const outline = progress(frame, spec.slot, spec.slot + SLOT_IN) * (1 - progress(frame, end - 4, end));
  return { active, p: active ? p : 0, outline: active ? outline : 0, hidden: frame >= spec.out && frame < end };
}

export const activeLift = (frame: number, lifts: readonly LiftSpec[]) => lifts.find((spec) => liftPhase(frame, spec).active) ?? null;

export function useMeasured(root: RefObject<HTMLElement | null>, queries: readonly (string | null)[], frame: number): (Rect | null)[] {
  const [rects, setRects] = useState<(Rect | null)[]>(() => queries.map(() => null));
  const signature = queries.join('|');
  useLayoutEffect(() => {
    const handle = delayRender(`measure ${signature}`);
    let tries = 0;
    let raf = 0;
    const run = () => {
      const next = queries.map((query) => (root.current && query ? measure(root.current, query) : null));
      setRects((previous) => (JSON.stringify(previous) === JSON.stringify(next) ? previous : next));
      const missing = queries.some((query, index) => query && !next[index]);
      if (missing && tries < 6) {
        tries += 1;
        raf = requestAnimationFrame(run);
        return;
      }
      continueRender(handle);
    };
    run();
    return () => {
      if (raf) {
        cancelAnimationFrame(raf);
        continueRender(handle);
      }
    };
  }, [signature, frame, root]);
  return rects;
}

export function cardTarget(rect: Rect, spec: LiftSpec, rest: Device, frameW = 1080): Rect {
  const slot = toCanvas(rect, rest);
  const rawH = spec.h ?? rect.h;
  let scale = spec.scale;
  const below = slot.y + Math.max(slot.h, rawH * rest.k) + LIFT_GAP;
  const above = (s: number) => slot.y - LIFT_GAP - rawH * s;
  let side = spec.side;
  if (side === 'below' && below + rawH * scale > SAFE_BOTTOM) {
    if (above(scale) >= LANE_BOTTOM) side = 'above';
    else scale = Math.min(scale, (SAFE_BOTTOM - below) / rawH);
  }
  if (side === 'above' && above(scale) < LANE_BOTTOM) scale = Math.min(scale, (slot.y - LIFT_GAP - LANE_BOTTOM) / rawH);
  const w = rect.w * scale;
  const h = rawH * scale;
  const x = (frameW - w) / 2;
  const y = spec.y ?? (side === 'below' ? below : side === 'above' ? above(scale) : slot.y);
  return { x, y, w, h };
}

const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export function cardRect(slot: Rect, target: Rect, p: number): Rect {
  return { x: mix(slot.x, target.x, p), y: mix(slot.y, target.y, p), w: mix(slot.w, target.w, p), h: mix(slot.h, target.h, p) };
}

export function LiftLayer({
  spec,
  frame,
  rect,
  device,
  target,
  copy,
  copyW,
  copyH,
  content,
  contentW,
}: {
  spec: LiftSpec;
  frame: number;
  rect: Rect;
  device: Device;
  target: Rect;
  copy: ReactNode;
  copyW: number;
  copyH: number;
  content?: ReactNode;
  contentW?: number;
}) {
  const phase = liftPhase(frame, spec);
  const slot = toCanvas(rect, device);
  const card = cardRect(slot, target, phase.p);
  const c = content && contentW ? card.w / contentW : card.w / rect.w;
  const radius = Math.max(spec.radius * c, phase.p > 0.5 ? 20 : 0);
  const slotR = spec.radius * device.k;
  const below = card.y >= slot.y + slot.h - 1;
  const a = below ? [slot.x + slot.w, slot.y + slot.h] : [slot.x + slot.w, slot.y];
  const b = below ? [slot.x, slot.y + slot.h] : [slot.x, slot.y];
  const cA = below ? [card.x + card.w, card.y] : [card.x + card.w, card.y + card.h];
  const cB = below ? [card.x, card.y] : [card.x, card.y + card.h];
  const beam = clamp01(phase.p * 3);
  const showCard = phase.hidden;
  return (
    <>
      {phase.outline > 0 ? (
        <>
          {phase.hidden ? <div style={{ position: 'absolute', left: slot.x, top: slot.y, width: slot.w, height: slot.h, borderRadius: slotR, background: 'white', zIndex: 10 }} /> : null}
          <svg width={slot.w + 4} height={slot.h + 4} style={{ position: 'absolute', left: slot.x - 2, top: slot.y - 2, zIndex: 10, overflow: 'visible', opacity: phase.outline }}>
            <rect x={1} y={1} width={slot.w + 2} height={slot.h + 2} rx={slotR + 1} fill="none" stroke={V.v400} strokeWidth={2} strokeDasharray="6 4" />
          </svg>
        </>
      ) : null}
      {showCard && phase.p > 0.001 ? (
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, zIndex: 11, opacity: beam, overflow: 'visible' }}>
          <polygon points={[a, b, cB, cA].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill="rgba(126,59,237,0.14)" />
          <line x1={a[0]} y1={a[1]} x2={cA[0]} y2={cA[1]} stroke={V.v400} strokeWidth={3} />
          <line x1={b[0]} y1={b[1]} x2={cB[0]} y2={cB[1]} stroke={V.v400} strokeWidth={3} />
        </svg>
      ) : null}
      {showCard ? (
        <div
          style={{
            position: 'absolute',
            left: card.x,
            top: card.y,
            width: card.w,
            height: card.h,
            borderRadius: radius,
            background: 'white',
            overflow: 'hidden',
            boxShadow: `0 0 0 1.5px ${V.v300}, 0 24px 60px rgba(34,8,74,${(0.18 * phase.p).toFixed(3)})`,
            zIndex: 12,
          }}
        >
          {content && contentW ? (
            <div style={{ position: 'absolute', left: 0, top: 0, width: contentW, transform: `scale(${c.toFixed(5)})`, transformOrigin: '0 0' }}>{content}</div>
          ) : (
            <div style={{ position: 'absolute', left: 0, top: 0, width: rect.w, height: rect.h, overflow: 'hidden', transform: `scale(${c.toFixed(5)})`, transformOrigin: '0 0', borderRadius: spec.radius }}>
            <div style={{ position: 'absolute', left: -rect.x, top: -rect.y, width: copyW, height: copyH }}>{copy}</div>
          </div>
          )}
        </div>
      ) : null}
    </>
  );
}
