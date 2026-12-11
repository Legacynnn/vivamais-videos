import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { COLOR } from '../tokens';
import { Backing, E, Layer, MaskFill, originAt, type Pt2, useUnit } from './shared';

export type PlusMaskProps = { point?: Pt2; edge?: boolean; ground?: string; fill?: string };

const PLUS_D =
  'M80.4 125.28C70.72 125.28 62.85 117.41 62.85 107.73V99.86C62.85 99.07 62.2 98.42 61.41 98.42H53.54C43.86 98.42 35.99 90.55 35.99 80.87C35.99 71.19 43.86 63.32 53.54 63.32H61.41C62.2 63.32 62.85 62.67 62.85 61.88V54.01C62.85 44.33 70.72 36.46 80.4 36.46C90.08 36.46 97.95 44.33 97.95 54.01V61.88C97.95 62.67 98.6 63.32 99.39 63.32H107.26C116.94 63.32 124.81 71.19 124.81 80.87C124.81 90.55 116.94 98.42 107.26 98.42H99.39C98.6 98.42 97.95 99.07 97.95 99.86V107.73C97.95 117.41 90.08 125.28 80.4 125.28Z';
const CX = 80.4;
const CY = 80.87;
const BOX = 88.82;
const ARM = 0.395;

const coverSize = (w: number, h: number, pt: Pt2) => {
  const dx = Math.max(pt[0] * w, w - pt[0] * w);
  const dy = Math.max(pt[1] * h, h - pt[1] * h);
  return 1.12 * Math.min(Math.max((2 * dx) / ARM, 2 * dy), Math.max(2 * dx, (2 * dy) / ARM));
};

function Presentation({ children, presentationProgress: p, presentationDirection, passedProps }: TransitionPresentationComponentProps<PlusMaskProps>) {
  const { point = [0.5, 0.5], edge = true, ground, fill } = passedProps;
  const { w, h, s } = useUnit();
  const e = E.reveal(p);
  const s0 = 10 * s;
  const s1 = coverSize(w, h, point);
  const size = s0 * (s1 / s0) ** e;
  const k = size / BOX;
  const tf = `translate(${point[0] * w} ${point[1] * h}) scale(${k}) translate(${-CX} ${-CY})`;
  const origin = originAt(point, w, h);

  if (presentationDirection === 'exiting') {
    return (
      <>
        <Backing ground={ground} p={p} />
        <Layer style={{ transform: `scale(${1 + 0.035 * e})`, transformOrigin: origin }}>{children}</Layer>
      </>
    );
  }

  const fade = 1 - Math.min(1, Math.max(0, (p - 0.6) / 0.3));
  return (
    <>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <clipPath id="vm-plus-mask" clipPathUnits="userSpaceOnUse">
            <path d={PLUS_D} transform={tf} />
          </clipPath>
        </defs>
      </svg>
      <Layer style={{ clipPath: 'url(#vm-plus-mask)' }}>
        {p < 1 ? <MaskFill fill={fill} /> : null}
        <Layer style={{ transform: `scale(${0.965 + 0.035 * e})`, transformOrigin: origin }}>{children}</Layer>
      </Layer>
      {edge ? (
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, opacity: fade }}>
          <path d={PLUS_D} transform={tf} fill="none" stroke={COLOR.violet500} strokeWidth={3 * s} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      ) : null}
    </>
  );
}

export function plusMask(props: PlusMaskProps = {}): TransitionPresentation<PlusMaskProps> {
  return { component: Presentation, props };
}
