export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const TOTAL = 5100;

export const frameOf = (seconds: number) => Math.round(seconds * FPS);

export type StageId = 'antes' | 'anamnese' | 'consulta' | 'pos';

export const STAGES: readonly { id: StageId; label: string; from: number; to: number }[] = [
  { id: 'antes', label: 'Antes da consulta', from: 0, to: 33 },
  { id: 'anamnese', label: 'Anamnese e pré-consulta', from: 33, to: 64 },
  { id: 'consulta', label: 'Na consulta', from: 64, to: 135 },
  { id: 'pos', label: 'Pós-consulta', from: 135, to: 170 },
];

export type LineRow = { id: string; stage: StageId; at: number; headline: string; accent: string };

export const CHAPTERS: readonly LineRow[] = [
  { id: 'abertura', stage: 'antes', at: 0, headline: 'Uma consulta, do começo ao fim', accent: 'começo ao fim' },
  { id: 'inicio', stage: 'antes', at: 4, headline: 'O dia começa com tudo à vista', accent: 'tudo à vista' },
  { id: 'agenda', stage: 'antes', at: 9, headline: 'A semana inteira numa tela', accent: 'numa tela' },
  { id: 'paciente', stage: 'antes', at: 14, headline: 'Peça, e a IA cadastra a paciente', accent: 'IA' },
  { id: 'nova-consulta', stage: 'antes', at: 21, headline: 'Escolha o horário e a paciente', accent: 'horário' },
  { id: 'anamnese-envio', stage: 'antes', at: 28, headline: 'Um toque lembra a anamnese', accent: 'lembra' },
  { id: 'anamnese-recebida', stage: 'anamnese', at: 33, headline: 'A IA resume a anamnese', accent: 'resume' },
  { id: 'analise', stage: 'anamnese', at: 39, headline: 'Dúvida na anamnese? Pergunte à IA', accent: 'Pergunte à IA' },
  { id: 'plano', stage: 'anamnese', at: 46, headline: 'A IA refaz o plano com a resposta', accent: 'refaz o plano' },
  { id: 'pre-consulta', stage: 'anamnese', at: 52, headline: 'Tudo à vista antes de entrar', accent: 'antes de entrar' },
  { id: 'entrar', stage: 'anamnese', at: 57, headline: 'Dois cliques e a consulta começa', accent: 'começa' },
  { id: 'transcricao', stage: 'consulta', at: 64, headline: 'Cada fala, transcrita ao vivo', accent: 'ao vivo' },
  { id: 'sugestoes', stage: 'consulta', at: 71, headline: 'A IA lembra o que falta perguntar', accent: 'lembra' },
  { id: 'ficha', stage: 'consulta', at: 78, headline: 'Ficha, histórico e exames à mão', accent: 'à mão' },
  { id: 'prontuario', stage: 'consulta', at: 85, headline: 'A anamnese vira prontuário', accent: 'prontuário' },
  { id: 'chat-ia', stage: 'consulta', at: 93, headline: 'Pergunte, confira e aplique', accent: 'aplique' },
  { id: 'perguntas', stage: 'consulta', at: 102, headline: 'O plano se marca sozinho', accent: 'sozinho' },
  { id: 'pesquisa', stage: 'consulta', at: 111, headline: 'Respostas com fontes do PubMed', accent: 'PubMed' },
  { id: 'documentos', stage: 'consulta', at: 123, headline: 'Receita conferida e assinada', accent: 'assinada' },
  { id: 'historico', stage: 'pos', at: 135, headline: 'A IA resume a consulta', accent: 'resume' },
  { id: 'transcricao-pos', stage: 'pos', at: 141, headline: 'Busque qualquer fala', accent: 'qualquer fala' },
  { id: 'documentos-pos', stage: 'pos', at: 147, headline: 'A receita chega no app da paciente', accent: 'no app' },
  { id: 'follow-up', stage: 'pos', at: 153, headline: 'Retorno marcado, sem custo', accent: 'sem custo' },
  { id: 'evolucao', stage: 'pos', at: 159, headline: 'Evolução: a IA rascunha, você assina', accent: 'você assina' },
];

