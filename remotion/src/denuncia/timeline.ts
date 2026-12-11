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

export type Seam = { kind: 'splice' } | { kind: TransitionId; options?: Record<string, unknown> };

export type SceneDef = { n: number; id: SceneId; frames: number; act: Act; out: Seam };

export type Pt2 = [number, number];

export const POINTS = {
  tap: [0.2662, 0.5732],
  protocolo: [0.3307, 0.4306],
  linha: [0.15546, 0.610938],
  gerenciar: [0.842593, 0.599479],
  dialogo: [0.1686, 0.2444],
  centro: [0.5, 0.5],
  posicao: [0.5, 0.5848],
  enviarPublico: [0.5, 0.8844],
} as const satisfies Record<string, Pt2>;

const HOUSE = { ground: 'transparent' };
const DIVE = { ...HOUSE, depth: 7, cut: 0.5, through: true };
const WHIP = { blur: 10 };
const SPLICE: Seam = { kind: 'splice' };

export const SCENES: readonly SceneDef[] = [
  { n: 1, id: 'abertura', frames: 372, act: 'cartao', out: SPLICE },
  { n: 2, id: 'perfil', frames: 76, act: 'funcionario', out: SPLICE },
  { n: 3, id: 'canal', frames: 130, act: 'funcionario', out: { kind: 'tapIris', options: { ...HOUSE, fill: GROUNDS.funcionario, point: POINTS.tap, edge: true } } },
  { n: 4, id: 'anonima', frames: 144, act: 'funcionario', out: SPLICE },
  { n: 5, id: 'tipo-local', frames: 194, act: 'funcionario', out: SPLICE },
  { n: 6, id: 'gravar', frames: 178, act: 'funcionario', out: SPLICE },
  { n: 7, id: 'galeria', frames: 144, act: 'funcionario', out: SPLICE },
  { n: 8, id: 'enviar', frames: 140, act: 'funcionario', out: { kind: 'diveIn', options: { ...DIVE, point: POINTS.protocolo, pointIn: POINTS.linha } } },
  { n: 9, id: 'caixa', frames: 170, act: 'empresa', out: { kind: 'diveIn', options: { ...DIVE, point: POINTS.gerenciar, pointIn: POINTS.dialogo } } },
  { n: 10, id: 'identidade', frames: 140, act: 'empresa', out: SPLICE },
  { n: 11, id: 'conversa', frames: 170, act: 'empresa', out: { kind: 'whipPan', options: { ...WHIP, direction: 'right' } } },
  { n: 12, id: 'resposta', frames: 196, act: 'funcionario', out: { kind: 'whipPan', options: { ...WHIP, direction: 'left' } } },
  { n: 13, id: 'posicionamento', frames: 246, act: 'empresa', out: { kind: 'gradWipe', options: { direction: 'right' } } },
  { n: 14, id: 'resolvida', frames: 124, act: 'funcionario', out: { kind: 'plusMask', options: { ...HOUSE, fill: GROUNDS.publico, point: POINTS.posicao } } },
  { n: 15, id: 'link-publico', frames: 176, act: 'publico', out: { kind: 'tapIris', options: { ...HOUSE, fill: GROUNDS.publico, point: POINTS.enviarPublico, flat: true, edge: true } } },
  { n: 16, id: 'fim', frames: 220, act: 'publico', out: SPLICE },
];

export const seamFrames = (s: Seam) => (s.kind === 'splice' ? 0 : TRANSITIONS[s.kind].frames);

export const STARTS: readonly number[] = SCENES.reduce<number[]>((acc, s, i) => {
  if (i === 0) return [0];
  const prev = SCENES[i - 1];
  return [...acc, acc[i - 1] + prev.frames - seamFrames(prev.out)];
}, []);

export const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].frames;

export const startOf = (id: SceneId) => STARTS[SCENES.findIndex((s) => s.id === id)];

export const OPEN = { hold: 326, push: 22 } as const;

