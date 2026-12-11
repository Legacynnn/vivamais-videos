import type { ComponentType, ReactNode } from 'react';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { AbsoluteFill, Easing } from 'remotion';
import { BrandFonts, GroundTrack, TRANSITIONS } from '@/kit';
import { Abertura } from './scenes/01-abertura';
import { Perfil } from './scenes/02-perfil';
import { Canal } from './scenes/03-canal';
import { Anonima } from './scenes/04-anonima';
import { TipoLocal } from './scenes/05-tipo-local';
import { Gravar } from './scenes/06-gravar';
import { Galeria } from './scenes/07-galeria';
import { Enviar } from './scenes/08-enviar';
import { Caixa } from './scenes/09-caixa';
import { Identidade } from './scenes/10-identidade';
import { Conversa } from './scenes/11-conversa';
import { Resposta } from './scenes/12-resposta';
import { Posicionamento } from './scenes/13-posicionamento';
import { Resolvida } from './scenes/14-resolvida';
import { LinkPublico } from './scenes/15-link-publico';
import { Fim } from './scenes/16-fim';
import { GROUND_STEPS, SCENES, TOTAL, seamFrames, type SceneId } from './timeline';

export const DENUNCIA_FRAMES = TOTAL;

const COMPONENTS: Record<SceneId, ComponentType> = {
  abertura: Abertura,
  perfil: Perfil,
  canal: Canal,
  anonima: Anonima,
  'tipo-local': TipoLocal,
  gravar: Gravar,
  galeria: Galeria,
  enviar: Enviar,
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
        timing={linearTiming({ durationInFrames: seamFrames(s.out), easing: Easing.linear })}
      />,
    );
  });
  return (
    <AbsoluteFill>
      <BrandFonts />
      <GroundTrack steps={GROUND_STEPS} />
      <TransitionSeries>{items}</TransitionSeries>
    </AbsoluteFill>
  );
}
