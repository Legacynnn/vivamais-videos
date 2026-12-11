import { AbsoluteFill } from 'remotion';
import { EZ, Fill, G, gradPresentation, hex2rgba, seg, useDims } from './shared';

export type GradLightProps = { angle?: number };
export const GRAD_LIGHT_FRAMES = 32;

export function LightOverlay({ p, angle = 115 }: { p: number } & GradLightProps) {
  const { w, h } = useDims();
  const rad = (angle * Math.PI) / 180;
  const ux = Math.sin(rad);
  const uy = -Math.cos(rad);
  const ext = Math.abs(w * ux) + Math.abs(h * uy);
  const feather = 0.9 * ext;
  const inP = EZ.soft(seg(p, 0, 0.5));
  const outP = EZ.soft(seg(p, 0.5, 1));
  const front = inP * (ext + feather) - feather;
  const rear = outP * (ext + feather) - feather;
  const mask = (pos: number) => `linear-gradient(${angle}deg, #000 0, #000 ${pos}px, transparent ${pos + feather}px)`;
  const hole = outP <= 0 ? 'linear-gradient(#000, #000)' : `linear-gradient(${angle}deg, transparent 0, transparent ${rear}px, #000 ${rear + feather}px)`;
  const edgeAt = ((front + feather * 0.55) / ext) * 100;
  const glowOn = Math.sin(Math.PI * seg(p, 0.05, 0.95));
  return (
    <AbsoluteFill style={{ WebkitMaskImage: mask(front), maskImage: mask(front) }}>
      <AbsoluteFill style={{ WebkitMaskImage: hole, maskImage: hole }}>
        <Fill angle={angle} tone="soft" phase={p} />
        <AbsoluteFill style={{ background: `linear-gradient(${angle}deg, transparent ${edgeAt - 22}%, ${hex2rgba(G.white, 0.95)} ${edgeAt}%, transparent ${edgeAt + 22}%)`, opacity: glowOn }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const gradLight = gradPresentation<GradLightProps>(LightOverlay);