export const INTRO = {
  head: { at: 1, dur: 17, lockupW: 420, lockupTop: 236, textTop: 399, textSize: 41, to: 322 },
  size: 84,
  beats: [
    { slot: 'I1', lines: ['Onde o colaborador', 'conta o que aconteceu', 'no trabalho.'], accent: 'no trabalho.', top: 810, from: 10, to: 78 },
    { slot: 'I3', lines: ['Com nome', 'ou anônimo.'], accent: 'anônimo.', top: 860, from: 186, to: 224 },
    { slot: 'I4', lines: ['A empresa recebe', 'e responde.'], accent: 'responde.', top: 860, from: 230, to: 276 },
    { slot: 'I5', lines: ['No app,', 'funciona assim.'], accent: 'funciona assim.', top: 860, from: 282, to: 328 },
  ],
  swap: { slot: 'I2', prefix: 'Vale pra', words: ['assédio,', 'conduta inadequada,', 'risco à segurança.'], top: 858, size: 66, from: 84, to: 180, hold: 22, swap: 12 },
} as const;

export const MARK = { openFrom: OPEN.hold + 20, openEnd: OPEN.hold + 23 + OPEN.push, closeFrom: 76, closeEnd: 102 } as const;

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
  { slot: 'T01', scene: 'abertura', kind: 'Card', text: 'Canal de denúncias.', accent: 'denúncias', lines: ['Canal de denúncias.'], from: 0, to: 322 },
  { slot: 'T02', scene: 'perfil', kind: 'WordRise', text: 'Sem precisar se expor.', accent: 'se expor', from: 4, to: 66 },
  { slot: 'T03', scene: 'canal', kind: 'Headline', text: 'As regras são da empresa.', accent: 'da empresa', from: 6, to: 92 },
  { slot: 'T04', scene: 'anonima', kind: 'Headline', text: 'Ninguém sabe quem foi.', accent: 'quem foi', from: 22, to: 134 },
  { slot: 'T05', scene: 'tipo-local', kind: 'Headline', text: 'Quem viu define a gravidade.', accent: 'gravidade', from: 4, to: 172 },
  { slot: 'T06', scene: 'gravar', kind: 'WordRise', text: 'Aconteceu de novo? Gravou.', accent: 'Gravou.', from: 14, to: 164, late: { word: 'Gravou.', at: 92 } },
  { slot: 'T07', scene: 'galeria', kind: 'Headline', text: 'Ou anexou o que já tinha.', accent: 'já tinha', from: 4, to: 132 },
  { slot: 'T08', scene: 'enviar', kind: 'Headline', text: 'Um protocolo. Nenhum nome.', accent: 'Nenhum nome', from: 50, to: 110 },
  { slot: 'T09a', scene: 'caixa', kind: 'LineMask', text: 'Agora, no painel da empresa.', accent: 'painel da empresa', from: 22, to: 62 },
  { slot: 'T09b', scene: 'caixa', kind: 'Headline', text: 'O urgente aparece primeiro.', accent: 'urgente', from: 74, to: 136 },
  { slot: 'T10', scene: 'identidade', kind: 'Headline', text: 'Chega o relato, não o nome.', accent: 'não o nome', from: 22, to: 114 },
  { slot: 'T11', scene: 'conversa', kind: 'Headline', text: 'A empresa pergunta às cegas.', accent: 'às cegas', from: 14, to: 146, exit: 'right' },
  { slot: 'T12', scene: 'resposta', kind: 'Headline', text: 'A resposta chega no app.', accent: 'no app', from: 14, to: 172, enter: 'right', exit: 'left' },
  { slot: 'T13', scene: 'posicionamento', kind: 'Headline', text: 'Cada decisão, por escrito.', accent: 'por escrito', from: 14, to: 214, enter: 'left' },
  { slot: 'T14', scene: 'resolvida', kind: 'Headline', text: 'O colaborador vê o desfecho.', accent: 'o desfecho', from: 24, to: 88 },
  { slot: 'T15', scene: 'link-publico', kind: 'LineMask', text: 'Sem login, só com o link.', accent: 'só com o link', from: 26, to: 146 },
  { slot: 'T16', scene: 'fim', kind: 'EndLine', text: 'Pra que falar não custe nada a quem fala.', accent: 'nada', lines: ['Pra que falar não custe', 'nada a quem fala.'], from: 122 },
];

export const headlinesOf = (id: SceneId) => HEADLINES.filter((h) => h.scene === id);

const seamLabel = (s: SceneDef) => `${s.n}|${s.n + 1} ${s.out.kind === 'splice' ? 'emenda contínua' : TRANSITIONS[s.out.kind].label}`;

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
