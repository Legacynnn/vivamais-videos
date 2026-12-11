import { useCurrentFrame } from 'remotion';
import { displayStyle, enter } from '../motion/shared';
import { ACCENT_GRADIENT, EASE, ramp } from '../tokens';
import { Overlay, TONES, useBox, type Position, type Tone } from './shared';

export type AberturaDuasLinhasProps = { first?: string; second?: string; tone?: Tone; position?: Position; align?: 'left' | 'center'; from?: number; to?: number };

export function AberturaDuasLinhas({ first = 'Consulta com especialista', second = 'sem sair de casa', tone = 'ink', position = 'centro', align = 'left', from = 0, to }: AberturaDuasLinhasProps) {
  const frame = useCurrentFrame();
  const { maxW, wide } = useBox();
  const t = TONES[tone];
  const a = Math.min(wide ? 76 : 72, (maxW * 0.8) / (first.length * 0.49));
  const b = Math.min(wide ? 176 : 164, (maxW * 0.82) / (second.length * 0.49));
  const pa = enter(frame, from, 20);
  const pb = enter(frame, from + 8, 22);
  const bar = ramp(frame, from + 24, from + 44, EASE.out);
  return (
    <Overlay position={position} align={align} tone={tone} from={from} to={to}>
      <div style={{ overflow: 'hidden', paddingBottom: a * 0.16, marginBottom: -a * 0.16, ...displayStyle(a), color: t.sub, textAlign: align }}>
        <div style={{ transform: `translateY(${((1 - pa) * 110).toFixed(2)}%)` }}>{first}</div>
      </div>
      <div style={{ overflow: 'hidden', paddingBottom: b * 0.16, marginBottom: -b * 0.16, ...displayStyle(b), textAlign: align }}>
        <div style={{ transform: `translateY(${((1 - pb) * 110).toFixed(2)}%)`, display: 'inline-block', ...t.accent, paddingBottom: '0.1em' }}>{second}</div>
      </div>
      <div style={{ marginTop: b * 0.3, height: 8, width: 220 * bar, borderRadius: 4, background: tone === 'ink' ? ACCENT_GRADIENT : 'rgba(253,252,255,.9)', marginLeft: align === 'center' ? 'auto' : 0, marginRight: align === 'center' ? 'auto' : 0 }} />
    </Overlay>
  );
}
