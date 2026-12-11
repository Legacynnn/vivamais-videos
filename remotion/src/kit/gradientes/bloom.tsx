import { AbsoluteFill } from 'remotion';
import { EZ, G, gradPresentation, hex2rgba, type Pt2, cover, useDims, Grain } from './shared';

export type GradBloomProps = { point?: Pt2 };
export const GRAD_BLOOM_FRAMES = 26;

export function BloomOverlay({ p, point = [0.5, 0.5] }: { p: number } & GradBloomProps) {
  const { w, h } = useDims();
  const px = point[0] * w;
  const py = point[1] * h;
  const reach = Math.hypot(Math.max(px, w - px), Math.max(py, h - py));
  const soft = 0.34 * reach;
  const { a, b } = cover(p, 0.07);
  const r1 = EZ.out(a) * (reach + soft);
  const r2 = EZ.in(b) * (reach + soft) * 1.02;
  const at = `circle at ${px}px ${py}px`;
  const disc = `radial-gradient(${at}, #000 0, #000 ${Math.max(0, r1 - soft)}px, transparent ${Math.max(1, r1)}px)`;
  const hole = r2 <= 0 ? 'linear-gradient(#000, #000)' : `radial-gradient(${at}, transparent 0, transparent ${Math.max(0, r2 - soft)}px, #000 ${Math.max(1, r2)}px)`;
  const fill = [
    `radial-gradient(${at}, ${hex2rgba(G.a300, 0.95)} 0, ${G.i300} ${0.16 * reach}px, ${G.i500} ${0.4 * reach}px, ${G.v600} ${0.72 * reach}px, ${G.v800} ${reach}px)`,
  ].join(',');
  const ringOn = a > 0 && a < 1 ? Math.sin(Math.PI * a) : 0;
  const ring = `radial-gradient(${at}, transparent 0, transparent ${Math.max(0, r1 - soft * 1.05)}px, ${hex2rgba(G.v200, 0.85)} ${Math.max(0, r1 - soft * 0.62)}px, transparent ${Math.max(1, r1 - soft * 0.2)}px)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ WebkitMaskImage: disc, maskImage: disc }}>
        <AbsoluteFill style={{ WebkitMaskImage: hole, maskImage: hole }}>
          <AbsoluteFill style={{ background: fill }} />
          <AbsoluteFill style={{ background: ring, opacity: ringOn * 0.7 }} />
          <Grain amount={0.2} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const gradBloom = gradPresentation<GradBloomProps>(BloomOverlay);
