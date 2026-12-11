import type { Marker } from '../registry';
import { TRANSITIONS, type TransitionId } from '../kit/transitions';
import { LAYOUT, norm, type FilmFormat } from './layout';

export type SceneId = 'gancho' | 'planos' | 'medicos' | 'perguntas' | 'perfil' | 'farmacia' | 'cuidado' | 'fim';

export type FootageMode = 'video' | 'still';

export const FOOTAGE = {
  gancho: { mode: 'video' as FootageMode, src: 'footage/gerado/glp1-gancho.mp4', poster: 'people/glp1/paciente-sofa.jpg', rate: 0.75, hold: 156, push: 1.04, source: [1920, 1080] as [number, number], window: { x: 73, y: 0, w: 1655, h: 1080 } },
  cuidado: { mode: 'video' as FootageMode, src: 'footage/gerado/glp1-passeio.mp4', poster: 'people/glp1/paciente-passeio.jpg', rate: 0.75, hold: 156, push: 1.05, source: [1080, 1920] as [number, number], window: { x: 0, y: 330, w: 1080, h: 1290 } },
};

export const PEOPLE = {
  patient: 'people/glp1/paciente.jpg',
  doctors: [
    { photo: 'people/glp1/medico-01.jpg', label: 'Clínica geral' },
    { photo: 'people/glp1/medico-02.jpg', label: 'Nutrição' },
    { photo: 'people/glp1/medico-03.jpg', label: 'Endocrinologia' },
    { photo: 'people/glp1/medico-04.jpg', label: 'Clínica geral' },
    { photo: 'people/glp1/medico-05.jpg', label: 'Nutrição' },
    { photo: 'people/glp1/medico-06.jpg', label: 'Endocrinologia' },
  ],
} as const;

export const MUSIC = {
  pick: null as null | string,
  dir: 'audio/glp1',
  volume: 0.12,
};

export type Seam = { kind: 'splice' } | { kind: TransitionId; options?: Record<string, unknown>; point?: 'centre' };

export type SceneDef = { n: number; id: SceneId; file: string; frames: number; out: Seam };

const SPLICE: Seam = { kind: 'splice' };

export const SCENES: readonly SceneDef[] = [
  { n: 1, id: 'gancho', file: '01-gancho', frames: 156, out: { kind: 'cardHandoff', options: { direction: 'left' } } },
  { n: 2, id: 'planos', file: '02-planos', frames: 240, out: { kind: 'gradPlus', point: 'centre' } },
  { n: 3, id: 'medicos', file: '03-medicos', frames: 250, out: { kind: 'nudgeSlide', options: { direction: 'left' } } },
  { n: 4, id: 'perguntas', file: '04-perguntas', frames: 112, out: { kind: 'lineWipe', options: { direction: 'left' } } },
  { n: 5, id: 'perfil', file: '05-perfil', frames: 160, out: { kind: 'whipPan', options: { direction: 'left', blur: 14 } } },
  { n: 6, id: 'farmacia', file: '06-farmacia', frames: 180, out: { kind: 'gradLight', options: { angle: 115 } } },
  { n: 7, id: 'cuidado', file: '07-cuidado', frames: 128, out: SPLICE },
  { n: 8, id: 'fim', file: '08-fim', frames: 158, out: SPLICE },
];

export const seamFrames = (s: Seam) => (s.kind === 'splice' ? 0 : TRANSITIONS[s.kind].frames);

export const seamOptions = (s: Seam, format: FilmFormat): Record<string, unknown> | undefined => {
  if (s.kind === 'splice') return undefined;
  const l = LAYOUT[format];
  return s.point === 'centre' ? { ...s.options, point: norm(l, l.centre) } : s.options;
};

export const STARTS: readonly number[] = SCENES.reduce<number[]>((acc, _s, i) => {
  if (i === 0) return [0];
  const prev = SCENES[i - 1];
  return [...acc, acc[i - 1] + prev.frames - seamFrames(prev.out)];
}, []);

export const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].frames;

export const sceneOf = (id: SceneId) => SCENES.find((s) => s.id === id);
export const startOf = (id: SceneId) => STARTS[SCENES.findIndex((s) => s.id === id)];

export type Line = { scene: SceneId; text: string; accent: string; from: number; to: number };

export const HOOK: readonly Line[] = [
  { scene: 'gancho', text: 'Caneta para emagrecer sem médico do lado?', accent: 'sem médico do lado?', from: -10, to: 50 },
  { scene: 'gancho', text: 'Na Viva Mais, o médico vem junto.', accent: 'o médico vem junto.', from: 58, to: 118 },
];

export const HEADLINES: readonly Line[] = [
  { scene: 'planos', text: 'Todo plano tem médico.', accent: 'médico.', from: 30, to: 198 },
  { scene: 'medicos', text: 'O médico atende por vídeo.', accent: 'por vídeo.', from: 30, to: 98 },
  { scene: 'medicos', text: 'Médicos de todo o Brasil.', accent: 'todo o Brasil.', from: 126, to: 208 },
  { scene: 'perguntas', text: 'O paciente conta o que busca.', accent: 'o que busca.', from: 34, to: 90 },
  { scene: 'perfil', text: 'O médico lê tudo antes.', accent: 'lê tudo antes.', from: 14, to: 138 },
  { scene: 'cuidado', text: 'O médico segue junto.', accent: 'segue junto.', from: 32, to: 116 },
];

export const headlinesOf = (id: SceneId) => HEADLINES.filter((h) => h.scene === id);

