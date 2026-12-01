import { useRef, type ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { PHONE_H, PHONE_W } from '../../jornada/ports/PhoneShell';
import { LIFT_BACK, LIFT_OUT, LiftLayer, activeLift, cardTarget, liftPhase, useMeasured, type Device, type LiftSpec } from './Lift';
import { Tap, type Pt, type SwipeSpec, type Tone } from './Tap';

export const PHONE_K = 1.27;
export const PHONE_C = { x: 540, y: 948 };
export const PHONE_SHADOW = '0 40px 80px rgba(34,8,74,.12)';

export const phoneDevice = (k: number): Device => ({ ox: PHONE_C.x - (PHONE_W / 2) * k, oy: PHONE_C.y - (PHONE_H / 2) * k, k });
export const PHONE_REST = phoneDevice(PHONE_K);
export const PHONE_LIFTED = phoneDevice(PHONE_K * 0.96);

export type PhoneTap = { T: number; x: number; y: number; at?: string; ax?: number; ay?: number; on?: 'card'; tone?: Tone; exit?: Pt; swipe?: { dx: number; dy: number; move: readonly [number, number]; up: number } };

const HOLD_GAP = 30;

function held(frame: number, lifts: readonly LiftSpec[]) {
  return lifts.some((a) => lifts.some((b) => b.out > a.back && b.out - (a.back + LIFT_BACK) < HOLD_GAP && frame >= a.back && frame < b.out + LIFT_OUT));
}

export function PhoneStage({ frame, screen, lifts, taps, dx = 0 }: { frame: number; screen: () => ReactNode; lifts: readonly LiftSpec[]; taps: readonly PhoneTap[]; dx?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const spec = activeLift(frame, lifts);
  const phase = spec ? liftPhase(frame, spec) : null;
  const k = PHONE_K * (1 - 0.04 * (held(frame, lifts) ? 1 : (phase?.p ?? 0)));
  const device = phoneDevice(k);
  const live = taps.map((tap) => (tap.at && frame >= tap.T - 24 && frame < (tap.swipe?.up ?? tap.T) + 8 ? `[data-press="${tap.at}"]` : null));
  const [rect, ghostRect, ...targets] = useMeasured(root, [spec ? `[data-lift="${spec.id}"]` : null, spec?.ghost ? `[data-ghost="${spec.id}"]` : null, ...live], frame);
  const sized = spec && ghostRect ? { ...spec, h: ghostRect.h } : spec;
  const target = sized && rect ? cardTarget(rect, sized, PHONE_LIFTED) : null;
  const card = spec && rect && target && phase ? { x: target.x, y: target.y, c: target.w / rect.w } : null;
  const point = (tap: PhoneTap, index: number): Pt => {
    const r = targets[index];
    const local = r ? { x: r.x + r.w * (tap.ax ?? 0.5), y: r.y + r.h * (tap.ay ?? 0.5) } : { x: tap.x, y: tap.y };
    if (tap.on === 'card' && card && rect) return { x: card.x + (local.x - rect.x) * card.c, y: card.y + (local.y - rect.y) * card.c };
    return { x: device.ox + local.x * k, y: device.oy + local.y * k };
  };
  return (
    <AbsoluteFill style={{ transform: dx ? `translateX(${dx}px)` : undefined }}>
      <div
        ref={root}
        style={{ position: 'absolute', left: device.ox, top: device.oy, width: PHONE_W, height: PHONE_H, transform: `scale(${k.toFixed(5)})`, transformOrigin: '0 0' }}
      >
        {screen()}
      </div>
      {spec && rect && target ? <LiftLayer spec={spec} frame={frame} rect={rect} device={device} target={target} copy={screen()} copyW={PHONE_W} copyH={PHONE_H} /> : null}
      {taps.map((tap, index) => {
        const at = point(tap, index);
        const swipe: SwipeSpec | undefined = tap.swipe ? { to: { x: at.x + tap.swipe.dx * k, y: at.y + tap.swipe.dy * k }, move: tap.swipe.move, up: tap.swipe.up } : undefined;
        return <Tap key={tap.T} T={tap.T} at={at} frame={frame} swipe={swipe} tone={tap.tone} exit={tap.exit} />;
      })}
    </AbsoluteFill>
  );
}
