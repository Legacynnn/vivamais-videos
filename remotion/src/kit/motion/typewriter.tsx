import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { alive, bodyStyle, enter, leave, SHADOW, useLayout } from './shared';

export function Typewriter({ text, label = 'Super IA', from = 0, to, speed = 0.8, y = 520, size = 46 }: { text: string; label?: string; from?: number; to?: number; speed?: number; y?: number; size?: number }) {
  const frame = useCurrentFrame();
  const { padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const p = enter(frame, from, 16);
  const start = from + 16;
  const typedEnd = start + text.length / speed;
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - start) * speed)));
  const caret = frame < typedEnd ? 1 : 1 - ramp(frame, typedEnd + 14, typedEnd + 26, EASE.out);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y, boxSizing: 'border-box', padding: '40px 48px 48px', borderRadius: 36, background: COLOR.white, boxShadow: SHADOW, opacity: p * (1 - leave(frame, to)), transform: `translateY(${((1 - p) * 28).toFixed(2)}px)`, zIndex: 90 }}>
      <div style={{ display: 'inline-block', padding: '10px 24px', borderRadius: 999, background: COLOR.violet100, ...bodyStyle(26, COLOR.violet700, 500), letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ marginTop: 28, ...bodyStyle(size, COLOR.ink900), lineHeight: 1.35 }}>
        <span>{text.slice(0, n)}</span>
        <span style={{ position: 'relative', display: 'inline-block', width: 0, opacity: caret }}>
          <span style={{ position: 'absolute', left: 2, top: '-1.05em', width: 5, height: '1.15em', borderRadius: 2, background: COLOR.violet500 }} />
        </span>
        <span style={{ opacity: 0 }}>{text.slice(n)}</span>
      </div>
    </div>
  );
}
