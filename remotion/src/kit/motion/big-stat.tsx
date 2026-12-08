import { useCurrentFrame } from 'remotion';
import { ACCENT_GRADIENT, EASE, ramp } from '../tokens';
import { COLOR } from '../tokens';
import { GRADIENT_TEXT } from '../text';
import { alive, bodyStyle, displayStyle, enter, leave, useCount, useLayout } from './shared';

export function BigStat({ value, suffix = '', prefix = '', decimals = 0, label, detail, at = 8, over = 44, from = 0, to, y = 520, size = 320 }: { value: number; suffix?: string; prefix?: string; decimals?: number; label: string; detail?: string; at?: number; over?: number; from?: number; to?: number; y?: number; size?: number }) {
  const frame = useCurrentFrame();
  const { padX, maxW } = useLayout();
  const text = useCount(frame, value, from + at, over, decimals);
  if (!alive(frame, from, to)) return null;
  const p = enter(frame, from, 18);
  const rule = ramp(frame, from + 24, from + 46, EASE.out);
  const pl = enter(frame, from + 30, 16);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y, opacity: p * (1 - leave(frame, to)), transform: `translateY(${((1 - p) * 36).toFixed(2)}px)`, zIndex: 90 }}>
      <div style={{ ...displayStyle(size), letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
        <span style={{ ...GRADIENT_TEXT, display: 'inline-block', paddingBottom: size * 0.06 }}>
          {prefix}
          {text}
          <span style={{ fontSize: size * 0.5 }}>{suffix}</span>
        </span>
      </div>
      <div style={{ marginTop: 28, height: 6, width: 160 * rule, borderRadius: 3, background: ACCENT_GRADIENT }} />
      <div style={{ marginTop: 32, opacity: pl, transform: `translateY(${((1 - pl) * 16).toFixed(2)}px)` }}>
        <div style={displayStyle(56)}>{label}</div>
        {detail ? <div style={{ ...bodyStyle(34, COLOR.ink600), marginTop: 12, whiteSpace: 'normal' }}>{detail}</div> : null}
      </div>
    </div>
  );
}
