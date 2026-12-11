import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { COLOR } from '../tokens';
import { Backing, E, Layer, MaskFill, originAt, type Pt2, useUnit } from './shared';

export type TapIrisProps = { point?: Pt2; ground?: string; fill?: string; flat?: boolean; edge?: boolean };

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<TapIrisProps>) {
  const { point = [0.5, 0.5], ground, fill, flat = false, edge = false } = passedProps;
  const { w, h, s } = useUnit();
  const e = E.reveal(p);
  const x = point[0] * w;
  const y = point[1] * h;
  const origin = originAt(point, w, h);

  if (presentationDirection === 'exiting') {
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer style={{ transform: `scale(${flat ? 1 : 1 + 0.045 * e})`, transformOrigin: origin }}>{children}</Layer>
      </>
    );
  }

  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 4;
  const r = 14 * s + (far - 14 * s) * e;
  return (
    <>
      <Layer style={{ clipPath: `circle(${r}px at ${x}px ${y}px)` }}>
        {p < 1 ? <MaskFill fill={fill} /> : null}
        <Layer style={{ transform: `scale(${flat ? 1 : 0.93 + 0.07 * e})`, transformOrigin: origin }}>{children}</Layer>
      </Layer>
      {edge && p > 0 && p < 1 ? (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxShadow: `0 0 0 ${3 * s}px ${COLOR.violet500}, 0 0 ${28 * s}px ${6 * s}px rgba(60, 20, 140, 0.18)`, opacity: 1 - e * e, pointerEvents: 'none' }} />
      ) : null}
    </>
  );
}

export function tapIris(props: TapIrisProps = {}): TransitionPresentation<TapIrisProps> {
  return { component: Presentation, props };
}
