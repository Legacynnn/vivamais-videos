import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { COLOR } from '../tokens';
import { Backing, E, Layer, useUnit, vec, type Dir } from './shared';

export type GradientSweepProps = { direction?: Dir; band?: number; ground?: string };

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<GradientSweepProps>) {
  const { direction = 'left', band = 0.1, ground } = passedProps;
  const { w, h } = useUnit();
  const v = vec(direction);
  const horizontal = v.x !== 0;
  const len = horizontal ? w : h;
  const b = Math.min(0.12, band) * w;
  const e = E.sweep(p);
  const c = -b / 2 + e * (len + b);
  const lead = (horizontal ? v.x : v.y) < 0 ? len - c : c;
  const drift = 0.05 * len;
  const toward = horizontal ? { x: v.x, y: 0 } : { x: 0, y: v.y };

  if (presentationDirection === 'exiting') {
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer style={{ transform: `translate(${toward.x * e * drift}px, ${toward.y * e * drift}px)` }}>{children}</Layer>
      </>
    );
  }

  const inset = (() => {
    if (direction === 'left') return `inset(0 0 0 ${lead}px)`;
    if (direction === 'right') return `inset(0 ${w - lead}px 0 0)`;
    if (direction === 'up') return `inset(${lead}px 0 0 0)`;
    return `inset(0 0 ${h - lead}px 0)`;
  })();
  const rect = horizontal ? { left: lead - b / 2, top: 0, width: b, height: h } : { left: 0, top: lead - b / 2, width: w, height: b };
  const angle = { left: 270, right: 90, up: 0, down: 180 }[direction];
  const grad = `linear-gradient(${angle}deg, ${COLOR.violet600} 0%, ${COLOR.iris500} 55%, ${COLOR.azure500} 100%)`;
  return (
    <>
      <Layer style={{ clipPath: inset }}>
        <Layer style={{ transform: `translate(${-toward.x * (1 - e) * drift}px, ${-toward.y * (1 - e) * drift}px)` }}>{children}</Layer>
      </Layer>
      <div style={{ position: 'absolute', ...rect, background: grad }} />
    </>
  );
}

export function gradientSweep(props: GradientSweepProps = {}): TransitionPresentation<GradientSweepProps> {
  return { component: Presentation, props };
}
