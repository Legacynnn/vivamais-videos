import { Scene } from '@/kit';
import { PLANS } from '@/glp1/timeline';
import { PlanRow } from './plan-row';

export function DemoPlanRow() {
  return (
    <Scene ground="white">
      <PlanRow plans={PLANS} steps={[34, 96, 150]} from={0} to={204} />
    </Scene>
  );
}
