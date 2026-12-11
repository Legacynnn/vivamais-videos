import { phonePlace, tabletPlace, type Place } from '../kit/devices';
import type { Pt, Rect } from '../kit/tokens';

export type FilmFormat = '9:16' | '16:9';

export const formatOf = (w: number, h: number): FilmFormat => (w > h ? '16:9' : '9:16');

export const WEB = { w: 1440, h: 900 };
export const FOOTAGE_SOURCE = { w: 1080, h: 1920 };

export const webPlace = tabletPlace;

export type FilmLayout = {
  id: FilmFormat;
  w: number;
  h: number;
  tablet: Place;
  phone: Place;
  zone: Rect;
  cursor: number;
  finger: number;
  footage: { frame: Rect; window: Rect; radius: number };
};

export const LAYOUT: Record<FilmFormat, FilmLayout> = {
  '9:16': {
    id: '9:16',
    w: 1080,
    h: 1920,
    tablet: webPlace(540, 770, 0.66),
    phone: phonePlace(540, 950, 1.3),
    zone: { x: 88, y: 1116, w: 904, h: 384 },
    cursor: 1.7,
    finger: 1,
    footage: { frame: { x: 0, y: 0, w: 1080, h: 1920 }, window: { x: 0, y: 0, w: 1080, h: 1920 }, radius: 0 },
  },
  '16:9': {
    id: '16:9',
    w: 1920,
    h: 1080,
    tablet: webPlace(603, 598, 0.74),
    phone: phonePlace(603, 612, 0.9),
    zone: { x: 1196, y: 254, w: 644, h: 688 },
    cursor: 1.4,
    finger: 0.8,
    footage: { frame: { x: 630, y: 186, w: 660, h: 825 }, window: { x: 0, y: 285, w: 1080, h: 1350 }, radius: 32 },
  },
};

export const LOGO_AT: Pt = { x: 48, y: 44 };

export const normOn = (l: FilmLayout, place: Place, at: Pt): [number, number] => [(place.ox + at.x * place.k) / l.w, (place.oy + at.y * place.k) / l.h];

export const footagePoint = (l: FilmLayout, point: readonly [number, number]): [number, number] => {
  const { frame, window } = l.footage;
  const x = frame.x + ((point[0] * FOOTAGE_SOURCE.w - window.x) / window.w) * frame.w;
  const y = frame.y + ((point[1] * FOOTAGE_SOURCE.h - window.y) / window.h) * frame.h;
  return [x / l.w, y / l.h];
};
