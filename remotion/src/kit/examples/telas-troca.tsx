import { Finger, Headline, PageSwap, Phone, Scene, center, pointOn, shotRect } from '..';
import { PHONE_9_16 } from './telas-celular';

export const TROCA_FRAMES = 100;
export const TROCA_AT = 48;

export function TelasTroca() {
  const c = center(shotRect('client-home--default', 'search'));
  return (
    <Scene ground="tile">
      <Headline text="Toque e a lista abre" accent="lista" from={4} />
      <Phone place={PHONE_9_16}>
        <PageSwap from="client-home--default" to="search-results--cardio" at={TROCA_AT} />
      </Phone>
      <Finger T={TROCA_AT - 2} at={pointOn(PHONE_9_16, c.x, c.y)} />
    </Scene>
  );
}
