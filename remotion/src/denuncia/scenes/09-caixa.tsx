import { useCurrentFrame } from 'remotion';
import { Cursor, PANES, FlyOut, FreeScreen, center, freeViewAt, pointOn, type FreeKey, type Place } from '@/kit';
import { POINTS } from '../timeline';
import { FREE_WINDOW, FRAME, PANE, Stage, Titles, cursorSize, tipAt } from './shared';

const INBOX = 'denuncias-inbox--default' as const;
const SIZE = { w: 1440, h: 900 };
const K = 2;

const viewAt = (paneX: number): Place => ({ ox: FREE_WINDOW.x - paneX * K, oy: FREE_WINDOW.y - PANE.caixa.y * K, k: K });

const landOn = (base: Place, target: { x: number; y: number }, to: readonly [number, number]): Place => ({
  ox: to[0] * FRAME.w - target.x * base.k,
  oy: to[1] * FRAME.h - target.y * base.k,
  k: base.k,
});

const LEFT = viewAt(PANE.caixa.x);
const MID = viewAt(540);
const RIGHT = viewAt(PANE.caixa.x + PANE.caixa.w - FREE_WINDOW.w / K);

const START = landOn(LEFT, center(PANES[INBOX].protocoloLinha), POINTS.linha);
const END = landOn(RIGHT, center(PANES[INBOX].gerenciar), POINTS.gerenciar);

const T_CLICK = 148;
const FLY = { from: 76, out: 16, hold: 14, scale: 1.15 };

const PATH: readonly FreeKey[] = [
  { at: 0, view: { ...START, pane: PANE.caixa } },
  { at: 26, dur: 22, view: { ...MID, pane: PANE.caixa } },
  { at: 120, dur: 20, view: { ...END, pane: PANE.caixa } },
];

export function Caixa() {
  const frame = useCurrentFrame();
  const urgentes = PANES[INBOX].urgentes;
  const uc = center(urgentes);
  const peak = { x: pointOn(MID, uc.x, uc.y).x, y: pointOn(MID, uc.x, uc.y).y, scale: FLY.scale };
  const target = center(PANES[INBOX].gerenciar);
  const size = cursorSize(K);
  const end = tipAt(pointOn(freeViewAt(T_CLICK, PATH), target.x, target.y), size);
  return (
    <Stage>
      <Titles id="caixa" />
      <FreeScreen id={INBOX} size={SIZE} path={PATH} />
      <FlyOut src={INBOX} rect={urgentes} place={MID} radius={14} from={FLY.from} out={FLY.out} peak={peak} hold={FLY.hold} land="back" />
      {frame < T_CLICK + 6 ? (
        <Cursor
          path={[
            { t: 134, x: end.x - 190, y: end.y + 170 },
            { t: T_CLICK - 4, x: end.x, y: end.y, hold: 4 },
          ]}
          clicks={[T_CLICK]}
          size={size}
        />
      ) : null}
    </Stage>
  );
}
