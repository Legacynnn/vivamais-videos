import { Finger, Headline, Phone, Pop, Scene, Screen, center, pointOn, shotRect } from '..';
import { PHONE_9_16 } from './telas-celular';

export const POP_FRAMES = 110;

export function MovPop() {
  const r = shotRect('client-home--helena', 'painel');
  const c = center(r);
  return (
    <Scene ground="tile">
      <Headline text="Seu plano mostra os detalhes" accent="detalhes" from={4} />
      <Phone place={PHONE_9_16}>
        <Screen id="client-home--helena" />
      </Phone>
      <Pop place={PHONE_9_16} shot="client-home--helena" rect={r} from={30} to={80} scale={1.5} side="above" radius={20} />
      <Finger T={26} at={pointOn(PHONE_9_16, c.x, c.y)} />
    </Scene>
  );
}
