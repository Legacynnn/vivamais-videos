import type { Marker } from '../registry';
import { TRANSITIONS, type TransitionId } from '../kit/transitions';
import { LAYOUT, LOGO_AT, footagePoint, normOn, type FilmFormat } from './layout';

export type SceneId = 'gancho' | 'painel' | 'ia-agenda' | 'chega' | 'paciente' | 'prontuario' | 'respiro' | 'fim';

export type FootageMode = 'video' | 'still' | 'none';

export const FOOTAGE = {
  f1: { mode: 'video' as FootageMode, src: 'footage/painel-medico/f1.mp4', poster: 'footage/painel-medico/f1.jpg', startFrom: 0, rate: 1, tapAt: 38, point: [0.52, 0.71] as const },
  f2: { mode: 'video' as FootageMode, use: true, src: 'footage/painel-medico/f1.mp4', poster: 'footage/painel-medico/f1.jpg', startFrom: 54, rate: 0.75 },
};

export const MUSIC = {
  pick: null as null | 'bgm_004' | 'music-calm-piano' | 'music-calm-ambient',
  dir: 'audio/painel-medico',
  volume: 0.15,
};

export const CTA = { label: 'Conhecer o painel', url: 'vivamais.ai/medicos', closing: { text: 'Uma aba. O dia inteiro.', accent: 'O dia inteiro.' } };

export type Seam = { kind: 'splice' } | { kind: TransitionId; options?: Record<string, unknown>; point?: 'footage' | 'logo' };

export type SceneDef = { n: number; id: SceneId; file: string; frames: number; out: Seam };

const SPLICE: Seam = { kind: 'splice' };
const HAS_F1 = FOOTAGE.f1.mode !== 'none';
const HAS_F2 = FOOTAGE.f2.use;

const ALL: readonly SceneDef[] = [
  { n: 1, id: 'gancho', file: '01-gancho', frames: HAS_F1 ? FOOTAGE.f1.tapAt + 22 : 48, out: HAS_F1 ? { kind: 'diveIn', point: 'footage' } : SPLICE },
  { n: 2, id: 'painel', file: '02-painel', frames: 182, out: { kind: 'plusMask', point: 'logo' } },
  { n: 3, id: 'ia-agenda', file: '03-ia-agenda', frames: 170, out: SPLICE },
  { n: 4, id: 'chega', file: '04-chega', frames: 112, out: SPLICE },
  { n: 5, id: 'paciente', file: '05-paciente', frames: 140, out: { kind: 'nudgeSlide', options: { direction: 'left' } } },
  { n: 6, id: 'prontuario', file: '06-prontuario', frames: 170, out: { kind: 'gradientSweep', options: { direction: 'left' } } },
  { n: 7, id: 'respiro', file: '07-respiro', frames: 84, out: { kind: 'focusPull' } },
  { n: 8, id: 'fim', file: '08-fim', frames: HAS_F2 ? 96 : 120, out: SPLICE },
];

export const SCENES: readonly SceneDef[] = ALL.filter((s) => HAS_F2 || s.id !== 'respiro');

export const seamFrames = (s: Seam) => (s.kind === 'splice' ? 0 : TRANSITIONS[s.kind].frames);

export const seamOptions = (s: Seam, format: FilmFormat): Record<string, unknown> | undefined => {
  if (s.kind === 'splice') return undefined;
  const l = LAYOUT[format];
  const point = s.point === 'footage' ? footagePoint(l, FOOTAGE.f1.point) : s.point === 'logo' ? normOn(l, l.tablet, LOGO_AT) : undefined;
  return point ? { ...s.options, point } : s.options;
};

export const STARTS: readonly number[] = SCENES.reduce<number[]>((acc, _s, i) => {
  if (i === 0) return [0];
  const prev = SCENES[i - 1];
  return [...acc, acc[i - 1] + prev.frames - seamFrames(prev.out)];
}, []);

export const TOTAL = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].frames;

export const sceneOf = (id: SceneId) => SCENES.find((s) => s.id === id);
export const startOf = (id: SceneId) => STARTS[SCENES.findIndex((s) => s.id === id)];

export const HOOK = { text: 'Agenda aqui, prontuário ali?', accent: 'ali?', from: -12, to: HAS_F1 ? FOOTAGE.f1.tapAt + 32 : 80 };

export const FEATURES = {
  scene: 'painel' as SceneId,
  from: 44,
  to: 148,
  items: [
    { label: 'Agenda', at: 52, screen: 'doctor-web-agenda--semana', nav: 'navAgenda' },
    { label: 'Plantão', at: 76, screen: 'doctor-web-oncall--lobby', nav: 'navPlantao' },
    { label: 'Financeiro', at: 100, screen: 'doctor-web-finance--remuneracoes', nav: 'navFinanceiro' },
    { label: 'Modelos', at: 124, screen: 'doctor-web-models--default', nav: 'navModelos' },
  ],
} as const;

export const MORPH = { scene: 'chega' as SceneId, from: 16, frames: 36 };

export type HeadlineDef = { scene: SceneId; text: string; accent: string; from: number; to?: number };

const LINES: readonly HeadlineDef[] = [
  { scene: 'ia-agenda', text: 'A paciente marca sozinha.', accent: 'sozinha.', from: 26, to: 154 },
  { scene: 'chega', text: 'Já aparece no seu painel.', accent: 'no seu painel.', from: 44, to: 96 },
  { scene: 'paciente', text: 'Você já sabe da alergia.', accent: 'da alergia.', from: 4, to: 98 },
  { scene: 'prontuario', text: 'A IA sugere o CID.', accent: 'o CID.', from: 56, to: 140 },
  { scene: 'respiro', text: CTA.closing.text, accent: CTA.closing.accent, from: 22, to: 56 },
  { scene: 'fim', text: CTA.closing.text, accent: CTA.closing.accent, from: 22, to: 60 },
];

export const HEADLINES: readonly HeadlineDef[] = LINES.filter((h) => (h.scene === 'fim' ? !HAS_F2 : h.scene !== 'respiro' || HAS_F2));

export const headlinesOf = (id: SceneId) => HEADLINES.filter((h) => h.scene === id);

export const MARKERS: Marker[] = [
  ...SCENES.map((s, i) => ({ frame: STARTS[i], to: STARTS[i] + s.frames, label: `${s.n} · ${s.id}`, kind: 'cena' as const })),
  ...SCENES.slice(0, -1).map((s, i) => {
    const end = STARTS[i] + s.frames;
    const t = seamFrames(s.out);
    const next = SCENES[i + 1].n;
    const label = s.out.kind === 'splice' ? `${s.n}|${next} emenda contínua` : `${s.n}|${next} ${TRANSITIONS[s.out.kind].label}`;
    return t ? { frame: end - t, to: end, label, kind: 'transicao' as const } : { frame: end, label, kind: 'transicao' as const };
  }),
  { frame: startOf(MORPH.scene) + MORPH.from, to: startOf(MORPH.scene) + MORPH.from + MORPH.frames, label: '4 Device-morph', kind: 'transicao' },
  { frame: 0, to: HOOK.to + 8, label: HOOK.text, kind: 'texto' },
  ...FEATURES.items.map((item, i) => ({
    frame: startOf(FEATURES.scene) + item.at,
    to: startOf(FEATURES.scene) + (FEATURES.items[i + 1]?.at ?? FEATURES.to),
    label: item.label,
    kind: 'texto' as const,
  })),
  ...HEADLINES.map((h) => ({ frame: startOf(h.scene) + h.from, to: h.to === undefined ? undefined : startOf(h.scene) + h.to, label: h.text, kind: 'texto' as const })),
];
