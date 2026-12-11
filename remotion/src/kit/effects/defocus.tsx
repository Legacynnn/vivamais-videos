import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { DUR, EASE, ramp } from '../tokens';

export type DefocusProps = { from: number; to: number; blur?: number; scale?: number; inLen?: number; outLen?: number; origin?: string; children: ReactNode };

export function Defocus({ from, to, blur = 7, scale = 0.97, inLen = DUR.popOut, outLen = DUR.popBack, origin = '50% 50%', children }: DefocusProps) {
  const frame = useCurrentFrame();
  const p = ramp(frame, from, from + inLen, EASE.out) * (1 - ramp(frame, to, to + outLen, EASE.inOut));
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: origin,
        transform: p > 0.001 ? `scale(${(1 - (1 - scale) * p).toFixed(4)})` : undefined,
        filter: p > 0.001 ? `blur(${(blur * p).toFixed(2)}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
}
