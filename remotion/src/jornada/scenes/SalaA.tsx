import { useFilmFrame } from '../kit/film';
import { HANDOFF } from '../kit/ledger';
import { Keys } from '../kit/keys';
import { EASE, clamp01, progress } from '../kit/motion';
import { Probe, Shot, type CameraKey } from '../kit/pane';
import { Cursor, type PointerKey } from '../kit/pointer';
import { CALL, NOTE_LINE, PLAN, callTimer, mariaClip, planCovered } from '../kit/story';
import { streamed } from '../kit/stream';
import type { ShotProps } from '../kit/timeline';
import { Sala } from '../ports/Sala';
import { PLAN_ITEMS, ROOM_H, ROOM_W, baseSala, evolucao, type NoteLine, type SalaState, type TranscriptLine, type Who } from '../ports/salaState';

const SOAP = 'Cefaleia há 3 dias, em pressão frontal, pior no fim da tarde, associada a uso prolongado de tela. Nega febre.';
const END = 2789;

const ACTS: readonly (readonly [number, string])[] = [
  [1966, 'widget-transcricao'],
  [2140, 'transcript-close'],
  [2262, 'widget-bell'],
  [2344, 'patient-line'],
  [2392, 'ficha-tab-exams'],
  [2450, 'ficha-close'],
  [2462, 'record-more'],
  [2470, 'menu-historico'],
  [2582, 'history-close'],
  [2598, 'suggestion-row'],
];

const ramp = (frame: number, from: number, to: number) => progress(frame, from, to, EASE.out);

const whoOf = (who: 'Você' | 'Maria'): Who => (who === 'Você' ? 'doctor' : 'patient');

function phrased(text: string, frame: number, from: number, to: number) {
  const words = text.split(' ');
  const p = clamp01((frame - from) / Math.max(1, to - from));
  return words.slice(0, Math.min(words.length, Math.ceil((words.length * p) / 3) * 3)).join(' ');
}

function callRows(frame: number) {
  const lines: TranscriptLine[] = [];
  const pending: Who[] = [];
  for (const line of CALL.slice(0, 4)) {
    if (frame < line.from) break;
    const who = whoOf(line.who);
    const startAt = line.from + (who === 'patient' ? 22 : 4);
    const text = frame >= line.to ? line.text : phrased(line.text, frame, startAt, line.to - 6);
    if (!text) {
      if (who === 'patient') pending.push(who);
      continue;
    }
    lines.push({ at: line.stamp, who, text, partial: frame < line.to });
  }
  return { lines, pending };
}

function stateAt(frame: number): SalaState {
  const base = baseSala(frame);
  const { lines, pending } = callRows(frame);
  const speaking = CALL.slice(0, 4).some((line) => frame >= line.from && frame < line.to);
  const acts = ACTS.find(([f]) => frame >= f - 14 && frame < f + 8);
  const pressed = ACTS.find(([f]) => frame >= f && frame < f + 8);

  const tip = frame >= 2186;
  const widgetLine = lines.at(-1) ?? null;

  const transcriptOpen = frame >= 1969 && frame < 2143;
  const bellOpen = ramp(frame, 2262, 2270) * (1 - ramp(frame, 2312, 2320));

  const fichaOpen = ramp(frame, 2346, 2356) * (1 - ramp(frame, 2452, 2460));
  const historyOpen = ramp(frame, 2472, 2482) * (1 - ramp(frame, 2583, 2590));
  const proactiveOpen = ramp(frame, 2600, 2608) * (1 - ramp(frame, 2668, 2676));
  const menu = ramp(frame, 2462, 2468) * (1 - ramp(frame, 2470, 2476));

  const inserted = frame >= 2668;
  const record = base.record;
  if (inserted) {
    record.sections[0] = {
      ...evolucao({ Subjetivo: [{ kind: 'text', text: SOAP, fade: ramp(frame, 2668, 2680) }] }),
      landed: 1 - ramp(frame, 2674, 2712) > 0.01 ? 1 - ramp(frame, 2674, 2712) : undefined,
    };
  } else if (frame >= 2560) {
    record.suggestion = { section: 'evolucao', text: SOAP };
  }

  const notes: NoteLine[] = [];
  if (frame >= 2724) {
    const done = frame >= 2744;
    notes.push({ text: streamed(NOTE_LINE.text, frame, 2724, 2744), ai: done ? NOTE_LINE.stamp : undefined, caret: !done });
  }

  const planItems = PLAN_ITEMS.map((item, index) => {
    const row = PLAN[index];
    if (!planCovered(row, frame) || !row.quote) return item;
    return { ...item, covered: true, open: true, quote: row.quote.replace(/^“|” · na consulta$/g, '') };
  });

  return {
    ...base,
    clock: callTimer(frame),
    call: { seconds: mariaClip(frame), speaking, ended: false, recording: false },
    side: transcriptOpen ? 'transcript' : 'widget',
    transcript: { lines, pending, query: '', enter: ramp(frame, 1969, 1977) },
    widget: {
      lead: tip ? { kind: 'tip', title: PLAN_ITEMS[0].text, text: 'Lembrete do plano' } : frame < CALL[0].from ? { kind: 'next', title: PLAN_ITEMS[1].text } : null,
      line: widgetLine,
      leadEnter: tip ? ramp(frame, 2186, 2194) : 1,
    },
    bell: {
      dot: frame >= 2248 && frame < 2322,
      open: bellOpen,
      notices: bellOpen > 0 ? [{ id: 'n1', title: 'Lembrete do plano', ago: 'agora', text: PLAN_ITEMS[0].text, openLabel: 'Ver no plano' }] : [],
    },
    menu,
    record,
    notes,
    plan: { ...base.plan, items: planItems },
    modal:
      fichaOpen > 0
        ? { kind: 'ficha', open: fichaOpen, tab: frame >= 2392 ? 'exams' : 'summary' }
        : historyOpen > 0
          ? { kind: 'history', open: historyOpen, scroll: Math.round(260 * progress(frame, 2496, 2528, EASE.cursor)) }
          : proactiveOpen > 0
            ? {
                kind: 'proactive',
                open: proactiveOpen,
                typeName: 'Evolução / sessão',
                quote: { at: CALL[1].stamp, who: 'Paciente', text: CALL[1].text },
                heading: 'Subjetivo',
                text: SOAP,
                reveal: streamed(SOAP, frame, 2608, 2632).length / SOAP.length,
              }
            : null,
    toasts: frame >= 2674 && frame < 2716 ? [{ id: 'insert', kind: 'undo', text: '1 alteração no prontuário', enter: ramp(frame, 2674, 2682), leave: ramp(frame, 2704, 2714) }] : [],
    pressed: pressed ? pressed[1] : null,
    hover: acts ? acts[1] : frame >= 2776 ? 'falar-ia' : null,
  };
}

