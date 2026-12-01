import { useFilmFrame } from '../kit/film';
import { HANDOFF } from '../kit/ledger';
import { clamp01, progress, typed } from '../kit/motion';
import { Probe, Shot, type CameraKey } from '../kit/pane';
import { Cursor, type PointerKey } from '../kit/pointer';
import { TimeSkip } from '../kit/skip';
import { streamed } from '../kit/stream';
import { ANAMNESE_QA, PLAN, RESUMO_IA, type PlanItem } from '../kit/story';
import type { ShotProps } from '../kit/timeline';
import { DESK, DeskChrome } from '../ports/DeskChrome';
import { PreConsulta as PreScreen, type PreAi, type PreProps, type PreRow } from '../ports/PreConsulta';
import { PrecallDialog } from '../ports/PrecallDialog';

const FIRST_PLAN = [2, 4, 5, 6, 8];
const FULL_PLAN = [1, 2, 3, 4, 5, 7, 9, 8];
const EXTRA: readonly PlanItem[] = [
  { n: 8, group: 'Verificar', priority: 'Importante', text: 'Ferritina limítrofe em março', coveredAt: null, quote: null },
  { n: 9, group: 'Informações importantes', priority: 'Informativo', text: 'Vitamina D normalizou em junho', coveredAt: null, quote: null },
];
const PLAN_SUMMARY = 'Cefaleia em pressão há 3 dias, ligada à tela. Neurologia em maio: tensional episódica. Ferritina limítrofe. Alergia a ibuprofeno.';
const SOURCES = 'ficha e exames · histórico, 2 consultas';
const SOURCES_ANSWERED = `anamnese · ${SOURCES}`;

const SKIP = 990;
const LEMBRAR = { tip: 880, leave: 910, press: 924 };
const SUMMARY_AT = { from: 1050, to: 1104 };
const AI = { ask: 1182, open: [1186, 1200] as const, composer: 1210, type: [1214, 1246] as const, send: 1254, think: 1258, stream: [1272, 1334] as const, close: 1376, gone: [1378, 1390] as const };
const REGENERATE = { press: 1420, ready: 1450, gap: 6 };
const PAID = 1696;
const ENTRAR = { press: 1728, open: 1730, shown: 1738, scrollFrom: 1736, scrollTo: 1746, hover: 1754, call: 1764 };

const PRESSES: readonly [number, string][] = [
  [LEMBRAR.press, 'lembrar'],
  [AI.ask, 'anamnese-ia'],
  [AI.close, 'pre-ai-close'],
  [REGENERATE.press, 'regenerar'],
  [ENTRAR.press, 'entrar-sala'],
];

const CAMERA: CameraKey[] = [
  { f: 816, frame: 'wide' },
  { f: 880, frame: 'header', dur: 24 },
  { f: 1000, frame: 'header' },
  { f: 1024, frame: 'anamnese', dur: 24 },
  { f: 1106, frame: 'anamnese' },
  { f: 1128, frame: 'wide', dur: 22 },
  { f: 1242, frame: 'pre-ai', dur: 22 },
  { f: 1338, frame: 'pre-ai' },
  { f: 1362, frame: 'wide', dur: 22 },
  { f: 1462, frame: 'plano', dur: 22 },
  { f: 1520, frame: 'plano' },
  { f: 1542, frame: 'wide', dur: 22 },
  { f: 1592, frame: 'anamnese', dur: 22 },
  { f: 1662, frame: 'anamnese' },
  { f: 1684, frame: 'wide', dur: 22 },
];

const POINTER: PointerKey[] = [
  { f: 816, ...HANDOFF.B },
  { f: 852, ...HANDOFF.B },
  { f: LEMBRAR.tip, at: '[data-part="chip-anamnese"]', dx: -38, dy: -9, move: 24 },
  { f: LEMBRAR.leave + 14, at: '[data-press="lembrar"]', move: 14 },
  { f: LEMBRAR.press, at: '[data-press="lembrar"]', press: true },
  { f: 1040, x: 1060, y: 520 },
  { f: 1150, x: 1060, y: 520 },
  { f: AI.ask, at: '[data-press="anamnese-ia"]', press: true },
  { f: AI.composer, at: '[data-press="pre-ai-composer"]', press: true },
  { f: AI.type[0] + 6, at: '[data-press="pre-ai-composer"]', dx: 120, dy: -70 },
  { f: AI.send, at: '[data-press="pre-ai-send"]', press: true },
  { f: AI.close, at: '[data-press="pre-ai-close"]', press: true },
  { f: REGENERATE.press, at: '[data-press="regenerar"]', x: 1180, y: 199, press: true },
  { f: 1460, x: 1262, y: 640 },
  { f: 1700, x: 1262, y: 640 },
  { f: 1722, at: '[data-press="entrar-sala"]' },
  { f: ENTRAR.press, at: '[data-press="entrar-sala"]', press: true },
  { f: 1756, at: '[data-ledger="I.point"]', move: 16 },
  { f: ENTRAR.call, at: '[data-ledger="I.point"]', press: true },
];

