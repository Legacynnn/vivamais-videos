import type { ComponentType, ReactNode } from 'react';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { AbsoluteFill, Easing } from 'remotion';
import { BrandFonts, Ground, TRANSITIONS } from '@/kit';
import { Perfil } from './scenes/01-perfil';
import { Canal } from './scenes/02-canal';
import { Anonima } from './scenes/03-anonima';
import { TipoLocal } from './scenes/04-tipo-local';
import { Provas } from './scenes/05-provas';
import { Protocolo } from './scenes/06-protocolo';
import { Caixa } from './scenes/07-caixa';
import { Identidade } from './scenes/08-identidade';
import { Conversa } from './scenes/09-conversa';
import { Resposta } from './scenes/10-resposta';
import { Posicionamento } from './scenes/11-posicionamento';
import { Resolvida } from './scenes/12-resolvida';
import { LinkPublico } from './scenes/13-link-publico';
import { Fim } from './scenes/14-fim';
import { SCENES, TOTAL, type SceneId } from './timeline';

export const DENUNCIA_FRAMES = TOTAL;

const COMPONENTS: Record<SceneId, ComponentType> = {
  perfil: Perfil,
  canal: Canal,
  anonima: Anonima,
  'tipo-local': TipoLocal,
  provas: Provas,
  protocolo: Protocolo,
  caixa: Caixa,
  identidade: Identidade,
  conversa: Conversa,
  resposta: Resposta,
  posicionamento: Posicionamento,
  resolvida: Resolvida,
  'link-publico': LinkPublico,
  fim: Fim,
};

export function Denuncia({ only }: { only?: SceneId }) {
  const items: ReactNode[] = [];
  SCENES.forEach((s, i) => {
    const Scene = COMPONENTS[s.id];
    items.push(
      <TransitionSeries.Sequence key={s.id} durationInFrames={s.frames} name={`${s.n} · ${s.id}`}>
        {only && only !== s.id ? null : <Scene />}
      </TransitionSeries.Sequence>,
    );
    if (i === SCENES.length - 1 || s.out.kind === 'splice') return;
    const spec = TRANSITIONS[s.out.kind];
    items.push(
      <TransitionSeries.Transition
        key={`${s.id}-out`}
        presentation={spec.make(s.out.options)}
        timing={linearTiming({ durationInFrames: spec.frames, easing: Easing.linear })}
      />,
    );
  });
  return (
    <AbsoluteFill>
      <BrandFonts />
      <Ground id="mesh" />
      <TransitionSeries>{items}</TransitionSeries>
    </AbsoluteFill>
  );
}
