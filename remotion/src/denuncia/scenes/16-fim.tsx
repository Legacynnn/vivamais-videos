import { interpolate, useCurrentFrame } from 'remotion';
import { FlyOut, FreeScreen, MarkClose, TrackGround, center, pointOn, shotRect, shotSize, type FreeKey } from '@/kit';
import { GROUNDS, HEADLINES, MARK } from '../timeline';
import { CARD, SUB_WINDOW, Stage, UrlLine, VIEW } from './shared';

const SCREEN = 'canal-publico-movel--enviada';
const T16 = HEADLINES.find((h) => h.slot === 'T16')!;
const LINES = [T16.lines![0], T16.lines![1]] as const;

const FLY = { from: 42, out: 12, hold: 6, scale: 1.04 };
const URL_OUT = 68;
const CLOSE = { from: MARK.closeFrom - 4, pull: 30 };
const PAGE_FADE = { from: CLOSE.from + 4, to: CLOSE.from + 16 };

const PATH: readonly FreeKey[] = [
  { at: 0, view: VIEW.enviadaTopo },
  { at: 22, dur: 18, view: VIEW.enviadaSalve },
];

function Page() {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [PAGE_FADE.from, PAGE_FADE.to], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <FreeScreen id={SCREEN} size={shotSize(SCREEN)} window={SUB_WINDOW} path={PATH} />
      <UrlLine to={URL_OUT} />
    </div>
  );
}

export function Fim() {
  const rect = shotRect(SCREEN, 'salve');
  const c = center(rect);
  const peak = pointOn(VIEW.enviadaSalve, c.x, c.y);
  return (
    <Stage>
      <MarkClose lines={LINES} accent={T16.accent} from={CLOSE.from} pull={CLOSE.pull} lockupW={CARD.lockupW} lockupTop={CARD.lockupTop} textTop={CARD.textTop}>
        <TrackGround id={GROUNDS.publico} />
        <Page />
        <FlyOut src={SCREEN} rect={rect} place={VIEW.enviadaSalve} radius={20} from={FLY.from} out={FLY.out} peak={{ x: peak.x, y: peak.y, scale: FLY.scale }} hold={FLY.hold} land="back" />
      </MarkClose>
    </Stage>
  );
}
