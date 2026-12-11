import type { Marker } from '../../registry';
import { TRANSITIONS, type TransitionId } from '../../kit/transitions';

export type SceneId =
  | 'perfil'
  | 'canal'
  | 'anonima'
  | 'tipo-local'
  | 'provas'
  | 'protocolo'
  | 'caixa'
  | 'identidade'
  | 'conversa'
  | 'resposta'
  | 'posicionamento'
  | 'resolvida'
  | 'link-publico'
  | 'fim';

export type Seam = { kind: 'splice' } | { kind: TransitionId; options?: Record<string, unknown> };

export type SceneDef = { n: number; id: SceneId; frames: number; out: Seam };

const WHIP = { blur: 10 };

export const SCENES: readonly SceneDef[] = [
  { n: 1, id: 'perfil', frames: 180, out: { kind: 'splice' } },
  { n: 2, id: 'canal', frames: 140, out: { kind: 'splice' } },
  { n: 3, id: 'anonima', frames: 160, out: { kind: 'splice' } },
  { n: 4, id: 'tipo-local', frames: 172, out: { kind: 'focusPull' } },
  { n: 5, id: 'provas', frames: 140, out: { kind: 'splice' } },
  { n: 6, id: 'protocolo', frames: 140, out: { kind: 'splice' } },
  { n: 7, id: 'caixa', frames: 164, out: { kind: 'splice' } },
  { n: 8, id: 'identidade', frames: 200, out: { kind: 'focusPull' } },
  { n: 9, id: 'conversa', frames: 200, out: { kind: 'whipPan', options: { ...WHIP, direction: 'right' } } },
  { n: 10, id: 'resposta', frames: 240, out: { kind: 'whipPan', options: { ...WHIP, direction: 'left' } } },
  { n: 11, id: 'posicionamento', frames: 250, out: { kind: 'whipPan', options: { ...WHIP, direction: 'right' } } },
  { n: 12, id: 'resolvida', frames: 120, out: { kind: 'pushThrough' } },
  { n: 13, id: 'link-publico', frames: 150, out: { kind: 'focusPull' } },
  { n: 14, id: 'fim', frames: 150, out: { kind: 'splice' } },
];

export const seamFrames = (s: Seam) => (s.kind === 'splice' ? 0 : TRANSITIONS[s.kind].frames);

export const STARTS: readonly number[] = SCENES.reduce<number[]>((acc, s, i) => {
  if (i === 0) return [0];
  const prev = SCENES[i - 1];
  return [...acc, acc[i - 1] + prev.frames - seamFrames(prev.out)];
}, []);

export const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].frames;

export const startOf = (id: SceneId) => STARTS[SCENES.findIndex((s) => s.id === id)];

export const MORPH = { scene: 'caixa' as SceneId, from: 6, frames: 38 };

export type HeadlineDef = { scene: SceneId; text: string; accent: string; from: number; to?: number; kind: 'WordRise' | 'LineMask' | 'Headline' };

export const HEADLINES: readonly HeadlineDef[] = [
  { scene: 'perfil', kind: 'WordRise', text: 'Um canal seguro no app', accent: 'seguro', from: 8, to: 128 },
  { scene: 'canal', kind: 'Headline', text: 'Orientações da sua empresa', accent: 'sua empresa', from: 6, to: 126 },
  { scene: 'anonima', kind: 'Headline', text: 'Anônima por padrão', accent: 'por padrão', from: 6, to: 148 },
  { scene: 'tipo-local', kind: 'Headline', text: 'Tipo e gravidade', accent: 'gravidade', from: 4, to: 140 },
  { scene: 'provas', kind: 'Headline', text: 'Fotos, áudios e vídeos', accent: 'vídeos', from: 20, to: 128 },
  { scene: 'protocolo', kind: 'Headline', text: 'Com protocolo', accent: 'protocolo', from: 4, to: 128 },
  { scene: 'caixa', kind: 'LineMask', text: 'Do outro lado, a empresa', accent: 'empresa', from: 6, to: 62 },
  { scene: 'caixa', kind: 'Headline', text: 'Tudo numa caixa de entrada', accent: 'caixa de entrada', from: 78, to: 152 },
  { scene: 'identidade', kind: 'Headline', text: 'Identidade protegida', accent: 'protegida', from: 4, to: 168 },
  { scene: 'conversa', kind: 'Headline', text: 'Converse sem expor ninguém', accent: 'sem expor ninguém', from: 20, to: 174 },
  { scene: 'resposta', kind: 'Headline', text: 'A resposta chega no app', accent: 'no app', from: 14, to: 214 },
  { scene: 'posicionamento', kind: 'Headline', text: 'Histórico e relatório PDF', accent: 'relatório PDF', from: 14, to: 224 },
  { scene: 'resolvida', kind: 'Headline', text: 'Até o fim', accent: 'fim', from: 14, to: 88 },
  { scene: 'link-publico', kind: 'WordRise', text: 'Também sem login', accent: 'sem login', from: 24, to: 118 },
  { scene: 'fim', kind: 'Headline', text: 'Canal de denúncias', accent: 'denúncias', from: 104 },
];

export const headlinesOf = (id: SceneId) => HEADLINES.filter((h) => h.scene === id);

export const MARKERS: Marker[] = [
  ...SCENES.map((s, i) => ({ frame: STARTS[i], to: STARTS[i] + s.frames, label: `${s.n} · ${s.id}`, kind: 'cena' as const })),
  ...SCENES.slice(0, -1).map((s, i) => {
    const end = STARTS[i] + s.frames;
    const t = seamFrames(s.out);
    const label = s.out.kind === 'splice' ? `${s.n}|${s.n + 1} emenda contínua` : `${s.n}|${s.n + 1} ${TRANSITIONS[s.out.kind].label}`;
    return t ? { frame: end - t, to: end, label, kind: 'transicao' as const } : { frame: end, label, kind: 'transicao' as const };
  }),
  { frame: startOf(MORPH.scene) + MORPH.from, to: startOf(MORPH.scene) + MORPH.from + MORPH.frames, label: '7 Device-morph', kind: 'transicao' },
  ...HEADLINES.map((h) => ({ frame: startOf(h.scene) + h.from, to: h.to === undefined ? undefined : startOf(h.scene) + h.to, label: h.text, kind: 'texto' as const })),
];