const itemOf = (n: number): PlanItem => {
  const found = EXTRA.find((item) => item.n === n) ?? PLAN.find((item) => item.n === n);
  if (!found) throw new Error(`plan item ${String(n)}`);
  return found;
};

const settled = (numbers: readonly number[]): PreRow[] => numbers.map((n) => ({ item: itemOf(n), arrive: 1 }));

const landAt = (index: number) => REGENERATE.ready + index * REGENERATE.gap;

const landing = (frame: number): PreRow[] =>
  FULL_PLAN.map((n, index) => ({ item: itemOf(n), arrive: progress(frame, landAt(index), landAt(index) + 10) })).filter((row) => row.arrive > 0);

function aiAt(frame: number): PreAi | undefined {
  if (frame < AI.open[0] || frame >= AI.gone[1]) return undefined;
  const asked = frame >= AI.send;
  return {
    open: progress(frame, AI.open[0], AI.open[1]) * (1 - progress(frame, AI.gone[0], AI.gone[1])),
    draft: asked ? '' : typed(ANAMNESE_QA.question, frame, AI.type[0], AI.type[1]),
    focused: frame >= AI.composer && !asked,
    asked,
    thinking: asked && frame < AI.stream[0],
    reveal: clamp01((frame - AI.stream[0]) / (AI.stream[1] - AI.stream[0])),
  };
}

function stateAt(frame: number): PreProps {
  const press = PRESSES.find(([f]) => frame >= f && frame < f + 6);
  const hover = PRESSES.find(([f]) => frame >= f - 10 && frame < f + 8);
  const base = { frame, hover: hover?.[1] ?? null, pressed: press?.[1] ?? null, answeredAt: 'hoje, 08:16', roomLine: frame >= PAID ? 'Sala aberta' : 'Sala abre após o pagamento', paid: frame >= PAID, tip: 0, sent: true, answered: true, summaryText: RESUMO_IA, ai: aiAt(frame) };
  const idle = { generating: false, sources: SOURCES_ANSWERED, scroll: 0 };
  if (frame < SKIP) {
    const sent = frame >= LEMBRAR.press;
    return {
      ...base,
      answered: false,
      sent,
      summaryText: null,
      tip: progress(frame, LEMBRAR.tip, LEMBRAR.tip + 6) * (1 - progress(frame, LEMBRAR.leave + 8, LEMBRAR.leave + 14)),
      plan: { rows: [], generating: true, sources: SOURCES, scroll: 0 },
    };
  }
  if (frame < REGENERATE.press) {
    return { ...base, summaryText: frame < SUMMARY_AT.from ? null : streamed(RESUMO_IA, frame, SUMMARY_AT.from, SUMMARY_AT.to), plan: { ...idle, rows: settled(FIRST_PLAN) } };
  }
  const generating = frame < REGENERATE.ready;
  return {
    ...base,
    plan: { ...idle, rows: generating ? [] : landing(frame), generating, summary: generating ? undefined : PLAN_SUMMARY, summaryArrive: progress(frame, REGENERATE.ready, REGENERATE.ready + 12) },
  };
}

function Page({ frame }: { frame: number }) {
  const state = stateAt(frame);
  const entering = frame >= ENTRAR.open;
  return (
    <>
      <DeskChrome active="consultas" crumbs={['Consultas']} title="Pré-consulta">
        <PreScreen {...state} />
      </DeskChrome>
      {entering ? (
        <PrecallDialog
          frame={frame}
          open={progress(frame, ENTRAR.open, ENTRAR.shown)}
          scroll={progress(frame, ENTRAR.scrollFrom, ENTRAR.scrollTo)}
          level={frame < ENTRAR.scrollTo ? 0.12 + 0.3 * Math.abs(Math.sin(frame * 0.33)) * clamp01((frame - ENTRAR.shown) / 6) : 0.1}
          loading={frame >= ENTRAR.call}
          hover={frame >= ENTRAR.hover && frame < ENTRAR.call ? 'entrar-chamada' : null}
          pressed={frame >= ENTRAR.call && frame < ENTRAR.call + 6 ? 'entrar-chamada' : null}
        />
      ) : null}
    </>
  );
}

export function PreConsulta(_: ShotProps) {
  const frame = useFilmFrame();
  return (
    <TimeSkip at={SKIP}>
      <Shot w={DESK.w} h={DESK.h} keys={CAMERA}>
        <Page frame={frame} />
        <Cursor keys={POINTER} />
        <Probe name="B.to" at='[data-ledger="B.to"]' f={840} />
        <Probe name="B.card" at='[data-pane="main"]' f={840} />
        <Probe name="I.point" at='[data-ledger="I.point"]' f={ENTRAR.call} />
        <Probe name="I.from" at='[data-ledger="I.from"]' f={ENTRAR.call} />
      </Shot>
    </TimeSkip>
  );
}
