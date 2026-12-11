import { CtaPress, Scene } from '@/kit';
import { CTA, FOOTAGE, headlinesOf } from '../timeline';
import { GROUND } from './shared';

export function Fim() {
  const closing = FOOTAGE.f2.use ? undefined : headlinesOf('fim')[0];
  return (
    <Scene ground={GROUND.fim}>
      <CtaPress label={CTA.label} url={CTA.url} headline={closing?.text} accent={closing?.accent} from={FOOTAGE.f2.use ? 8 : 22} tapAt={FOOTAGE.f2.use ? 44 : 70} />
    </Scene>
  );
}
