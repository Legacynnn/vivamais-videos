import { AbsoluteFill } from 'remotion';
import { EZ, Fill, cover, gradPresentation, mapPath, type Pt2, useDims } from './shared';

export type GradPlusProps = { point?: Pt2 };
export const GRAD_PLUS_FRAMES = 28;

const PLUS_D =
  'M80.4 125.28C70.72 125.28 62.85 117.41 62.85 107.73V99.86C62.85 99.07 62.2 98.42 61.41 98.42H53.54C43.86 98.42 35.99 90.55 35.99 80.87C35.99 71.19 43.86 63.32 53.54 63.32H61.41C62.2 63.32 62.85 62.67 62.85 61.88V54.01C62.85 44.33 70.72 36.46 80.4 36.46C90.08 36.46 97.95 44.33 97.95 54.01V61.88C97.95 62.67 98.6 63.32 99.39 63.32H107.26C116.94 63.32 124.81 71.19 124.81 80.87C124.81 90.55 116.94 98.42 107.26 98.42H99.39C98.6 98.42 97.95 99.07 97.95 99.86V107.73C97.95 117.41 90.08 125.28 80.4 125.28Z';
const CX = 80.4;
const CY = 80.87;
const BOX = 88.82;
const ARM = 0.395;

const plusAt = (cx: number, cy: number, size: number) => {
  const k = size / BOX;
  return mapPath(PLUS_D, (x) => cx + (x - CX) * k, (y) => cy + (y - CY) * k);
};

export function PlusOverlay({ p, point = [0.5, 0.5] }: { p: number } & GradPlusProps) {
  const { w, h, s } = useDims();
  const px = point[0] * w;
  const py = point[1] * h;
  const dx = Math.max(px, w - px);
  const dy = Math.max(py, h - py);
  const full = 1.15 * Math.min(Math.max((2 * dx) / ARM, 2 * dy), Math.max(2 * dx, (2 * dy) / ARM));
  const s0 = 24 * s;
  const { a, b } = cover(p, 0.07);
  const grow = s0 * (full / s0) ** EZ.inOut(a);
  const open = s0 * (full / s0) ** EZ.inOut(b);
  const shape = b > 0 ? `path(evenodd, "M -1000 -1000 H ${w + 1000} V ${h + 1000} H -1000 Z ${plusAt(px, py, open)}")` : `path("${plusAt(px, py, grow)}")`;
  return (
    <AbsoluteFill style={{ clipPath: shape }}>
      <Fill angle={150} phase={p} />
    </AbsoluteFill>
  );
}

export const gradPlus = gradPresentation<GradPlusProps>(PlusOverlay);
