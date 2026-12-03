import { AbsoluteFill } from 'remotion';
import { Headline, Phone, SceneSeries, Scene, Screen, TRANSITIONS, phonePlace, seriesLength, transitionWindows, type TransitionId } from '..';

export const SCENE_FRAMES = 72;
export const PLACE = phonePlace(540, 950, 1.3);

function Beat({ screen, text, accent, t, first }: { screen: string; text: string; accent: string; t: number; first?: boolean }) {
  return (
    <Scene ground="tile">
      <Headline text={text} accent={accent} from={first ? 4 : t} to={first ? SCENE_FRAMES - t - 8 : undefined} />
      <Phone place={PLACE}>
        <Screen id={screen} />
      </Phone>
    </Scene>
  );
}

export const transitionFrames = (id: TransitionId) => seriesLength([SCENE_FRAMES, SCENE_FRAMES], TRANSITIONS[id].frames);
export const transitionMarkers = (id: TransitionId) =>
  transitionWindows([SCENE_FRAMES, SCENE_FRAMES], TRANSITIONS[id].frames).map((w) => ({ frame: w.from, to: w.to, label: TRANSITIONS[id].label, kind: 'transicao' as const }));

export function TransitionDemo({ id }: { id: TransitionId }) {
  const t = TRANSITIONS[id].frames;
  return (
    <AbsoluteFill>
      <SceneSeries
        transition={id}
        scenes={[
          { frames: SCENE_FRAMES, node: <Beat first t={t} screen="client-home--default" text="Busque a especialidade" accent="especialidade" /> },
          { frames: SCENE_FRAMES, node: <Beat t={t} screen="search-results--cardio" text="Compare os médicos" accent="médicos" /> },
        ]}
      />
    </AbsoluteFill>
  );
}
