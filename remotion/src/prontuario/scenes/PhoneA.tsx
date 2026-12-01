import { useFilmFrame } from '../../jornada/kit/film';
import { EASE, clamp01, progress, typed } from '../../jornada/kit/motion';
import { PHONE_SHADOW, PhoneStage, type PhoneTap } from '../kit/PhoneStage';
import type { LiftSpec } from '../kit/Lift';
import { pressedAt } from '../kit/Tap';
import { streamed } from '../../jornada/kit/stream';
import { PhoneShell } from '../../jornada/ports/PhoneShell';
import { T } from '../ports/mobile';
import { HidePageBars, PAGES_CLASS, SystemBar } from '../ports/SystemBar';
import { CallLoading } from '../ports/CallLoading';
import { CallWindow } from '../ports/CallWindow';
import { LiveSheet } from '../ports/LiveSheet';
import { PreConsulta } from '../ports/PreConsulta';
import { PreSala } from '../ports/PreSala';
import { ROOM_BAND_COMPACT, ROOM_BAND_FULL, ROOM_BAND_TOP, Room, type RoomState } from '../ports/Room';
import { ASK, EVOLUCAO, callClock } from './shared';

const F = {
  resolve: 40,
  iniciar: 132,
  s1: [132, 146] as const,
  entrar: 178,
  out: [184, 189] as const,
  mount: [196, 205] as const,
  grab: 270,
  armed: 294,
  release: 296,
  band: [296, 306] as const,
  push: [296, 308] as const,
  ask: 364,
  type: [394, 426] as const,
  send: 442,
  writing: 458,
  stream: [476, 534] as const,
  suggestion: 540,
  aceitar: 564,
  aoVivo: 612,
  sheet: [612, 624] as const,
};

const CLOCK_FROM = 206;

const LIFTS: LiftSpec[] = [
  { id: 'l1-resumo-ia', slot: 10, out: 14, back: 100, side: 'below', scale: 2.4, radius: 12 },
  { id: 'l2-ask', slot: 372, out: 378, back: F.send, side: 'above', scale: 2.4, radius: 12 },
  { id: 'l3-evolucao-ai', slot: 456, out: 462, back: 578, side: 'below', scale: 2.4, radius: 12 },
  { id: 'l4-nudge', slot: 626, out: 632, back: 700, side: 'below', scale: 2.4, radius: 12 },
];

const TAPS: PhoneTap[] = [
  { T: F.iniciar, x: 78, y: 795, tone: 'dark' },
  { T: F.entrar, x: 78, y: 796, tone: 'dark' },
  { T: F.grab, x: 205, y: 697, swipe: { dx: 0, dy: -110, move: [F.grab, F.armed], up: F.release }, exit: { x: -200, y: 160 } },
  { T: F.ask, x: 80, y: 739, at: 'ask', ax: 0.05 },
  { T: F.send, x: 366, y: 533, at: 'send', on: 'card', tone: 'dark' },
  { T: F.aceitar, x: 339, y: 571, at: 'aceitar', on: 'card', tone: 'dark', ax: 0.8, ay: 1.25 },
  { T: F.aoVivo, x: 146, y: 801, at: 'ao-vivo', exit: { x: -220, y: 40 } },
];

