import type { Marker } from '../registry';
import { TRANSITIONS, type TransitionId } from '../kit/transitions';

export type SceneId =
  | 'abertura'
  | 'perfil'
  | 'canal'
  | 'anonima'
  | 'tipo-local'
  | 'gravar'
  | 'galeria'
  | 'enviar'
  | 'caixa'
  | 'identidade'
  | 'conversa'
  | 'resposta'
  | 'posicionamento'
  | 'resolvida'
  | 'link-publico'
  | 'fim';

export const GROUNDS = {
  cartao: 'fundo-halo-claro',
  funcionario: 'fundo-nevoa-lilas',
  empresa: 'fundo-pauta-clara',
  publico: 'fundo-simbolo-suave',
} as const;

export type Act = keyof typeof GROUNDS;

export type PendingKind = 'lineWipe';

export type Seam =
  | { kind: 'splice' }
  | { kind: TransitionId; frames?: number; options?: Record<string, unknown>; pending?: PendingKind };

export type SceneDef = { n: number; id: SceneId; frames: number; act: Act; out: Seam };

export type Pt2 = [number, number];

export const POINTS = {
  tap: [0.2662, 0.5732],
  protocolo: [0.3303, 0.5302],
  linha: [0.1319, 0.5304],
  gerenciar: [0.8667, 0.5217],
  dialogo: [0.1686, 0.2444],
  centro: [0.5, 0.5],
} as const satisfies Record<string, Pt2>;

export const LINE_WIPE_FRAMES = 14;

const HOUSE = { ground: 'transparent' };
const DIVE = { ...HOUSE, depth: 7, cut: 0.5, through: true };
const WHIP = { blur: 10 };
const TIME_JUMP: Seam = { kind: 'focusPull', frames: LINE_WIPE_FRAMES, pending: 'lineWipe', options: { ...HOUSE, direction: 'right', angle: 20 } };
const SPLICE: Seam = { kind: 'splice' };

export const SCENES: readonly SceneDef[] = [
  { n: 1, id: 'abertura', frames: 112, act: 'cartao', out: SPLICE },
  { n: 2, id: 'perfil', frames: 84, act: 'funcionario', out: SPLICE },
  { n: 3, id: 'canal', frames: 130, act: 'funcionario', out: { kind: 'tapIris', options: { ...HOUSE, fill: GROUNDS.funcionario, point: POINTS.tap } } },
  { n: 4, id: 'anonima', frames: 144, act: 'funcionario', out: SPLICE },
  { n: 5, id: 'tipo-local', frames: 194, act: 'funcionario', out: TIME_JUMP },
  { n: 6, id: 'gravar', frames: 196, act: 'funcionario', out: SPLICE },
  { n: 7, id: 'galeria', frames: 144, act: 'funcionario', out: SPLICE },
  { n: 8, id: 'enviar', frames: 156, act: 'funcionario', out: { kind: 'diveIn', options: { ...DIVE, point: POINTS.protocolo, pointIn: POINTS.linha } } },
  { n: 9, id: 'caixa', frames: 170, act: 'empresa', out: { kind: 'diveIn', options: { ...DIVE, point: POINTS.gerenciar, pointIn: POINTS.dialogo } } },
  { n: 10, id: 'identidade', frames: 140, act: 'empresa', out: TIME_JUMP },
  { n: 11, id: 'conversa', frames: 210, act: 'empresa', out: { kind: 'whipPan', options: { ...WHIP, direction: 'right' } } },
  { n: 12, id: 'resposta', frames: 196, act: 'funcionario', out: { kind: 'whipPan', options: { ...WHIP, direction: 'left' } } },
  { n: 13, id: 'posicionamento', frames: 212, act: 'empresa', out: { kind: 'gradWipe', options: { direction: 'right' } } },
  { n: 14, id: 'resolvida', frames: 124, act: 'funcionario', out: { kind: 'plusMask', options: { ...HOUSE, fill: GROUNDS.publico, point: POINTS.centro } } },
  { n: 15, id: 'link-publico', frames: 176, act: 'publico', out: TIME_JUMP },
  { n: 16, id: 'fim', frames: 196, act: 'publico', out: SPLICE },
];

export const seamFrames = (s: Seam) => (s.kind === 'splice' ? 0 : s.frames ?? TRANSITIONS[s.kind].frames);

export const STARTS: readonly number[] = SCENES.reduce<number[]>((acc, s, i) => {
  if (i === 0) return [0];
  const prev = SCENES[i - 1];
  return [...acc, acc[i - 1] + prev.frames - seamFrames(prev.out)];
}, []);

export const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].frames;

export const startOf = (id: SceneId) => STARTS[SCENES.findIndex((s) => s.id === id)];

export const MARK = { openFrom: 76, openEnd: 105, closeFrom: 76, closeEnd: 102 } as const;

export type GroundStep = { at: number; id: string; fade: number };

export const GROUND_STEPS: readonly GroundStep[] = [
  { at: 0, id: GROUNDS.cartao, fade: 0 },
  { at: startOf('abertura') + MARK.openEnd, id: GROUNDS.funcionario, fade: 0 },
  { at: startOf('caixa') + 11, id: GROUNDS.empresa, fade: 8 },
  { at: startOf('resposta') + 7, id: GROUNDS.funcionario, fade: 6 },
  { at: startOf('posicionamento') + 7, id: GROUNDS.empresa, fade: 6 },
  { at: startOf('resolvida') + 12, id: GROUNDS.funcionario, fade: 0 },
  { at: startOf('link-publico') + 26, id: GROUNDS.publico, fade: 0 },
  { at: startOf('fim') + MARK.closeFrom, id: GROUNDS.cartao, fade: 0 },
];

