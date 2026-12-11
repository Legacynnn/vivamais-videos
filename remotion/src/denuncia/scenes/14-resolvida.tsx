import { FlyOut, FreeScreen, center, pointOn, shotRect, type FreeKey } from '@/kit';
import { Stage, Titles, VIEW, wide } from './shared';

const SCREEN = 'denuncia-detalhe--resolvida';
const FRAMES = 124;
const FLY = { from: 54, out: 16, scale: 1.05, creep: 1.14 };

const PATH: readonly FreeKey[] = [
  { at: 0, view: wide(0) },
  { at: 20, dur: 22, view: VIEW.posicao },
];

export function Resolvida() {
  const rect = shotRect(SCREEN, 'posicao');
  const c = center(rect);
  const at = pointOn(VIEW.posicao, c.x, c.y);
  return (
    <Stage>
      <Titles id="resolvida" />
      <FreeScreen id={SCREEN} path={PATH} />
      <FlyOut
        src={SCREEN}
        rect={rect}
        place={VIEW.posicao}
        radius={14}
        from={FLY.from}
        out={FLY.out}
        peak={{ x: at.x, y: at.y, scale: FLY.scale }}
        hold={FRAMES - FLY.from - FLY.out}
        land="stay"
        creep={{ scale: FLY.creep, origin: at }}
      />
    </Stage>
  );
}
