import { useCurrentFrame } from 'remotion';
import { Screen } from '../screen';
import { EASE, type Rect } from '../tokens';

export type RollSwapProps = { a: string; b: string; at: number; dur?: number; travel?: number; blur?: number; dir?: 'up' | 'down'; clip?: Rect; surface?: string };

export const ROLL = { dur: 14, travel: 170, blur: 18 };

export function RollSwap({ a, b, at, dur = ROLL.dur, travel = ROLL.travel, blur = ROLL.blur, dir = 'up', clip, surface = '#fff' }: RollSwapProps) {
  const frame = useCurrentFrame();
  if (frame <= at) return <Screen id={a} />;
  if (frame >= at + dur) return <Screen id={b} />;
  const p = (frame - at) / dur;
  const leaving = p < 0.5;
  const q = leaving ? EASE.in(p * 2) : 1 - EASE.out((p - 0.5) * 2);
  const sign = dir === 'up' ? -1 : 1;
  const shift = leaving ? sign * travel * q : -sign * travel * q;
  const id = leaving ? a : b;
  const moving = { transform: `translateY(${shift}px)`, filter: `blur(${blur * q}px)`, opacity: 1 - 0.15 * q };
  if (!clip) return <Screen id={id} style={moving} />;
  return (
    <>
      <Screen id={id} />
      <div style={{ position: 'absolute', left: clip.x, top: clip.y, width: clip.w, height: clip.h, overflow: 'hidden', background: surface }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: clip.w, height: clip.h, overflow: 'hidden', ...moving }}>
          <Screen id={id} style={{ left: -clip.x, top: -clip.y }} />
        </div>
      </div>
    </>
  );
}
