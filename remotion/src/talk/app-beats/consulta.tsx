import { createPortal } from 'react-dom';
import { useLayoutEffect, type RefObject } from 'react';
import { CALL } from '../../jornada/kit/story';
import { streamed } from '../../jornada/kit/stream';
import { pressedAt } from '../../prontuario/kit/Tap';
import { CallWindow } from '../../prontuario/ports/CallWindow';
import { LiveSheet } from '../../prontuario/ports/LiveSheet';
import { ROOM_BAND_COMPACT, ROOM_BAND_FULL, ROOM_BAND_TOP, ROOM_SAMPLE, Room, type RoomState } from '../../prontuario/ports/Room';
import { callClock } from '../../prontuario/scenes/shared';
import { F as FONTS, T } from '../../prontuario/ports/mobile';
import { COLOR, EASE, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef, BeatOpt } from '../beats';
import { Card, Check, Dot, Float, Lift, Orb, Pill, SHADOW, enter, laneAt, stage, text } from './fx';
import { PhoneBeat, SelfView, useHost } from './kit';
import { DX, EVOLUCAO, ORIENTACOES, TRANSCRIPT } from './story';

const SELF_OPT: BeatOpt = { key: 'self', label: 'Vídeo do médico na chamada (arquivo@segundo)', kind: 'text' };

const timer = (f: number, base: number) => callClock(f, base, 0);

const room = (f: number, over: Partial<RoomState>): RoomState => ({ ...ROOM_SAMPLE, t: f, clock: '14:42', ...over });

function Chamada({ c }: { c: BeatCtx }) {
  const f = c.f;
  const band = ramp(f, 40, 54, EASE.out);
  const clock = timer(f, 4 * 60 + 12);
  const st = stage(c, { a: 0, b: 560 });
  const { u } = st;
  const presencial = c.cue('presencial', 8);
  const tele = Math.max(presencial + 12, c.cue('teleconsulta', 24));
  return (
    <PhoneBeat
      c={c}
      device={st.device}
      bar={band < 0.25 ? 'light' : 'dark'}
      extra={(root) => (
        <>
          <SelfView root={root} c={c} />
          <Float s={st} c={c} f={f} at={presencial} y={st.lane.h * 0.16}>
            <Pill u={u} tone="tile">
              <span style={{ color: COLOR.ink500 }}>Presencial</span>
            </Pill>
          </Float>
          <Float s={st} c={c} f={f} at={tele} y={st.lane.h * 0.16 + 104 * u}>
            <Pill u={u} size={36}>
              <Dot u={u} color={T.destructive} size={16} />
              Teleconsulta
              <span style={{ color: COLOR.violet600 }}>· ao vivo</span>
            </Pill>
          </Float>
          <Float s={st} c={c} f={f} at={tele + 8} y={st.lane.h * 0.16 + 224 * u}>
            <Pill u={u} size={26}>
              <span style={{ fontVariantNumeric: 'tabular-nums', color: COLOR.ink500 }}>{clock}</span>
              Maria Lima
            </Pill>
          </Float>
        </>
      )}
    >
      {f >= 40 ? <Room s={room(f, { timer: clock, enterX: ramp(f, 40, 52, EASE.out) })} /> : null}
      <CallWindow s={{ t: f, videoTime: 0.5 + f / c.fps, mount: 1, drag: 0, band, bandY: ROOM_BAND_TOP, compact: 0, clock, statusLight: band < 0.25 }} />
    </PhoneBeat>
  );
}

const LINE_AT = [-60, -50, -40, 0, 10, 20, 30, 40];

function Bars({ u, f }: { u: number; f: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 * u, height: 34 * u }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ width: 6 * u, borderRadius: 3 * u, background: COLOR.violet500, height: (10 + 22 * Math.abs(Math.sin(f * 0.42 + i * 1.7))) * u }} />
      ))}
    </span>
  );
}

function Bubble({ u, who, children, me }: { u: number; who: string; children: string; me?: boolean }) {
  return (
    <div style={{ maxWidth: 470 * u, background: me ? COLOR.violet600 : COLOR.white, borderRadius: 30 * u, borderBottomLeftRadius: me ? 30 * u : 8 * u, borderBottomRightRadius: me ? 8 * u : 30 * u, boxShadow: SHADOW, padding: `${16 * u}px ${24 * u}px ${18 * u}px` }}>
      <div style={{ ...text(u, 21, 500, me ? COLOR.violet100 : COLOR.ink500), marginBottom: 4 * u }}>{who}</div>
      <div style={{ ...text(u, 27, 400, me ? COLOR.white : COLOR.ink900), whiteSpace: 'normal' }}>{children}</div>
    </div>
  );
}

