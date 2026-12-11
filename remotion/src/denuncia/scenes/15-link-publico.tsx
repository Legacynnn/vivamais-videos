import { Finger, FlyOut, FreeScreen, EASE, center, pointOn, ramp, shotRect, type FreeKey } from '@/kit';
import { useCurrentFrame } from 'remotion';
import { POINTS, SCENES } from '../timeline';
import { FRAME, HANDOFF, SUB_WINDOW, Stage, Titles, UrlLine, VIEW, touchSize } from './shared';

const SHOT = HANDOFF['link-publico'];
const FLY = { from: 88, out: 14, hold: 14, scale: 1.06 };
const RISE = { from: 46, to: 64 };
const SEAM = 22;
const T_TAP = (SCENES.find((s) => s.id === 'link-publico')?.frames ?? 176) - SEAM;

const PATH: readonly FreeKey[] = [
  { at: 0, view: VIEW.publicoTopo },
  { at: 64, dur: 22, view: VIEW.publicoAnonima },
  { at: 126, dur: 14, view: VIEW.publicoFim },
];

export function LinkPublico() {
  const frame = useCurrentFrame();
  const row = shotRect(SHOT, 'anonima');
  const c = center(row);
  const to = pointOn(VIEW.publicoAnonima, c.x, c.y);
  const rise = ramp(frame, RISE.from, RISE.to, EASE.out);
  const button = { x: POINTS.enviarPublico[0] * FRAME.w, y: POINTS.enviarPublico[1] * FRAME.h };
  return (
    <Stage>
      <Titles id="link-publico" />
      <UrlLine from={20} />
      {frame >= RISE.from ? (
        <div style={{ position: 'absolute', inset: 0, transform: rise < 1 ? `translateY(${((FRAME.h - SUB_WINDOW.y) * (1 - rise)).toFixed(2)}px)` : undefined }}>
          <FreeScreen id={SHOT} window={SUB_WINDOW} path={PATH} />
        </div>
      ) : null}
      <FlyOut src={SHOT} rect={row} place={VIEW.publicoAnonima} radius={16} from={FLY.from} out={FLY.out} peak={{ x: to.x, y: to.y, scale: FLY.scale }} hold={FLY.hold} land="back" />
      <Finger mode="touch" T={T_TAP} at={button} size={touchSize(VIEW.publicoFim.k)} />
    </Stage>
  );
}
