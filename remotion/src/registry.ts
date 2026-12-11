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
  formats?: ('9:16' | '16:9' | '4:5')[];
  alpha?: boolean;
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
    id: 'denuncia',
    title: 'Canal de denúncias',
    folder: 'Vídeos',
    fps: 30,
    width: 1080,
    height: 1920,
    audience: 'empresa',
    description: 'Filme de produto 9:16 do canal de denúncias (v2, sem aparelhos): telas reais soltas e grandes, câmera viajando por elas, peças da UI voando, mergulhos e texto cinético; abre e fecha no cartão do logo. Funcionário no app, empresa no painel, gravação de prova, conversa, resolução e link público. Mudo, cronometrado para VO.',
    source: 'remotion/src/denuncia/Denuncia.tsx',
    load: async () => {
      const [m, t] = await Promise.all([import('./denuncia/Denuncia'), import('./denuncia/timeline')]);
      return { component: as(m.Denuncia), durationInFrames: m.DENUNCIA_FRAMES, markers: t.MARKERS };
    },
  },
  {
    id: 'denuncia-v1',
    title: 'Canal de denúncias (v1)',
    folder: 'Vídeos',
    fps: 30,
    width: 1080,
    height: 1920,
    audience: 'empresa',
    description: 'Corte v1 do canal de denúncias, mantido para comparar com a v2.',
    source: 'remotion/src/denuncia/v1/Denuncia.tsx',
    load: async () => {
      const [m, t] = await Promise.all([import('./denuncia/v1/Denuncia'), import('./denuncia/v1/timeline')]);
      return { component: as(m.Denuncia), durationInFrames: m.DENUNCIA_FRAMES, markers: t.MARKERS };
    },
  },
  ...(
    [
      ['painel-medico', 'Painel do médico', 1080, 1920],
      ['painel-medico--16x9', 'Painel do médico (16:9)', 1920, 1080],
    ] as const
  ).map(
    ([id, title, width, height]): Entry => ({
      id,
      title,
      folder: 'Vídeos',
      fps: 30,
      width,
      height,
      audience: 'medico',
      description:
        'Anúncio de 30 s do painel web do médico: gancho com filmagem, recursos do painel pelo menu real, paciente agendando pela Super IA, página do paciente e prontuário com IA. Master 9:16 e corte 16:9 com as mesmas cenas. Trilha leve, funciona mudo.',
      source: 'remotion/src/painel-medico/PainelMedico.tsx',
      load: async () => {
        const [m, t] = await Promise.all([import('./painel-medico/PainelMedico'), import('./painel-medico/timeline')]);
        return { component: as(m.PainelMedico), durationInFrames: m.PAINEL_MEDICO_FRAMES, markers: t.MARKERS };
      },
    }),
  ),
  {
    id: 'glp1',
    title: 'GLP-1',
    folder: 'Vídeos',
    fps: 30,
    width: 1080,
    height: 1920,
    audience: 'paciente',
    description:
      'Anúncio 9:16 de ~41 s dos planos GLP-1, à maneira do filme do Wellhub: gancho em texto grande, fileira dos três planos, médicos de todo o Brasil ligados ao paciente, perfil real do app lido pelo médico, desconto de até 30% nas farmácias parceiras e fecho no lockup. Palco emoldurado, emendas da casa e de gradiente. Mudo.',
    source: 'remotion/src/glp1/Glp1.tsx',
    load: async () => {
      const [m, t] = await Promise.all([import('./glp1/Glp1'), import('./glp1/timeline')]);
      return { component: as(m.Glp1), durationInFrames: m.GLP1_FRAMES, markers: t.MARKERS };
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
