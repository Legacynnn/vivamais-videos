import { Headline, Phone, Scene, Screen, phonePlace } from '..';

export const CELULAR_FRAMES = 90;
export const PHONE_9_16 = phonePlace(540, 950, 1.3);

export function TelasCelular() {
  return (
    <Scene ground="tile">
      <Headline text="Abra o app e busque" accent="busque" from={4} />
      <Phone place={PHONE_9_16}>
        <Screen id="client-home--default" />
      </Phone>
    </Scene>
  );
}
