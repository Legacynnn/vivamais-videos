import { useFilmFrame } from '../kit/film';
import { HANDOFF } from '../kit/ledger';
import { DeskSwap } from '../kit/swap';
import { EASE, progress, typed } from '../kit/motion';
import { Probe, Shot, type CameraKey } from '../kit/pane';
import { Cursor, dragState, pointerLeg, type PointerKey } from '../kit/pointer';
import { streamed } from '../kit/stream';
import { CREATE_PATIENT } from '../kit/story';
import type { ShotProps } from '../kit/timeline';
import { DESK, DeskChrome } from '../ports/DeskChrome';
import { AGENDA_IDLE, COL_W, THURSDAY_BUSY, colX, isFree, minuteAtY, selectionRange, slotY, type AgendaState, AgendaDesk } from '../ports/AgendaDesk';
import { NovaConsultaSheet, Toasts, type NovaConsultaState, type ToastItem } from '../ports/NovaConsultaSheet';
import { SuperIaPage, type SuperIaView } from '../ports/SuperIa';
import { SuperIaActions, type ActionsState } from '../ports/SuperIaActions';

const TODAY_X = colX(3) + COL_W / 2;
const centre = (hour: number, minute = 0) => slotY(hour * 60 + minute) + 16;
const ANCHOR = 14 * 60 + 30;

const TO_AI = 404;
const ATTACH = 420;
const CHIPS = [424, 430, 436, 442] as const;
const TYPE = [446, 474] as const;
const SEND = 480;
const READING = 482;
const STREAM = [500, 524] as const;
const A1 = 528;
const A1_PRESS = 562;
const TO_AGENDA = 622;
const DOWN = 648;
const UP = 670;
const CONSULTA = 684;
const SHEET = 686;
const PICKER = 700;
const FILTER = 716;
const ROW = 752;
const SUBMIT = 788;
const CREATED = 794;
const CARD_PRESS = 816;

const ANSWER = 'Li os 4 arquivos e montei o cadastro da Maria Lima. Confira e aprove.';

const CAMERA: CameraKey[] = [
  { f: 254, frame: 'wide' },
  { f: 302, frame: 'grid', dur: 22 },
  { f: 380, frame: 'wide', dur: 18 },
  { f: 454, frame: 'thread', dur: 22 },
  { f: 600, frame: 'wide', dur: 18 },
  { f: 734, frame: 'nova-consulta', dur: 22 },
  { f: 780, frame: 'wide', dur: 18 },
];

const press = (f: number, target: string, lead = 8, move = 16): PointerKey[] => [{ f: f - lead, at: target, move }, { f, at: target, press: true }];

const POINTER: PointerKey[] = [
  { f: 254, ...HANDOFF.A },
  { f: 300, x: TODAY_X, y: centre(13), move: 24 },
  { f: 310, x: TODAY_X, y: centre(13, 30), move: 8 },
  { f: 322, x: TODAY_X, y: centre(14, 30), move: 10 },
  ...press(TO_AI, '[data-press="rail-ai"]', 14, 30),
  ...press(ATTACH, '[data-press="attach"]', 8, 16),
  ...press(SEND, '[data-press="send"]', 10, 18),
  ...press(A1_PRESS, '[data-press="ap1-approve"]', 10, 22),
  ...press(TO_AGENDA, '[data-press="rail-agenda"]', 14, 30),
  { f: DOWN, x: TODAY_X, y: centre(14, 30), down: true, value: 0, move: 14 },
  { f: 658, x: TODAY_X, y: centre(14, 30) + 64, value: 2, move: 10 },
  { f: 666, x: TODAY_X, y: centre(14, 30), value: 0, move: 8 },
  { f: UP, x: TODAY_X, y: centre(14, 30), up: true, value: 0, move: 4 },
  ...press(CONSULTA, '[data-press="pop-consulta"]', 8, 18),
  ...press(PICKER, '[data-press="picker"]', 8, 18),
  ...press(ROW, '[data-press="row-maria"]', 8, 18),
  ...press(SUBMIT, '[data-press="criar"]', 10, 22),
  ...press(CARD_PRESS, '[data-ledger="B.from"]', 14, 30),
];

const slideIn = (frame: number, from: number) => progress(frame, from, from + 14, EASE.out);
const slideOut = (frame: number, from: number) => 1 - progress(frame, from, from + 12, EASE.out);

function pointerY(frame: number): number | null {
  if (frame < 300 || frame >= TO_AI) return null;
  const { last, next, p } = pointerLeg(POINTER, frame, (index) => index > 0 && index < 4);
  if (last < 0) return null;
  const from = POINTER[last].y as number;
  return next < 0 ? from : from + ((POINTER[next].y as number) - from) * p;
}

