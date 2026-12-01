import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AbsoluteFill, continueRender, delayRender } from 'remotion';
import { measure, type Rect } from '../../jornada/kit/pane';
import { lerp } from '../../jornada/kit/motion';
import { LIFT_GAP, LiftLayer, SAFE_BOTTOM, activeLift, liftPhase, toCanvas, useMeasured, type Device, type LiftSpec } from './Lift';
import { Tap, type Pt } from './Tap';

export const WEB_REST_K = 0.88;
export const WEB_LIFT_K = 0.78;
export const READ_W = 390;
export const WEB_SCALE = 2.2;
const CARD_TOP = 935;

export type WebLift = LiftSpec & { content: () => ReactNode; readW?: number };
export type WebTap = { T: number; at: string; ax?: number; ay?: number };

export const webDevice = (pose: number, w: number, h: number): Device => {
  const k = lerp(WEB_REST_K, WEB_LIFT_K, pose);
  return { ox: 540 - (w / 2) * k, oy: lerp(948 - (h / 2) * WEB_REST_K, 396, pose), k };
};

function useCardMeasure(ghost: React.RefObject<HTMLDivElement | null>, queries: readonly (string | null)[], key: string, frame: number) {
  const [state, setState] = useState<{ h: number; rects: (Rect | null)[] }>({ h: 0, rects: [] });
  const signature = `${key}|${queries.join('|')}`;
  useLayoutEffect(() => {
    const handle = delayRender(`card ${signature}`);
    const el = ghost.current;
    const next = { h: el ? el.offsetHeight : 0, rects: queries.map((query) => (el && query ? measure(el, query) : null)) };
    setState((previous) => (JSON.stringify(previous) === JSON.stringify(next) ? previous : next));
    continueRender(handle);
  }, [signature, frame, ghost]);
  return state;
}

export function WebStage({ frame, w, h, pose, screen, lifts, taps, chrome }: { frame: number; w: number; h: number; pose: number; screen: () => ReactNode; lifts: readonly WebLift[]; taps: readonly WebTap[]; chrome: (children: ReactNode) => ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const spec = activeLift(frame, lifts) as WebLift | null;
  const readW = spec?.readW ?? READ_W;
  const device = webDevice(pose, w, h);
  const lifted = webDevice(1, w, h);
  const [rect] = useMeasured(root, [spec ? `[data-lift="${spec.id}"]` : null], frame);
  const live = taps.map((tap) => (spec && frame >= tap.T - 24 && frame < tap.T + 8 ? `[data-press="${tap.at}"]` : null));
  const measured = useCardMeasure(ghost, live, spec?.id ?? '', frame);
  let target: Rect | null = null;
  if (spec && rect && measured.h > 0) {
    const slot = toCanvas(rect, lifted);
    let scale = spec.scale;
    let y = Math.max(CARD_TOP, slot.y + slot.h + LIFT_GAP);
    if (y + measured.h * scale > SAFE_BOTTOM) y = Math.max(slot.y + slot.h + LIFT_GAP, SAFE_BOTTOM - measured.h * scale);
    if (y + measured.h * scale > SAFE_BOTTOM) scale = (SAFE_BOTTOM - y) / measured.h;
    const cw = readW * scale;
    target = { x: 540 - cw / 2, y, w: cw, h: (spec.h ?? measured.h) * scale };
  }
  const c = target ? target.w / readW : 1;
  const point = (tap: WebTap, index: number): Pt | null => {
    const r = measured.rects[index];
    if (!r || !target) return null;
    return { x: target.x + (r.x + r.w * (tap.ax ?? 0.5)) * c, y: target.y + (r.y + r.h * (tap.ay ?? 0.5)) * c };
  };
  const phase = spec ? liftPhase(frame, spec) : null;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: device.ox, top: device.oy, width: w, height: h, transform: `scale(${device.k.toFixed(5)})`, transformOrigin: '0 0' }}>
        {chrome(<div ref={root} style={{ position: 'absolute', inset: 0 }}>{screen()}</div>)}
      </div>
      {spec ? (
        <div ref={ghost} style={{ position: 'absolute', left: 0, top: 0, width: readW, visibility: 'hidden', pointerEvents: 'none' }}>
          {spec.content()}
        </div>
      ) : null}
      {spec && rect && target && phase ? <LiftLayer spec={spec} frame={frame} rect={rect} device={device} target={target} copy={null} copyW={w} copyH={h} content={spec.content()} contentW={readW} /> : null}
      {taps.map((tap, index) => {
        const at = point(tap, index);
        return at ? <Tap key={tap.T} T={tap.T} at={at} frame={frame} kind="cursor" /> : null;
      })}
    </AbsoluteFill>
  );
}
