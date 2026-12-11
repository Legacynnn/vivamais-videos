import { AbsoluteFill } from 'remotion';
import { Fill, gradPresentation, seg, useDims, useSafeId } from './shared';
import { Easing } from 'remotion';

export type GradShutterProps = { bands?: number };
export const GRAD_SHUTTER_FRAMES = 36;

const STRONG = Easing.bezier(0.76, 0, 0.24, 1);
const STAGGER = 1.5;
const BAND = 7;
const OPEN_AT = 20;

export function ShutterOverlay({ p, bands = 7 }: { p: number } & GradShutterProps) {
  const { w, h, portrait } = useDims();
  const id = useSafeId('sht');
  const f = p * GRAD_SHUTTER_FRAMES;
  const horizontal = portrait;
  const long = horizontal ? w : h;
  const thick = (horizontal ? h : w) / bands;
  const rects = Array.from({ length: bands }, (_, i) => {
    const shut = STRONG(seg(f, i * STAGGER, i * STAGGER + BAND));
    const open = STRONG(seg(f, OPEN_AT + i * STAGGER, OPEN_AT + i * STAGGER + BAND));
    const a = open * long;
    const b = shut * long;
    const along = Math.max(0, b - a);
    const t0 = i * thick - 0.5;
    return horizontal ? { x: a, y: t0, w: along, h: thick + 1 } : { x: t0, y: a, w: thick + 1, h: along };
  });
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <clipPath id={id} clipPathUnits="userSpaceOnUse">
            {rects.map((r, i) => (
              <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} />
            ))}
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{ clipPath: `url(#${id})` }}>
        <Fill angle={170} phase={p} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const gradShutter = gradPresentation<GradShutterProps>(ShutterOverlay);
