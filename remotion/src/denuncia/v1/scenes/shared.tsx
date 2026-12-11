import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { COLOR, FONT, deskPlace, phonePlace } from '@/kit';
import { SCENES, headlinesOf, type SceneId } from '../timeline';

export const PHONE_AT = phonePlace(540, 950, 1.3);
export const DESK_AT = deskPlace(540, 950, 0.675);
export const FINGER_SIZE = 1;
export const CURSOR_SIZE = 1.7;

export const HANDOFF = {
  perfil: 'denuncia-canal--default',
  canal: 'denuncia-nova--inicio',
  anonima: 'denuncia-nova--titulo',
  'tipo-local': 'denuncia-nova--local-sem-data',
  provas: 'denuncia-detalhe--recebida',
  protocolo: 'denuncia-detalhe--recebida',
  caixa: 'denuncias-inbox--default',
  identidade: 'denuncias-detalhe--recebida',
  conversa: 'denuncias-detalhe--andamento-respondida-conversa',
  resposta: 'denuncia-detalhe--andamento',
  posicionamento: 'denuncias-detalhe--resolvida',
  resolvida: 'denuncia-detalhe--resolvida',
  'link-publico': 'canal-publico-movel--form',
  fim: 'canal-publico-movel--enviada',
} as const satisfies Record<SceneId, string>;

export function Stage({ children }: { children?: ReactNode }) {
  return <AbsoluteFill style={{ fontFamily: FONT.body, color: COLOR.ink900 }}>{children}</AbsoluteFill>;
}

export function Placeholder({ id }: { id: SceneId }) {
  const scene = SCENES.find((s) => s.id === id);
  const lines = headlinesOf(id).map((h) => h.text);
  return (
    <Stage>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', gap: 24, padding: 88, textAlign: 'center' }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 56, letterSpacing: '-0.035em' }}>
          {String(scene?.n ?? 0).padStart(2, '0')} · {id}
        </div>
        {lines.map((l) => (
          <div key={l} style={{ fontSize: 36, color: COLOR.ink600 }}>
            {l}
          </div>
        ))}
        <div style={{ fontSize: 28, color: COLOR.ink500 }}>{scene?.frames} f · fim em {HANDOFF[id]}</div>
      </AbsoluteFill>
    </Stage>
  );
}
