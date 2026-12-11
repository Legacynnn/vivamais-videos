import { useCurrentFrame } from 'remotion';
import { Camera, DeviceMorph, Desktop, Headline, LineMask, PANES, PANE_RADIUS, Phone, Screen, deskRect, toCanvas, type CameraKey } from '@/kit';
import { MORPH, SCENES, headlinesOf } from '../timeline';
import { DESK_AT, HANDOFF, PHONE_AT, Stage } from './shared';

const PHONE = 'denuncia-detalhe--recebida';
const DESK = HANDOFF.caixa;
const END = MORPH.from + MORPH.frames;
const FRAMES = SCENES.find((s) => s.id === 'caixa')?.frames ?? 164;
const IN = { at: 84, dur: 20 };
const OUT = { at: FRAMES - 14 - 20, dur: 20 };

export function Caixa() {
  const frame = useCurrentFrame();
  const [open, main] = headlinesOf('caixa');
  const tabela = toCanvas(PANES[DESK].tabela, DESK_AT);
  const radius = PANE_RADIUS * DESK_AT.k;
  const keys: CameraKey[] = [{ at: 0 }, { at: IN.at, dur: IN.dur, focus: tabela, radius }, { at: OUT.at, dur: OUT.dur }];
  return (
    <Stage>
      <LineMask lines={[open.text]} accent={open.accent} from={open.from} to={open.to} />
      <Headline text={main.text} accent={main.accent} from={main.from} to={main.to} />
      {frame <= MORPH.from ? (
        <Phone place={PHONE_AT}>
          <Screen id={PHONE} />
        </Phone>
      ) : frame < END ? (
        <DeviceMorph phoneScreen={PHONE} deskScreen={DESK} from={MORPH.from} duration={MORPH.frames} phoneFade={[0.06, 0.26]} deskFade={[0.26, 0.46]} phone={PHONE_AT} desk={DESK_AT} />
      ) : (
        <Camera keys={keys} frame={deskRect(DESK_AT)}>
          <Desktop place={DESK_AT}>
            <Screen id={DESK} />
          </Desktop>
        </Camera>
      )}
    </Stage>
  );
}
