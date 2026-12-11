import { Phone, phonePlace, PHONE } from '../devices';
import { GlassSheen } from '../effects/glass-sheen';
import { DeviceContent, type ContentSource, type VideoSpec } from '../mockups/shared';
import { Enter, MockScene, pick, useLayout } from '../mockups/shared';
import { Texto, genSpec, type TextoProps } from './shared';

export const TELECONSULTA_CELULAR_FRAMES = 180;

export type TeleconsultaCelularProps = TextoProps & { ground?: string; remote?: Partial<VideoSpec>; self?: Partial<VideoSpec> };

export function TeleconsultaCelular({ ground, remote, self, ...texto }: TeleconsultaCelularProps) {
  const l = useLayout();
  const source: ContentSource = {
    kind: 'call',
    id: 'video-call--in-call',
    remote: genSpec('medica-webcam', { from: 10, rate: 0.85, focus: { x: 0.53, y: 0.4 }, ...remote }),
    self: genSpec('paciente-webcam', { from: 10, rate: 0.8, focus: { x: 0.5, y: 0.4 }, ...self }),
  };
  const place = pick(l, phonePlace(540, 1010, 1.3), phonePlace(960, 540, 1.0), phonePlace(540, 700, 1.15));
  return (
    <MockScene ground={ground ?? 'fundo-luz-da-manha'}>
      <Enter dur={28} dy={36}>
        <Phone place={place}>
          <DeviceContent source={source} w={PHONE.w} h={PHONE.h} />
        </Phone>
        <GlassSheen place={place} at={34} strength={0.35} />
      </Enter>
      <Texto {...texto} textoTom={texto.textoTom ?? 'ink'} />
    </MockScene>
  );
}
