import { useCurrentFrame } from 'remotion';
import { Finger, FlyOut, FreeScreen, StackPush, StateSwap, ToastIn, center, freeViewAt, pointOn, shotRect, type FreeKey, type Rect } from '@/kit';
import { POINTS } from '../timeline';
import { FRAME, Stage, Titles, VIEW, touchSize, wide } from './shared';

const A = 'denuncia-provas-conceito--provas-completo';
const B = 'denuncia-provas-conceito--provas-completo-enviando';
const C = 'denuncia-detalhe--recebida';
const TOAST = 'denuncia-detalhe--recebida-toast';

const T = 20;
const PUSH = 30;
const FLY = { from: 70, scale: 1.05, creep: 1.09 };
const FRAMES = 140;
const NUMBER = { x: 131, y: 230.5 };
const ROW: Rect = { x: 12, y: 212, w: 378, h: 60 };

const PATH: readonly FreeKey[] = [
  { at: 0, view: VIEW.provas },
  { at: 30, dur: 20, view: wide(60) },
];

const POINT = { x: POINTS.protocolo[0] * FRAME.w, y: POINTS.protocolo[1] * FRAME.h };

function Flow() {
  const frame = useCurrentFrame();
  return (
    <>
      {frame < T ? <StateSwap a={A} /> : <StackPush from={B} to={C} at={PUSH} />}
      <ToastIn toasts={[{ src: TOAST, from: 44, to: 96 }]} />
    </>
  );
}

export function Enviar() {
  const rect = ROW;
  const c = center(rect);
  const enviar = center(shotRect(A, 'enviar'));
  const place = freeViewAt(FLY.from, PATH);
  const peak = {
    x: POINT.x - (NUMBER.x - c.x) * place.k * FLY.scale,
    y: POINT.y - (NUMBER.y - c.y) * place.k * FLY.scale,
    scale: FLY.scale,
  };
  return (
    <Stage>
      <Titles id="enviar" />
      <FreeScreen path={PATH}>
        <Flow />
      </FreeScreen>
      <FlyOut src={C} rect={rect} place={place} radius={14} from={FLY.from} peak={peak} hold={FRAMES - FLY.from - 16} land="stay" creep={{ scale: FLY.creep, origin: POINT }} />
      <Finger mode="touch" T={T} at={pointOn(freeViewAt(T, PATH), enviar.x, enviar.y)} size={touchSize(VIEW.folha.k)} />
    </Stage>
  );
}
