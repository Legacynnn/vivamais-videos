import { useCurrentFrame } from 'remotion';
import { PHONE, Phone } from '../devices';
import { Screen } from '../screen';
import { shotSize } from '../shots';
import { EASE, lerp, ramp } from '../tokens';
import { LaneHeadline, useSpots } from './shared';

export type ScreenStackProps = {
  screen?: string;
  text?: string;
  accent?: string;
  from?: number;
  bands?: number;
  stagger?: number;
  travel?: number;
};

const BAND_LEN = 18;

export function ScreenStack({ screen = 'client-home--default', text, accent, from = 0, bands = 7, stagger = 2, travel = 150 }: ScreenStackProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const h = Math.min(PHONE.h, shotSize(screen).h);
  const cuts = Array.from({ length: bands + 1 }, (_, i) => Math.round((i * h) / bands));
  const done = from + (bands - 1) * stagger + BAND_LEN;
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} from={from} /> : null}
      <Phone place={s.phone}>
        {frame >= done ? (
          <Screen id={screen} />
        ) : (
          cuts.slice(0, bands).map((y0, i) => {
            const p = ramp(frame, from + i * stagger, from + i * stagger + BAND_LEN, EASE.out);
            return (
              <div key={i} style={{ position: 'absolute', left: 0, top: y0, width: PHONE.w, height: cuts[i + 1] - y0, overflow: 'hidden', transform: `translateX(${((1 - p) * travel).toFixed(2)}px)`, opacity: lerp(0.45, 1, Math.min(1, p * 2.2)) }}>
                <Screen id={screen} style={{ top: -y0 }} />
              </div>
            );
          })
        )}
      </Phone>
    </>
  );
}