function agendaAt(frame: number): AgendaState {
  const drag = dragState(POINTER, frame);
  let selection: AgendaState['selection'] = null;
  let popover = 0;
  if (drag.downAt !== null && frame >= DOWN && frame < SHEET + 30) {
    const slots = Math.round(drag.value ?? 0);
    const range = selectionRange(ANCHOR, ANCHOR + slots * 30);
    const fade = frame < CONSULTA ? 1 : 1 - progress(frame, CONSULTA, CONSULTA + 6, EASE.out);
    selection = { ...range, dragging: drag.down, fade };
    popover = drag.down ? 0 : progress(frame, UP, UP + 12, EASE.out);
  }
  let hover: number | null = null;
  const y = pointerY(frame);
  if (y !== null) {
    const minute = Math.floor(minuteAtY(y) / 30) * 30;
    hover = isFree(minute) && !THURSDAY_BUSY.some((range) => range.start < minute + 30 && range.end > minute) ? minute : null;
  }
  return { ...AGENDA_IDLE, hover, selection, popover, card: progress(frame, CREATED, CREATED + 10, EASE.out), consultaDown: frame >= CONSULTA && frame < CONSULTA + 4, cardHover: frame >= CARD_PRESS - 6 };
}

function viewAt(frame: number): SuperIaView {
  const sent = frame >= SEND;
  const answer = streamed(ANSWER, frame, STREAM[0], STREAM[1]);
  return {
    frame,
    patient: null,
    pill: 0,
    title: sent ? 'Conversa' : 'Nova conversa',
    rowTitle: 'Cadastra a Maria Lima com…',
    rowMeta: 'agora',
    draft: sent ? '' : typed(CREATE_PATIENT.prompt, frame, TYPE[0], TYPE[1]),
    focused: frame >= CHIPS[3] && !sent,
    menu: false,
    busy: sent && frame < STREAM[1] + 4,
    user: sent ? CREATE_PATIENT.prompt : null,
    thinking: false,
    answer: answer.length > 0 ? answer : null,
  };
}

function actionsAt(frame: number): ActionsState {
  return {
    chips: CHIPS.filter((at) => frame >= at).length * (frame < SEND ? 1 : 0),
    attachHot: frame >= ATTACH - 4 && frame < ATTACH + 6,
    reading: frame >= READING && frame < STREAM[0] ? 1 : 0,
    a1: progress(frame, A1, A1 + 8, EASE.out),
    a1Done: frame >= A1_PRESS ? 1 : 0,
    a1Down: frame >= A1_PRESS - 3 && frame < A1_PRESS,
  };
}

function novaAt(frame: number): NovaConsultaState {
  const picked = frame >= ROW;
  return {
    open: frame < SHEET ? -1 : frame < CREATED ? slideIn(frame, SHEET) : slideOut(frame, CREATED),
    picker: picked ? 'selected' : frame >= PICKER ? 'focus' : 'idle',
    menu: frame < PICKER ? 'closed' : picked ? 'gone' : 'list',
    query: frame >= PICKER && !picked ? typed('Ma', frame, 704, 710) : '',
    caret: true,
    hotRow: frame >= ROW - 8 && !picked,
    submitDown: frame >= SUBMIT && frame < SUBMIT + 4,
    filtered: frame >= FILTER,
  };
}

function toastsAt(frame: number): ToastItem[] {
  return [{ id: 'consulta', text: 'Consulta criada com sucesso!', enter: progress(frame, CREATED, CREATED + 8, EASE.out), leave: progress(frame, 808, 814, EASE.out) }];
}

export function Agenda(_props: ShotProps) {
  const frame = useFilmFrame();
  const agenda = <AgendaDesk state={agendaAt(frame)} />;
  const ai = (
    <DeskChrome active="ai" title="Super Inteligência" meta="Sua IA clínica">
      <SuperIaPage view={viewAt(frame)} mentionName="" extra={<SuperIaActions state={actionsAt(frame)} frame={frame} />} />
    </DeskChrome>
  );
  return (
    <Shot w={DESK.w} h={DESK.h} keys={CAMERA}>
      {frame < TO_AGENDA ? <DeskSwap at={TO_AI} from="agenda" to="ai" before={agenda} after={ai} /> : <DeskSwap at={TO_AGENDA} from="ai" to="agenda" before={ai} after={agenda} />}
      <NovaConsultaSheet state={novaAt(frame)} />
      <Toasts items={toastsAt(frame)} />
      <Cursor keys={POINTER} />
      <Probe name="B.from" at='[data-ledger="B.from"]' f={CARD_PRESS} />
    </Shot>
  );
}