function Transcricao({ c }: { c: BeatCtx }) {
  const f = c.f;
  const sheet = ramp(f, 2, 14, EASE.out);
  const lines = LINE_AT.filter((at) => f >= at).length;
  const from = LINE_AT[lines - 1];
  const partial = streamed(TRANSCRIPT[lines - 1], f, from, from + 16);
  const clock = timer(f, 4 * 60 + 15);
  const st = stage(c, { a: 226, b: 844, align: 'bottom' });
  const { u } = st;
  const said = c.cue('transcreve', 10);
  const reply = Math.max(said + 14, c.cue('consulta', 26));
  return (
    <PhoneBeat
      c={c}
      device={st.device}
      retext={[[CALL[lines - 1].text, partial || ' ']]}
      extra={(root) => (
        <>
          <SelfView root={root} c={c} />
          <Float s={st} c={c} f={f} at={2} y={st.lane.h * 0.06}>
            <Pill u={u} size={30}>
              <Orb u={u} size={34} state="listening" f={f} />
              Transcrevendo
              <Bars u={u} f={f} />
            </Pill>
          </Float>
          <Float s={st} c={c} f={f} at={said} y={st.lane.h * 0.06 + 120 * u}>
            <Bubble u={u} who="Maria Lima">A pressão em casa deu perto de 15 por 9,5.</Bubble>
          </Float>
          <Float s={st} c={c} f={f} at={reply} y={st.lane.h * 0.06 + 300 * u}>
            <Bubble u={u} who="Você" me>
              Vou prescrever losartana 50 mg.
            </Bubble>
          </Float>
        </>
      )}
    >
      <Room s={room(f, { timer: clock, bandH: ROOM_BAND_FULL - (ROOM_BAND_FULL - ROOM_BAND_COMPACT) * sheet })} />
      <LiveSheet s={{ t: f, rise: sheet, tab: 'transcricao', swap: 1, lines, lastFinal: false, pressed: false }} />
      <CallWindow s={{ t: f, videoTime: 1 + f / c.fps, mount: 1, drag: 0, band: 1, bandY: ROOM_BAND_TOP, compact: sheet, clock, statusLight: false }} />
    </PhoneBeat>
  );
}

const P0 = { stream: [4, 46] as const, lift: [10, 44] as const, suggestion: 48, aceitar: 66, dx: [70, 82] as const, orient: [82, 98] as const };

function prontTiming(c: BeatCtx) {
  const end = Math.max(30, c.cue('preenche', P0.stream[1]));
  const aceitar = Math.max(end + 16, c.cue('prontuarios', P0.aceitar));
  const dx = [aceitar + 6, aceitar + 22] as const;
  return { stream: [P0.stream[0], end] as const, lift: [P0.lift[0], end - 2] as const, suggestion: end + 2, aceitar, dx, orient: [dx[1], dx[1] + 18] as const };
}

type PT = ReturnType<typeof prontTiming>;

function Diagnostico({ root, text }: { root: RefObject<HTMLDivElement | null>; text: string }) {
  const host = useHost(
    root,
    (el) => [...el.querySelectorAll('span')].find((span) => span.textContent === 'Diagnóstico')?.parentElement?.parentElement ?? null,
    'data-ab-dx',
  );
  useLayoutEffect(() => {
    const aside = host?.firstElementChild?.children[1] as HTMLElement | undefined;
    if (aside) aside.style.visibility = text ? 'hidden' : 'visible';
  });
  if (!host || !text) return null;
  return createPortal(
    <div style={{ padding: '2px 0' }}>
      <span style={{ display: 'block', fontFamily: FONTS.document, fontSize: 15, lineHeight: '23px', color: T.foreground }}>{text}</span>
    </div>,
    host,
  );
}

const fields = (P: PT) => [
  { label: 'Evolução clínica', at: 4, done: P.aceitar + 2 },
  { label: 'Diagnóstico · I10', at: P.dx[0], done: P.dx[1] },
  { label: 'Orientações', at: P.orient[0], done: P.orient[1] },
];

