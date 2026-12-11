import { useCurrentFrame } from 'remotion';
import { bodyStyle, enter, leave } from '../motion/shared';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD_SHADOW, useLife, Zone, type Position } from './shared';

export type ListaBeneficiosProps = { items?: readonly string[]; position?: Position; from?: number; to?: number };

export function ListaBeneficios({ items = ['Sem fila, sem sair de casa', 'Receita digital no app', 'Consulta com especialista'], position = 'centro', from = 0, to }: ListaBeneficiosProps) {
  const frame = useCurrentFrame();
  const life = useLife(from, to);
  if (!life.on) return null;
  const pc = enter(frame, from, 16);
  return (
    <Zone position={position}>
      <div style={{ boxSizing: 'border-box', maxWidth: '100%', padding: '44px 56px 44px 48px', borderRadius: 44, background: COLOR.white, boxShadow: CARD_SHADOW, opacity: pc * (1 - leave(frame, to)), transform: `translateY(${((1 - pc) * 28).toFixed(2)}px)`, display: 'flex', flexDirection: 'column', gap: 30 }}>
        {items.map((item, i) => {
          const t = from + 14 + i * 22;
          const fill = ramp(frame, t, t + 8, EASE.out);
          const draw = ramp(frame, t + 3, t + 14, EASE.out);
          const tx = enter(frame, t, 14);
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
              <div style={{ position: 'relative', width: 60, height: 60, flexShrink: 0, borderRadius: 30, boxSizing: 'border-box', border: `3px solid ${COLOR.ink200}`, background: COLOR.white }}>
                <div style={{ position: 'absolute', inset: -3, borderRadius: 30, background: COLOR.violet600, opacity: fill, transform: `scale(${(0.9 + fill * 0.1).toFixed(3)})` }} />
                <svg viewBox="0 0 24 24" style={{ position: 'absolute', width: 54, height: 54, left: 0, top: 0 }}>
                  <path d="M6.5 12.5l3.8 3.8 7.2-8.6" fill="none" stroke={COLOR.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - draw)} />
                </svg>
              </div>
              <div style={{ ...bodyStyle(46, COLOR.ink900, 500), whiteSpace: 'nowrap', opacity: 0.35 + tx * 0.65, transform: `translateX(${((1 - tx) * 14).toFixed(2)}px)` }}>{item}</div>
            </div>
          );
        })}
      </div>
    </Zone>
  );
}
