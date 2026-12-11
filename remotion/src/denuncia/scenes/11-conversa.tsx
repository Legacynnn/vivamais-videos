import { useCurrentFrame } from 'remotion';
import { Cursor, FlyOut, FreeScreen, PANES, Screen, RollSwap, TypeReveal, center, freePane, freeViewAt, pointOn, toCanvas, type FreeKey, type Place } from '@/kit';
import { CONVERSA_TO, DESK, PANE, Stage, Titles, K_CONV, cursorSize, tipAt } from './shared';

const ABERTA = 'denuncias-detalhe--recebida';
const CONVERSA = 'denuncias-detalhe--andamento-novo-conversa';
const DIGITADA = 'denuncias-detalhe--andamento-novo-digitada';
const RESPONDIDA = 'denuncias-detalhe--andamento-respondida-conversa';
const SIZE = { w: 1440, h: 900 };
const TEXT = 'Obrigado pelo relato. Já abrimos a apuração e vamos te atualizar por aqui.';
const VALUE = { x: 293, y: 792, w: 500, h: 20 };

const TITLE_POINT = { x: 0.1686 * 1080, y: 0.2444 * 1920 };
const title = toCanvas(PANES['denuncias-detalhe--recebida'].tituloDialogo, DESK.dialogo);
const DX = title.x + title.w / 2 - TITLE_POINT.x;
const DY = title.y + title.h / 2 - TITLE_POINT.y;
const DIALOG: Place = { ...DESK.dialogo, ox: DESK.dialogo.ox - DX, oy: DESK.dialogo.oy - DY };

const ROLL = { at: 2, dur: 14 };
const CAMERA = { at: 14, dur: 20 };
const T_FIELD = 54;
const T_SEND = 106;
const TYPE = { from: 58, cpf: 2.1 };
const FLY_BOLHA = { from: 108, out: 12, hold: 4, scale: 1.08 };

const PATH: readonly FreeKey[] = [
  { at: 0, view: { ...DIALOG, pane: PANE.colunaEsq } },
  { at: CAMERA.at, dur: CAMERA.dur, view: freePane(PANE.conversa, K_CONV, CONVERSA_TO) },
];

const END = freeViewAt(CAMERA.at + CAMERA.dur, PATH);

function Body() {
  const frame = useCurrentFrame();
  const rolled = frame >= ROLL.at + ROLL.dur;
  if (frame >= T_SEND) return <Screen id={RESPONDIDA} />;
  return (
    <>
      {rolled ? null : <RollSwap a={ABERTA} b={CONVERSA} at={ROLL.at} dur={ROLL.dur} clip={PANES[ABERTA].corpo} surface="#ffffff" />}
      <div style={{ position: 'absolute', inset: 0, visibility: rolled ? 'visible' : 'hidden' }}>
        <TypeReveal empty={CONVERSA} filled={DIGITADA} rect={VALUE} text={TEXT} from={TYPE.from} cpf={TYPE.cpf} font={{ size: 14 }} lineHeight={20} />
      </div>
    </>
  );
}

export function Conversa() {
  const bolha = PANES[RESPONDIDA].bolhaEmpresa;
  const bolhaC = center(bolha);
  const field = center(PANES[CONVERSA].mensagem);
  const send = center(PANES[CONVERSA].enviarMsg);
  const panel = PANES[CONVERSA].conversa;
  const size = cursorSize(K_CONV);
  const from = tipAt(pointOn(END, panel.x + panel.w - 70, panel.y + 90), size);
  const aa = pointOn(END, field.x, field.y);
  const a = tipAt(aa, size);
  const park = tipAt({ x: aa.x + 190, y: aa.y + 70 }, size);
  const b = tipAt(pointOn(END, send.x, send.y), size);
  return (
    <Stage>
      <Titles id="conversa" />
      <FreeScreen size={SIZE} path={PATH}>
        <Body />
      </FreeScreen>
      <FlyOut src={RESPONDIDA} rect={bolha} place={END} radius={14} from={FLY_BOLHA.from} out={FLY_BOLHA.out} peak={{ ...pointOn(END, bolhaC.x, bolhaC.y), scale: FLY_BOLHA.scale }} hold={FLY_BOLHA.hold} land="back" />
      <Cursor
        path={[
          { t: 40, x: from.x, y: from.y },
          { t: 48, x: a.x, y: a.y, hold: 6 },
          { t: 68, x: park.x, y: park.y, hold: 14 },
          { t: 100, x: b.x, y: b.y },
        ]}
        clicks={[T_FIELD, T_SEND]}
        size={size}
      />
    </Stage>
  );
}
