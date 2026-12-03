import { Finger, Headline, Phone, Scene, Screen, center, pointOn, shotRect } from '..';
import { PHONE_9_16 } from './telas-celular';

export const DEDO_FRAMES = 90;

export function MovDedo() {
  const c = center(shotRect('client-home--default', 'search'));
  return (
    <Scene ground="tile">
      <Headline text="Toque na busca" accent="busca" from={4} />
      <Phone place={PHONE_9_16}>
        <Screen id="client-home--default" />
      </Phone>
      <Finger T={50} at={pointOn(PHONE_9_16, c.x, c.y)} />
    </Scene>
  );
}