export const CLOSING: LineRow = { id: 'fim', stage: 'pos', at: 166, headline: 'Consulta do começo ao fim com IA', accent: 'com IA' };

export const LINES: readonly LineRow[] = [...CHAPTERS, CLOSING];

export const chapterFrom = (id: string) => {
  const row = LINES.find((line) => line.id === id);
  if (!row) throw new Error(`unknown chapter ${id}`);
  return frameOf(row.at);
};

export type SceneName = 'Inicio' | 'Agenda' | 'PreConsulta' | 'Celular' | 'Sala' | 'Pos';

export type RetiredShotId = 'pre-envio' | 'celular-anamnese' | 'pre-recebida' | 'pre-tour' | 'pre-entrar' | 'super-ia' | 'pre-plano';

export type ShotId = RetiredShotId | 'inicio' | 'agenda' | 'pre-anamnese' | 'sala' | 'pos-resumo' | 'celular-receita' | 'pos-retorno' | 'inicio-fim';

export type ShotProps = { shot: ShotId };

export type ShotRow = { id: ShotId; scene: SceneName; from: number; to: number };

export const DESK_SCENES: readonly SceneName[] = ['Inicio', 'Agenda', 'PreConsulta', 'Pos'];

export const SHOTS: readonly ShotRow[] = [
  { id: 'inicio', scene: 'Inicio', from: 0, to: 270 },
  { id: 'agenda', scene: 'Agenda', from: 270, to: 840 },
  { id: 'pre-anamnese', scene: 'PreConsulta', from: 840, to: 1790 },
  { id: 'sala', scene: 'Sala', from: 1790, to: 4050 },
  { id: 'pos-resumo', scene: 'Pos', from: 4050, to: 4510 },
  { id: 'celular-receita', scene: 'Celular', from: 4510, to: 4590 },
  { id: 'pos-retorno', scene: 'Pos', from: 4590, to: 4980 },
  { id: 'inicio-fim', scene: 'Inicio', from: 4980, to: TOTAL },
];

export type SeamKind = 'page' | 'card' | 'grow' | 'stage' | 'device';

export type SeamId = 'A' | 'B' | 'I' | 'J' | 'K' | 'L' | 'M';

export type SeamRow = { id: SeamId; at: number; T: number; kind: SeamKind; nav?: { from: string; to: string } };

export const SEAMS: readonly SeamRow[] = [
  { id: 'A', at: 270, T: 16, kind: 'page', nav: { from: 'home', to: 'agenda' } },
  { id: 'B', at: 840, T: 24, kind: 'card', nav: { from: 'agenda', to: 'consultas' } },
  { id: 'I', at: 1790, T: 28, kind: 'grow' },
  { id: 'J', at: 4050, T: 28, kind: 'stage' },
  { id: 'K', at: 4510, T: 12, kind: 'device' },
  { id: 'L', at: 4590, T: 12, kind: 'device' },
  { id: 'M', at: 4980, T: 18, kind: 'page', nav: { from: 'agenda', to: 'home' } },
];

export const SKIPS: readonly { at: number; T: number }[] = [
  { at: 990, T: 12 },
  { at: 3247, T: 12 },
];

export const ROOM_SPLIT = 2790;

export const seamBefore = (shot: ShotId): SeamRow | null => {
  const index = SHOTS.findIndex((row) => row.id === shot);
  return index > 0 ? SEAMS[index - 1] : null;
};

export const shotSpan = (shot: ShotId) => {
  const row = SHOTS.find((item) => item.id === shot);
  if (!row) throw new Error(`unknown shot ${shot}`);
  const seam = seamBefore(shot);
  return { start: row.from - (seam?.T ?? 0), end: row.to, duration: row.to - row.from + (seam?.T ?? 0) };
};

export const LANE_T = 10;
export const LANE_LEAD = 8;

