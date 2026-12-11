import { Finger, GlassSheen, Headline, Phone, Scene, StateSwap, center, pointOn, shotRect } from '@/kit';
import { HEADLINES, QUIZ } from '../timeline';
import { GROUND, useFilm } from './shared';

const LINE = HEADLINES.find((h) => h.scene === 'perguntas');

export function Perguntas() {
  const film = useFilm();
  const c = center(shotRect(QUIZ.screen, QUIZ.target));
  return (
    <Scene ground={GROUND.perguntas}>
      {LINE ? <Headline text={LINE.text} accent={LINE.accent} from={LINE.from} to={LINE.to} /> : null}
      <Phone place={film.phone}>
        <StateSwap a={QUIZ.screen} b={QUIZ.picked} at={QUIZ.tapAt} />
      </Phone>
      <GlassSheen place={film.phone} at={36} />
      <Finger T={QUIZ.tapAt} at={pointOn(film.phone, c.x, c.y)} size={film.finger} />
    </Scene>
  );
}
