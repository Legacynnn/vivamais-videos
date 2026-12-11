import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Camera, type CameraKey } from '../camera';
import { EASE, ramp, type Rect } from '../tokens';

export function SettleWide({ children, focus, radius = 0, from = 0, dur = 26, settle = 0.98, settleLen = 40 }: { children: ReactNode; focus?: Rect; radius?: number; from?: number; dur?: number; settle?: number; settleLen?: number }) {
  const frame = useCurrentFrame();
  const keys: CameraKey[] = focus ? [{ at: 0, focus, radius }, { at: from, dur }] : [{ at: 0 }];
  const k = 1 - (1 - settle) * ramp(frame, from + dur - 8, from + dur + settleLen, EASE.out);
  return (
    <AbsoluteFill style={{ transform: `scale(${k.toFixed(5)})`, transformOrigin: '50% 50%' }}>
      <Camera keys={keys}>{children}</Camera>
    </AbsoluteFill>
  );
}
