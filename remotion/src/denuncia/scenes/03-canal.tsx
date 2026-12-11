import { Finger, FlyOut, FreeScreen, center, freeViewAt, pointOn, shotRect, type FreeKey } from '@/kit';
import { POINTS } from '../timeline';
import { FRAME, Stage, Titles, VIEW, touchSize, wide } from './shared';

const ID = 'denuncia-canal--default';
const T = 108;

const NOVA = center(shotRect(ID, 'nova'));
const NUDGE = {
  x: POINTS.tap[0] * FRAME.w - pointOn(VIEW.canal, NOVA.x, NOVA.y).x,
  y: POINTS.tap[1] * FRAME.h - pointOn(VIEW.canal, NOVA.x, NOVA.y).y,
};
const CAMERA = { ...VIEW.canal, ox: VIEW.canal.ox + NUDGE.x, oy: VIEW.canal.oy + NUDGE.y };

const PATH: readonly FreeKey[] = [
  { at: 0, view: wide(40) },
  { at: 4, dur: 20, view: CAMERA },
];

export function Canal() {
  const card = shotRect(ID, 'orientacoes');
  const place = freeViewAt(30, PATH);
  const cardC = center(card);
  return (
    <Stage>
      <Titles id="canal" />
      <FreeScreen id={ID} path={PATH} />
      <FlyOut src={ID} rect={card} place={place} radius={12} from={30} peak={{ ...pointOn(place, cardC.x, cardC.y), scale: 1.1 }} hold={20} creep={{ scale: 1.13 }} land="back" />
      <Finger mode="touch" T={T} at={pointOn(freeViewAt(T, PATH), NOVA.x, NOVA.y)} size={touchSize(CAMERA.k)} />
    </Stage>
  );
}
