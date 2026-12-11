import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { DeviceContent, MockScene, pick, useLayout, type ContentSource, type VideoSpec } from '../mockups/shared';
import { Laptop, LAPTOP } from '../mockups/devices';
import { E, seg } from '../house-transitions/shared';
import { Plate, Texto, genSpec, pacienteMulher, plateGeometryAt, useCanvas, type TextoProps } from './shared';

export const MEDICO_SALA_FRAMES = 210;

const TAP = 100;
const DIVE = 22;
const CUT = 0.42;
const POINT = { x: 0.31, y: 0.7 };

export type MedicoSalaProps = TextoProps & { ground?: string; paciente?: Partial<VideoSpec>; medica?: Partial<VideoSpec> };

export function MedicoSala({ ground, paciente, medica, ...texto }: MedicoSalaProps) {
  const frame = useCurrentFrame();
  const c = useCanvas();
  const l = useLayout();
  const f0 = c.vertical ? { x: 0.58, y: 0.5 } : c.wide ? { x: 0.5, y: 0.5 } : { x: 0.52, y: 0.5 };
  const f1 = c.vertical ? { x: 0.4, y: 0.5 } : f0;
  const at = plateGeometryAt('medico-notebook', c, f1, POINT);
  const p = (frame - TAP) / DIVE;
  const u = p / CUT;
  const shown = p < CUT;
  const e = seg(p, CUT, 1, E.expoOut);
  const px = 18 * Math.min(c.w, c.h) / 1080;
  const source: ContentSource = {
    kind: 'call',
    id: 'doctor-web-room--prontuario',
    remote: pacienteMulher({ from: TAP + DIVE, ...paciente }),
    self: genSpec('medica-webcam', { from: TAP + DIVE, rate: 0.85, focus: { x: 0.53, y: 0.38 }, ...medica }),
  };
  const origin = `${at.x}px ${at.y}px`;
  return (
    <MockScene ground={ground ?? 'tile'}>
      {shown ? (
        <AbsoluteFill style={{ transformOrigin: origin, transform: p > 0 ? `scale(${1 + 0.5 * E.p3in(u)})` : undefined, filter: p > 0 ? `blur(${px * E.p3in(u)}px)` : undefined, opacity: p > 0 ? 1 - 0.85 * u : 1 }}>
          <Plate id="medico-notebook" focus={f0} focusTo={f1} over={TAP} push={c.wide || c.vertical ? 1.38 : 1.1} pushAbout={POINT} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transformOrigin: '50% 50%', transform: `scale(${0.86 + 0.14 * e})`, filter: e < 1 ? `blur(${px * (1 - e)}px)` : undefined, opacity: 0.15 + 0.85 * e }}>
          <Laptop cx={c.w / 2} cy={pick(l, 900, 540, 640)} k={pick(l, 0.68, 1, 0.68)}>
            <DeviceContent source={source} w={LAPTOP.w} h={LAPTOP.h} />
          </Laptop>
        </AbsoluteFill>
      )}
      <Texto {...texto} textoPosicao={texto.textoPosicao ?? 'topo'} textoTom={texto.textoTom ?? (shown ? 'white' : 'ink')} />
    </MockScene>
  );
}
