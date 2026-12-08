import { useCurrentFrame } from 'remotion';
import { COLOR } from '../tokens';
import { alive, bodyStyle, displayStyle, enter, leave, SHADOW, useCount, useLayout } from './shared';

export function CountUp({ value, prefix = 'R$', suffix = '/consulta', decimals = 2, at = 12, over = 40, from = 0, to, y = 640, size = 200 }: { value: number; prefix?: string; suffix?: string; decimals?: number; at?: number; over?: number; from?: number; to?: number; y?: number; size?: number }) {
  const frame = useCurrentFrame();
  const { padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const p = enter(frame, from, 16);
  const text = useCount(frame, value, from + at, over, decimals);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y, boxSizing: 'border-box', padding: '56px 48px', borderRadius: 40, background: COLOR.white, boxShadow: SHADOW, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 18, opacity: p * (1 - leave(frame, to)), transform: `translateY(${((1 - p) * 28).toFixed(2)}px)`, zIndex: 90 }}>
      <span style={{ ...displayStyle(size * 0.34), color: COLOR.violet600 }}>{prefix}</span>
      <span style={{ ...displayStyle(size), fontVariantNumeric: 'tabular-nums', minWidth: size * 2.6, textAlign: 'center' }}>{text}</span>
      <span style={bodyStyle(size * 0.2, COLOR.ink500, 500)}>{suffix}</span>
    </div>
  );
}
