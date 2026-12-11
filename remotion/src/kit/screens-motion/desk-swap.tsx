import { useCurrentFrame } from 'remotion';
import { DESK } from '../devices';
import { Screen } from '../screen';
import { COLOR, DUR, EASE, ramp } from '../tokens';

type Shell = { left?: number; top?: number };

export function DeskSwap({ from, to, at, left = 0, top = 0, bg = COLOR.white }: { from: string; to: string; at: number; bg?: string } & Shell) {
  const frame = useCurrentFrame();
  const inAt = at + DUR.swapOut + DUR.swapGap - 1;
  if (frame < at) return <Screen id={from} />;
  if (frame >= inAt + DUR.swapIn) return <Screen id={to} />;
  const out = ramp(frame, at, at + DUR.swapOut, EASE.in);
  const inn = ramp(frame, inAt, inAt + DUR.swapIn, EASE.out);
  const incoming = frame >= inAt;
  const bodyW = DESK.w - left;
  const bodyH = DESK.h - top;
  return (
    <>
      {top > 0 ? (
        <div style={{ position: 'absolute', left: 0, top: 0, width: DESK.w, height: top, overflow: 'hidden' }}>
          <Screen id={to} />
        </div>
      ) : null}
      {left > 0 ? (
        <div style={{ position: 'absolute', left: 0, top, width: left, height: bodyH, overflow: 'hidden' }}>
          <Screen id={to} style={{ top: -top }} />
        </div>
      ) : null}
      <div style={{ position: 'absolute', left, top, width: bodyW, height: bodyH, overflow: 'hidden', background: bg }}>
        {incoming ? (
          <div style={{ position: 'absolute', left: -left, top: -top, opacity: inn, transform: `translateX(${(28 * (1 - inn)).toFixed(2)}px)` }}>
            <Screen id={to} />
          </div>
        ) : (
          <div style={{ position: 'absolute', left: -left, top: -top, opacity: 1 - out, transform: `translateX(${(-24 * out).toFixed(2)}px)` }}>
            <Screen id={from} />
          </div>
        )}
      </div>
    </>
  );
}

export function DeskSwapSeries({ a, steps, left = 0, top = 0, bg = COLOR.white }: { a: string; steps: { at: number; id: string }[]; bg?: string } & Shell) {
  const frame = useCurrentFrame();
  let i = -1;
  steps.forEach((s, n) => {
    if (s.at <= frame) i = n;
  });
  if (i < 0) return <Screen id={a} />;
  const prev = i === 0 ? a : steps[i - 1].id;
  return <DeskSwap from={prev} to={steps[i].id} at={steps[i].at} left={left} top={top} bg={bg} />;
}
