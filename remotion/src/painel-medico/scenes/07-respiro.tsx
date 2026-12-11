import { FootageShot, Headline, Scene } from '@/kit';
import { footagePoint } from '../layout';
import { FOOTAGE, headlinesOf } from '../timeline';
import { GROUND, useFilm } from './shared';

const F = FOOTAGE.f2;

export function Respiro() {
  const film = useFilm();
  const push = { to: 1.03, point: footagePoint(film, [0.5, 0.42]), over: 84 };
  return (
    <Scene ground={GROUND.respiro}>
      <FootageShot
        src={F.mode === 'video' ? F.src : undefined}
        poster={F.poster}
        startFrom={F.startFrom}
        rate={F.rate}
        frame={film.footage.frame}
        window={film.footage.window}
        radius={film.footage.radius}
        push={push}
      />
      {headlinesOf('respiro').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
    </Scene>
  );
}
