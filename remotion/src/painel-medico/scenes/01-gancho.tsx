import { useCurrentFrame } from 'remotion';
import { EASE, FootageShot, Scene, Screen, Tablet, lerp, ramp } from '@/kit';
import { footagePoint } from '../layout';
import { FOOTAGE } from '../timeline';
import { GROUND, HANDOFF, useFilm } from './shared';

const F = FOOTAGE.f1;

export function Gancho() {
  const film = useFilm();
  const f = useCurrentFrame();
  const settle = ramp(f, 0, 20, EASE.out);
  const push = { to: 1.05, point: footagePoint(film, F.point), over: 48 };
  return (
    <Scene ground={GROUND.gancho}>
      {F.mode === 'none' ? (
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${lerp(1.04, 1, settle)})`, transformOrigin: '50% 50%', filter: `blur(${lerp(6, 0, settle)}px)` }}>
          <Tablet place={film.tablet}>
            <Screen id={HANDOFF.gancho} />
          </Tablet>
        </div>
      ) : (
        <FootageShot
          src={F.mode === 'video' ? F.src : undefined}
          poster={F.poster}
          startFrom={F.startFrom}
          rate={F.rate}
          frame={film.footage.frame}
          window={film.footage.window}
          radius={film.footage.radius}
          push={push}
        />
      )}
    </Scene>
  );
}
