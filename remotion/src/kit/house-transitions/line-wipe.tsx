import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { COLOR } from '../tokens';
import { Backing, E, Layer, useUnit } from './shared';

export type LineWipeProps = { direction?: 'right' | 'left'; angle?: number; ground?: string };

const THICK = 4;

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<LineWipeProps>) {
  const { direction = 'right', angle = 20, ground } = passedProps;
  const { w, h, s } = useUnit();
  const exiting = presentationDirection === 'exiting';

  if (exiting && p <= 0) return <Layer>{children}</Layer>;
  if (!exiting && p >= 1) return <Layer>{children}</Layer>;

  const rad = (angle * Math.PI) / 180;
  const lean = (h / 2) * Math.tan(rad);
  const half = (THICK * s) / 2 / Math.cos(rad);
  const pad = Math.abs(lean) + half + 0.03 * w;
  const sign = direction === 'right' ? 1 : -1;
  const c = w / 2 + sign * (E.sweep(p) - 0.5) * (w + 2 * pad);
  const top = c + sign * lean;
  const bottom = c - sign * lean;
  const far = w + 2 * pad;
  const ahead = sign > 0 ? far : -2 * pad;
  const behind = sign > 0 ? -2 * pad : far;
  const side = (edge: number) => `polygon(${top}px 0px, ${edge}px 0px, ${edge}px ${h}px, ${bottom}px ${h}px)`;

  if (exiting) {
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer style={{ clipPath: side(ahead) }}>{children}</Layer>
      </>
    );
  }

  const line = `polygon(${top - half}px 0px, ${top + half}px 0px, ${bottom + half}px ${h}px, ${bottom - half}px ${h}px)`;
  return (
    <>
      <Layer style={{ clipPath: side(behind) }}>{children}</Layer>
      <Layer style={{ clipPath: line, background: `linear-gradient(180deg, ${COLOR.violet600} 0%, ${COLOR.iris500} 100%)` }} />
    </>
  );
}

export function lineWipe(props: LineWipeProps = {}): TransitionPresentation<LineWipeProps> {
  return { component: Presentation, props };
}