function Checklist({ u, f, P }: { u: number; f: number; P: PT }) {
  return (
    <Card u={u} style={{ width: 460 * u }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 * u, marginBottom: 14 * u }}>
        <Orb u={u} size={32} state={f < P.orient[1] ? 'writing' : 'idle'} f={f} />
        <span style={text(u, 28, 500, COLOR.ink900, true)}>IA no prontuário</span>
      </div>
      {fields(P).map((row) => {
        const p = enter(f, row.at);
        if (p <= 0) return null;
        const done = ramp(f, row.done, row.done + 12, EASE.pop);
        return (
          <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: 14 * u, padding: `${10 * u}px 0`, opacity: p, transform: `translateY(${((1 - p) * 12 * u).toFixed(2)}px)` }}>
            <Check u={u} p={done} />
            <span style={{ ...text(u, 27, 500, done > 0.5 ? COLOR.ink900 : COLOR.ink500), flex: 1, whiteSpace: 'nowrap' }}>{row.label}</span>
            {done < 0.5 ? <span style={text(u, 21, 400, COLOR.violet600)}>preenchendo…</span> : null}
          </div>
        );
      })}
    </Card>
  );
}

function Prontuario({ c }: { c: BeatCtx }) {
  const f = c.f;
  const P = prontTiming(c);
  const clock = timer(f, 4 * 60 + 17);
  const evolucao: RoomState['evolucao'] =
    f < P.suggestion
      ? { mode: 'writing', text: streamed(EVOLUCAO, f, P.stream[0], P.stream[1]), wash: ramp(f, 0, 8), final: EVOLUCAO }
      : f < P.aceitar + 2
        ? { mode: 'suggestion', text: EVOLUCAO }
        : { mode: 'accepted', text: EVOLUCAO, settled: true };
  const orient = streamed(ORIENTACOES, f, P.orient[0], P.orient[1]);
  const dx = streamed(DX, f, P.dx[0], P.dx[1]);
  const toast = f < P.aceitar + 2 ? null : ramp(f, P.aceitar + 2, P.aceitar + 12) * (1 - ramp(f, P.aceitar + 40, P.aceitar + 48));
  const st = stage(c, { a: 52, b: 690 });
  const { u, device } = st;
  return (
    <PhoneBeat
      c={c}
      device={device}
      taps={[{ T: P.aceitar, at: 'aceitar', tone: 'dark', ax: 0.6, ay: 0.7 }]}
      extra={(root) => (
        <>
          <SelfView root={root} c={c} />
          <Diagnostico root={root} text={dx} />
          <Float s={st} c={c} f={f} at={2} y={0}>
            <Checklist u={u} f={f} P={P} />
          </Float>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector('[data-lift="l3-evolucao-ai"] > div > div:last-child')} from={P.lift[0]} to={P.lift[1]} at={laneAt(st, c, st.lane.h * 0.44)} scale={1.25} />
        </>
      )}
    >
      <Room s={room(f, { timer: clock, evolucao, orientacoes: orient || null, toast, pressed: pressedAt(f, [[P.aceitar, 'aceitar']]) })} />
      <CallWindow s={{ t: f, videoTime: 2 + f / c.fps, mount: 1, drag: 0, band: 1, bandY: ROOM_BAND_TOP, compact: 0, clock, statusLight: false }} />
    </PhoneBeat>
  );
}

export const CONSULTA_BEATS: BeatDef[] = [
  { id: 'chamada', label: 'Teleconsulta', hint: 'Chamada de vídeo com a paciente; a chamada vira a faixa do prontuário.', group: 'Consulta', opts: [SELF_OPT], render: (c) => <Chamada c={c} /> },
  { id: 'transcricao', label: 'Transcrição ao vivo', hint: 'Folha Ao vivo na aba Transcrição, falas entrando.', group: 'Consulta', opts: [SELF_OPT], render: (c) => <Transcricao c={c} /> },
  { id: 'prontuario', label: 'IA preenche o prontuário', hint: 'A IA escreve a evolução clínica, aceitar; diagnóstico e orientações se preenchem.', group: 'Consulta', opts: [SELF_OPT], render: (c) => <Prontuario c={c} /> },
];
