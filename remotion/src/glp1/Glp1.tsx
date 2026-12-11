import type { ComponentType, ReactNode } from 'react';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { AbsoluteFill, Audio, Easing, staticFile, useVideoConfig } from 'remotion';
import { BrandFonts, COLOR, TRANSITIONS } from '@/kit';
import { formatOf } from './layout';
import { Gancho } from './scenes/01-gancho';
import { Planos } from './scenes/02-planos';
import { Medicos } from './scenes/03-medicos';
import { Perguntas } from './scenes/04-perguntas';
import { Perfil } from './scenes/05-perfil';
import { Farmacia } from './scenes/06-farmacia';
import { Cuidado } from './scenes/07-cuidado';
import { Fim } from './scenes/08-fim';
import { Moldura } from './scenes/shared';
import { MUSIC, SCENES, TOTAL, seamOptions, type SceneId } from './timeline';

export const GLP1_FRAMES = TOTAL;

const COMPONENTS: Record<SceneId, ComponentType> = {
  gancho: Gancho,
  planos: Planos,
  medicos: Medicos,
  perguntas: Perguntas,
  perfil: Perfil,
  farmacia: Farmacia,
  cuidado: Cuidado,
  fim: Fim,
};

export function Glp1({ only }: { only?: SceneId }) {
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
      <Moldura />
      {MUSIC.pick ? <Audio src={staticFile(`${MUSIC.dir}/${MUSIC.pick}.wav`)} volume={MUSIC.volume} /> : null}
    </AbsoluteFill>
  );
}
