import { useCurrentFrame } from 'remotion';
import { Phone, pointOn } from '../devices';
import { Finger } from '../pointer';
import { Screen } from '../screen';
import { EASE, ramp } from '../tokens';
import { LaneHeadline, Mover, useSpots } from './shared';

export type Tap = { x: number; y: number; T: number };

export type AppOnProps = {
  screen?: string;
  text?: string;
  accent?: string;
  from?: number;
  settle?: number;
  tap?: Tap;
};

export function AppOn({ screen = 'client-home--default', text, accent, from = 0, settle = 20, tap }: AppOnProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const p = ramp(frame, from, from + settle, EASE.out);
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} from={from} /> : null}
      <Mover at={s.centre} p={p} from={{ scale: 1.04, blur: 3 }}>
        <Phone place={s.phone}>
          <Screen id={screen} />
        </Phone>
      </Mover>
      {tap ? <Finger T={from + tap.T} at={pointOn(s.phone, tap.x, tap.y)} size={s.phone.k / 1.3} /> : null}
    </>
  );
}