export const SALA_A_END: SalaState = stateAt(END);
export const SALA_A_END_CAMERA = 'wide' as const;
export const SALA_A_END_POINTER = { x: 727, y: 76 };

const CAMERA: CameraKey[] = [
  { f: 1764, frame: 'wide' },
  { f: 1838, frame: 'record', dur: 22 },
  { f: 1920, frame: 'wide', dur: 22 },
  { f: 2000, frame: 'transcript', dur: 22 },
  { f: 2128, frame: 'right', dur: 22 },
  { f: 2296, frame: 'wide', dur: 22 },
  { f: 2376, frame: 'ficha', dur: 22 },
  { f: 2436, frame: 'wide', dur: 22 },
  { f: 2502, frame: 'history', dur: 22 },
  { f: 2556, frame: 'wide', dur: 18 },
  { f: 2628, frame: 'proactive', dur: 18 },
  { f: 2666, frame: 'wide', dur: 18 },
  { f: 2724, frame: 'notes', dur: 20 },
  { f: 2789, frame: SALA_A_END_CAMERA, dur: 22 },
];

const POINTER: PointerKey[] = [
  { f: 1764, ...HANDOFF.I },
  { f: 1820, x: 420, y: 430, move: 30 },
  { f: 1960, at: '[data-press="widget-transcricao"]', move: 40 },
  { f: 1966, at: '[data-press="widget-transcricao"]', press: true },
  { f: 2020, x: 1000, y: 600, move: 30 },
  { f: 2134, at: '[data-press="transcript-close"]', move: 40 },
  { f: 2140, at: '[data-press="transcript-close"]', press: true },
  { f: 2258, at: '[data-press="widget-bell"]', move: 40 },
  { f: 2262, at: '[data-press="widget-bell"]', press: true },
  { f: 2305, x: 1000, y: 690 },
  { f: 2312, x: 1000, y: 690, press: true },
  { f: 2344, at: '[data-press="patient-line"]', press: true },
  { f: 2388, at: '[data-press="ficha-tab-exams"]', move: 34 },
  { f: 2392, at: '[data-press="ficha-tab-exams"]', press: true },
  { f: 2446, at: '[data-press="ficha-close"]', move: 40 },
  { f: 2450, at: '[data-press="ficha-close"]', press: true },
  { f: 2458, at: '[data-press="record-more"]', move: 8 },
  { f: 2462, at: '[data-press="record-more"]', press: true },
  { f: 2466, at: '[data-press="menu-historico"]', move: 6 },
  { f: 2470, at: '[data-press="menu-historico"]', press: true },
  { f: 2582, at: '[data-press="history-close"]', press: true },
  { f: 2598, at: '[data-press="suggestion-row"]', press: true },
  { f: 2726, x: 1000, y: 640, move: 40 },
  { f: 2786, ...SALA_A_END_POINTER, move: 40 },
];

function Room() {
  const frame = useFilmFrame();
  return (
    <Shot w={ROOM_W} h={ROOM_H} keys={CAMERA}>
      <Sala state={stateAt(frame)} />
      <Cursor keys={POINTER} />
      <Probe name="I.to" at='[data-pane="video"]' f={1790} />
    </Shot>
  );
}

export function SalaA({ shot: _shot }: ShotProps) {
  return (
    <>
      <Room />
      <Keys cues={[{ f: 2668, keys: 'mod+enter' }]} />
    </>
  );
}
