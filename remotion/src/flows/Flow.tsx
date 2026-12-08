import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLOR, EASE, Finger, PHONE, Screen, center, ramp, shotRect } from '@/kit';

export type Enter = 'push' | 'sheet' | 'fade';

export type Step = {
  shot: string;
  hold?: number;
  tap?: string;
  scroll?: number;
  enter?: Enter;
  label?: string;
};

export type Placed = { step: Step; start: number; enter: number; press: number | null; end: number };

const ENTER_FRAMES: Record<Enter, number> = { push: 14, sheet: 20, fade: 9 };
const AFTER_TAP = 6;
const LOOP = 14;
const FINGER = 0.62;
const SCALE = 3;

export const planFlow = (steps: Step[]) => {
  let cursor = 0;
  const placed: Placed[] = steps.map((step, i) => {
    const enter = i === 0 ? 0 : ENTER_FRAMES[step.enter ?? 'push'];
    const hold = step.hold ?? (i === 0 ? 30 : 24);
    const press = step.tap ? cursor + enter + hold : null;
    const end = press === null ? cursor + enter + hold : press + AFTER_TAP;
    const p = { step, start: cursor, enter, press, end };
    cursor = end;
    return p;
  });
  return { placed, loopAt: cursor, frames: cursor + LOOP };
};

export const flowFrames = (steps: Step[]) => planFlow(steps).frames;

export const flowMarkers = (steps: Step[]) =>
  planFlow(steps).placed.map((p) => ({ frame: p.start, to: p.end, label: p.step.label ?? p.step.shot, kind: 'cena' as const }));

const view = (s: Step) => <Screen id={s.shot} scroll={s.scroll ?? 0} />;

function Layer({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, overflow: 'hidden', ...style }}>{children}</div>;
}

function Entering({ prev, step, kind, p }: { prev: Step; step: Step; kind: Enter; p: number }) {
  if (kind === 'push') {
    return (
      <>
        <Layer style={{ transform: `translateX(${(-88 * p).toFixed(2)}px)` }}>{view(prev)}</Layer>
        <Layer style={{ transform: `translateX(${(PHONE.w * (1 - p)).toFixed(2)}px)`, boxShadow: '-12px 0 28px rgba(34,8,74,.12)', background: COLOR.white }}>{view(step)}</Layer>
      </>
    );
  }
  if (kind === 'sheet') {
    const top = Math.round(shotRect(step.shot, 'sheet').y - (step.scroll ?? 0));
    return (
      <>
        <Layer>{view(prev)}</Layer>
        <Layer style={{ height: top, opacity: p }}>{view(step)}</Layer>
        <Layer style={{ top, height: PHONE.h - top, transform: `translateY(${((PHONE.h - top) * (1 - p)).toFixed(2)}px)` }}>
          <div style={{ position: 'absolute', left: 0, top: -top }}>{view(step)}</div>
        </Layer>
      </>
    );
  }
  return (
    <>
      <Layer>{view(prev)}</Layer>
      <Layer style={{ opacity: p }}>{view(step)}</Layer>
    </>
  );
}

export function Flow({ steps }: { steps: Step[] }) {
  const frame = useCurrentFrame();
  const { placed, loopAt } = planFlow(steps);
  const current = [...placed].reverse().find((p) => frame >= p.start) ?? placed[0];
  const index = placed.indexOf(current);
  const looping = frame >= loopAt;
  const p = current.enter ? ramp(frame, current.start, current.start + current.enter, current.step.enter === 'push' ? EASE.morph : EASE.out) : 1;

  return (
    <AbsoluteFill style={{ background: COLOR.white }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, transform: `scale(${SCALE})`, transformOrigin: '0 0' }}>
        {looping ? (
          <>
            <Layer>{view(current.step)}</Layer>
            <Layer style={{ opacity: ramp(frame, loopAt, loopAt + 13, EASE.inOut) }}>{view(placed[0].step)}</Layer>
          </>
        ) : p < 1 && index > 0 ? (
          <Entering prev={placed[index - 1].step} step={current.step} kind={current.step.enter ?? 'push'} p={p} />
        ) : (
          <Layer>{view(current.step)}</Layer>
        )}
        {placed.map((pl) => {
          if (pl.press === null || !pl.step.tap) return null;
          const r = center(shotRect(pl.step.shot, pl.step.tap));
          const at = { x: r.x, y: r.y - (pl.step.scroll ?? 0) };
          return <Finger key={pl.start} T={pl.press} at={at} from={{ x: at.x + 70, y: at.y + 120 }} size={FINGER} />;
        })}
      </div>
    </AbsoluteFill>
  );
}
