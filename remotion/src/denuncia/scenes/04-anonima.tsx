import { Finger, FlyOut, FreeScreen, TypeReveal, center, flyDock, pointOn, shotRect } from '@/kit';
import { HANDOFF, Stage, Titles, VIEW, touchSize } from './shared';

const EMPTY = 'denuncia-nova--inicio';
const FLY = { from: 28, hold: 22 };
const TAP = 94;
const TYPE = { from: 98, cpf: 1.05 };
const TEXT = 'Encarregado grita com a equipe à noite';
const PATH = [{ at: 0, view: VIEW.nova }] as const;

export function Anonima() {
  const row = shotRect(EMPTY, 'anonima');
  const titulo = shotRect(HANDOFF.anonima, 'titulo');
  const c = center(titulo);
  return (
    <Stage>
      <Titles id="anonima" />
      <FreeScreen path={PATH}>
        <TypeReveal empty={EMPTY} filled={HANDOFF.anonima} rect={titulo} text={TEXT} from={TYPE.from} cpf={TYPE.cpf} />
      </FreeScreen>
      <FlyOut src={EMPTY} rect={row} place={VIEW.nova} radius={20} from={FLY.from} peak={flyDock(row, VIEW.nova, 1, 396)} creep={{ scale: 1.03 }} hold={FLY.hold} land="back" />
      <Finger mode="touch" T={TAP} at={pointOn(VIEW.nova, c.x, c.y)} size={touchSize(VIEW.nova.k)} />
    </Stage>
  );
}
