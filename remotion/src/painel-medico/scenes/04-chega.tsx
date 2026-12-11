import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLOR, DeviceMorph, Defocus, EASE, Finger, Headline, PANES, Phone, Pop, Scene, Screen, Tablet, pointOn, ramp, shotRect } from '@/kit';
import { MORPH, headlinesOf } from '../timeline';
import { GROUND, useFilm } from './shared';

const PROFILE = 'doctor-profile--camila-slot';
const RESUMO = 'doctor-web-patient--resumo';
const TAP = 14;
const POP = { from: 58, to: 92 };
const MORPH_END = MORPH.from + MORPH.frames;

export function Chega() {
  const film = useFilm();
  const frame = useCurrentFrame();
  const r = shotRect(PROFILE, 'agendar');
  const target = pointOn(film.phone, r.x + r.w / 2, r.y + r.h / 2);
  const proxima = PANES[RESUMO].proxima;
  const scale = Math.min(film.zone.w / (proxima.w * film.tablet.k), film.zone.h / (proxima.h * film.tablet.k));
  const cw = proxima.w * film.tablet.k * scale;
  const ch = proxima.h * film.tablet.k * scale;
  const dx = film.zone.x + (film.zone.w - cw) / 2 - (film.w - cw) / 2;
  const y = film.zone.y + (film.zone.h - ch) / 2;
  const fingerIn = ramp(frame, 0, 5);

  return (
    <Scene ground={GROUND['ia-agenda']}>
      <AbsoluteFill style={{ background: COLOR.tile, opacity: ramp(frame, MORPH.from, MORPH_END, EASE.inOut) }} />
      {headlinesOf('chega').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      {frame < MORPH.from ? (
        <Phone place={film.phone}>
          <Screen id={PROFILE} />
        </Phone>
      ) : null}
      {frame >= MORPH.from && frame < MORPH_END ? (
        <DeviceMorph to="tablet" phoneScreen={PROFILE} deskScreen={RESUMO} from={MORPH.from} duration={MORPH.frames} phone={film.phone} desk={film.tablet} phoneFade={[0.02, 0.22]} deskFade={[0.08, 0.4]} />
      ) : null}
      {frame >= MORPH_END ? (
        <Defocus from={POP.from} to={POP.to} blur={6} scale={0.98}>
          <Tablet place={film.tablet}>
            <Screen id={RESUMO} />
          </Tablet>
        </Defocus>
      ) : null}
      <Pop place={film.tablet} shot={RESUMO} rect={proxima} from={POP.from} to={POP.to} scale={scale} dx={dx} y={y} radius={14} />
      <div style={{ position: 'absolute', inset: 0, opacity: fingerIn, pointerEvents: 'none' }}>
        <Finger T={TAP} at={target} size={film.finger} />
      </div>
    </Scene>
  );
}
