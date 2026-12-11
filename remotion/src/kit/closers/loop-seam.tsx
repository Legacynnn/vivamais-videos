import type { ReactNode } from 'react';
import { Freeze, useCurrentFrame } from 'remotion';
import { Ground, type GroundId } from '../scene';
import { EASE, ramp } from '../tokens';

export function LoopSeam({ children, duration, seam = 24, ground = 'tile' }: { children: ReactNode; duration: number; seam?: number; ground?: GroundId }) {
  const frame = useCurrentFrame();
  const start = duration - seam;
  const split = start + Math.round(seam * 0.45);
  const out = ramp(frame, start, split, EASE.in);
  const back = ramp(frame, split, duration - 1, EASE.out);
  return (
    <>
      <Ground id={ground} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>{children}</div>
      {back > 0 ? (
        <Freeze frame={0}>
          <div style={{ position: 'absolute', inset: 0, opacity: back }}>{children}</div>
        </Freeze>
      ) : null}
    </>
  );
}
