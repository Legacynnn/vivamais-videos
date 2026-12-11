import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { Backing, E, Layer, originAt, seg, useUnit, type Pt2 } from './shared';

export type DiveInProps = { point?: Pt2; cut?: number; blur?: number; ground?: string };

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<DiveInProps>) {
  const { point = [0.5, 0.5], cut = 0.42, blur = 18, ground } = passedProps;
  const { w, h, s } = useUnit();
  const origin = originAt(point, w, h);
  const px = blur * s;

  if (presentationDirection === 'exiting') {
    if (p >= cut) return <Backing ground={ground} p={p} />;
    const u = p / cut;
    const sc = 1 + 0.5 * E.p3in(u);
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer style={{ transform: `scale(${sc})`, transformOrigin: origin, filter: `blur(${px * E.p3in(u)}px)`, opacity: 1 - 0.85 * u }}>{children}</Layer>
      </>
    );
  }

  if (p < cut) return null;
  const e = seg(p, cut, 1, E.expoOut);
  return (
    <Layer style={{ transform: `scale(${0.86 + 0.14 * e})`, transformOrigin: origin, filter: `blur(${px * (1 - e)}px)`, opacity: 0.15 + 0.85 * e }}>{children}</Layer>
  );
}

export function diveIn(props: DiveInProps = {}): TransitionPresentation<DiveInProps> {
  return { component: Presentation, props };
}
