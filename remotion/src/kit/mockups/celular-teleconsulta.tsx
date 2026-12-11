import { Phone, phonePlace, PHONE } from '../devices';
import { GlassSheen } from '../effects/glass-sheen';
import { DeviceContent } from './devices';
import { Enter, MockScene, PatientCall, pick, useLayout, type ContentSource, type VideoSpec } from './shared';

export const CELULAR_TELECONSULTA_FRAMES = 210;

export type CelularTeleconsultaProps = { ground?: string; remote?: Partial<VideoSpec>; self?: Partial<VideoSpec> };

export function CelularTeleconsulta({ ground, remote, self }: CelularTeleconsultaProps) {
  const l = useLayout();
  const source: ContentSource = PatientCall({ remote: { from: 12, ...remote }, self: { from: 12, ...self } });
  const place = pick(l, phonePlace(540, 940, 1.3), phonePlace(960, 540, 1.0), phonePlace(540, 675, 1.15));
  return (
    <MockScene ground={ground ?? 'fundo-luz-da-manha'}>
      <Enter dur={28} dy={36}>
        <Phone place={place}>
          <DeviceContent source={source} w={PHONE.w} h={PHONE.h} />
        </Phone>
        <GlassSheen place={place} at={34} strength={0.35} />
      </Enter>
    </MockScene>
  );
}
