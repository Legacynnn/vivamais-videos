import { useLayoutEffect, type RefObject } from 'react';
import { streamed } from '../../jornada/kit/stream';
import { pressedAt } from '../../prontuario/kit/Tap';
import { Dossier } from '../../prontuario/ports/Dossier';
import { COLOR, EASE, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';
import { Float, Lift, Pill, laneAt, stage } from './fx';
import { PhoneBeat } from './kit';
import { PORT_RESUME, SUMMARIES } from './story';

const VIEWS = SUMMARIES;

const S = { tap: 30, swaps: [45, 93, 147] as const, out: 8, stream: 26 };

function timing(c: BeatCtx) {
  const tap = c.cue('resume', S.tap);
  const a = Math.max(tap + 18, c.cue('linguagem', S.swaps[0]));
  const b = Math.max(a + 30, c.cue('linguagem', S.swaps[1], 1));
  const d = Math.max(b + 30, c.cue('historico', S.swaps[2]));
  return { tap, expand: [tap, tap + 16] as const, swaps: [a, b, d] as const };
}

const viewAt = (f: number, swaps: readonly number[]) => swaps.reduce((index, at, i) => (f >= at ? i : index), 0);

function TextFx({ root, opacity }: { root: RefObject<HTMLDivElement | null>; opacity: number }) {
  useLayoutEffect(() => {
    const text = root.current?.querySelector<HTMLElement>('[data-press="resumo"] > div:last-child');
    if (text) text.style.opacity = opacity.toFixed(3);
  });
  return null;
}

function Resumo({ c }: { c: BeatCtx }) {
  const f = c.f;
  const T = timing(c);
  const index = viewAt(f, T.swaps);
  const at = T.swaps[index];
  const next = T.swaps[index + 1];
  const view = VIEWS[index];
  const text = index === 0 ? view.text : streamed(view.text, f, at, at + S.stream) || ' ';
  const fadeOut = next !== undefined ? ramp(f, next - S.out, next, EASE.in) : 0;
  const label = f < T.swaps[0] ? 'Rascunho da IA' : view.label;
  const st = stage(c, { a: 0, b: 540 });
  const { u, device } = st;
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="14:49"
      retext={[
        [PORT_RESUME, text],
        ['Rascunho da IA', label],
      ]}
      taps={[{ T: T.tap, at: 'resumo', ax: 0.5, ay: 0.55 }]}
      extra={(root) => (
        <>
          <TextFx root={root} opacity={1 - fadeOut} />
          {VIEWS.map((v, i) => (
            <Float key={v.label} s={st} c={c} f={f} at={T.swaps[i] - (i ? 2 : 6)} y={i * 96 * u}>
              <Pill u={u} tone={i === index && f >= T.swaps[0] - 6 ? 'violet' : 'white'} size={30}>
                <span style={{ color: i === index ? COLOR.white : COLOR.ink500 }}>{String(i + 1)}</span>
                {v.label}
              </Pill>
            </Float>
          ))}
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector('[data-press="resumo"]')} from={T.swaps[0] + 2} at={laneAt(st, c, Math.max(300 * u, st.lane.h * 0.4))} scale={1.18} pad={6} radius={20} />
        </>
      )}
    >
      <Dossier s={{ t: f, expand: ramp(f, T.expand[0], T.expand[1], EASE.out), enterX: 1, pressed: pressedAt(f, [[T.tap, 'resumo']]) !== null, fullLines: 4, time: '14:49' }} />
    </PhoneBeat>
  );
}

export const RESUMO_BEATS: BeatDef[] = [
  { id: 'resumo', label: 'Resumo do jeito que precisar', hint: 'Consulta finalizada: o resumo da IA em linguagem médica, para o paciente e para a próxima consulta.', group: 'Pós-consulta', render: (c) => <Resumo c={c} /> },
];
