import { Camera, Cursor, Desktop, Headline, PANES, PANE_RADIUS, Pop, Scene, SceneSeries, Screen, TRANSITIONS, center, deskPlace, pointOn, seriesLength, toCanvas, transitionWindows, type CameraKey } from '..';

const PLACE = deskPlace(960, 622, 0.88);
const A = 240;
const B = 130;
const T = TRANSITIONS.zoomBlur.frames;

export const TUTORIAL_FRAMES = seriesLength([A, B], T);
export const TUTORIAL_MARKERS = [
  { frame: 0, to: A, label: 'Agendar', kind: 'cena' as const },
  { frame: 40, to: 60, label: 'Câmera no painel', kind: 'texto' as const },
  ...transitionWindows([A, B], T).map((w) => ({ frame: w.from, to: w.to, label: 'Zoom-blur', kind: 'transicao' as const })),
  { frame: A - T, to: A + B - T, label: 'Painel', kind: 'cena' as const },
];

const agenda = PANES['agendamentos--medicos'];
const RADIUS = PANE_RADIUS * PLACE.k;
const KEYS_A: CameraKey[] = [{ at: 0 }, { at: 40, focus: toCanvas(agenda.lista, PLACE), radius: RADIUS }, { at: 136 }];
const KEYS_B: CameraKey[] = [{ at: 0 }, { at: 70, focus: toCanvas(PANES['painel-empresa--default'].chart, PLACE), radius: RADIUS }];

function Agendar() {
  const busca = pointOn(PLACE, center(agenda.busca).x, center(agenda.busca).y);
  const hora = pointOn(PLACE, center(agenda.horario).x, center(agenda.horario).y);
  return (
    <Scene ground="tile">
      <Camera
        keys={KEYS_A}
        overlay={
          <Cursor
            path={[
              { t: 14, x: 1700, y: 960 },
              { t: 34, x: busca.x, y: busca.y, hold: 6 },
              { t: 100, x: hora.x, y: hora.y, hold: 8 },
            ]}
            clicks={[104]}
          />
        }
      >
        <Desktop place={PLACE}>
          <Screen id="agendamentos--medicos" />
        </Desktop>
      </Camera>
      <Headline text="Escolha o horário do médico" accent="horário" from={4} to={34} />
      <Headline text="Confirme com um clique" accent="clique" from={166} to={A - T - 8} />
      <Pop place={PLACE} shot="agendamentos--medicos" rect={agenda.horario} from={170} to={204} scale={4.5} side="below" radius={10} />
    </Scene>
  );
}

function Painel() {
  return (
    <Scene ground="tile">
      <Camera keys={KEYS_B}>
        <Desktop place={PLACE}>
          <Screen id="painel-empresa--default" />
        </Desktop>
      </Camera>
      <Headline text="Acompanhe o uso no painel" accent="painel" from={T} to={64} />
    </Scene>
  );
}

export function ExTutorial() {
  return (
    <SceneSeries
      transition="zoomBlur"
      scenes={[
        { frames: A, node: <Agendar /> },
        { frames: B, node: <Painel /> },
      ]}
    />
  );
}
