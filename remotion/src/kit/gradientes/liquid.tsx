import { AbsoluteFill } from 'remotion';
import { EZ, Fill, cover, gradPresentation, hash, seg, useDims, useSafeId } from './shared';

export type GradLiquidProps = { seed?: number };
export const GRAD_LIQUID_FRAMES = 30;

type Blob = { x: number; y: number; r: number; delay: number };

function blobs(w: number, h: number, seed: number, offset: number): Blob[] {
  const portrait = h >= w;
  const cols = portrait ? 3 : 5;
  const rows = portrait ? 5 : 3;
  const cw = w / cols;
  const ch = h / rows;
  const out: Blob[] = [];
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const k = seed * 100 + offset * 37 + j * cols + i;
      const x = (i + 0.5 + (hash(k) - 0.5) * 0.5) * cw;
      const y = (j + 0.5 + (hash(k + 50) - 0.5) * 0.5) * ch;
      const flow = portrait ? j / (rows - 1) : i / (cols - 1);
      out.push({ x, y, r: 0.5 * Math.hypot(cw, ch) * (1.2 + hash(k + 9) * 0.18), delay: flow * 0.38 + hash(k + 3) * 0.3 });
    }
  }
  return out;
}

export function LiquidOverlay({ p, seed = 1 }: { p: number } & GradLiquidProps) {
  const { w, h } = useDims();
  const id = useSafeId('liq');
  const { a, b } = cover(p, 0.07);
  const sigma = 0.028 * Math.min(w, h);
  const grow = blobs(w, h, seed, 0);
  const open = blobs(w, h, seed, 1);
  const g1 = (bl: Blob) => EZ.out(seg(a, bl.delay * 0.6, bl.delay * 0.6 + 0.55)) * bl.r;
  const g2 = (bl: Blob) => EZ.soft(seg(b, bl.delay * 0.6, bl.delay * 0.6 + 0.55)) * bl.r * 1.05;
  const opening = b > 0;
  const k = 26;
  const maskUrl = `url(#${id})`;
  return (
    <AbsoluteFill>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <defs>
          <filter id={`${id}f`} filterUnits="userSpaceOnUse" x={-0.2 * w} y={-0.2 * h} width={1.4 * w} height={1.4 * h} colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={sigma} />
            <feColorMatrix type="matrix" values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${k} ${-(k * 0.46)}`} />
          </filter>
          <mask id={id} maskUnits="userSpaceOnUse" x={-0.2 * w} y={-0.2 * h} width={1.4 * w} height={1.4 * h}>
            {opening ? <rect x={-0.2 * w} y={-0.2 * h} width={1.4 * w} height={1.4 * h} fill="#fff" /> : null}
            <g filter={`url(#${id}f)`} fill={opening ? '#000' : '#fff'}>
              {(opening ? open : grow).map((bl, i) => (
                <circle key={i} cx={bl.x} cy={bl.y} r={Math.max(0, (opening ? g2 : g1)(bl))} />
              ))}
            </g>
          </mask>
        </defs>
      </svg>
      <AbsoluteFill style={{ WebkitMaskImage: maskUrl, maskImage: maskUrl }}>
        <Fill angle={160} phase={p} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const gradLiquid = gradPresentation<GradLiquidProps>(LiquidOverlay);
