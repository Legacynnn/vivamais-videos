import { useCurrentFrame } from 'remotion';
import { COLOR } from '../tokens';
import { alive, bodyStyle, enter, leave, useLayout } from './shared';

export function Pill({ text, tone = 'soft', align = 'left', from = 0, to, y = 400, size = 30 }: { text: string; tone?: 'soft' | 'solid'; align?: 'left' | 'center'; from?: number; to?: number; y?: number; size?: number }) {
  const frame = useCurrentFrame();
  const { padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const p = enter(frame, from, 14);
  const solid = tone === 'solid';
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', zIndex: 90 }}>
      <div style={{ padding: `${size * 0.46}px ${size * 0.95}px`, borderRadius: 999, background: solid ? COLOR.violet600 : COLOR.violet100, ...bodyStyle(size, solid ? COLOR.white : COLOR.violet700, 500), letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap', opacity: p * (1 - leave(frame, to)), transform: `scale(${(0.86 + p * 0.14).toFixed(4)})` }}>{text}</div>
    </div>
  );
}
