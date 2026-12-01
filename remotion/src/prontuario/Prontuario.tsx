import { linearTiming, TransitionSeries } from '@remotion/transitions';
import type { ComponentType } from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from 'remotion';
import { whipPan } from '@/components/remocn/whip-pan';
import { FilmOffset } from '../jornada/kit/film';
import { Ground, StageContext, type Stage } from '../jornada/kit/Frame';
import { HeadlineLane } from './Headline';
import { PhoneA } from './scenes/PhoneA';
import { PhoneB } from './scenes/PhoneB';
import { Web } from './scenes/Web';
import { GROUND_TILE, H, MUSIC, SEAM_T, SHOTS, STAGE_RECT, TOTAL, W, type ShotId } from './timeline';

export const PRONTUARIO_FRAMES = TOTAL;

const STAGE: Stage = { w: W, h: H, safe: STAGE_RECT };

const SCENES: Record<ShotId, ComponentType> = { 'phone-a': PhoneA, web: Web, 'phone-b': PhoneB };

const whip = whipPan({ direction: 'left', blur: 8 });

export function Prontuario({ only }: { only?: ShotId }) {
  return (
    <Ground background={GROUND_TILE}>
      <StageContext.Provider value={STAGE}>
        <AbsoluteFill>
          <TransitionSeries>
            {SHOTS.flatMap((shot, index) => {
              const lead = index > 0 ? SEAM_T : 0;
              const Scene = SCENES[shot.id];
              return [
                ...(index > 0 ? [<TransitionSeries.Transition key={`seam-${shot.id}`} timing={linearTiming({ durationInFrames: SEAM_T })} presentation={whip} />] : []),
                <TransitionSeries.Sequence key={shot.id} durationInFrames={shot.to - shot.from + lead} name={shot.id}>
                  <FilmOffset.Provider value={shot.from - lead}>
                    <AbsoluteFill>
                      <Sequence width={W} height={H} name="Stage">
                        {only && only !== shot.id ? null : <Scene />}
                      </Sequence>
                    </AbsoluteFill>
                  </FilmOffset.Provider>
                </TransitionSeries.Sequence>,
              ];
            })}
          </TransitionSeries>
        </AbsoluteFill>
        <HeadlineLane />
        <Audio
          src={staticFile(MUSIC.src)}
          volume={(f) => interpolate(f, [0, MUSIC.fadeIn, TOTAL - MUSIC.fadeOut, TOTAL], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        />
      </StageContext.Provider>
    </Ground>
  );
}
