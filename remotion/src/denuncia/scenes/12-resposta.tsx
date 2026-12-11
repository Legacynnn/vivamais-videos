import { useCurrentFrame } from 'remotion';
import { Finger, FlyOut, FreeScreen, Screen, ToastIn, TypeReveal, center, freeViewAt, pointOn, shotRect, type FreeKey, type Rect } from '@/kit';
import { Stage, Titles, VIEW, mid, touchSize } from './shared';

const RECEBIDA = 'denuncia-detalhe--recebida-conversa';
const RESPOSTA = 'denuncia-detalhe--resposta';
const DIGITADA = 'denuncia-detalhe--resposta-digitada';
const ANDAMENTO = 'denuncia-detalhe--andamento';
const TOAST_SRC = 'denuncia-detalhe--andamento-toast';
const TEXT = 'Aconteceu de novo ontem, no fim do turno.';
const VALUE: Rect = { x: 30, y: 788, w: 236.8, h: 40 };

const T = { field: 88, send: 132 };
const ARRIVE = { from: 6, out: 14, hold: 2, scale: 1.3 };
const LAND = ARRIVE.from + ARRIVE.out;
const TYPE = { from: 91, cpf: 1.86 };
const TOAST = { from: 138, to: 166 };
const FLY = { from: 156, out: 12, hold: 2 };
const SENT = mid(60);

const COMPOSER = VIEW.compositor;

const PATH: readonly FreeKey[] = [
  { at: 0, view: VIEW.conversa },
  { at: 50, dur: 22, view: COMPOSER },
  { at: 134, dur: 20, view: SENT },
];

function Form() {
  const frame = useCurrentFrame();
  if (frame < LAND) return <Screen id={RECEBIDA} />;
  if (frame >= T.send) return <Screen id={ANDAMENTO} />;
  if (frame <= TYPE.from) return <Screen id={RESPOSTA} />;
  return <TypeReveal empty={RESPOSTA} filled={DIGITADA} rect={VALUE} lineHeight={20} font={{ size: 16 }} text={TEXT} from={TYPE.from} cpf={TYPE.cpf} />;
}

const tap = (frame: number, id: string, target: string) => {
  const view = freeViewAt(frame, PATH);
  const c = center(shotRect(id, target));
  return { at: pointOn(view, c.x, c.y), size: touchSize(view.k) };
};

export function Resposta() {
  const bolha = shotRect(RESPOSTA, 'bolha');
  const resposta = shotRect(ANDAMENTO, 'resposta');
  const home = pointOn(VIEW.conversa, center(bolha).x, center(bolha).y);
  const field = tap(T.field, RESPOSTA, 'compositor');
  const send = tap(T.send, DIGITADA, 'enviar');
  const reply = SENT;
  const mine = pointOn(reply, center(resposta).x, center(resposta).y);
  return (
    <Stage>
      <Titles id="resposta" />
      <FreeScreen path={PATH}>
        <Form />
        <ToastIn toasts={[{ src: TOAST_SRC, from: TOAST.from, to: TOAST.to }]} />
      </FreeScreen>
      <FlyOut
        src={RESPOSTA}
        rect={bolha}
        place={VIEW.conversa}
        radius={16}
        from={ARRIVE.from}
        out={ARRIVE.out}
        arrive={{ from: { x: -620, y: home.y }, scale: ARRIVE.scale }}
        peak={{ x: home.x, y: home.y, scale: ARRIVE.scale }}
        hold={ARRIVE.hold}
        land="back"
      />
      <FlyOut
        src={ANDAMENTO}
        rect={resposta}
        place={reply}
        radius={16}
        from={FLY.from}
        out={FLY.out}
        peak={{ x: mine.x, y: mine.y, scale: 1.3 }}
        hold={FLY.hold}
        land="back"
      />
      <Finger mode="touch" T={T.field} at={field.at} size={field.size} />
      <Finger mode="touch" T={T.send} at={send.at} size={send.size} />
    </Stage>
  );
}
