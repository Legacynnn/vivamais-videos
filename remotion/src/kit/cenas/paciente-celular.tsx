import type { MockProps } from '../mockups/shared';
import { CenaRoot, Notch, PHONE_GROW, Texto, Tracked, phoneContent, type Pt, type TextoProps } from './shared';

export const PACIENTE_CELULAR_FRAMES = 150;

export type PacienteCelularProps = MockProps & TextoProps & { foco?: Pt };

export function PacienteCelular({ screen, clip, video, foco, ...texto }: PacienteCelularProps) {
  return (
    <CenaRoot>
      <Tracked
        gen="paciente-celular-casa"
        content={phoneContent({ screen, clip, video })}
        contentSize={{ w: 402, h: 874 }}
        radius={14}
        grow={PHONE_GROW}
        focus={foco ?? { x: 0.5, y: 0.5 }}
        overlay={<Notch />}
      />
      <Texto {...texto} />
    </CenaRoot>
  );
}
