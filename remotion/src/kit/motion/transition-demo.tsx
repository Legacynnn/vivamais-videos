import { AbsoluteFill } from 'remotion';
import { COLOR, Finger, Headline, Phone, Scene, SceneSeries, Screen, TRANSITIONS, center, phonePlace, pointOn, seriesLength, shotRect, transitionWindows, type TransitionId } from '..';

const PLACE = phonePlace(540, 950, 1.3);
const HOLD = 40;

export const sceneFrames = (id: TransitionId) => TRANSITIONS[id].frames + HOLD;
export const demoFrames = (id: TransitionId) => seriesLength([sceneFrames(id), sceneFrames(id)], TRANSITIONS[id].frames);
export const demoMarkers = (id: TransitionId) =>
  transitionWindows([sceneFrames(id), sceneFrames(id)], TRANSITIONS[id].frames).map((w) => ({ frame: w.from, to: w.to, label: TRANSITIONS[id].label, kind: 'transicao' as const }));

export const searchPoint = () => {
  const c = center(shotRect('client-home--default', 'search'));
  return pointOn(PLACE, c.x, c.y);
};

function Beat({ screen, text, accent, t, s, first, tap }: { screen: string; text: string; accent: string; t: number; s: number; first?: boolean; tap?: boolean }) {
  return (
    <Scene ground="tile">
      <Headline text={text} accent={accent} from={first ? 4 : t} to={first ? s - t - 8 : undefined} />
      <Phone place={PLACE}>
        <Screen id={screen} />
      </Phone>
      {tap ? <Finger T={s - t - 2} at={searchPoint()} /> : null}
    </Scene>
  );
}

export function MotionTransition({ id, tap = false }: { id: TransitionId; tap?: boolean }) {
  const t = TRANSITIONS[id].frames;
  const s = sceneFrames(id);
  return (
    <AbsoluteFill style={{ background: COLOR.tile }}>
      <SceneSeries
        transition={id}
        options={tap ? { point: [searchPoint().x / 1080, searchPoint().y / 1920], buttonRadius: 0.05 } : undefined}
        scenes={[
          { frames: s, node: <Beat first tap={tap} t={t} s={s} screen="client-home--default" text="Busque a especialidade" accent="especialidade" /> },
          { frames: s, node: <Beat t={t} s={s} screen="search-results--cardio" text="Compare os médicos" accent="médicos" /> },
        ]}
      />
    </AbsoluteFill>
  );
}

export const TransPush = () => <MotionTransition id="pushThrough" />;
export const TransZoom = () => <MotionTransition id="zoomBlur" />;
export const TransWhip = () => <MotionTransition id="whipPan" />;
export const TransFocus = () => <MotionTransition id="focusPull" />;
export const TransLens = () => <MotionTransition id="lensZoom" />;
export const TransWarp = () => <MotionTransition id="pressWarpDive" tap />;
export const TransBurn = () => <MotionTransition id="lightBurn" />;
export const TransSlab = () => <MotionTransition id="hotSlab" />;
