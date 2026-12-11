import { useCurrentFrame } from 'remotion';
import { bodyStyle, displayStyle, enter } from '../motion/shared';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD_SHADOW, Overlay, useBox, type Position } from './shared';

export type SeloPlantaoProps = { text?: string; sub?: string; position?: Position; align?: 'left' | 'center'; from?: number; to?: number };

export function SeloPlantao({ text = 'Plantão 24h', sub, position = 'topo', align = 'left', from = 0, to }: SeloPlantaoProps) {
  const frame = useCurrentFrame();
  const { wide } = useBox();
  const p = enter(frame, from, 16);
  const ping = ramp(frame, from + 10, from + 40, EASE.out);
  const dot = wide ? 28 : 30;
  return (
    <Overlay position={position} align={align} from={from} to={to}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 26, padding: '32px 60px 32px 50px', borderRadius: 999, background: COLOR.white, boxShadow: CARD_SHADOW, opacity: p, transform: `scale(${(0.9 + p * 0.1).toFixed(4)})`, transformOrigin: align === 'center' ? '50% 50%' : '0% 50%' }}>
        <div style={{ position: 'relative', width: dot, height: dot, flexShrink: 0 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: dot, background: COLOR.violet600, opacity: (1 - ping) * 0.5, transform: `scale(${(1 + ping * 2.4).toFixed(3)})` }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: dot, background: COLOR.violet600 }} />
        </div>
        <div>
          <div style={displayStyle(wide ? 62 : 68)}>{text}</div>
          {sub ? <div style={{ ...bodyStyle(28, COLOR.ink500), marginTop: 4 }}>{sub}</div> : null}
        </div>
      </div>
    </Overlay>
  );
}
