import { Cursor, DeskSwapSeries, FeatureList, GlassSheen, PANES, Scene, Tablet, center, pointOn } from '@/kit';
import { FEATURES } from '../timeline';
import { GROUND, useFilm } from './shared';

const HOME = 'doctor-web-home--default';
const PRESS = 8;

export function Painel() {
  const film = useFilm();
  const rects = PANES[HOME];
  const size = film.cursor;
  const tip = (r: (typeof rects)[keyof typeof rects]) => {
    const c = pointOn(film.tablet, center(r).x, center(r).y);
    return { x: c.x - 5.17 * size, y: c.y - 2.5 * size };
  };
  const items = FEATURES.items;
  const stops = items.map((item) => ({ at: item.at, ...tip(rects[item.nav]) }));
  const first = pointOn(film.tablet, 760, 640);
  const path = [
    { t: 34, x: first.x, y: first.y },
    ...stops.map((s, i) => ({ t: s.at - PRESS, x: s.x, y: s.y, hold: i === stops.length - 1 ? 14 : PRESS })),
  ];
  return (
    <Scene ground={GROUND.painel}>
      <Tablet place={film.tablet}>
        <DeskSwapSeries a={HOME} steps={items.map((i) => ({ at: i.at, id: i.screen }))} left={rects.trilho.w} />
      </Tablet>
      <GlassSheen place={film.tablet} device="desk" at={24} dur={26} strength={0.35} />
      <FeatureList items={items.map((i) => ({ label: i.label, at: i.at }))} from={FEATURES.from} to={FEATURES.to} rect={film.zone} />
      <Cursor size={size} path={path} clicks={stops.map((s) => s.at - PRESS)} />
    </Scene>
  );
}
