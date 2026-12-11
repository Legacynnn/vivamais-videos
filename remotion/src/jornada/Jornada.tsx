import { linearTiming, TransitionSeries } from '@remotion/transitions';
import type { ComponentType } from 'react';
import { AbsoluteFill } from 'remotion';
import { FilmOffset, useFilmFrame } from './kit/film';
import { Ground, StageBox } from './kit/Frame';
import { seamPresentation } from './kit/seams';
import { ROOM_SPLIT, SEAMS, SHOTS, TOTAL, type SceneName, type ShotProps } from './kit/timeline';
import { Agenda } from './scenes/Agenda';
import { Celular } from './scenes/Celular';
import { Inicio } from './scenes/Inicio';
import { Pos } from './scenes/Pos';
import { PreConsulta } from './scenes/PreConsulta';
import { SalaA } from './scenes/SalaA';
import { SalaB } from './scenes/SalaB';

export const JORNADA_FRAMES = TOTAL;

function Sala(props: ShotProps) {
  return useFilmFrame() < ROOM_SPLIT ? <SalaA {...props} /> : <SalaB {...props} />;
}

const SCENES: Record<SceneName, ComponentType<ShotProps>> = { Inicio, Agenda, PreConsulta, Celular, Sala, Pos };

export function Jornada({ only, background }: { only?: SceneName | 'none'; background?: string }) {
  return (
    <Ground background={background}>
      <AbsoluteFill>
        <TransitionSeries>
          {SHOTS.flatMap((shot, index) => {
            const seam = index > 0 ? SEAMS[index - 1] : null;
            const lead = seam?.T ?? 0;
            const Scene = SCENES[shot.scene];
            return [
              ...(seam ? [<TransitionSeries.Transition key={`seam-${seam.id}`} timing={linearTiming({ durationInFrames: seam.T })} presentation={seamPresentation(seam)} />] : []),
              <TransitionSeries.Sequence key={shot.id} durationInFrames={shot.to - shot.from + lead} name={shot.id}>
                <FilmOffset.Provider value={shot.from - lead}>
                  <StageBox>{only && only !== shot.scene ? null : <Scene shot={shot.id} />}</StageBox>
                </FilmOffset.Provider>
              </TransitionSeries.Sequence>,
            ];
          })}
        </TransitionSeries>
      </AbsoluteFill>
    </Ground>
  );
}