export const PLANS = [
  {
    id: 'essencial',
    name: 'Essencial',
    team: 'Clínico',
    base: null,
    tag: null,
    features: ['Receita digital, se indicada', 'Ajuste de dose pelo app', 'Cupom nas farmácias parceiras'],
    at: 34,
  },
  {
    id: 'completo',
    name: 'Completo',
    team: 'Clínico + Nutricionista',
    base: 'Tudo do Essencial, mais',
    tag: 'Mais escolhido',
    features: ['Plano alimentar para a caneta'],
    at: 96,
  },
  {
    id: 'premium',
    name: 'Premium',
    team: 'Clínico + Nutricionista + Endocrinologista',
    base: 'Tudo do Completo, mais',
    tag: null,
    features: ['Pedido e leitura de exames'],
    at: 150,
  },
] as const;

export const HUB = {
  tileAt: 14,
  intro: 10,
  introScale: 2.2,
  left: { label: 'Médicos', at: 36 },
  right: { label: 'Paciente', at: 52 },
  to: 96,
};

export const ROW = {
  from: 36,
  openAt: 112,
  drift: 2.2,
  to: 208,
  chip: { text: '+2.000 profissionais credenciados', from: 140, to: 208 },
};

export const QUIZ = {
  screen: 'glp1-quiz--objetivo',
  picked: 'glp1-quiz--objetivo-marcado',
  target: 'perderPeso',
  fingerFrom: 74,
  tapAt: 92,
};

export const PROFILE = {
  screen: 'glp1-quiz--perfil',
  pop: { rect: 'texto', from: 46, to: 118, scale: 1.7 },
};

export const PHARMACY = {
  number: { value: 30, prefix: 'até ', suffix: '%', label: 'de desconto na caneta', detail: '20.000 farmácias parceiras', from: 4, to: 140 },
  conveyor: { from: 34, to: 140 },
  logos: [
    { slug: 'drogasil', ratio: 500 / 81 },
    { slug: 'pague-menos', ratio: 500 / 158 },
    { slug: 'panvel', ratio: 500 / 105 },
    { slug: 'drogaria-sao-paulo', ratio: 500 / 90 },
  ],
  pills: ['Cupom nas farmácias parceiras', 'Receita digital, se indicada'],
  note: { text: 'A compra é na farmácia, com a receita do médico.', from: 60, to: 140 },
} as const;

export const CARE = {
  pills: [
    { text: 'Ajuste de dose pelo app', from: 54 },
    { text: 'Nutricionista no plano', from: 64 },
  ],
  pillsTo: 116,
} as const;

export const CLOSE = {
  from: 4,
  pull: 26,
  lines: ['Caneta para emagrecer,', 'com médico do lado.'] as const,
  accent: 'com médico do lado.',
  url: 'vivamais.ai/glp1',
  urlFrom: 92,
};

const closeTextFrom = CLOSE.from + CLOSE.pull + 20;

export const MARKERS: Marker[] = [
  ...SCENES.map((s, i) => ({ frame: STARTS[i], to: STARTS[i] + s.frames, label: `${s.n} · ${s.id}`, kind: 'cena' as const })),
  ...SCENES.slice(0, -1).map((s, i) => {
    const end = STARTS[i] + s.frames;
    const t = seamFrames(s.out);
    const next = SCENES[i + 1].n;
    const label = s.out.kind === 'splice' ? `${s.n}|${next} emenda contínua` : `${s.n}|${next} ${TRANSITIONS[s.out.kind].label}`;
    return t ? { frame: end - t, to: end, label, kind: 'transicao' as const } : { frame: end, label, kind: 'transicao' as const };
  }),
  { frame: startOf('perguntas') + QUIZ.tapAt, label: '4 toque em "Perder peso"', kind: 'transicao' },
  { frame: startOf('medicos') + ROW.openAt, to: startOf('medicos') + ROW.openAt + 20, label: '3 pilha abre em fileira', kind: 'transicao' },
  { frame: startOf('fim') + CLOSE.from, to: startOf('fim') + CLOSE.from + CLOSE.pull, label: '8 Mark-close', kind: 'transicao' },
  ...[...HOOK, ...HEADLINES].map((h) => ({ frame: Math.max(0, startOf(h.scene) + h.from), to: startOf(h.scene) + h.to, label: h.text, kind: 'texto' as const })),
  ...PLANS.map((p, i) => ({
    frame: startOf('planos') + p.at,
    to: startOf('planos') + (PLANS[i + 1]?.at ?? (sceneOf('planos')?.frames ?? 0) - seamFrames(sceneOf('planos')?.out ?? SPLICE)),
    label: `${p.name} · ${p.team}`,
    kind: 'texto' as const,
  })),
  { frame: startOf('medicos') + ROW.chip.from, to: startOf('medicos') + ROW.chip.to, label: ROW.chip.text, kind: 'texto' },
  { frame: startOf('farmacia') + PHARMACY.number.from, to: startOf('farmacia') + PHARMACY.number.to, label: `${PHARMACY.number.prefix}${PHARMACY.number.value}${PHARMACY.number.suffix} ${PHARMACY.number.label}`, kind: 'texto' },
  { frame: startOf('farmacia') + PHARMACY.note.from, to: startOf('farmacia') + PHARMACY.note.to, label: PHARMACY.note.text, kind: 'texto' },
  { frame: startOf('fim') + closeTextFrom, label: CLOSE.lines.join(' '), kind: 'texto' },
  { frame: startOf('fim') + CLOSE.urlFrom, label: CLOSE.url, kind: 'texto' },
];
