import { AbsoluteFill } from 'remotion';
import { FxLayerView, type FxLayer } from '../effects/ground-fx';
import { EZ, Grain, cover, gradPresentation } from './shared';

export type GradMeshProps = { direction?: 'up' | 'down' };
export const GRAD_MESH_FRAMES = 30;

const LAYER: FxLayer = {
  id: 'grad-mesh',
  effect: 'meshGradient',
  params: {
    colors: ['{violet.800}', '{violet.600}', '{iris.400}', '{azure.400}', '{violet.300}'],
    distortion: 0.95,
    swirl: 0.5,
    grainMixer: 0.05,
    grainOverlay: 0.1,
    speed: 1,
  },
};

export function MeshOverlay({ p, direction = 'up' }: { p: number } & GradMeshProps) {
  const { a, b } = cover(p, 0.07);
  const soft = 58;
  const toward = direction === 'up' ? 'to top' : 'to bottom';
  const reach = 100 + soft;
  const front = EZ.soft(a) * reach;
  const rear = EZ.soft(b) * reach;
  const disc = `linear-gradient(${toward}, #000 0%, #000 ${Math.max(0, front - soft)}%, transparent ${Math.max(0.01, front)}%)`;
  const hole = b <= 0 ? 'linear-gradient(#000, #000)' : `linear-gradient(${toward}, transparent 0%, transparent ${Math.max(0, rear - soft)}%, #000 ${Math.max(0.01, rear)}%)`;
  const ms = 4000 + p * 2600;
  return (
    <AbsoluteFill style={{ WebkitMaskImage: disc, maskImage: disc }}>
      <AbsoluteFill style={{ WebkitMaskImage: hole, maskImage: hole }}>
        <FxLayerView layer={LAYER} ms={ms} />
        <Grain amount={0.12} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const gradMesh = gradPresentation<GradMeshProps>(MeshOverlay);
