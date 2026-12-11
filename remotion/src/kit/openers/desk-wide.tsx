import { useCurrentFrame } from 'remotion';
import { Desktop, pointOn } from '../devices';
import { Cursor, type Waypoint } from '../pointer';
import { Screen } from '../screen';
import { EASE, ramp } from '../tokens';
import { LaneHeadline, Mover, deskCentre, useSpots } from './shared';

export type DeskWideProps = {
  screen?: string;
  text?: string;
  accent?: string;
  from?: number;
  settle?: number;
  path?: readonly Waypoint[];
  click?: number;
};

const DEFAULT_PATH: readonly Waypoint[] = [
  { t: -4, x: 940, y: 330 },
  { t: 24, x: 232, y: 564 },
];

export function DeskWide({ screen = 'doctor-web-home--default', text, accent, from = 0, settle = 22, path = DEFAULT_PATH, click = 28 }: DeskWideProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const p = ramp(frame, from, from + settle, EASE.out);
  const pts = path.map((w) => ({ ...w, ...pointOn(s.desk, w.x, w.y) }));
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} from={from} /> : null}
      <Mover at={deskCentre(s.desk)} p={p} from={{ scale: 1.05, blur: 2 }}>
        <Desktop place={s.desk}>
          <Screen id={screen} />
        </Desktop>
        <Cursor path={pts} clicks={[from + click]} size={s.id === '16:9' ? 1.5 : 1.7} />
      </Mover>
    </>
  );
}
