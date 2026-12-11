import { AbsoluteFill } from 'remotion';
import { Defocus, Headline, Phone, Pop, Scene, Screen, shotRect } from '@/kit';
import { PROFILE, headlinesOf } from '../timeline';
import { GROUND, useFilm } from './shared';

export function Perfil() {
  const film = useFilm();
  const head = headlinesOf('perfil')[0];
  const { rect, from, to, scale } = PROFILE.pop;
  const raw = shotRect(PROFILE.screen, rect);
  const area = { ...raw, x: raw.x - 14, y: raw.y - 12, w: raw.w + 28, h: raw.h + 24 };
  return (
    <Scene ground={GROUND.perfil}>
      <AbsoluteFill>
        <Defocus from={from} to={to}>
          <Phone place={film.phone}>
            <Screen id={PROFILE.screen} />
          </Phone>
        </Defocus>
        <Pop place={film.phone} shot={PROFILE.screen} rect={area} from={from} to={to} scale={scale} />
        <Headline text={head.text} accent={head.accent} from={head.from} to={head.to} />
      </AbsoluteFill>
    </Scene>
  );
}
