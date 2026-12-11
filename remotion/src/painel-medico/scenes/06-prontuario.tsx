import { useCurrentFrame } from 'remotion';
import { Camera, Cursor, EASE, Headline, PANES, PANE_RADIUS, Scene, StateSwap, Tablet, center, lerp, pointOn, ramp, toCanvas, type CameraKey, type Rect } from '@/kit';
import { headlinesOf } from '../timeline';
import { GROUND, useFilm } from './shared';

const FROM = 'doctor-web-room--prontuario';
const TO = 'doctor-web-room--ia';
const PRESS = 8;
const CLICK = 80;
const SHIFT = 110;
const WIDE = { scale: 0.8, y: 78 };

export function Prontuario() {
  const film = useFilm();
  const frame = useCurrentFrame();
  const wide = film.id === '16:9';
  const before = PANES[FROM];
  const after = PANES[TO];
  const radius = PANE_RADIUS * film.tablet.k;
  const focusOn = (r: Rect): Rect => toCanvas(r, film.tablet);
  const first = focusOn(before.prontuario);
  const keys: CameraKey[] = [
    { at: 0 },
    { at: 38, dur: 20, focus: first, radius },
    { at: CLICK, dur: 18, focus: focusOn(after.ia), radius },
  ];
  const inP = ramp(frame, 38, 58, EASE.inOut);
  const fit = wide ? lerp(1, WIDE.scale, inP) : 1;
  const zoomed = Math.min(2.5, film.w / first.w, film.h / first.h) * (wide ? WIDE.scale : 1);
  const size = film.cursor / zoomed;
  const c = center(before.falarIa);
  const target = pointOn(film.tablet, c.x, c.y);
  const tip = { x: target.x - 5.17 * size, y: target.y - 2.5 * size };
  const start = pointOn(film.tablet, 560, 470);
  const shift = wide ? WIDE.y * inP : lerp(0, SHIFT, ramp(frame, CLICK, CLICK + 18, EASE.inOut));

  return (
    <Scene ground={GROUND.prontuario}>
      {headlinesOf('prontuario').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${shift.toFixed(2)}px) scale(${fit.toFixed(4)})` }}>
        <Camera
          keys={keys}
          overlay={
            <Cursor
              size={size}
              path={[
                { t: 58, x: start.x, y: start.y },
                { t: CLICK - PRESS, x: tip.x, y: tip.y, hold: PRESS },
              ]}
              clicks={[CLICK - PRESS]}
            />
          }
        >
          <Tablet place={film.tablet}>
            <StateSwap a={FROM} b={TO} at={CLICK} />
          </Tablet>
        </Camera>
      </div>
    </Scene>
  );
}
