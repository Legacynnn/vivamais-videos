import { Phone, pointOn } from '../devices';
import { Finger } from '../pointer';
import { Screen } from '../screen';
import { PageSwap } from '../swap';
import { LaneHeadline, useSpots } from './shared';

export type MidTapProps = {
  screen?: string;
  next?: string;
  target?: { x: number; y: number };
  text?: string;
  accent?: string;
  T?: number;
};

export function MidTap({ screen = 'client-home--default', next, target = { x: 200, y: 285 }, text, accent, T = 14 }: MidTapProps) {
  const s = useSpots();
  const k = s.phone.k / 1.3;
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} /> : null}
      <Phone place={s.phone}>{next ? <PageSwap from={screen} to={next} at={T + 4} /> : <Screen id={screen} />}</Phone>
      <Finger T={T} at={pointOn(s.phone, target.x, target.y)} from={{ x: pointOn(s.phone, target.x, target.y).x + 190 * k, y: pointOn(s.phone, target.x, target.y).y + 250 * k }} size={k} />
    </>
  );
}
