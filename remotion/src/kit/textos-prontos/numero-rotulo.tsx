import { useCurrentFrame } from 'remotion';
import { bodyStyle, displayStyle, enter, useCount } from '../motion/shared';
import { ACCENT_GRADIENT, EASE, ramp } from '../tokens';
import { Overlay, TONES, useBox, type Position, type Tone } from './shared';

export type NumeroRotuloProps = { value?: number; prefix?: string; prefixScale?: number; suffix?: string; decimals?: number; label?: string; detail?: string; tone?: Tone; position?: Position; align?: 'left' | 'center'; from?: number; to?: number };

export function NumeroRotulo({ value = 24, prefix = '', prefixScale = 1, suffix = 'h', decimals = 0, label = 'Plantão médico', detail = 'Atendimento a qualquer hora, todos os dias', tone = 'ink', position = 'centro', align = 'left', from = 0, to }: NumeroRotuloProps) {
  const frame = useCurrentFrame();
  const { wide } = useBox();
  const text = useCount(frame, value, from + 6, 40, decimals);
  const p = enter(frame, from, 18);
  const rule = ramp(frame, from + 22, from + 44, EASE.out);
  const pl = enter(frame, from + 28, 16);
  const size = wide ? 340 : 300;
  const t = TONES[tone];
  return (
    <Overlay position={position} align={align} tone={tone} from={from} to={to}>
      <div style={{ ...displayStyle(size), letterSpacing: '-0.05em', lineHeight: 1, fontVariantNumeric: 'tabular-nums', opacity: p, transform: `translateY(${((1 - p) * 36).toFixed(2)}px)` }}>
        <span style={{ ...t.accent, display: 'inline-block', paddingBottom: size * 0.08 }}>
          {prefix ? <span style={{ fontSize: size * prefixScale, letterSpacing: prefixScale < 1 ? '-0.03em' : undefined, marginRight: prefixScale < 1 ? size * 0.06 : 0 }}>{prefix}</span> : null}
          {text}
          <span style={{ fontSize: size * 0.5 }}>{suffix}</span>
        </span>
      </div>
      <div style={{ marginTop: 20, height: 6, width: 160 * rule, borderRadius: 3, background: tone === 'ink' ? ACCENT_GRADIENT : t.main, marginLeft: align === 'center' ? 'auto' : 0, marginRight: align === 'center' ? 'auto' : 0 }} />
      <div style={{ marginTop: 28, opacity: pl, transform: `translateY(${((1 - pl) * 16).toFixed(2)}px)` }}>
        <div style={{ ...displayStyle(wide ? 64 : 60), color: t.main }}>{label}</div>
        {detail ? <div style={{ ...bodyStyle(wide ? 38 : 36, t.sub), marginTop: 12 }}>{detail}</div> : null}
      </div>
    </Overlay>
  );
}
