import { useFilmFrame } from '../../jornada/kit/film';
import { Easing } from 'remotion';
import { EASE, clamp01, progress } from '../../jornada/kit/motion';
import { PHONE_SHADOW, PhoneStage, type PhoneTap } from '../kit/PhoneStage';
import type { LiftSpec } from '../kit/Lift';
import { pressedAt } from '../kit/Tap';
import { PhoneShell } from '../../jornada/ports/PhoneShell';
import { T } from '../ports/mobile';
import { HidePageBars, PAGES_CLASS, SystemBar } from '../ports/SystemBar';
import { CallWindow } from '../ports/CallWindow';
import { Dossier } from '../ports/Dossier';
import { FINISH_HEADER, Finish, type FinishState } from '../ports/Finish';
import { ROOM_BAND_FULL, ROOM_BAND_TOP, Room, type RoomState } from '../ports/Room';
import { SUGGESTION_APPEND, SUGGESTION_TEXT } from '../ports/WebSuggestion';
import { EVOLUCAO, callClock } from './shared';

const F = {
  start: 1046,
  finalizar: 1086,
  push: [1086, 1100] as const,
  scroll: [1110, 1124] as const,
  gerar: 1158,
  finding: 1184,
  assinar: 1264,
  finishing: 1279,
  swap: [1292, 1307] as const,
  concluir: 1334,
  dossier: [1334, 1348] as const,
  resumo: 1394,
  expand: [1394, 1406] as const,
};

const REVIEW_SCROLL = 260;
const PUSH = Easing.bezier(0.5, 0, 0.25, 1);

const LIFTS: LiftSpec[] = [
  { id: 'l8-revisao', slot: 1122, out: 1128, back: 1232, side: 'below', scale: 2.4, radius: 12, ghost: true },
  { id: 'l9-resumo', slot: 1358, out: 1364, back: 1452, side: 'below', scale: 2.4, radius: 20, ghost: true },
];

const TAPS: PhoneTap[] = [
  { T: F.finalizar, x: 353, y: 81, at: 'finalizar', ay: 0.95, tone: 'dark' },
  { T: F.gerar, x: 94, y: 317, at: 'gerar', on: 'card', ax: 0.75, ay: 1.3 },
  { T: F.assinar, x: 78, y: 799, at: 'assinar', ax: 0.12, tone: 'dark' },
  { T: F.concluir, x: 78, y: 799, at: 'concluir', ax: 0.12, tone: 'dark' },
  { T: F.resumo, x: 205, y: 267, at: 'resumo', on: 'card', ax: 0.45, ay: 0.14 },
];

const ROOM_SCROLL = 0;

function roomAt(frame: number): RoomState {
  return {
    t: frame,
    clock: '14:48',
    timer: callClock(frame, 18 * 60 - 25, F.start),
    bandH: ROOM_BAND_FULL,
    editing: false,
    keyboard: 0,
    ask: { text: '', focused: false, sendVisible: 0 },
    thread: null,
    evolucao: { mode: 'accepted', text: EVOLUCAO, settled: true },
    orientacoes: SUGGESTION_TEXT + SUGGESTION_APPEND,
    toast: null,
    pressed: pressedAt(frame, [[F.finalizar, 'finalizar']]),
    scrollY: ROOM_SCROLL,
    enterX: 1,
    pushedAway: progress(frame, F.push[0], F.push[1], EASE.out),
  };
}

function finishAt(frame: number): FinishState {
  const press = pressedAt(frame, [
    [F.gerar, 'gerar'],
    [F.assinar, 'assinar'],
    [F.concluir, 'concluir'],
  ]) as FinishState['pressed'];
  return {
    t: frame,
    scrollY: REVIEW_SCROLL * progress(frame, F.scroll[0], F.scroll[1], EASE.cursor),
    review: frame < F.gerar ? 'idle' : frame < F.finding ? 'running' : 'done',
    findingIn: progress(frame, F.finding, F.finding + 10, EASE.out),
    sign: frame < F.assinar ? 'idle' : frame < F.finishing ? 'signing' : 'finishing',
    step: frame >= F.swap[0] ? 3 : 2,
    stepSwap: progress(frame, F.swap[0], F.swap[1], (n: number) => n),
    bandSlot: frame < F.swap[0] + 3 ? 1 : 0,
    enterX: progress(frame, F.push[0], F.push[1], EASE.out),
    pushedAway: progress(frame, F.dossier[0], F.dossier[1], PUSH),
    pressed: press,
  };
}

export function PhoneB() {
  const frame = useFilmFrame();
  const push = progress(frame, F.push[0], F.push[1], EASE.out);
  const bandOut = progress(frame, F.swap[0], F.swap[0] + 3, EASE.in);
  return (
    <PhoneStage frame={frame} lifts={LIFTS} taps={TAPS} screen={() => (
      <div className={PAGES_CLASS} style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
        <PhoneShell shadow={PHONE_SHADOW}>
          <HidePageBars />
          {frame < F.push[1] ? <Room s={roomAt(frame)} /> : null}
          {frame >= F.push[0] && frame < F.dossier[1] ? <Finish s={finishAt(frame)} /> : null}
          {frame < F.swap[0] + 3 ? (
            <div style={{ position: 'absolute', inset: 0, opacity: 1 - bandOut, pointerEvents: 'none' }}>
              <CallWindow
                s={{
                  t: frame,
                  videoTime: (frame - F.start) / 30 + 3,
                  mount: 1,
                  drag: 0,
                  band: 1,
                  bandY: ROOM_BAND_TOP + (FINISH_HEADER - ROOM_BAND_TOP) * push,
                  compact: clamp01(push),
                  clock: callClock(frame, 18 * 60 - 25, F.start),
                  statusLight: false,
                }}
              />
            </div>
          ) : null}
          {frame >= F.dossier[0] ? (
            <Dossier s={{ t: frame, expand: progress(frame, F.expand[0], F.expand[1], EASE.out), enterX: progress(frame, F.dossier[0], F.dossier[1], PUSH), pressed: pressedAt(frame, [[F.resumo, 'resumo']]) !== null }} />
          ) : null}
          <SystemBar time="14:48" color={T.ink950} />
        </PhoneShell>
      </div>
    )} />
  );
}
