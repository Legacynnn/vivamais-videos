import { useCurrentFrame } from 'remotion';
import { bodyStyle, displayStyle, enter, leave } from '../motion/shared';
import { COLOR, EASE, ramp } from '../tokens';
import { GRADIENT_TEXT } from '../text';
import { CARD_SHADOW, useBox, useLife, Zone, type Position } from './shared';

export type PrecoPromoProps = { label?: string; de?: number; por?: number; nota?: string; position?: Position; from?: number; to?: number };

const brl = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PrecoPromo({ label = 'Consulta com especialista', de = 120, por = 59.9, nota = 'Valores ilustrativos', position = 'centro', from = 0, to }: PrecoPromoProps) {
  const frame = useCurrentFrame();
  const life = useLife(from, to);
  const { wide } = useBox();
  if (!life.on) return null;
  const pc = enter(frame, from, 16);
  const strike = ramp(frame, from + 20, from + 34, EASE.out);
  const dim = ramp(frame, from + 20, from + 40, EASE.out);
  const pn = enter(frame, from + 34, 20);
  const big = wide ? 190 : 176;
  return (
    <Zone position={position}>
      <div style={{ boxSizing: 'border-box', maxWidth: '100%', padding: '44px 64px 44px', borderRadius: 44, background: COLOR.white, boxShadow: CARD_SHADOW, opacity: pc * (1 - leave(frame, to)), transform: `translateY(${((1 - pc) * 28).toFixed(2)}px)` }}>
        <div style={bodyStyle(38, COLOR.ink600, 500)}>{label}</div>
        <div style={{ position: 'relative', display: 'inline-block', marginTop: 18, ...displayStyle(68), color: COLOR.ink500, opacity: 1 - dim * 0.15 }}>
          R$ {brl(de)}
          <div style={{ position: 'absolute', left: -6, top: '54%', height: 6, width: `calc(${(strike * 100).toFixed(1)}% + 12px)`, borderRadius: 3, background: COLOR.violet600 }} />
        </div>
        <div style={{ overflow: 'hidden', marginTop: 4, paddingBottom: big * 0.1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, transform: `translateY(${((1 - pn) * 110).toFixed(2)}%)`, opacity: pn }}>
            <span style={{ ...displayStyle(big * 0.34), color: COLOR.violet600 }}>R$</span>
            <span style={{ ...displayStyle(big), letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', ...GRADIENT_TEXT, display: 'inline-block', paddingBottom: big * 0.08 }}>{brl(por)}</span>
          </div>
        </div>
        {nota ? <div style={{ ...bodyStyle(24, COLOR.ink500), marginTop: 6 }}>{nota}</div> : null}
      </div>
    </Zone>
  );
}
