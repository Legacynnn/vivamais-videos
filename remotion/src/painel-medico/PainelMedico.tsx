import type { ComponentType, ReactNode } from 'react';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { AbsoluteFill, Audio, Easing, staticFile, useVideoConfig } from 'remotion';
import { BrandFonts, COLOR, Headline, TRANSITIONS } from '@/kit';
import { formatOf } from './layout';
import { Gancho } from './scenes/01-gancho';
import { Painel } from './scenes/02-painel';
import { IaAgenda } from './scenes/03-ia-agenda';
import { Chega } from './scenes/04-chega';
import { Paciente } from './scenes/05-paciente';
import { Prontuario } from './scenes/06-prontuario';
import { Respiro } from './scenes/07-respiro';
import { Fim } from './scenes/08-fim';
import { HOOK, MUSIC, SCENES, TOTAL, seamOptions, type SceneId } from './timeline';

export const PAINEL_MEDICO_FRAMES = TOTAL;

const COMPONENTS: Record<SceneId, ComponentType> = {
  gancho: Gancho,
  painel: Painel,
  'ia-agenda': IaAgenda,
  chega: Chega,
  paciente: Paciente,
  prontuario: Prontuario,
  respiro: Respiro,
  fim: Fim,
};

export function PainelMedico({ only }: { only?: SceneId }) {
  const { width, height } = useVideoConfig();
  const format = formatOf(width, height);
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
        presentation={spec.make(seamOptions(s.out, format))}
        timing={linearTiming({ durationInFrames: spec.frames, easing: Easing.linear })}
      />,
    );
  });
  return (
    <AbsoluteFill style={{ background: COLOR.tile }}>
      <BrandFonts />
      <TransitionSeries>{items}</TransitionSeries>
      {only && only !== 'gancho' && only !== 'painel' ? null : <Headline text={HOOK.text} accent={HOOK.accent} from={HOOK.from} to={HOOK.to} />}
      {MUSIC.pick ? <Audio src={staticFile(`${MUSIC.dir}/${MUSIC.pick}.wav`)} volume={MUSIC.volume} /> : null}
    </AbsoluteFill>
  );
}
