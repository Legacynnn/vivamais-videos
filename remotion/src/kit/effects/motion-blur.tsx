import { Children, type ReactNode } from 'react';
import { Sequence, useCurrentFrame } from 'remotion';

export type MotionBlurProps = {
  from?: number;
  to?: number;
  windows?: readonly (readonly [number, number])[];
  samples?: number;
  shutter?: number;
  children: ReactNode;
};

export function MotionBlur({ from = 0, to, windows, samples = 14, shutter = 0.5, children }: MotionBlurProps) {
  const frame = useCurrentFrame();
  const spans = windows ?? [[from, to ?? Number.POSITIVE_INFINITY] as const];
  const active = spans.some(([a, b]) => frame >= a && frame < b);
  const n = Math.max(2, Math.round(samples));
  const offsets = active ? Array.from({ length: n }, (_, i) => (i / (n - 1) - 0.5) * shutter).filter((o) => frame + o >= 0) : [];
  if (offsets.length < 2) return <div style={{ position: 'absolute', inset: 0 }}>{Children.toArray(children)}</div>;
  return (
    <div style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
      {offsets.map((o, i) => (
        <Sequence key={i} from={-o} layout="none">
          <div style={{ position: 'absolute', inset: 0, opacity: 1 / (i + 1) }}>{children}</div>
        </Sequence>
      ))}
    </div>
  );
}