function roomAt(frame: number): RoomState {
  const enter = progress(frame, F.push[0], F.push[1], EASE.out);
  const kbUp = progress(frame, F.ask, F.ask + 12, EASE.out);
  const kbDown = progress(frame, F.send, F.send + 10, EASE.in);
  const keyboard = frame < F.ask ? 0 : frame < F.send ? kbUp : 1 - kbDown;
  const sheet = frame >= F.aoVivo ? progress(frame, F.sheet[0], F.sheet[1], EASE.out) : 0;
  const compact = Math.max(keyboard, sheet);
  const asking = frame >= F.ask && frame < F.send + 3;
  const text = asking ? typed(ASK, frame, F.type[0], F.type[1]) : '';
  const evolucao: RoomState['evolucao'] =
    frame < F.writing
      ? { mode: 'empty', text: '' }
      : frame < F.suggestion
        ? { mode: 'writing', text: frame < F.stream[0] ? '' : streamed(EVOLUCAO, frame, F.stream[0], F.stream[1]), wash: progress(frame, F.writing, F.writing + 8), final: EVOLUCAO }
        : frame < F.aceitar + 4
          ? { mode: 'suggestion', text: EVOLUCAO }
          : { mode: 'accepted', text: EVOLUCAO };
  const threadIn = progress(frame, F.send + 2, F.send + 12);
  const threadOut = progress(frame, F.aceitar, F.aceitar + 8);
  const thread: RoomState['thread'] = frame > F.send && threadOut < 1 ? { phase: frame < F.writing ? 'thinking' : 'writing', opacity: threadIn * (1 - threadOut), text: ASK } : null;
  const toast = frame < F.aceitar ? null : progress(frame, F.aceitar + 2, F.aceitar + 12) * (1 - progress(frame, 592, 600));
  return {
    t: frame,
    clock: '14:30',
    timer: callClock(frame, 7, CLOCK_FROM),
    bandH: ROOM_BAND_FULL - (ROOM_BAND_FULL - ROOM_BAND_COMPACT) * compact,
    editing: asking,
    keyboard,
    ask: { text, focused: asking, sendVisible: text.length > 0 ? progress(frame, F.type[0], F.type[0] + 6) : 0 },
    thread,
    evolucao,
    orientacoes: null,
    toast,
    pressed: pressedAt(frame, [
      [F.ask, 'ask'],
      [F.send, 'send'],
      [F.aceitar, 'aceitar'],
      [F.aoVivo, 'ao-vivo'],
    ]),
    scrollY: 0,
    enterX: enter,
    pushedAway: 0,
  };
}

export function PhoneA() {
  const frame = useFilmFrame();
  const s1 = progress(frame, F.s1[0], F.s1[1], EASE.out);
  const mount = progress(frame, F.mount[0], F.mount[1], EASE.out);
  const band = progress(frame, F.band[0], F.band[1], EASE.out);
  const room = frame >= F.push[0] ? roomAt(frame) : null;
  const compact = room ? (ROOM_BAND_FULL - room.bandH) / (ROOM_BAND_FULL - ROOM_BAND_COMPACT) : 0;
  const drag = frame < F.grab ? 0 : frame < F.release ? 110 * progress(frame, F.grab, F.armed, EASE.cursor) : 110 * (1 - band);
  const linear = (n: number) => n;
  return (
    <PhoneStage frame={frame} lifts={LIFTS} taps={TAPS} screen={() => (
      <div className={PAGES_CLASS} style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
      <PhoneShell shadow={PHONE_SHADOW}>
          <HidePageBars />
        {frame < F.s1[1] ? (
          <div style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
            <PreConsulta s={{ resolve: progress(frame, F.resolve, F.resolve + 15, linear), t: frame, pressed: pressedAt(frame, [[F.iniciar, 'iniciar']]) ? 1 : 0, dim: s1 }} />
          </div>
        ) : null}
        {frame >= F.s1[0] && frame < F.push[1] ? (
          <div style={{ position: 'absolute', inset: 0, transform: `translateY(${((1 - s1) * 844).toFixed(2)}px)`, background: 'white', isolation: 'isolate' }}>
            {frame <= F.out[1] ? <PreSala s={{ starting: frame >= F.entrar, t: frame, contentOut: progress(frame, F.out[0], F.out[1], linear) }} /> : null}
            {frame >= F.out[1] ? <CallLoading s={{ t: frame, opacity: progress(frame, F.out[1], F.out[1] + 3, linear) }} /> : null}
          </div>
        ) : null}
        {room ? <Room s={room} /> : null}
        {room && frame >= F.aoVivo ? (
          <LiveSheet s={{ t: frame, rise: progress(frame, F.sheet[0], F.sheet[1], EASE.out), tab: 'ia', swap: 1, lines: 7, lastFinal: false, pressed: false }} />
        ) : null}
        {frame >= F.mount[0] ? (
          <CallWindow
            s={{
              t: frame,
              videoTime: (frame - F.mount[0]) / 30,
              mount,
              drag,
              band,
              bandY: ROOM_BAND_TOP,
              compact: clamp01(compact),
              clock: callClock(frame, 7, CLOCK_FROM),
              statusLight: mount > 0.5 && band < 0.25,
            }}
          />
        ) : null}
        <SystemBar time="14:30" color={mount > 0.5 && band < 0.25 ? '#FFFFFF' : T.ink950} />
        </PhoneShell>
      </div>
    )} />
  );
}
