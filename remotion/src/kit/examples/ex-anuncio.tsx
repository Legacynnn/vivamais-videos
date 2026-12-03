import { Finger, Headline, PageSwap, Phone, Pop, Scene, SceneSeries, TRANSITIONS, center, phonePlace, pointOn, seriesLength, shotRect, transitionWindows } from '..';
import { Screen } from '..';

const PLACE = phonePlace(540, 950, 1.3);
const A = 150;
const B = 160;
const T = TRANSITIONS.zoomBlur.frames;

export const ANUNCIO_FRAMES = seriesLength([A, B], T);
export const ANUNCIO_MARKERS = [
  { frame: 0, to: A, label: 'Busca', kind: 'cena' as const },
  ...transitionWindows([A, B], T).map((w) => ({ frame: w.from, to: w.to, label: 'Zoom-blur', kind: 'transicao' as const })),
  { frame: A - T, to: A + B - T, label: 'Médico', kind: 'cena' as const },
];

function Busca() {
  const c = center(shotRect('client-home--default', 'search'));
  return (
    <Scene ground="tile">
      <Headline text="Busque a especialidade" accent="especialidade" from={4} to={A - T - 8} />
      <Phone place={PLACE}>
        <PageSwap from="client-home--default" to="search-results--cardio" at={96} />
      </Phone>
      <Finger T={94} at={pointOn(PLACE, c.x, c.y)} />
    </Scene>
  );
}

function Medico() {
  const r = shotRect('search-results--cardio-filtered', 'rafael');
  const c = center(r);
  return (
    <Scene ground="tile">
      <Headline text="Escolha o médico" accent="médico" from={T} />
      <Phone place={PLACE}>
        <Screen id="search-results--cardio-filtered" />
      </Phone>
      <Pop place={PLACE} shot="search-results--cardio-filtered" rect={r} from={56} to={124} scale={1.5} side="below" radius={16} />
      <Finger T={52} at={pointOn(PLACE, c.x, c.y)} />
    </Scene>
  );
}

export function ExAnuncio() {
  return (
    <SceneSeries
      transition="zoomBlur"
      scenes={[
        { frames: A, node: <Busca /> },
        { frames: B, node: <Medico /> },
      ]}
    />
  );
}
