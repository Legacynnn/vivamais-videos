import { CenaRoot, TABLET_GROW, Texto, Tracked, genSpec, type Pt, type TextoProps } from './shared';
import type { VideoSpec } from '../mockups/shared';

export const PACIENTE_TABLET_FRAMES = 150;

export type PacienteTabletProps = TextoProps & { foco?: Pt; video?: Partial<VideoSpec> };

export function PacienteTablet({ foco, video, ...texto }: PacienteTabletProps) {
  const spec = genSpec('medica-webcam', { focus: { x: 0.53, y: 0.38 }, rate: 1, ...video });
  return (
    <CenaRoot>
      <Tracked
        gen="paciente-tablet-sofa"
        content={{ kind: 'video', ...spec, from: 0 }}
        contentSize={{ w: 728, h: 512 }}
        radius={3}
        grow={TABLET_GROW}
        focus={foco ?? { x: 0.51, y: 0.5 }}
      />
      <Texto {...texto} />
    </CenaRoot>
  );
}
