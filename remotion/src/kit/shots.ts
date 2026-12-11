import { staticFile } from 'remotion';
import gen from '../shots.gen.json';
import type { Rect } from './tokens';

type Gen = Record<string, Record<string, Rect & { radius: number }>>;
const data = gen as unknown as Gen;

export const DESK_IDS = ['painel-empresa--default', 'relatorios--default', 'agendamentos--medicos', 'doctor-web-home--default'] as const;
export type DeskId = (typeof DESK_IDS)[number];

export const isDesk = (id: string) => (DESK_IDS as readonly string[]).includes(id);

export const shotSize = (id: string) =>
  isDesk(id) ? { w: 1440, h: 900 } : { w: 402, h: data[id]?._height?.h ?? 874 };

export const shotSrc = (id: string) => staticFile(isDesk(id) ? `kit/desk/${id}.png` : `shots/${id}.png`);

export const shotRect = (id: string, name: string): Rect => {
  const r = data[id]?.[name];
  if (!r) throw new Error(`no rect ${id}/${name}`);
  return r;
};

export const shotRadius = (id: string, name: string) => data[id]?.[name]?.radius ?? 0;

export const center = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

export const PANE_RADIUS = 20;

export const PANES = {
  'painel-empresa--default': {
    chart: { x: 288, y: 257.5, w: 709.3, h: 336 },
    vidas: { x: 1013.3, y: 257.5, w: 394.7, h: 336 },
  },
  'agendamentos--medicos': {
    lista: { x: 288, y: 402, w: 1120, h: 498 },
    busca: { x: 288, y: 302, w: 748.7, h: 32 },
    horario: { x: 902.6, y: 525, w: 55.3, h: 32 },
  },
  'relatorios--default': {},
} as const;
