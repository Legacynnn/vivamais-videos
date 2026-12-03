import { ContainerTransform, Finger, Headline, Phone, Scene, center, pointOn, shotRect } from '..';
import { PHONE_9_16 } from './telas-celular';

export const CARD_FRAMES = 100;
export const CARD_AT = 44;

export function TelasCard() {
  const r = shotRect('search-results--clinica', 'row');
  const c = center(r);
  return (
    <Scene ground="tile">
      <Headline text="O card vira o perfil" accent="perfil" from={4} />
      <Phone place={PHONE_9_16}>
        <ContainerTransform from="search-results--clinica" to="doctor-profile--default" rect={r} at={CARD_AT} />
      </Phone>
      <Finger T={CARD_AT - 2} at={pointOn(PHONE_9_16, c.x, c.y)} />
    </Scene>
  );
}
