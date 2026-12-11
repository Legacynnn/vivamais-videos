import { AbsoluteFill } from 'remotion';
import { Phone, phonePlace, PHONE } from '../devices';
import { DeviceContent, Enter, MockScene, pick, useLayout, type ContentSource, type VideoSpec } from '../mockups/shared';
import { Laptop, LAPTOP } from '../mockups/devices';
import { SceneSeries } from '../transitions';
import { Texto, genSpec, pacienteMulher, type TextoProps } from './shared';

export const TELECONSULTA_DUPLA_FRAMES = 180;

const A = 96;
const B = 108;

export type TeleconsultaDuplaProps = TextoProps & { ground?: string; medica?: Partial<VideoSpec>; paciente?: Partial<VideoSpec> };

function sources(medica?: Partial<VideoSpec>, paciente?: Partial<VideoSpec>) {
  const doc = (over: Partial<VideoSpec> = {}) => genSpec('medica-webcam', { from: 10, rate: 0.85, focus: { x: 0.53, y: 0.4 }, ...medica, ...over });
  const pac = (over: Partial<VideoSpec> = {}) => pacienteMulher({ from: 10, ...paciente, ...over });
  const room: ContentSource = { kind: 'call', id: 'doctor-web-room--prontuario', remote: pac(), self: doc({ focus: { x: 0.53, y: 0.38 } }) };
  const call: ContentSource = { kind: 'call', id: 'video-call--in-call', remote: doc(), self: pac() };
  return { room, call };
}

export function TeleconsultaDupla({ ground, medica, paciente, ...texto }: TeleconsultaDuplaProps) {
  const l = useLayout();
  const { room, call } = sources(medica, paciente);
  const g = ground ?? 'mesh';
  const laptop = (cx: number, cy: number, k: number) => (
    <Laptop cx={cx} cy={cy} k={k}>
      <DeviceContent source={room} w={LAPTOP.w} h={LAPTOP.h} />
    </Laptop>
  );
  if (l.kind === 'h') {
    return (
      <MockScene ground={g}>
        <Enter dur={28} dy={36}>
          {laptop(600, 540, 0.74)}
        </Enter>
        <Enter from={10} dur={28} dy={36}>
          <Phone place={phonePlace(1500, 540, 0.95)}>
            <DeviceContent source={call} w={PHONE.w} h={PHONE.h} />
          </Phone>
        </Enter>
        <Texto {...texto} textoTom={texto.textoTom ?? 'ink'} />
      </MockScene>
    );
  }
  const phone = pick(l, phonePlace(540, 1010, 1.3), phonePlace(960, 540, 1), phonePlace(540, 700, 1.15));
  return (
    <AbsoluteFill>
      <SceneSeries
        transition="gradWipe"
        scenes={[
          {
            frames: A,
            node: (
              <MockScene ground={g}>
                <Enter dur={26} dy={30}>
                  {laptop(l.w / 2, pick(l, 900, 540, 640), pick(l, 0.68, 1, 0.68))}
                </Enter>
              </MockScene>
            ),
          },
          {
            frames: B,
            node: (
              <MockScene ground={g}>
                <Enter dur={26} dy={30}>
                  <Phone place={phone}>
                    <DeviceContent source={call} w={PHONE.w} h={PHONE.h} />
                  </Phone>
                </Enter>
              </MockScene>
            ),
          },
        ]}
      />
      <Texto {...texto} textoTom={texto.textoTom ?? 'ink'} />
    </AbsoluteFill>
  );
}
