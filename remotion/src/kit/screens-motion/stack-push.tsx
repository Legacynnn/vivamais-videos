import { useCurrentFrame } from 'remotion';
import brand from '../../../../brand/tokens.json';
import { PHONE } from '../devices';
import { Screen } from '../screen';
import { EASE, lerp, ramp } from '../tokens';

export const PUSH = { dur: 18, parallax: 0.3, shadow: 14 };

const EDGE = `linear-gradient(to left, ${brand.color.ink['950']}24, ${brand.color.ink['950']}00)`;

function Page({ id, x, top, edge }: { id: string; x: number; top: number; edge?: boolean }) {
  return (
    <div style={{ position: 'absolute', left: 0, top, width: PHONE.w, height: PHONE.h - top, transform: `translateX(${x.toFixed(2)}px)` }}>
      {edge ? <div style={{ position: 'absolute', left: -PUSH.shadow, top: 0, width: PUSH.shadow, height: PHONE.h - top, background: EDGE }} /> : null}
      <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h - top, overflow: 'hidden' }}>
        <Screen id={id} style={{ top: -top }} />
      </div>
    </div>
  );
}

export function StackPush({ from, to, at, dur = PUSH.dur, back = false, top = 0 }: { from: string; to: string; at: number; dur?: number; back?: boolean; top?: number }) {
  const frame = useCurrentFrame();
  if (frame < at) return <Screen id={from} />;
  if (frame >= at + dur) return <Screen id={to} />;
  const p = ramp(frame, at, at + dur, EASE.out);
  const W = PHONE.w;
  const under = back ? { id: to, x: lerp(-W * PUSH.parallax, 0, p) } : { id: from, x: lerp(0, -W * PUSH.parallax, p) };
  const over = back ? { id: from, x: lerp(0, W, p) } : { id: to, x: lerp(W, 0, p) };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: PHONE.h, overflow: 'hidden' }}>
        <Page id={under.id} x={under.x} top={top} />
        <Page id={over.id} x={over.x} top={top} edge />
      </div>
      {top > 0 ? <Screen id={from} style={{ height: top }} /> : null}
    </>
  );
}
