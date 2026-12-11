import { phonePlace, type Place } from '../kit/devices';
import type { Pt, Rect } from '../kit/tokens';

export type FilmFormat = '9:16' | '4:5';

export const formatOf = (w: number, h: number): FilmFormat => (w / h > 0.7 ? '4:5' : '9:16');

export type FilmLayout = {
  id: FilmFormat;
  w: number;
  h: number;
  frame: { inset: number; radius: number };
  phone: Place;
  centre: Pt;
  hook: { text: Rect; photo: Rect };
  plans: { cy: number; card: { w: number; h: number } };
  hub: { node: number; tile: number; reach: number };
  doctors: { y: number; card: { w: number; h: number } };
  pharmacy: { rows: readonly number[]; pill: number; note: number };
  care: { panel: Rect };
  finger: number;
};

export const LAYOUT: Record<FilmFormat, FilmLayout> = {
  '9:16': {
    id: '9:16',
    w: 1080,
    h: 1920,
    frame: { inset: 20, radius: 44 },
    phone: phonePlace(540, 975, 1.25),
    centre: { x: 540, y: 900 },
    hook: { text: { x: 88, y: 250, w: 904, h: 570 }, photo: { x: 88, y: 900, w: 904, h: 590 } },
    plans: { cy: 900, card: { w: 560, h: 720 } },
    hub: { node: 220, tile: 320, reach: 390 },
    doctors: { y: 900, card: { w: 380, h: 476 } },
    pharmacy: { rows: [930, 1050, 1170], pill: 100, note: 1310 },
    care: { panel: { x: 88, y: 420, w: 904, h: 1080 } },
    finger: 1,
  },
  '4:5': {
    id: '4:5',
    w: 1080,
    h: 1350,
    frame: { inset: 18, radius: 40 },
    phone: phonePlace(540, 790, 1.1),
    centre: { x: 540, y: 700 },
    hook: { text: { x: 80, y: 110, w: 920, h: 470 }, photo: { x: 80, y: 640, w: 920, h: 600 } },
    plans: { cy: 700, card: { w: 500, h: 620 } },
    hub: { node: 156, tile: 240, reach: 380 },
    doctors: { y: 700, card: { w: 280, h: 350 } },
    pharmacy: { rows: [836, 952, 1068], pill: 104, note: 1196 },
    care: { panel: { x: 80, y: 250, w: 920, h: 1000 } },
    finger: 0.9,
  },
};

export const norm = (l: FilmLayout, at: Pt): [number, number] => [at.x / l.w, at.y / l.h];

export const hubSpots = (l: FilmLayout): { left: Pt; centre: Pt; right: Pt } => ({
  left: { x: l.centre.x - l.hub.reach, y: l.centre.y },
  centre: l.centre,
  right: { x: l.centre.x + l.hub.reach, y: l.centre.y },
});
