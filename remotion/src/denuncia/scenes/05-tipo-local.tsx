import { useCurrentFrame } from 'remotion';
import { Finger, FlyOut, FreeScreen, ScrollSwap, StateSwap, TypeReveal, center, pointOn, shotRect, type FreeKey } from '@/kit';
import { Stage, Titles, VIEW, touchSize } from './shared';

const TITULO = 'denuncia-nova--titulo';
const TIPO = 'denuncia-nova--tipo';
const PREENCHIDA = 'denuncia-nova--preenchida';
const VAZIO = 'denuncia-nova--local-vazio';
const SEM_DATA = 'denuncia-nova--local-sem-data';
const TEXT = 'Canteiro · Bloco B';

const T_TIPO = 42;
const T_GRAVIDADE = 62;
const T_LOCAL = 152;
const ROW = { x: 24, y: 702, w: 354, h: 64 };
const FLY = { from: 62, scale: 1.08, creep: 1.11, hold: 16 };
const SCROLL = { from: 112, dur: 24 };
const TYPE = { from: 156, cpf: 1.1 };

const PATH: readonly FreeKey[] = [
  { at: 0, view: VIEW.nova },
  { at: 6, dur: 20, view: VIEW.chips },
  { at: SCROLL.from, dur: SCROLL.dur, view: VIEW.formFim },
];

function Form() {
  const frame = useCurrentFrame();
  if (frame < SCROLL.from) return <StateSwap a={TITULO} steps={[{ at: T_TIPO, id: TIPO }, { at: T_GRAVIDADE, id: PREENCHIDA }]} />;
  if (frame < SCROLL.from + SCROLL.dur) {
    return (
      <ScrollSwap
        stops={[
          { id: PREENCHIDA, y: 0 },
          { id: VAZIO, y: 620 },
        ]}
        clip={shotRect(VAZIO, 'corpo')}
        from={SCROLL.from}
        dur={SCROLL.dur}
      />
    );
  }
  return <TypeReveal empty={VAZIO} filled={SEM_DATA} rect={shotRect(VAZIO, 'local')} text={TEXT} from={TYPE.from} cpf={TYPE.cpf} />;
}

export function TipoLocal() {
  const assedio = center(shotRect(TIPO, 'assedio'));
  const altaC = center(shotRect(PREENCHIDA, 'alta'));
  const rowC = center(ROW);
  const peak = pointOn(VIEW.chips, rowC.x, rowC.y);
  const local = center(shotRect(VAZIO, 'local'));
  const view = VIEW.chips;
  return (
    <Stage>
      <Titles id="tipo-local" />
      <FreeScreen path={PATH}>
        <Form />
      </FreeScreen>
      <FlyOut src={PREENCHIDA} rect={ROW} place={view} radius={16} from={FLY.from} peak={{ x: peak.x, y: peak.y, scale: FLY.scale }} creep={{ scale: FLY.creep }} hold={FLY.hold} land="back" />
      <Finger mode="touch" T={T_TIPO} at={pointOn(view, assedio.x, assedio.y)} size={touchSize(view.k)} />
      <Finger mode="touch" T={T_GRAVIDADE} at={pointOn(view, altaC.x, altaC.y)} size={touchSize(view.k)} />
      <Finger mode="touch" T={T_LOCAL} at={pointOn(VIEW.formFim, local.x, local.y)} size={touchSize(VIEW.formFim.k)} />
    </Stage>
  );
}
