import type { Marker } from '../../registry';

export const LEAD = 30;
export const TAIL = 30;

export const gradDuration = (frames: number) => LEAD + frames + TAIL;

export const gradMarkers = (frames: number, cut = 0.5): Marker[] => [
  { frame: LEAD, label: 'Início', kind: 'transicao' },
  { frame: LEAD + Math.round(frames * cut), label: 'Pico (corte)', kind: 'transicao' },
  { frame: LEAD + frames, label: 'Fim', kind: 'transicao' },
];
