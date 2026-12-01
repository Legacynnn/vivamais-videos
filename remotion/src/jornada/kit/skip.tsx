import type { ReactNode } from 'react';
import { AbsoluteFill, Easing, Freeze, interpolate, useCurrentFrame } from 'remotion';
import { useFilmFrame } from './film';

const BLUR = 10;

// Blur-cut: the old moment blurs out, the new one sharpens in; the swap happens at peak blur, so the two never overlap.
export function TimeSkip({ at, T = 12, children }: { at: number; T?: number; children: ReactNode }) {
  const film = useFilmFrame();
  const local = useCurrentFrame();
  const offset = film - local;
  if (film < at - T || film >= at) return <>{children}</>;
  const half = T / 2;
  const t = film - (at - T);
  const exiting = t < half;
  const blur = exiting
    ? interpolate(t, [0, half], [0, BLUR], { easing: Easing.in(Easing.quad), extrapolateRight: 'clamp' })
    : interpolate(t, [half, T], [BLUR, 0], { easing: Easing.out(Easing.quad), extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined }}>
      <Freeze frame={(exiting ? at - T : at) - offset}>{children}</Freeze>
    </AbsoluteFill>
  );
}
