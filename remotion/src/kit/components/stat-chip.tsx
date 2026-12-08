import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD, DISPLAY, Icon, TEXT, useEnter, type IconName } from './ui';

export type Stat = { value: number; suffix?: string; prefix?: string; label: string };

export function StatChip({ stat, from, size = 1 }: { stat: Stat; from: number; size?: number }) {
  const frame = useCurrentFrame();
  const p = useEnter(from, 14, EASE.pop);
  const n = Math.round(stat.value * ramp(frame, from + 4, from + 34, EASE.out));
  return (
    <div style={{ ...CARD, borderRadius: 36, padding: `${28 * size}px ${40 * size}px`, opacity: Math.min(1, p * 1.5), transform: `scale(${0.9 + 0.1 * p})` }}>
      <div style={{ ...DISPLAY, fontSize: 96 * size, lineHeight: 1, color: COLOR.violet600 }}>
        {stat.prefix}
        {n}
        {stat.suffix}
      </div>
      <div style={{ ...TEXT, fontSize: 30 * size, color: COLOR.ink600, marginTop: 10 * size }}>{stat.label}</div>
    </div>
  );
}

export function Badge({ label, icon = 'shield', from, size = 34 }: { label: string; icon?: IconName; from: number; size?: number }) {
  const p = useEnter(from, 12, EASE.pop);
  return (
    <span style={{ ...TEXT, display: 'inline-flex', alignItems: 'center', gap: 12, fontWeight: 500, fontSize: size, padding: `${size * 0.45}px ${size * 0.8}px`, borderRadius: 999, background: COLOR.violet100, color: COLOR.violet700, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>
      <Icon name={icon} size={size * 1.1} color={COLOR.violet700} />
      {label}
    </span>
  );
}
