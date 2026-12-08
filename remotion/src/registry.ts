import type { ComponentType } from 'react';
import { KIT_ENTRIES } from './kit/registry';
import { FLOW_ENTRIES } from './flows/entries';
import { TALK_ENTRIES } from './talk/entries';
import { BEAT_ENTRIES } from './talk/beat-entries';

export type MarkerKind = 'cena' | 'transicao' | 'texto';

export type Marker = { frame: number; to?: number; label: string; kind: MarkerKind };

export type Loaded = {
  component: ComponentType<Record<string, unknown>>;
  durationInFrames: number;
  markers?: Marker[];
};

export type Entry = {
  id: string;
  title: string;
  folder: string;
  fps: number;
  width: number;
  height: number;
  description?: string;
  usage?: string;
  talk?: { doc: string; cut: string };
  tags?: string[];
  audience?: 'paciente' | 'medico' | 'empresa';
  group?: string;
  source?: string;
  load: () => Promise<Loaded>;
};

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;

const VIDEOS: Entry[] = [
  {
    id: 'jornada',
    title: 'Jornada do médico',
    folder: 'Vídeos',
    fps: 30,
    width: 1920,
    height: 1080,
    load: async () => {
      const [m, t] = await Promise.all([import('./jornada/Jornada'), import('./jornada/kit/timeline')]);
      return {
        component: as(m.Jornada),
        durationInFrames: m.JORNADA_FRAMES,
        markers: [
          ...t.SHOTS.map((s) => ({ frame: s.from, to: s.to, label: s.id, kind: 'cena' as const })),
          ...t.SEAMS.map((s) => ({ frame: s.at - Math.round(s.T / 2), to: s.at + Math.round(s.T / 2), label: `${s.id} · ${s.kind}`, kind: 'transicao' as const })),
        ],
      };
    },
  },
  {
    id: 'prontuario',
    title: 'Prontuário com IA',
    folder: 'Vídeos',
    fps: 30,
    width: 1080,
    height: 1920,
    load: async () => {
      const [m, t] = await Promise.all([import('./prontuario/Prontuario'), import('./prontuario/timeline')]);
      return {
        component: as(m.Prontuario),
        durationInFrames: m.PRONTUARIO_FRAMES,
        markers: [
          ...t.SHOTS.map((s) => ({ frame: s.from, to: s.to, label: s.id, kind: 'cena' as const })),
          ...t.SEAMS.map((s) => ({ frame: s.at, to: s.at + t.SEAM_T, label: s.id, kind: 'transicao' as const })),
          ...t.HEADLINES.map((h) => ({ frame: h.from, to: h.to, label: h.text, kind: 'texto' as const })),
        ],
      };
    },
  },
  {
    id: 'ia-aplicada',
    title: 'IA aplicada',
    folder: 'Vídeos',
    fps: 30,
    width: 1080,
    height: 1920,
    load: async () => {
      const m = await import('./ia-aplicada/IAAplicada');
      return { component: as(m.IAAplicada), durationInFrames: m.IA_FRAMES };
    },
  },
  {
    id: 'agendamento',
    title: 'Agendamento',
    folder: 'Vídeos',
    fps: 30,
    width: 1080,
    height: 1920,
    load: async () => {
      const m = await import('./agendamento/Agendamento');
      return { component: as(m.Agendamento), durationInFrames: m.AGENDAMENTO_FRAMES };
    },
  },
  {
    id: 'booking',
    title: 'Booking (piloto)',
    folder: 'Pilotos',
    fps: 30,
    width: 1080,
    height: 1920,
    load: async () => {
      const m = await import('./Booking');
      return { component: as(m.Booking), durationInFrames: m.BOOKING_FRAMES };
    },
  },
  {
    id: 'search-pilot',
    title: 'Busca (piloto)',
    folder: 'Pilotos',
    fps: 30,
    width: 1080,
    height: 1920,
    load: async () => {
      const m = await import('./SearchPilot');
      return { component: as(m.SearchPilot), durationInFrames: m.SEARCH_PILOT_FRAMES };
    },
  },
  {
    id: 'SalaPreview',
    title: 'Sala (preview)',
    folder: 'Pilotos',
    fps: 30,
    width: 1280,
    height: 800,
    load: async () => {
      const m = await import('./jornada/ports/SalaPreview');
      return { component: as(m.SalaPreview), durationInFrames: m.SALA_PREVIEW_FRAMES };
    },
  },
];

export const REGISTRY: Entry[] = [...TALK_ENTRIES, ...VIDEOS, ...FLOW_ENTRIES, ...KIT_ENTRIES, ...BEAT_ENTRIES];

export function findEntry(id: string): Entry | undefined {
  return REGISTRY.find((e) => e.id === id);
}

export { talkMeta, talkEntryId, TALK_FOLDER } from './talk/entries';
