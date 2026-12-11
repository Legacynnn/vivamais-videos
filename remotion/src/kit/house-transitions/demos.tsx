import { AbsoluteFill } from 'remotion';
import { COLOR, Finger, Headline, Phone, Scene, SceneSeries, Screen, TRANSITIONS, center, phonePlace, pointOn, seriesLength, shotRect, transitionWindows, type TransitionId } from '..';
import { DeviceMorph } from './device-morph';

const PLACE = phonePlace(540, 950, 1.3);
const HOLD = 44;

export const houseSceneFrames = (id: TransitionId) => TRANSITIONS[id].frames + HOLD;
export const houseFrames = (id: TransitionId) => seriesLength([houseSceneFrames(id), houseSceneFrames(id)], TRANSITIONS[id].frames);
export const houseMarkers = (id: TransitionId) =>
  transitionWindows([houseSceneFrames(id), houseSceneFrames(id)], TRANSITIONS[id].frames).map((w) => ({ frame: w.from, to: w.to, label: TRANSITIONS[id].label, kind: 'transicao' as const }));

const searchPoint = () => {
  const c = center(shotRect('client-home--default', 'search'));
  return pointOn(PLACE, c.x, c.y);
};

type Pair = { a: { screen: string; text: string; accent: string }; b: { screen: string; text: string; accent: string }; options?: Record<string, unknown>; tap?: boolean };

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

function HouseDemo({ id, pair }: { id: TransitionId; pair: Pair }) {
  const t = TRANSITIONS[id].frames;
  const s = houseSceneFrames(id);
  return (
    <AbsoluteFill style={{ background: COLOR.tile }}>
      <SceneSeries
        transition={id}
        options={pair.options}
        scenes={[
          { frames: s, node: <Beat first tap={pair.tap} t={t} s={s} {...pair.a} /> },
          { frames: s, node: <Beat t={t} s={s} {...pair.b} /> },
        ]}
      />
    </AbsoluteFill>
  );
}

const PAIRS: Record<string, Pair> = {
  plusMask: {
    a: { screen: 'client-home--default', text: 'Pergunte à Super IA', accent: 'Super IA' },
    b: { screen: 'ai-chat--answer', text: 'Receba a resposta', accent: 'resposta' },
    options: { point: [0.5, 0.52] },
  },
  tapIris: {
    a: { screen: 'client-home--default', text: 'Busque a especialidade', accent: 'especialidade' },
    b: { screen: 'search-results--cardio', text: 'Compare os médicos', accent: 'médicos' },
    options: { point: [searchPoint().x / 1080, searchPoint().y / 1920] },
    tap: true,
  },
  sheetRise: {
    a: { screen: 'search-results--cardio', text: 'Compare os médicos', accent: 'médicos' },
    b: { screen: 'doctor-profile--default', text: 'Veja o perfil completo', accent: 'perfil' },
  },
  cardHandoff: {
    a: { screen: 'doctor-profile--default', text: 'Escolha o dia', accent: 'dia' },
    b: { screen: 'doctor-profile--slot', text: 'Escolha o horário', accent: 'horário' },
  },
  nudgeSlide: {
    a: { screen: 'anamnese-fill--symptom', text: 'Conte o sintoma', accent: 'sintoma' },
    b: { screen: 'anamnese-fill--since', text: 'Diga desde quando', accent: 'quando' },
  },
  diveIn: {
    a: { screen: 'client-home--default', text: 'Entre nas especialidades', accent: 'especialidades' },
    b: { screen: 'client-home-specialties--default', text: 'Escolha a especialidade', accent: 'especialidade' },
    options: { point: [0.5, 0.3] },
  },
  gradientSweep: {
    a: { screen: 'doctor-dashboard--default', text: 'Veja o painel do dia', accent: 'painel' },
    b: { screen: 'doctor-patients--default', text: 'Abra a lista de pacientes', accent: 'pacientes' },
  },
};

export const DemoPlusMask = () => <HouseDemo id="plusMask" pair={PAIRS.plusMask} />;
export const DemoTapIris = () => <HouseDemo id="tapIris" pair={PAIRS.tapIris} />;
export const DemoSheetRise = () => <HouseDemo id="sheetRise" pair={PAIRS.sheetRise} />;
export const DemoCardHandoff = () => <HouseDemo id="cardHandoff" pair={PAIRS.cardHandoff} />;
export const DemoNudgeSlide = () => <HouseDemo id="nudgeSlide" pair={PAIRS.nudgeSlide} />;
export const DemoDiveIn = () => <HouseDemo id="diveIn" pair={PAIRS.diveIn} />;
export const DemoGradientSweep = () => <HouseDemo id="gradientSweep" pair={PAIRS.gradientSweep} />;

export const MORPH_FROM = 34;
export const MORPH_DURATION = 38;
export const MORPH_FRAMES = 120;

export function DemoDeviceMorph() {
  return (
    <Scene ground="tile">
      <Headline text="Agenda no celular" accent="celular" from={4} to={MORPH_FROM - 12} />
      <Headline text="Gestão no computador" accent="computador" from={MORPH_FROM + MORPH_DURATION - 6} />
      <DeviceMorph phoneScreen="doctor-agenda--list" deskScreen="agendamentos--medicos" from={MORPH_FROM} duration={MORPH_DURATION} />
    </Scene>
  );
}
