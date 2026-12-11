import { useCurrentFrame } from 'remotion';
import { bodyStyle, displayStyle, enter, useCount } from '../motion/shared';
import { COLOR, EASE, ramp } from '../tokens';
import { Overlay, TONES, useBox, type Position, type Tone } from './shared';

export type EmXMinutosProps = { value?: number; prefix?: string; unit?: string; unitOne?: string; tone?: Tone; position?: Position; align?: 'left' | 'center'; from?: number; to?: number };

export function EmXMinutos({ value = 5, prefix = 'Atendimento em', unit = 'minutos', unitOne = 'minuto', tone = 'ink', position = 'centro', align = 'left', from = 0, to }: EmXMinutosProps) {
  const frame = useCurrentFrame();
  const { wide } = useBox();
  const t = TONES[tone];
  const p = enter(frame, from, 16);
  const sweep = ramp(frame, from + 6, from + 46, EASE.inOut);
  const count = useCount(frame, value, from + 6, 40, 0);
  const pt = enter(frame, from + 18, 16);
  const clock = wide ? 240 : 256;
  const hand = sweep * 360;
  const stroke = tone === 'ink' ? COLOR.violet600 : t.main;
  const num = wide ? 176 : 188;
  return (
    <Overlay position={position} align={align} tone={tone} from={from} to={to}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
        <svg width={clock} height={clock} viewBox="0 0 100 100" style={{ flexShrink: 0, opacity: p, transform: `scale(${(0.9 + p * 0.1).toFixed(4)})` }}>
          <circle cx={50} cy={50} r={44} fill={tone === 'ink' ? COLOR.white : 'rgba(253,252,255,.14)'} stroke={stroke} strokeWidth={5} />
          <line x1={50} y1={10} x2={50} y2={18} stroke={stroke} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
          <line x1={50} y1={50} x2={50} y2={30} stroke={stroke} strokeWidth={5} strokeLinecap="round" transform="rotate(120 50 50)" opacity={0.7} />
          <line x1={50} y1={50} x2={50} y2={20} stroke={stroke} strokeWidth={4} strokeLinecap="round" transform={`rotate(${hand.toFixed(2)} 50 50)`} />
          <circle cx={50} cy={50} r={4.5} fill={stroke} />
        </svg>
        <div style={{ opacity: pt, transform: `translateX(${((1 - pt) * -20).toFixed(2)}px)` }}>
          <div style={{ ...bodyStyle(wide ? 44 : 42, t.sub, 500), whiteSpace: 'nowrap' }}>{prefix}</div>
          <div style={{ ...displayStyle(num), letterSpacing: '-0.045em', lineHeight: 1.02, display: 'flex', alignItems: 'baseline', gap: 22, color: t.main }}>
            <span style={{ ...t.accent, fontVariantNumeric: 'tabular-nums', display: 'inline-block', paddingBottom: num * 0.08, minWidth: num * 0.6 }}>{count}</span>
            <span style={{ fontSize: num * 0.46, letterSpacing: '-0.015em' }}>{value === 1 ? unitOne : unit}</span>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