export const URL_PUBLICA = { base: 'app.vivamais.ai/', path: 'canal-denuncias/horizonte-etica' } as const;

export type HeadlineKind = 'Card' | 'WordRise' | 'LineMask' | 'Headline' | 'EndLine';

export type Travel = 'left' | 'right';

export type HeadlineDef = {
  slot: string;
  scene: SceneId;
  kind: HeadlineKind;
  text: string;
  accent: string;
  from: number;
  to?: number;
  lines?: readonly string[];
  late?: { word: string; at: number };
  enter?: Travel;
  exit?: Travel;
};

export const HEADLINES: readonly HeadlineDef[] = [
  { slot: 'T01', scene: 'abertura', kind: 'Card', text: 'Denunciar é difícil quando o seu nome vai junto.', accent: 'seu nome', lines: ['Denunciar é difícil', 'quando o seu nome vai junto.'], from: 0, to: 56 },
  { slot: 'T02', scene: 'perfil', kind: 'WordRise', text: 'Conte sem ir até o RH.', accent: 'sem ir', from: 4, to: 68 },
  { slot: 'T03', scene: 'canal', kind: 'Headline', text: 'As regras da sua empresa.', accent: 'sua empresa', from: 6, to: 92 },
  { slot: 'T04', scene: 'anonima', kind: 'Headline', text: 'Ninguém sabe que foi você.', accent: 'foi você', from: 22, to: 134 },
  { slot: 'T05', scene: 'tipo-local', kind: 'Headline', text: 'Você diz o quanto é grave.', accent: 'grave', from: 4, to: 172 },
  { slot: 'T06', scene: 'gravar', kind: 'WordRise', text: 'Aconteceu de novo? Grave.', accent: 'Grave.', from: 14, to: 182, late: { word: 'Grave.', at: 92 } },
  { slot: 'T07', scene: 'galeria', kind: 'Headline', text: 'Ou mande o que já tem.', accent: 'já tem', from: 4, to: 132 },
  { slot: 'T08', scene: 'enviar', kind: 'Headline', text: 'Um protocolo. Nenhum nome.', accent: 'Nenhum nome', from: 50, to: 126 },
  { slot: 'T09a', scene: 'caixa', kind: 'LineMask', text: 'Enquanto isso, no RH.', accent: 'no RH', from: 22, to: 62 },
  { slot: 'T09b', scene: 'caixa', kind: 'Headline', text: 'O urgente aparece primeiro.', accent: 'urgente', from: 74, to: 136 },
  { slot: 'T10', scene: 'identidade', kind: 'Headline', text: 'Chega o relato, não o nome.', accent: 'não o nome', from: 22, to: 114 },
  { slot: 'T11', scene: 'conversa', kind: 'Headline', text: 'O RH pergunta às cegas.', accent: 'às cegas', from: 14, to: 186, exit: 'right' },
  { slot: 'T12', scene: 'resposta', kind: 'Headline', text: 'A resposta chega até você.', accent: 'até você', from: 14, to: 172, enter: 'right', exit: 'left' },
  { slot: 'T13', scene: 'posicionamento', kind: 'Headline', text: 'Cada decisão, por escrito.', accent: 'por escrito', from: 14, to: 178, enter: 'left' },
  { slot: 'T14', scene: 'resolvida', kind: 'Headline', text: 'Você sabe o que foi feito.', accent: 'o que foi feito', from: 24, to: 88 },
  { slot: 'T15', scene: 'link-publico', kind: 'LineMask', text: 'Sem login, só com o link.', accent: 'só com o link', from: 26, to: 150 },
  { slot: 'T16', scene: 'fim', kind: 'EndLine', text: 'Pra que falar não custe nada a quem fala.', accent: 'nada', lines: ['Pra que falar não custe', 'nada a quem fala.'], from: 122 },
];

export const headlinesOf = (id: SceneId) => HEADLINES.filter((h) => h.scene === id);

const seamLabel = (s: SceneDef) => {
  if (s.out.kind === 'splice') return `${s.n}|${s.n + 1} emenda contínua`;
  const name = TRANSITIONS[s.out.kind].label;
  return s.out.pending ? `${s.n}|${s.n + 1} ${s.out.pending} (provisório: ${name})` : `${s.n}|${s.n + 1} ${name}`;
};

export const MARKERS: Marker[] = [
  ...SCENES.map((s, i) => ({ frame: STARTS[i], to: STARTS[i] + s.frames, label: `${s.n} · ${s.id}`, kind: 'cena' as const })),
  ...SCENES.slice(0, -1).map((s, i) => {
    const end = STARTS[i] + s.frames;
    const t = seamFrames(s.out);
    const label = seamLabel(s);
    return t ? { frame: end - t, to: end, label, kind: 'transicao' as const } : { frame: end, label, kind: 'transicao' as const };
  }),
  ...HEADLINES.map((h) => ({ frame: startOf(h.scene) + h.from, to: h.to === undefined ? undefined : startOf(h.scene) + h.to, label: `${h.slot} ${h.text}`, kind: 'texto' as const })),
];
