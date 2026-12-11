import type { ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Camera, cameraAt, type CameraKey } from '../camera';
import { lerp } from '../tokens';

export type ParallaxLayer = { depth: number; node: ReactNode; bleed?: number };

export type ParallaxProps = { keys: readonly CameraKey[]; layers: readonly ParallaxLayer[]; overlay?: ReactNode };

function Backdrop({ keys, depth, bleed, children }: { keys: readonly CameraKey[]; depth: number; bleed: number; children: ReactNode }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = cameraAt(frame, keys, width, height);
  const k = lerp(1, s.k, depth) * bleed;
  const cx = lerp(width / 2, s.cx, depth);
  const cy = lerp(height / 2, s.cy, depth);
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${(width / 2 - cx * k).toFixed(2)}px, ${(height / 2 - cy * k).toFixed(2)}px) scale(${k.toFixed(4)})` }}>
      {children}
    </div>
  );
}

export function Parallax({ keys, layers, overlay }: ParallaxProps) {
  const sorted = [...layers].sort((a, b) => a.depth - b.depth);
  return (
    <>
      {sorted.map((layer, i) =>
        layer.depth >= 1 ? (
          <Camera key={i} keys={keys} overlay={layer.depth === 1 ? overlay : undefined}>
            {layer.node}
          </Camera>
        ) : (
          <Backdrop key={i} keys={keys} depth={layer.depth} bleed={layer.bleed ?? 1.12}>
            {layer.node}
          </Backdrop>
        ),
      )}
    </>
  );
}
