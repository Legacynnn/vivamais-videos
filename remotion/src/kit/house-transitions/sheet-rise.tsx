import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { Backing, E, Layer, SOFT_SHADOW, seg, useUnit } from './shared';

export type SheetRiseProps = { radius?: number; recede?: number; ground?: string };

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<SheetRiseProps>) {
  const { radius = 32, recede = 0.94, ground } = passedProps;
  const { s } = useUnit();
  const e = E.morph(p);
  const r = radius * s;

  if (presentationDirection === 'exiting') {
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer style={{ transform: `translateY(${-1.6 * e}%) scale(${1 - (1 - recede) * e})`, transformOrigin: '50% 40%', borderRadius: r * e, overflow: 'hidden' }}>{children}</Layer>
      </>
    );
  }

  const settle = seg(e, 0.78, 1);
  return (
    <Layer
      style={{
        transform: `translateY(${(1 - e) * 104}%)`,
        borderRadius: r * (1 - settle),
        overflow: 'hidden',
        boxShadow: e < 0.999 ? SOFT_SHADOW : 'none',
      }}
    >
      {children}
    </Layer>
  );
}

export function sheetRise(props: SheetRiseProps = {}): TransitionPresentation<SheetRiseProps> {
  return { component: Presentation, props };
}
