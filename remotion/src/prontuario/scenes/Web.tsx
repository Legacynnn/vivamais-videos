import { Easing } from 'remotion';
import { useFilmFrame } from '../../jornada/kit/film';
import { EASE, progress, typed } from '../../jornada/kit/motion';
import { Section } from '../../jornada/ports/Sala';
import { WEB_SCALE, WebStage, type WebLift, type WebTap } from '../kit/WebStage';
import { pressedAt } from '../kit/Tap';
import { MARIA_CLIP } from '../../jornada/kit/story';
import { baseSala, evolucao, type SalaState } from '../../jornada/ports/salaState';
import { WEB_H, WEB_W, WebSala, type WebSalaState } from '../ports/WebSala';
import { SUGGESTION_APPEND, SUGGESTION_TEXT, SuggestionBlockCard, SuggestionPreviewCard } from '../ports/WebSuggestion';
import { EVOLUCAO } from './shared';

const F = {
  start: 730,
  scroll: [752, 770] as const,
  arrive: [772, 782] as const,
  pose: [786, 802] as const,
  aceitar: 854,
  open: [866, 876] as const,
  reveal: [892, 912] as const,
  text: 934,
  type: [938, 962] as const,
  inserir: 976,
  close: [988, 996] as const,
  rest: [1034, 1046] as const,
};

const SCROLL = { from: 60, to: 420 };

const PRESSES = [
  [F.aceitar, 'aceitar-web'],
  [F.text, 'suggest-text'],
  [F.inserir, 'inserir'],
] as const;

const TAPS: WebTap[] = [
  { T: F.aceitar, at: 'aceitar-web', ay: 0.85 },
  { T: F.text, at: 'suggest-text', ax: 0.96, ay: 0.8 },
  { T: F.inserir, at: 'inserir', ax: 0.2, ay: 0.85 },
];

function hoverAt(frame: number) {
  return PRESSES.find(([f]) => frame >= f - 14 && frame < f + 6)?.[1] ?? null;
}

const pad = (n: number) => String(n).padStart(2, '0');

function roomClock(frame: number) {
  const seconds = 12 * 60 + 4 + Math.max(0, Math.floor((frame - 748) / 30));
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

function videoSeconds(frame: number) {
  const [lo, hi] = MARIA_CLIP.listening;
  return lo + (((frame - F.start) / 30) % (hi - lo));
}

function stateAt(frame: number) {
  const base = baseSala(frame);
  const press = pressedAt(frame, PRESSES);
  const hover = hoverAt(frame);
  const inserted = frame >= F.inserir;
  const sala: SalaState = {
    ...base,
    clock: roomClock(frame),
    call: { ...base.call, seconds: videoSeconds(frame) },
    record: {
      ...base.record,
      scroll: SCROLL.from + (SCROLL.to - SCROLL.from) * progress(frame, F.scroll[0], F.scroll[1], EASE.cursor),
      sections: base.record.sections.map((section) =>
        section.id === 'evolucao'
          ? evolucao({ Subjetivo: [{ kind: 'text', text: EVOLUCAO }] })
          : section.id === 'orientacoes' && inserted
            ? { ...section, blocks: [{ kind: 'text', text: SUGGESTION_TEXT + SUGGESTION_APPEND, fade: progress(frame, F.inserir, F.inserir + 8) }] }
            : section,
      ),
    },
    pressed: press,
    hover,
  };
  const suggestion = frame >= F.arrive[0] && frame < F.inserir ? { frame, enter: progress(frame, F.arrive[0], F.arrive[1], EASE.out), pressed: press, hover } : null;
  const open = frame < F.open[0] ? 0 : frame < F.close[0] ? progress(frame, F.open[0], F.open[1], EASE.out) : 1 - progress(frame, F.close[0], F.close[1], Easing.bezier(0.4, 0, 0.2, 1));
  const card =
    frame >= F.aceitar
      ? {
          frame,
          open,
          reveal: progress(frame, F.reveal[0], F.reveal[1], (n: number) => n),
          typed: typed(SUGGESTION_APPEND, frame, F.type[0], F.type[1]),
          editing: frame >= F.text,
          pressed: press,
          hover,
        }
      : null;
  return { sala, suggestion, preview: card && open > 0 ? { ...card, open } : null, card };
}

const sectionOf = (sala: SalaState) => sala.record.sections.find((section) => section.id === 'orientacoes');

export function Web() {
  const frame = useFilmFrame();
  const state = stateAt(frame);
  const pose = progress(frame, F.pose[0], F.pose[1], EASE.out) - progress(frame, F.rest[0], F.rest[1], Easing.bezier(0.65, 0, 0.35, 1));
  const lifts: WebLift[] = [
    { id: 'l5-suggestion', slot: 782, out: 788, back: F.aceitar, side: 'below', scale: 2.1, readW: 416, radius: 8, content: () => (state.suggestion ? <SuggestionBlockCard s={{ ...state.suggestion, enter: 1 }} /> : null) },
    { id: 'l6-dialog-body', slot: 874, out: 880, back: F.inserir, side: 'below', scale: WEB_SCALE, radius: 10, content: () => (state.card ? <SuggestionPreviewCard s={state.card} /> : null) },
    {
      id: 'l7-orientacoes',
      slot: 996,
      out: 1002,
      back: F.rest[0],
      side: 'below',
      scale: WEB_SCALE,
      radius: 8,
      content: () => {
        const section = sectionOf(state.sala);
        return section ? (
          <div className="bg-white pr-4">
            <Section section={section} isFirst isLateral={false} record={state.sala.record} />
          </div>
        ) : null;
      },
    },
  ];
  return (
    <WebStage
      frame={frame}
      w={WEB_W}
      h={WEB_H}
      pose={pose}
      lifts={lifts}
      taps={TAPS}
      screen={() => <WebSala s={state} />}
      chrome={(children) => (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 14, overflow: 'hidden', background: 'white', boxShadow: '0 0 0 1px #DCDAE3, 0 40px 80px rgba(34,8,74,.12)' }}>{children}</div>
      )}
    />
  );
}
