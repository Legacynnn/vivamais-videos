import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { Backing, E, Layer, originAt, seg, useUnit, type Pt2 } from './shared';

export type DiveInProps = { point?: Pt2; pointIn?: Pt2; cut?: number; blur?: number; depth?: number; through?: boolean; ground?: string };

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<DiveInProps>) {
  const { point = [0.5, 0.5], pointIn = point, cut = 0.42, blur = 18, depth = 0.5, through = false, ground } = passedProps;
  const { w, h, s } = useUnit();
  const px = blur * s;

  if (presentationDirection === 'exiting') {
    if (p >= cut) return <Backing ground={ground} p={p} />;
    const u = p / cut;
    const sc = 1 + depth * E.p3in(u);
    const opacity = through ? 1 - 0.4 * seg(u, 0.8, 1) : 1 - 0.85 * u;
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer style={{ transform: `scale(${sc})`, transformOrigin: originAt(point, w, h), filter: `blur(${px * E.p3in(u)}px)`, opacity }}>{children}</Layer>
      </>
    );
  }

  if (p < cut) return null;
  const e = seg(p, cut, 1, E.expoOut);
  const opacity = through ? 0.6 + 0.4 * seg(p, cut, cut + (1 - cut) / 4) : 0.15 + 0.85 * e;
  return (
    <Layer style={{ transform: `scale(${0.86 + 0.14 * e})`, transformOrigin: originAt(pointIn, w, h), filter: `blur(${px * (1 - e)}px)`, opacity }}>{children}</Layer>
  );
}

export function diveIn(props: DiveInProps = {}): TransitionPresentation<DiveInProps> {
  return { component: Presentation, props };
}
