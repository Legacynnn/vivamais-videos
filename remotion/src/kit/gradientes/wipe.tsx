import { AbsoluteFill } from 'remotion';
import { Blurred, EZ, Fill, gradPresentation, type Dir, useDims } from './shared';

export type GradWipeProps = { direction?: Dir; angle?: number };
export const GRAD_WIPE_FRAMES = 24;

const BASE: Record<Dir, number> = { left: 270, right: 90, up: 0, down: 180 };

export function WipeOverlay({ p, direction = 'left', angle = 14 }: { p: number } & GradWipeProps) {
  const { w, h } = useDims();
  const theta = BASE[direction] + angle;
  const rad = (theta * Math.PI) / 180;
  const ext = Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad));
  const feather = 0.2 * ext;
  const len = 1.5 * ext + 2 * feather;
  const render = (q: number) => {
    const c = -len / 2 + EZ.inOut(q) * (ext + len);
    const a0 = c - len / 2;
    const a1 = c + len / 2;
    const main = `linear-gradient(${theta}deg, transparent ${a0}px, #000 ${a0 + feather}px, #000 ${a1 - feather}px, transparent ${a1}px)`;
    const sheen = `linear-gradient(${theta}deg, transparent ${a1 - 1.7 * feather}px, #000 ${a1 - 0.55 * feather}px, transparent ${a1}px)`;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ WebkitMaskImage: main, maskImage: main }}>
          <Fill angle={theta + 180} phase={q} />
        </AbsoluteFill>
        <AbsoluteFill style={{ WebkitMaskImage: sheen, maskImage: sheen, opacity: 0.7 }}>
          <Fill angle={theta} tone="soft" phase={q} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  };
  return <Blurred p={p} samples={5} spread={0.05} render={render} />;
}

export const gradWipe = gradPresentation<GradWipeProps>(WipeOverlay);