export function laneSpans(starts: readonly number[]): { start: number; duration: number }[] {
  return starts.map((at, index) => {
    const start = index === 0 ? 0 : at - LANE_LEAD;
    const end = index === starts.length - 1 ? TOTAL : starts[index + 1] + (LANE_T - LANE_LEAD);
    return { start, duration: end - start };
  });
}

export const stageAt = (frame: number) => STAGES.find((stage) => frame < frameOf(stage.to)) ?? STAGES[STAGES.length - 1];

export const lineAt = (frame: number) => {
  let current = LINES[0];
  for (const line of LINES) if (frame >= frameOf(line.at)) current = line;
  return current;
};

export function checkTimeline(): string[] {
  const errors: string[] = [];
  for (const line of LINES) {
    const f = frameOf(line.at);
    if (f !== line.at * FPS) errors.push(`line ${line.id}: ${String(line.at)} s is not a whole frame`);
  }
  if (SHOTS.length !== 8) errors.push(`expected 8 shots, got ${String(SHOTS.length)}`);
  if (SEAMS.length !== SHOTS.length - 1) errors.push(`expected ${String(SHOTS.length - 1)} seams, got ${String(SEAMS.length)}`);
  const durations = SHOTS.reduce((sum, shot) => sum + shotSpan(shot.id).duration, 0);
  const overlaps = SEAMS.reduce((sum, seam) => sum + seam.T, 0);
  if (durations - overlaps !== TOTAL) errors.push(`Σ durations ${String(durations)} − Σ T ${String(overlaps)} ≠ ${String(TOTAL)}`);
  SHOTS.forEach((shot, index) => {
    if (index > 0 && shot.from !== SHOTS[index - 1].to) errors.push(`shot ${shot.id} does not start where ${SHOTS[index - 1].id} ends`);
    if (index > 0 && SEAMS[index - 1].at !== shot.from) errors.push(`seam ${SEAMS[index - 1].id} at ${String(SEAMS[index - 1].at)} ≠ shot ${shot.id} from ${String(shot.from)}`);
  });
  const lineFrames = new Set(LINES.map((line) => frameOf(line.at)));
  const offChapter = new Set<SeamId>(['I', 'K']);
  for (const seam of SEAMS) if (!offChapter.has(seam.id) && !lineFrames.has(seam.at)) errors.push(`seam ${seam.id} ends at ${String(seam.at)}, not a chapter frame`);
  SEAMS.forEach((seam, index) => {
    const desk = DESK_SCENES.includes(SHOTS[index].scene) && DESK_SCENES.includes(SHOTS[index + 1].scene);
    if (desk && seam.kind !== 'page' && seam.kind !== 'card') errors.push(`seam ${seam.id} joins two desk shots with a film transition (${seam.kind})`);
    if (!desk && (seam.kind === 'page' || seam.kind === 'card')) errors.push(`seam ${seam.id} is a desk swap between non-desk shots`);
  });
  if (SHOTS[0].from !== 0 || SHOTS[SHOTS.length - 1].to !== TOTAL) errors.push('shots do not cover 0–TOTAL');
  const lanes = laneSpans(LINES.map((line) => frameOf(line.at)));
  if (lanes.length !== 25) errors.push(`expected 25 lane lines, got ${String(lanes.length)}`);
  if (lanes.reduce((sum, span) => sum + span.duration, 0) - (lanes.length - 1) * LANE_T !== TOTAL) errors.push('lane spans do not sum to TOTAL');
  return errors;
}

export function vtt(): string {
  const stamp = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    return `${String(m).padStart(2, '0')}:${(seconds - m * 60).toFixed(3).padStart(6, '0')}`;
  };
  const cues = LINES.map((line, index) => ({ from: line.at, to: LINES[index + 1]?.at ?? TOTAL / FPS, text: line.headline }));
  return `WEBVTT\n\n${cues.map((cue) => `${stamp(cue.from)} --> ${stamp(cue.to)}\n${cue.text}`).join('\n\n')}\n`;
}
