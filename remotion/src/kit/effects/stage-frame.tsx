import { AbsoluteFill, useVideoConfig } from 'remotion';
import { COLOR } from '../tokens';

export type StageFrameTone = 'tile' | 'violet50' | 'violet100';

export type StageFrameProps = { inset?: number; radius?: number; tone?: StageFrameTone };

const defaultInset = (width: number, height: number) => {
  if (width > height) return 24;
  return width / height > 0.7 ? 18 : 20;
};

export function StageFrame({ inset, radius = 44, tone = 'tile' }: StageFrameProps) {
  const { width, height } = useVideoConfig();
  const edge = inset ?? defaultInset(width, height);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 200 }}>
      <div
        style={{
          position: 'absolute',
          left: edge,
          top: edge,
          right: edge,
          bottom: edge,
          borderRadius: radius,
          boxShadow: `0 0 0 ${Math.max(width, height)}px ${COLOR[tone]}`,
        }}
      />
    </AbsoluteFill>
  );
}
