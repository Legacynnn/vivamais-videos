import { Finger, FlyOut, FreeScreen, RollSwap, SheetOver, StateSwap, center, freeViewAt, pointOn, shotRect, type FreeKey } from '@/kit';
import { Stage, Titles, VIEW, touchSize, wide } from './shared';

const FORM = 'denuncia-nova--local-sem-data';
const EMPTY = 'denuncia-provas-conceito--vazio';
const OPTIONS = 'denuncia-provas-conceito--opcoes';
const REC = 'denuncia-provas-conceito--gravando';
const REC4 = 'denuncia-provas-conceito--gravando-4';
const DONE = 'denuncia-provas-conceito--gravado';

const T = { attach: 40, audio: 82, stop: 136 };
const ROLL_AT = 2;
const WIDE_PROVAS = wide(340);
const SHEET = { open: 40, close: 82 };
const FLY = { from: 140, out: 10, hold: 8 };

const PATH: readonly FreeKey[] = [
  { at: 0, view: VIEW.formFim },
  { at: 16, dur: 16, view: WIDE_PROVAS },
  { at: 84, dur: 20, view: VIEW.gravador },
];

const STEPS = [
  { at: 100, id: 'denuncia-provas-conceito--gravando-2' },
  { at: 108, id: 'denuncia-provas-conceito--gravando-3' },
  { at: 116, id: REC4 },
  { at: T.stop, id: DONE },
] as const;

const tap = (frame: number, id: string, target: string) => {
  const c = center(shotRect(id, target));
  return pointOn(freeViewAt(frame, PATH), c.x, c.y);
};

export function Gravar() {
  const row = shotRect(DONE, 'linhaAudio');
  const rc = center(row);
  const rowAt = pointOn(VIEW.gravador, rc.x, rc.y);
  return (
    <Stage>
      <Titles id="gravar" />
      <FreeScreen path={PATH}>
        <SheetOver
          under={<RollSwap a={FORM} b={EMPTY} at={ROLL_AT} clip={shotRect(EMPTY, 'corpo')} surface="#ffffff" />}
          sheet={OPTIONS}
          rect={shotRect(OPTIONS, 'folha')}
          from={SHEET.open}
          to={SHEET.close}
          after={<StateSwap a={REC} steps={STEPS} />}
        />
      </FreeScreen>
      <FlyOut src={DONE} rect={row} place={VIEW.gravador} radius={12} from={FLY.from} out={FLY.out} peak={{ ...rowAt, scale: 1.08 }} creep={{ scale: 1.11 }} hold={FLY.hold} land="back" />
      <Finger mode="touch" T={T.attach} at={tap(T.attach, EMPTY, 'anexar')} size={touchSize(WIDE_PROVAS.k)} />
      <Finger mode="touch" T={T.audio} at={tap(T.audio, OPTIONS, 'opcaoAudio')} size={touchSize(WIDE_PROVAS.k)} />
      <Finger mode="touch" T={T.stop} at={tap(T.stop, REC4, 'parar')} size={touchSize(VIEW.gravador.k)} />
    </Stage>
  );
}
