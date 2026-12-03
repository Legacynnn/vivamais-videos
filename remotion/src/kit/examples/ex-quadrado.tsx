import { Finger, Headline, PageSwap, Phone, Scene, center, phonePlace, pointOn, shotRect } from '..';

export const QUADRADO_FRAMES = 240;
const PLACE = phonePlace(540, 790, 1.1);
const AT = 100;

export function ExQuadrado() {
  const c = center(shotRect('client-home--default', 'search'));
  return (
    <Scene ground="mesh">
      <Headline text="Busque a especialidade" accent="especialidade" from={4} to={104} />
      <Headline text="Veja os médicos disponíveis" accent="médicos" from={124} />
      <Phone place={PLACE}>
        <PageSwap from="client-home--default" to="search-results--cardio" at={AT} />
      </Phone>
      <Finger T={AT - 2} at={pointOn(PLACE, c.x, c.y)} size={0.9} />
    </Scene>
  );
}
