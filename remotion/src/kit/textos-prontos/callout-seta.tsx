import { useCurrentFrame } from 'remotion';
import { bodyStyle, leave } from '../motion/shared';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD_SHADOW, useBox, useLife } from './shared';

export type CalloutSetaProps = { label?: string; x?: number; y?: number; from?: number; to?: number };

export function CalloutSeta({ label = 'Receita digital na hora', x = 56, y = 42, from = 0, to }: CalloutSetaProps) {
  const frame = useCurrentFrame();
  const life = useLife(from, to);
  const { w, h, padX, wide } = useBox();
  if (!life.on) return null;
  const px = (x / 100) * w;
  const py = (y / 100) * h;
  const below = y < 50;
  const ring = 56;
  const len = wide ? 150 : 190;
  const fs = wide ? 40 : 40;
  const labelW = Math.min(w - padX * 2, label.length * fs * 0.52 + 104);
  const lx = Math.min(w - padX - labelW, Math.max(padX, px - labelW / 2));
  const lineStart = below ? py + ring / 2 + 8 : py - ring / 2 - 8;
  const lineEnd = below ? py + ring / 2 + len : py - ring / 2 - len;
  const dot = ramp(frame, from, from + 12, EASE.out);
  const pulse = ramp(frame, from + 8, from + 34, EASE.out);
  const draw = ramp(frame, from + 12, from + 30, EASE.out);
  const pill = ramp(frame, from + 26, from + 44, EASE.out);
  const out = 1 - leave(frame, to);
  const dir = below ? 1 : -1;
  const tipY = lineStart;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out, zIndex: 90 }}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <circle cx={px} cy={py} r={(ring / 2) * (1 + pulse * 0.9)} fill="none" stroke={COLOR.violet600} strokeWidth={3} opacity={(1 - pulse) * 0.55 * dot} />
        <circle cx={px} cy={py} r={(ring / 2) * dot} fill="rgba(253,252,255,.85)" stroke={COLOR.violet600} strokeWidth={5} />
        <circle cx={px} cy={py} r={9 * dot} fill={COLOR.violet600} />
        <line x1={px} y1={tipY} x2={px} y2={tipY + (lineEnd - tipY) * draw} stroke={COLOR.violet600} strokeWidth={5} strokeLinecap="round" />
        <path d={`M ${px - 14} ${tipY + dir * 20} L ${px} ${tipY} L ${px + 14} ${tipY + dir * 20}`} fill="none" stroke={COLOR.violet600} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={draw} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: lx,
          top: lineEnd,
          transform: `translateY(${below ? 0 : -100}%) translateY(${((1 - pill) * 14 * dir).toFixed(2)}px)`,
          width: labelW,
          boxSizing: 'border-box',
          padding: '22px 40px',
          borderRadius: 999,
          background: COLOR.white,
          boxShadow: CARD_SHADOW,
          textAlign: 'center',
          whiteSpace: 'nowrap',
          opacity: pill,
          ...bodyStyle(fs, COLOR.ink900, 500),
        }}
      >
        {label}
      </div>
    </div>
  );
}
