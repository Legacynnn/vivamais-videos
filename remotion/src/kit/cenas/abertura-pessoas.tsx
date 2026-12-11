import { AbsoluteFill } from 'remotion';
import { Phone, phonePlace, PHONE } from '../devices';
import { Screen } from '../screen';
import { Enter, MockScene } from '../mockups/shared';
import { SceneSeries, TRANSITIONS } from '../transitions';
import { PacienteCelular } from './paciente-celular';
import { PacienteTablet } from './paciente-tablet';
import { CenaRoot, Plate, Texto, type TextoProps } from './shared';
import { useCanvas } from './shared';

const T = TRANSITIONS.gradWipe.frames;
const SHOTS = [78, 66, 66, 72];

export const ABERTURA_PESSOAS_FRAMES = SHOTS.reduce((a, b) => a + b, 0) - T * (SHOTS.length - 1);

export type AberturaPessoasProps = TextoProps & { tela?: string };

function AppFinal({ tela }: { tela: string }) {
  const c = useCanvas();
  const place = c.wide ? phonePlace(c.w / 2, c.h / 2 + 10, 0.9) : c.vertical ? phonePlace(c.w / 2, 1010, 1.3) : phonePlace(c.w / 2, 700, 1.15);
  return (
    <MockScene ground="mesh">
      <Enter dur={24} dy={28}>
        <Phone place={place}>
          <Screen id={tela} />
        </Phone>
      </Enter>
    </MockScene>
  );
}

export function AberturaPessoas({ tela = 'client-home--default', ...texto }: AberturaPessoasProps) {
  return (
    <AbsoluteFill>
      <SceneSeries
        transition="gradWipe"
        scenes={[
          { frames: SHOTS[0], node: <PacienteCelular /> },
          {
            frames: SHOTS[1],
            node: (
              <CenaRoot>
                <Plate id="medica-webcam" focus={{ x: 0.53, y: 0.4 }} rate={1} push={1.05} over={SHOTS[1]} />
              </CenaRoot>
            ),
          },
          { frames: SHOTS[2], node: <PacienteTablet /> },
          { frames: SHOTS[3], node: <AppFinal tela={tela} /> },
        ]}
      />
      <Texto {...texto} from={ABERTURA_PESSOAS_FRAMES - SHOTS[3] + 4} textoTom={texto.textoTom ?? 'ink'} />
    </AbsoluteFill>
  );
}
