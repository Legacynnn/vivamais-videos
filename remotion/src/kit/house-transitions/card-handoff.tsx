import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { Backing, E, Layer, SOFT_SHADOW, seg, useUnit, vec, type Dir } from './shared';

export type CardHandoffProps = { direction?: Dir; card?: number; radius?: number; ground?: string };

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<CardHandoffProps>) {
  const { direction = 'left', card = 0.84, radius = 48, ground } = passedProps;
  const { w, h, s } = useUnit();
  const v = vec(direction);
  const len = v.x !== 0 ? w : h;
  const q = E.p4inOut(p);
  const dist = len * (0.5 + card / 2 + 0.02);

  if (presentationDirection === 'exiting') {
    const shrink = seg(p, 0, 0.4, E.out);
    const sc = 1 - (1 - card) * shrink;
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer
          style={{
            transform: `translate(${v.x * q * dist}px, ${v.y * q * dist}px) scale(${sc})`,
            borderRadius: radius * s * shrink,
            overflow: 'hidden',
            boxShadow: shrink > 0.02 ? SOFT_SHADOW : 'none',
          }}
        >
          {children}
        </Layer>
      </>
    );
  }

  const grow = seg(p, 0.58, 1, E.out);
  const sc = card + (1 - card) * grow;
  return (
    <Layer
      style={{
        transform: `translate(${-v.x * (1 - q) * dist}px, ${-v.y * (1 - q) * dist}px) scale(${sc})`,
        borderRadius: radius * s * (1 - grow),
        overflow: 'hidden',
        boxShadow: grow < 0.98 ? SOFT_SHADOW : 'none',
      }}
    >
      {children}
    </Layer>
  );
}

export function cardHandoff(props: CardHandoffProps = {}): TransitionPresentation<CardHandoffProps> {
  return { component: Presentation, props };
}
