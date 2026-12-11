import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { Backing, E, Layer, vec, useUnit, type Dir } from './shared';

export type NudgeSlideProps = { direction?: Dir; lag?: number; blur?: number; frames?: number; ground?: string };

export const nudge = (p: number) => {
  const a = 0.2;
  const b = 0.38;
  if (p <= a) return 0.1 * E.p3in(p / a);
  if (p <= b) return 0.1 + 0.65 * ((p - a) / (b - a));
  return 0.75 + 0.25 * E.p4out((p - b) / (1 - b));
};

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<NudgeSlideProps>) {
  const { direction = 'left', lag = 0.35, blur = 0.16, frames = 34, ground } = passedProps;
  const { w, h, s } = useUnit();
  const v = vec(direction);
  const len = v.x !== 0 ? w : h;
  const n = nudge(p);
  const eps = 1 / 40;
  const perFrame = ((nudge(Math.min(1, p + eps)) - nudge(Math.max(0, p - eps))) / (Math.min(1, p + eps) - Math.max(0, p - eps)) / frames) * len;
  const sd = Math.min(0.035 * len, perFrame * blur) * s;
  const entering = presentationDirection === 'entering';
  const id = entering ? 'vm-nudge-in' : 'vm-nudge-out';
  const sx = v.x !== 0 ? sd : 0;
  const sy = v.y !== 0 ? sd : 0;
  const shift = entering ? -(1 - n) * len : n * len * lag;
  const style = { transform: `translate(${v.x * shift}px, ${v.y * shift}px)`, filter: sd > 0.4 ? `url(#${id})` : undefined };
  return (
    <>
      {entering ? null : <Backing ground={ground} p={p} />}
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${sx} ${sy}`} />
          </filter>
        </defs>
      </svg>
      <Layer style={style}>{children}</Layer>
    </>
  );
}

export function nudgeSlide(props: NudgeSlideProps = {}): TransitionPresentation<NudgeSlideProps> {
  return { component: Presentation, props };
}
