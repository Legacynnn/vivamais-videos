import { Img, staticFile, useCurrentFrame } from 'remotion';
import { bodyStyle, enter, leave } from '../motion/shared';
import { COLOR, FONT } from '../tokens';
import { CARD_SHADOW, useBox, useLife, Zone, type Position } from './shared';

export type CitacaoPacienteProps = { quote?: string; name?: string; role?: string; photo?: string; position?: Position; from?: number; to?: number };

export function CitacaoPaciente({ quote = 'Falei com a médica em minutos, sem sair do sofá.', name = 'Ana Beatriz', role = 'Paciente', photo = 'people/ana.jpg', position = 'base', from = 0, to }: CitacaoPacienteProps) {
  const frame = useCurrentFrame();
  const life = useLife(from, to);
  const { maxW, wide } = useBox();
  if (!life.on) return null;
  const pc = enter(frame, from, 18);
  const pq = enter(frame, from + 8, 20);
  const pa = enter(frame, from + 22, 16);
  return (
    <Zone position={position}>
      <div style={{ boxSizing: 'border-box', width: wide ? 1100 : maxW, maxWidth: '100%', padding: '36px 52px 44px', borderRadius: 44, background: COLOR.white, boxShadow: CARD_SHADOW, opacity: pc * (1 - leave(frame, to)), transform: `translateY(${((1 - pc) * 32).toFixed(2)}px)` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 150, lineHeight: 0.9, height: 72, color: COLOR.violet300 }}>“</div>
        <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: wide ? 56 : 52, lineHeight: 1.2, letterSpacing: '-0.025em', color: COLOR.ink900, opacity: pq, transform: `translateY(${((1 - pq) * 28).toFixed(2)}px)` }}>{quote}</div>
        <div style={{ marginTop: 36, display: 'flex', alignItems: 'center', gap: 24, opacity: pa, transform: `translateY(${((1 - pa) * 14).toFixed(2)}px)` }}>
          <Img src={staticFile(photo)} style={{ width: 88, height: 88, borderRadius: 44, objectFit: 'cover' }} />
          <div>
            <div style={bodyStyle(34, COLOR.ink900, 500)}>{name}</div>
            <div style={bodyStyle(28, COLOR.ink500)}>{role}</div>
          </div>
        </div>
      </div>
    </Zone>
  );
}
