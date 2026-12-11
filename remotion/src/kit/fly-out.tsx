import { Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { toCanvas, type Place } from './devices';
import { MotionBlur } from './effects/motion-blur';
import { Screen } from './screen';
import { shotSize } from './shots';
import { EASE, clamp01, lerp, type Pt, type Rect } from './tokens';

export type FlyPeak = { x: number; y: number; scale: number; rotate?: number };
export type FlyExit = 'left' | 'right' | 'up' | 'down';
export type FlyLand = 'back' | 'stay' | { exit: FlyExit } | { into: Rect; place: Place };
export type FlyArrive = { from: Pt; scale: number };
export type FlyCreep = { scale: number; origin?: Pt };

export type FlyOutProps = {
  src: string;
  rect: Rect;
  place: Place;
  from: number;
  out?: number;
  peak?: FlyPeak;
  hold?: number;
  land: FlyLand;
  arrive?: FlyArrive;
  creep?: FlyCreep;
  radius?: number;
};

export const FLY = { out: 16, back: 12, exit: 10, into: 24, arrive: 24, blur: 10, rotate: 3, margin: 96, samples: 8 };

const PASS = Easing.out(Easing.back(1.04));

type Pose = { x: number; y: number; s: number; r: number; u: number };

const mix = (a: Pose, b: Pose, p: number, u: number): Pose => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), s: lerp(a.s, b.s, p), r: lerp(a.r, b.r, p), u });

export const flyOutTimes = ({ from, out, peak, hold = 0, land, arrive }: Pick<FlyOutProps, 'from' | 'out' | 'peak' | 'hold' | 'land' | 'arrive'>) => {
  const top = from + (peak ? out ?? (arrive ? FLY.arrive : FLY.out) : 0);
  const leave = top + hold;
  const end = land === 'stay' ? Number.POSITIVE_INFINITY : leave + (land === 'back' ? FLY.back : 'exit' in land ? FLY.exit : FLY.into);
  return { top, leave, end };
};

export const flyDock = (rect: Rect, place: Place, scale: number, top = 408, x = 540): FlyPeak => ({ x, y: top + (rect.h * place.k * scale) / 2, scale });

function poser(p: FlyOutProps, width: number, height: number) {
  const base = toCanvas(p.rect, p.place);
  const home: Pose = { x: base.x + base.w / 2, y: base.y + base.h / 2, s: 1, r: 0, u: 0 };
  const start: Pose = p.arrive ? { x: p.arrive.from.x, y: p.arrive.from.y, s: p.arrive.scale, r: 0, u: 1 } : home;
  const high: Pose = p.peak ? { x: p.peak.x, y: p.peak.y, s: p.peak.scale, r: Math.max(-FLY.rotate, Math.min(FLY.rotate, p.peak.rotate ?? 0)), u: 1 } : start;
  const { top, leave, end } = flyOutTimes(p);
  const hold = leave - top;
  const held = (f: number): Pose => {
    if (!p.creep || hold <= 0) return high;
    const s = lerp(high.s, p.creep.scale, clamp01((f - top) / hold));
    const o = p.creep.origin ?? high;
    return { ...high, s, x: o.x + ((high.x - o.x) * s) / high.s, y: o.y + ((high.y - o.y) * s) / high.s };
  };
  const last = held(leave);
  const land = p.land;
  const target = (): Pose => {
    if (land === 'back' || land === 'stay') return home;
    if ('into' in land) {
      const to = toCanvas(land.into, land.place);
      return { x: to.x + to.w / 2, y: to.y + to.h / 2, s: to.w / base.w, r: 0, u: 0 };
    }
    const w = base.w * last.s;
    const h = base.h * last.s;
    if (land.exit === 'left') return { ...last, x: -w / 2 - FLY.margin };
    if (land.exit === 'right') return { ...last, x: width + w / 2 + FLY.margin };
    if (land.exit === 'up') return { ...last, y: -h / 2 - FLY.margin };
    return { ...last, y: height + h / 2 + FLY.margin };
  };
  const goal = target();
  const at = (f: number): Pose => {
    if (f <= p.from) return start;
    if (f < top) {
      const t = (f - p.from) / (top - p.from);
      const e = p.arrive ? EASE.out(t) : PASS(t);
      return mix(start, high, e, p.arrive ? 1 : clamp01(e));
    }
    if (land === 'stay' || f <= leave) return held(f);
    const t = clamp01((f - leave) / (end - leave));
    if (land === 'back') {
      const e = EASE.inOut(t);
      return mix(last, goal, e, 1 - e);
    }
    if ('into' in land) {
      const e = EASE.out(t);
      return mix(last, goal, e, 1 - e);
    }
    return mix(last, goal, EASE.in(t), 1);
  };
  return { base, at, top, leave, end };
}

function Piece(p: FlyOutProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { base, at } = poser(p, width, height);
  const pose = at(frame);
  const size = shotSize(p.src);
  const k = p.place.k;
  const dx = pose.x - (base.x + base.w / 2);
  const dy = pose.y - (base.y + base.h / 2);
  const still = Math.abs(dx) < 0.005 && Math.abs(dy) < 0.005 && Math.abs(pose.s - 1) < 0.00005 && Math.abs(pose.r) < 0.0005;
  const shade = 0.22 * clamp01(pose.u * 2.5);
  const r = Math.min((p.radius ?? 0) * k, base.w / 2, base.h / 2);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: `${base.x + base.w / 2}px ${base.y + base.h / 2}px`,
        transform: still ? undefined : `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${pose.r.toFixed(3)}deg) scale(${pose.s.toFixed(4)})`,
      }}
    >
      {shade > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: base.x,
            top: base.y,
            width: base.w,
            height: base.h,
            borderRadius: r,
            boxShadow: `0 ${(lerp(8, 40, pose.u) / pose.s).toFixed(2)}px ${(lerp(20, 80, pose.u) / pose.s).toFixed(2)}px rgba(34,8,74,${shade.toFixed(3)})`,
          }}
        />
      ) : null}
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${base.y}px ${width - base.x - base.w}px ${height - base.y - base.h}px ${base.x}px round ${r}px)` }}>
        <div style={{ position: 'absolute', left: p.place.ox, top: p.place.oy, width: size.w, height: size.h, transformOrigin: '0 0', transform: `scale(${k})` }}>
          <Screen id={p.src} style={{ width: size.w, height: size.h }} />
        </div>
      </div>
    </div>
  );
}

export function FlyOut(p: FlyOutProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { at, top, leave, end } = poser(p, width, height);
  const resting = !p.arrive && frame <= p.from;
  if (frame < p.from || frame >= end || resting) return null;
  const a = at(frame - 0.5);
  const b = at(frame + 0.5);
  const speed = Math.hypot(b.x - a.x, b.y - a.y);
  const flying = (frame > p.from && frame < top) || (frame > leave && frame < end);
  const blurred = flying && speed > 1;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 40 }}>
      <MotionBlur windows={blurred ? [[frame, frame + 1]] : []} samples={FLY.samples} shutter={blurred ? Math.min(0.5, FLY.blur / speed) : 0}>
        <Piece {...p} />
      </MotionBlur>
    </div>
  );
}
