import { Cursor, Defocus, Headline, PANES, Pop, Scene, ScrollSwap, Tablet, pointOn } from '@/kit';
import { headlinesOf } from '../timeline';
import { GROUND, useFilm } from './shared';

const TOP = 'doctor-web-patient--resumo';
const END = 'doctor-web-patient--historico';
const SCROLL = 440;
const PAD = 12;

export function Paciente() {
  const film = useFilm();
  const clip = PANES[TOP].rolagem;
  const h = PANES[END].historico;
  const rect = { x: h.x - PAD, y: h.y - PAD, w: h.w + 2 * PAD, h: h.h + 2 * PAD };
  const wide = film.id === '16:9';
  const k = film.tablet.k;
  const scale = wide ? Math.min(film.zone.w / (rect.w * k), film.zone.h / (rect.h * k)) : Math.min(3, (film.w - 176) / (rect.w * k));
  const ch = rect.h * k * scale;
  const dx = wide ? film.zone.x + film.zone.w / 2 - film.w / 2 : 0;
  const y = wide ? film.zone.y + (film.zone.h - ch) / 2 : 440;
  const rest = pointOn(film.tablet, 700, 560);
  const from = pointOn(film.tablet, 900, 760);
  const path = [
    { t: 12, x: from.x, y: from.y },
    { t: 18, x: rest.x, y: rest.y },
  ];
  return (
    <Scene ground={GROUND.paciente}>
      <Defocus from={46} to={88}>
        <Tablet place={film.tablet}>
          <ScrollSwap
            stops={[
              { id: TOP, y: 0 },
              { id: END, y: SCROLL },
            ]}
            clip={clip}
            from={18}
            dur={24}
          />
        </Tablet>
      </Defocus>
      <Pop place={film.tablet} shot={END} rect={rect} from={46} to={88} scale={scale} dx={dx} y={y} radius={14} />
      <Cursor size={film.cursor} path={path} />
      {headlinesOf('paciente').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
    </Scene>
  );
}
