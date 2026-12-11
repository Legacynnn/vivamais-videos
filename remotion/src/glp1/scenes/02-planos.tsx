import { FORMATS, Headline, PlanRow, Scene } from '@/kit';
import { PLANS, headlinesOf } from '../timeline';
import { GROUND, useFilm } from './shared';

export function Planos() {
  const film = useFilm();
  const line = headlinesOf('planos')[0];
  return (
    <Scene ground={GROUND.planos}>
      <PlanRow plans={PLANS} steps={PLANS.map((p) => p.at)} from={0} to={line.to} cy={film.plans.cy} card={film.plans.card} />
      <Headline text={line.text} accent={line.accent} from={line.from} to={line.to} y={FORMATS[film.id].headline.y} />
    </Scene>
  );
}
