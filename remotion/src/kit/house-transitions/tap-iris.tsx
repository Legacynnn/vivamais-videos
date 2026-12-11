import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { Backing, E, Layer, MaskFill, originAt, type Pt2, useUnit } from './shared';

export type TapIrisProps = { point?: Pt2; ground?: string; fill?: string };

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<TapIrisProps>) {
  const { point = [0.5, 0.5], ground, fill } = passedProps;
  const { w, h, s } = useUnit();
  const e = E.reveal(p);
  const x = point[0] * w;
  const y = point[1] * h;
  const origin = originAt(point, w, h);

  if (presentationDirection === 'exiting') {
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer style={{ transform: `scale(${1 + 0.045 * e})`, transformOrigin: origin }}>{children}</Layer>
      </>
    );
  }

  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 4;
  const r = 14 * s + (far - 14 * s) * e;
  return (
    <Layer style={{ clipPath: `circle(${r}px at ${x}px ${y}px)` }}>
      {p < 1 ? <MaskFill fill={fill} /> : null}
      <Layer style={{ transform: `scale(${0.93 + 0.07 * e})`, transformOrigin: origin }}>{children}</Layer>
    </Layer>
  );
}

export function tapIris(props: TapIrisProps = {}): TransitionPresentation<TapIrisProps> {
  return { component: Presentation, props };
}
