import { AvatarRow, EASE, FORMATS, Headline, HubDiagram, Pill, Scene, lerp, ramp } from '@/kit';
import { useCurrentFrame } from 'remotion';
import { hubSpots } from '../layout';
import { HUB, PEOPLE, ROW, headlinesOf } from '../timeline';
import { GROUND, useFilm } from './shared';

const CLEAR = { from: 98, to: 108 };

export function Medicos() {
  const frame = useCurrentFrame();
  const film = useFilm();
  const spots = hubSpots(film);
  const [first, second] = headlinesOf('medicos');
  const headY = FORMATS[film.id].headline.y;
  const edge = lerp(0, spots.left.x + film.hub.node / 2 + 4, ramp(frame, CLEAR.from, CLEAR.to, EASE.in));

  return (
    <Scene ground={GROUND.medicos}>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${edge.toFixed(1)}px)` }}>
        <HubDiagram
          centre={spots.centre}
          reach={film.hub.reach}
          tile={film.hub.tile}
          node={film.hub.node}
          tileAt={HUB.tileAt}
          intro={HUB.intro}
          introScale={HUB.introScale}
          left={{ label: HUB.left.label, at: HUB.left.at, slot: true }}
          right={{ label: HUB.right.label, at: HUB.right.at, photo: 'people/glp1/paciente.jpg' }}
          to={HUB.to}
          exit="right"
        />
      </div>
      <AvatarRow people={PEOPLE.doctors} stackAt={spots.left} from={ROW.from} openAt={ROW.openAt} y={film.doctors.y} card={film.doctors.card} drift={ROW.drift} to={ROW.to} />
      <Headline text={first.text} accent={first.accent} from={first.from} to={first.to} y={headY} />
      <Headline text={second.text} accent={second.accent} from={second.from} to={second.to} y={headY} />
      <Pill text={ROW.chip.text} tone="soft" align="center" from={ROW.chip.from} to={ROW.chip.to} y={film.doctors.y + film.doctors.card.h / 2 + 96} size={40} />
    </Scene>
  );
}
