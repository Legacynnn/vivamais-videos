import { Phone, phonePlace } from '../devices';
import { PHONE } from '../devices';
import { GlassSheen } from '../effects/glass-sheen';
import { DeviceContent } from './devices';
import { Drift, Enter, MockScene, pick, resolveSource, useLayout, type MockProps } from './shared';

export const CELULAR_FLUTUANDO_FRAMES = 232;

export function CelularFlutuando(p: MockProps) {
  const l = useLayout();
  const source = resolveSource(p, { kind: 'clip', id: 'flow-agendar-horario', from: 22 }, 22);
  const place = pick(l, phonePlace(540, 950, 1.42), phonePlace(960, 540, 1.0), phonePlace(540, 675, 1.2));
  return (
    <MockScene ground={p.ground ?? 'fundo-nevoa-lilas'}>
      <Drift px={16} from={20} to={CELULAR_FLUTUANDO_FRAMES}>
        <Enter dur={28} dy={44}>
          <Phone place={place}>
            <DeviceContent source={source} w={PHONE.w} h={PHONE.h} />
          </Phone>
          <GlassSheen place={place} at={36} />
        </Enter>
      </Drift>
    </MockScene>
  );
}
