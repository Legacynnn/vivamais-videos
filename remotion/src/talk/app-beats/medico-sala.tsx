import { useLayoutEffect, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { streamed } from '../../jornada/kit/stream';
import { pressedAt } from '../../prontuario/kit/Tap';
import { CallWindow } from '../../prontuario/ports/CallWindow';
import { Finish, type FinishState } from '../../prontuario/ports/Finish';
import { LIVE_SHEET_TOP } from '../../prontuario/ports/LiveSheet';
import { PreConsulta } from '../../prontuario/ports/PreConsulta';
import { ROOM_BAND_COMPACT, ROOM_BAND_FULL, ROOM_BAND_TOP, ROOM_SAMPLE, Room, type RoomState } from '../../prontuario/ports/Room';
import { T } from '../../prontuario/ports/mobile';
import { callClock } from '../../prontuario/scenes/shared';
import { COLOR, EASE, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef, BeatOpt } from '../beats';
import { ALERT_RED, Badge, Float, Lift, Orb, Pill, enter, laneAt, stage } from './fx';
import { PhoneBeat, SelfView, lerpDevice, useHost } from './kit';
import { DoctorAiChat } from './ports/DoctorAiChat';
import { DoctorPlanPanel } from './ports/DoctorPlan';
import { DoctorReconsulta } from './ports/DoctorReconsulta';
import { DoctorReview } from './ports/DoctorReview';
import { AiSuggestionBlock, DoctorRoomAi, ProposalPreview, SuggestionPreview, starterText } from './ports/DoctorRoomAi';
import { Toast, paper } from './ports/DoctorSheet';
import { EVOLUCAO } from './story';
import {
  CID_ANSWER,
  CID_HEARD,
  CID_ROW,
  FALTA_ANSWER,
  LAB_ANSWER,
  LAB_ASK,
  LAB_FILE,
  LAB_FLAG,
  ORIENT_HEARD,
  ORIENT_LABEL,
  ORIENT_TEXT,
  PRE_PLAN,
  PRE_PLAN_SUMMARY,
  PRE_RETEXT,
  REVIEWS,
  SEQUENCIA,
  type ReviewKey,
} from './story-medico';

const SELF_OPT: BeatOpt = { key: 'self', label: 'Vídeo do médico na chamada (arquivo@segundo)', kind: 'text' };

const PATIENT_NAME = 'Maria Lima';

const fb = (c: BeatCtx, k: number) => Math.round(c.frames * k);

function when(c: BeatCtx, words: readonly string[], fallback: number, after: number) {
  const hits: number[] = [];
  for (const word of words) for (let n = 0; n < 6; n += 1) {
    const at = c.cue(word, -1, n);
    if (at >= after) hits.push(at);
  }
  return hits.length > 0 ? Math.min(...hits) : Math.max(after, fallback);
}

const out = (f: number, at: number, len = 14) => ramp(f, at, at + len, EASE.in);

const room = (f: number, over: Partial<RoomState>): RoomState => ({ ...ROOM_SAMPLE, t: f, clock: '14:42', ...over });

const band = (sheet: number) => ROOM_BAND_FULL - (ROOM_BAND_FULL - ROOM_BAND_COMPACT) * sheet;

function Call({ f, c, compact, base }: { f: number; c: BeatCtx; compact: number; base: number }) {
  return <CallWindow s={{ t: f, videoTime: 1 + f / c.fps, mount: 1, drag: 0, band: 1, bandY: ROOM_BAND_TOP, compact, clock: callClock(f, base, 0), statusLight: false }} />;
}

function PressMark({ root, text, id }: { root: RefObject<HTMLDivElement | null>; text: string; id: string }) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || el.querySelector(`[data-press="${id}"]`)) return;
    const hit = [...el.querySelectorAll<HTMLElement>('span,div')].find((node) => node.textContent?.trim() === text && node.children.length <= 2);
    hit?.setAttribute('data-press', id);
  });
  return null;
}

function AsideHide({ host, on }: { host: HTMLElement | null; on: boolean }) {
  useLayoutEffect(() => {
    const aside = host?.firstElementChild?.children[1] as HTMLElement | undefined;
    if (aside) aside.style.visibility = on ? 'hidden' : 'visible';
  });
  return null;
}

function SectionFill({ root, title, text, mark, after }: { root: RefObject<HTMLDivElement | null>; title: string; text: string; mark: string; after?: () => ReactNode }) {
  const host = useHost(root, (el) => [...el.querySelectorAll('span')].find((span) => span.textContent === title)?.parentElement?.parentElement ?? null, mark);
  return (
    <>
      {host && text
        ? createPortal(
            <div style={{ padding: '2px 0' }}>
              <span style={{ display: 'block', ...paper(T.foreground) }}>{text}</span>
            </div>,
            host,
          )
        : null}
      <AsideHide host={host} on={Boolean(text)} />
      {host ? after?.() : null}
    </>
  );
}

function SectionBlock({ root, pane, children }: { root: RefObject<HTMLDivElement | null>; pane: string; children: ReactNode }) {
  const host = useHost(root, (el) => el.querySelector<HTMLElement>(`[data-pane="${pane}"]`), `data-ab-${pane}`);
  if (!host) return null;
  return createPortal(<div data-ab-block>{children}</div>, host);
}

function Faltam({ c }: { c: BeatCtx }) {
  const f = c.f;
  const tapIa = 16;
  const open = tapIa + 2;
  const tap = when(c, ['falta', 'faltou'], fb(c, 0.24), open + 34);
  const userAt = tap + 6;
  const read = when(c, ['conversa', 'transcricao'], tap + 12, tap + 10);
  const ansAt = when(c, ['pergunta', 'perguntas', 'perguntar', 'responde'], tap + 46, tap + 40);
  const ansEnd = ansAt + 78;
  const liftAt = ansEnd + 8;
  const rise = ramp(f, open, open + 18, EASE.out);
  const st = stage(c, { a: 196, b: 844, align: 'bottom' });
  const { u, device } = st;
  const busy = f >= userAt && f < ansEnd;
  return (
    <PhoneBeat
      c={c}
      device={device}
      taps={[
        { T: tapIa, at: 'falar-ia', tone: 'dark' },
        { T: tap, at: 'starter-1', tone: 'dark' },
      ]}
      extra={(root) => (
        <>
          <PressMark root={root} text="Falar com a IA" id="falar-ia" />
          <SelfView root={root} c={c} />
          <Float s={st} c={c} f={f} at={read} until={ansAt + 20} y={st.lane.h * 0.08}>
            <Pill u={u} size={26}>
              <Orb u={u} size={30} state="listening" f={f} />
              Lendo a conversa
            </Pill>
          </Float>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-ab-answer] [data-md-item="0"]')?.parentElement ?? null} from={liftAt} at={laneAt(st, c, st.lane.h * 0.18)} scale={1.28} pad={22} badge={<Badge u={u} p={enter(f, liftAt + 10)}>Ainda não perguntado</Badge>} />
        </>
      )}
    >
      <Room s={room(f, { timer: callClock(f, 6 * 60 + 2, 0), bandH: band(rise), evolucao: { mode: 'accepted', text: EVOLUCAO, settled: true } })} />
      <DoctorRoomAi
        s={{
          t: f,
          rise,
          top: LIVE_SHEET_TOP,
          patient: PATIENT_NAME,
          starters: ramp(f, open + 8, open + 34, EASE.out),
          user: f >= userAt ? starterText('O que falta perguntar?') : null,
          userIn: ramp(f, userAt, userAt + 14, EASE.out),
          answer: streamed(FALTA_ANSWER, f, ansAt, ansEnd),
          busy,
          answerIn: ramp(f, userAt + 10, userAt + 22, EASE.out),
          proposal: null,
          draft: '',
          pressed: pressedAt(f, [[tap, 'starter-1']]),
        }}
      />
      <Call f={f} c={c} compact={rise} base={6 * 60 + 2} />
    </PhoneBeat>
  );
}

function SugerirCid({ c }: { c: BeatCtx }) {
  const f = c.f;
  const tapIa = 16;
  const open = tapIa + 2;
  const tap = when(c, ['cid', 'diagnostico'], fb(c, 0.22), open + 34);
  const userAt = tap + 6;
  const ansAt = tap + 34;
  const ansEnd = ansAt + 44;
  const lineAt = ansEnd + 4;
  const preview = lineAt + 14;
  const apply = when(c, ['aplica', 'aplicar', 'aplico', 'aceito'], fb(c, 0.74), preview + 58);
  const closeAt = apply + 24;
  const liftAt = closeAt + 18;
  const pv = ramp(f, preview, preview + 16, EASE.out) * (1 - out(f, apply + 2, 12));
  const sheet = ramp(f, open, open + 18, EASE.out) * (1 - out(f, closeAt, 16));
  const st = stage(c, { a: 196, b: 844, align: 'bottom' });
  const { u, device } = st;
  const applied = f >= apply + 4;
  return (
    <PhoneBeat
      c={c}
      device={device}
      taps={[
        { T: tapIa, at: 'falar-ia', tone: 'dark' },
        { T: tap, at: 'starter-3', tone: 'dark' },
        { T: apply, at: 'aplicar', tone: 'light' },
      ]}
      extra={(root) => (
        <>
          <PressMark root={root} text="Falar com a IA" id="falar-ia" />
          <SelfView root={root} c={c} />
          <SectionFill
            root={root}
            title="Diagnóstico"
            text={applied ? CID_ROW : ''}
            mark="data-ab-dx"
            after={() => (
              <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-ab-dx]')} from={liftAt} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.3} pad={8} badge={<Badge u={u} p={enter(f, liftAt + 10)}>No prontuário</Badge>} />
            )}
          />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-ab-paper]')} from={preview + 22} to={apply - 10} at={laneAt(st, c, st.lane.h * 0.05)} scale={1.22} pad={6} radius={24} />
                  </>
      )}
    >
      <Room s={room(f, { timer: callClock(f, 9 * 60 + 40, 0), bandH: band(sheet), evolucao: { mode: 'accepted', text: EVOLUCAO, settled: true } })} />
      <DoctorRoomAi
        s={{
          t: f,
          rise: sheet,
          top: LIVE_SHEET_TOP,
          patient: PATIENT_NAME,
          starters: ramp(f, open + 8, open + 34, EASE.out),
          user: f >= userAt ? starterText('Sugerir CID') : null,
          userIn: ramp(f, userAt, userAt + 14, EASE.out),
          answer: streamed(CID_ANSWER, f, ansAt, ansEnd),
          busy: f >= userAt && f < ansEnd,
          answerIn: ramp(f, userAt + 10, userAt + 22, EASE.out),
          proposal: f >= lineAt ? { title: 'Diagnóstico', count: 1, applied, in: ramp(f, lineAt, lineAt + 12, EASE.out) } : null,
          draft: '',
          pressed: pressedAt(f, [[tap, 'starter-3']]),
        }}
      />
      <ProposalPreview s={{ top: LIVE_SHEET_TOP, rise: pv, title: 'Diagnóstico', heard: CID_HEARD, rows: [{ text: CID_ROW }], pressed: pressedAt(f, [[apply, 'aplicar']]) }} />
      <Call f={f} c={c} compact={sheet} base={9 * 60 + 40} />
    </PhoneBeat>
  );
}

function Orientacoes({ c }: { c: BeatCtx }) {
  const f = c.f;
  const block = when(c, ['sugere', 'sugestao', 'sugeriu'], fb(c, 0.14), 26);
  const accept = when(c, ['orientacoes', 'orientacao'], block + 46, block + 40);
  const preview = accept + 6;
  const insert = when(c, ['insere', 'inserir', 'aceita', 'aceito', 'pronto'], fb(c, 0.72), preview + 44);
  const liftAt = insert + 26;
  const sheet = ramp(f, preview, preview + 16, EASE.out) * (1 - out(f, insert + 2, 14));
  const scroll = 140 * ramp(f, 4, 28, EASE.inOut);
  const inserted = f >= insert + 6;
  const blockIn = ramp(f, block, block + 16, EASE.out);
  const st = stage(c, { a: 196, b: 844, align: 'bottom' });
  const { u, device } = st;
  return (
    <PhoneBeat
      c={c}
      device={device}
      taps={[
        { T: accept, at: 'aceitar-sugestao', tone: 'light' },
        { T: insert, at: 'inserir', tone: 'light' },
      ]}
      extra={(root) => (
        <>
          <SelfView root={root} c={c} />
          <SectionFill root={root} title="Diagnóstico" text="I10 Hipertensão essencial (primária)" mark="data-ab-dx" />
          {f >= block && !inserted ? (
            <SectionBlock root={root} pane="orientacoes">
              <div style={{ opacity: blockIn, transform: `translateY(${((1 - blockIn) * 10).toFixed(2)}px)` }}>
                <AiSuggestionBlock label={ORIENT_LABEL} text={ORIENT_TEXT} t={f} pressed={pressedAt(f, [[accept, 'aceitar-sugestao']])} />
              </div>
            </SectionBlock>
          ) : null}
          <Float s={st} c={c} f={f} at={block + 4} until={accept - 4} y={st.lane.h * 0.08}>
            <Pill u={u} size={26}>
              <Orb u={u} size={30} state="writing" f={f} />
              A IA sugere
            </Pill>
          </Float>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-ab-paper]')} from={preview + 22} to={insert - 10} at={laneAt(st, c, st.lane.h * 0.04)} scale={1.2} pad={6} radius={24} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-pane="orientacoes"]')} from={liftAt} at={laneAt(st, c, st.lane.h * 0.1)} scale={1.22} pad={4} badge={<Badge u={u} p={enter(f, liftAt + 10)}>Inserido</Badge>} />
        </>
      )}
    >
      <Room s={room(f, { timer: callClock(f, 14 * 60 + 5, 0), bandH: band(sheet), scrollY: scroll, evolucao: { mode: 'accepted', text: EVOLUCAO, settled: true }, orientacoes: inserted ? ORIENT_TEXT : null })} />
      <SuggestionPreview s={{ top: LIVE_SHEET_TOP, rise: sheet, typeName: 'Orientações', heard: ORIENT_HEARD, text: ORIENT_TEXT, pressed: pressedAt(f, [[insert, 'inserir']]) }} />
      <Call f={f} c={c} compact={sheet} base={14 * 60 + 5} />
    </PhoneBeat>
  );
}

const finish = (f: number, over: Partial<FinishState>): FinishState => ({
  t: f,
  scrollY: 0,
  review: 'idle',
  findingIn: 1,
  sign: 'idle',
  step: 2,
  stepSwap: 1,
  bandSlot: 0,
  enterX: 1,
  pushedAway: 0,
  pressed: null,
  ...over,
});

const REVIEW_STYLE = '[data-ab-rv] > *:not([data-ab-review]){display:none !important}[data-ghost="l8-revisao"]{display:none !important}';

function ReviewPortal({ root, children }: { root: RefObject<HTMLDivElement | null>; children: ReactNode }) {
  const host = useHost(root, (el) => el.querySelector<HTMLElement>('[data-lift="l8-revisao"]'), 'data-ab-rv');
  if (!host) return null;
  return (
    <>
      <style>{REVIEW_STYLE}</style>
      {createPortal(children, host)}
    </>
  );
}

function Revisao({ c }: { c: BeatCtx }) {
  const f = c.f;
  const key = (['receita', 'auditoria', 'plano-retorno'] as const).includes(c.opts.review as ReviewKey) ? (c.opts.review as ReviewKey) : 'receita';
  const spec = REVIEWS[key];
  const gerar = when(c, ['revisa', 'revisar', 'revisao', 'confere'], fb(c, 0.14), 26);
  const land = when(c, ['encontra', 'encontrou', 'alerta', 'interacao', 'aponta', 'tarefas'], gerar + 54, gerar + 46);
  const step = key === 'plano-retorno' ? 16 : 0;
  const landed = spec.items.map((_, i) => ramp(f, land + i * step, land + i * step + 16, EASE.out));
  const settled = land + (spec.items.length - 1) * step + 16;
  const liftAt = settled + 10;
  const accept = when(c, ['aceita', 'aceito', 'aceitar', 'concordo'], liftAt + 52, liftAt + 44);
  const sign = when(c, ['assina', 'assinar', 'assino', 'finaliza'], fb(c, 0.84), accept + 34);
  const signState: FinishState['sign'] = f < sign ? 'idle' : f < sign + 16 ? 'signing' : 'finishing';
  const st = stage(c, { a: 236, b: 844, align: 'bottom' });
  const { u, device } = st;
  const first = spec.items[0];
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="14:48"
      taps={[
        { T: gerar, at: 'gerar', tone: 'dark' },
        { T: accept, at: 'aceitar-0', tone: 'dark' },
        { T: sign, at: 'assinar', tone: 'dark', ax: 0.5, ay: 0.6 },
      ]}
      extra={(root) => (
        <>
          <ReviewPortal root={root}>
            <DoctorReview
              s={{
                t: f,
                view: spec.view,
                phase: f < gerar + 2 ? 'idle' : f < land ? 'running' : 'done',
                items: spec.items,
                landed,
                accepted: spec.items.map((_, i) => i === 0 && f >= accept + 2),
                pressed: pressedAt(f, [
                  [gerar, 'gerar'],
                  [accept, 'aceitar-0'],
                ]),
              }}
            />
          </ReviewPortal>
          <Float s={st} c={c} f={f} at={gerar + 6} until={land} y={st.lane.h * 0.08}>
            <Pill u={u} size={26}>
              <Orb u={u} size={30} state="thinking" f={f} />
              Revisando
            </Pill>
          </Float>
          <Lift
            root={root}
            device={device}
            f={f}
            find={(el) => el.querySelector<HTMLElement>('[data-ab-finding="0"]')?.parentElement ?? null}
            from={liftAt}
            to={accept - 12}
            at={laneAt(st, c, st.lane.h * 0.08)}
            scale={1.24}
            pad={12}
            ring={first.level === 'critical' ? ALERT_RED : undefined}
            badge={
              <Badge u={u} p={enter(f, liftAt + 10)} tone={first.level === 'critical' ? 'red' : 'violet'}>
                {first.topic ?? spec.view.title}
              </Badge>
            }
          />
        </>
      )}
    >
      <Finish s={finish(f, { sign: signState, pressed: pressedAt(f, [[sign, 'assinar']]) as FinishState['pressed'] })} />
    </PhoneBeat>
  );
}

function ExamesMedico({ c }: { c: BeatCtx }) {
  const f = c.f;
  const mais = when(c, ['exame', 'exames', 'laboratorio', 'pdf'], fb(c, 0.1), 22);
  const attachAt = mais + 16;
  const typeAt = attachAt + 12;
  const typeEnd = typeAt + 28;
  const send = when(c, ['analisa', 'analisar', 'manda', 'envia', 'pede'], typeEnd + 10, typeEnd + 6);
  const ansAt = when(c, ['resultado', 'resultados', 'responde', 'mostra'], send + 44, send + 38);
  const ansEnd = ansAt + 80;
  const liftAt = ansEnd + 8;
  const sent = f >= send + 2;
  const typed = LAB_ASK.slice(0, Math.round(LAB_ASK.length * ramp(f, typeAt, typeEnd, (x) => x)));
  const st = stage(c, { a: 40, b: 640 });
  const low = stage(c, { a: 244, b: 844, align: 'bottom' }, { kMax: st.device.k }).device;
  const device = lerpDevice(st.device, low, ramp(f, send - 4, send + 22, EASE.inOut));
  const { u } = st;
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="09:12"
      taps={[
        { T: mais, at: 'mais', tone: 'dark' },
        { T: send, at: 'enviar', tone: 'dark' },
      ]}
      extra={(root) => (
        <>
          <Float s={st} c={c} f={f} at={send + 8} until={ansAt + 8} y={st.lane.h * 0.08}>
            <Pill u={u} size={26}>
              <Orb u={u} size={30} state="thinking" f={f} />
              Lendo o PDF
            </Pill>
          </Float>
          <Lift
            root={root}
            device={device}
            f={f}
            find={(el) => el.querySelector<HTMLElement>(`[data-ab-answer] [data-md-item="${String(LAB_FLAG)}"]`)?.parentElement ?? null}
            from={liftAt}
            at={laneAt(st, c, st.lane.h * 0.22)}
            scale={1.3}
            pad={22}
            badge={<Badge u={u} p={enter(f, liftAt + 10)}>Fora da referência</Badge>}
          />
        </>
      )}
    >
      <DoctorAiChat
        s={{
          t: f,
          patient: PATIENT_NAME,
          attach: sent ? 0 : ramp(f, attachAt, attachAt + 12, EASE.out),
          file: LAB_FILE,
          draft: sent ? '' : typed,
          caret: f >= attachAt && !sent,
          sent: sent ? LAB_ASK : null,
          sentIn: ramp(f, send + 2, send + 16, EASE.out),
          time: '09:12',
          thinking: sent && f < ansAt,
          answer: streamed(LAB_ANSWER, f, ansAt, ansEnd),
          streaming: f >= ansAt && f < ansEnd,
          answerIn: ramp(f, send + 10, send + 22, EASE.out),
          pressed: pressedAt(f, [
            [mais, 'mais'],
            [send, 'enviar'],
          ]),
        }}
      />
    </PhoneBeat>
  );
}

function PreTabs({ root, on }: { root: RefObject<HTMLDivElement | null>; on: boolean }) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const plan = [...el.querySelectorAll<HTMLElement>('div')].find((node) => node.textContent === 'Plano da IA' && node.children.length === 0);
    const bar = plan?.parentElement;
    if (!plan || !bar) return;
    plan.setAttribute('data-press', 'tab-plano');
    for (const tab of [...bar.children] as HTMLElement[]) {
      const active = on ? tab === plan : tab === bar.firstElementChild;
      tab.style.fontWeight = active ? '700' : '500';
      tab.style.color = active ? T.foreground : T.mutedForeground;
      tab.style.boxShadow = active && tab !== bar.firstElementChild ? `inset 0 -2px 0 ${T.foreground}` : 'none';
      const line = tab.querySelector<HTMLElement>('span');
      if (line) line.style.display = active ? 'block' : 'none';
    }
  });
  return null;
}

function PrePlan({ root, on, children }: { root: RefObject<HTMLDivElement | null>; on: boolean; children: ReactNode }) {
  const host = useHost(root, (el) => el.querySelector<HTMLElement>('[data-pane="respostas"]')?.parentElement?.parentElement?.parentElement ?? null, 'data-ab-pre');
  useLayoutEffect(() => {
    if (!host) return;
    for (const child of [...host.children] as HTMLElement[]) if (!child.hasAttribute('data-ab-planhost')) child.style.display = on ? 'none' : '';
  });
  if (!host || !on) return null;
  return createPortal(<div data-ab-planhost>{children}</div>, host);
}

function PreConsultaIa({ c }: { c: BeatCtx }) {
  const f = c.f;
  const resume = when(c, ['resumo', 'resume', 'resumiu', 'anamnese'], fb(c, 0.12), 14);
  const resolved = resume + 20;
  const liftSum = resolved + 8;
  const tab = when(c, ['plano', 'planeja', 'prepara'], fb(c, 0.46), liftSum + 40);
  const on = f >= tab + 2;
  const reveal = ramp(f, tab + 4, tab + 40, EASE.out);
  const liftPlan = tab + 46;
  const st = stage(c, { a: 96, b: 706 });
  const { u, device } = st;
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="14:29"
      retext={PRE_RETEXT}
      taps={[{ T: tab, at: 'tab-plano', tone: 'dark' }]}
      extra={(root) => (
        <>
          <PreTabs root={root} on={on} />
          <PrePlan root={root} on={on}>
            <DoctorPlanPanel s={{ t: f, summary: PRE_PLAN_SUMMARY, items: PRE_PLAN, reveal, covered: [] }} />
          </PrePlan>
          <Float s={st} c={c} f={f} at={resume} until={resolved} y={st.lane.h * 0.08}>
            <Pill u={u} size={26}>
              <Orb u={u} size={30} state="thinking" f={f} />
              Lendo a anamnese
            </Pill>
          </Float>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-lift="l1-resumo-ia"]')} from={liftSum} to={tab - 12} at={laneAt(st, c, st.lane.h * 0.08)} scale={1.26} pad={8} radius={14} />
          <Lift
            root={root}
            device={device}
            f={f}
            find={(el) => el.querySelector<HTMLElement>('[data-ab-plan-group="question"]')}
            from={liftPlan}
            at={laneAt(st, c, st.lane.h * 0.04)}
            scale={1.14}
            pad={4}
            radius={14}
            badge={<Badge u={u} p={enter(f, liftPlan + 10)}>Plano da consulta</Badge>}
          />
        </>
      )}
    >
      <PreConsulta s={{ resolve: ramp(f, resume, resolved, EASE.inOut), t: f, pressed: 0, dim: 0 }} />
    </PhoneBeat>
  );
}

function Sequencia({ c }: { c: BeatCtx }) {
  const f = c.f;
  const open = 8;
  const day = when(c, ['retorno', 'retornos', 'setembro'], fb(c, 0.1), open + 26);
  const slot = day + 26;
  const mensal = when(c, ['mensal', 'meses', 'repete'], fb(c, 0.36), slot + 28);
  const plus1 = when(c, ['tres', 'sequencia'], mensal + 30, mensal + 26);
  const plus2 = plus1 + 18;
  const confirm = when(c, ['confirma', 'confirmo', 'confirmar', 'pronto', 'agendado'], fb(c, 0.82), plus2 + 50);
  const closeAt = confirm + 8;
  const liftAt = plus2 + 16;
  const rise = ramp(f, open, open + 18, EASE.out) * (1 - out(f, closeAt, 16));
  const count = f >= plus2 + 2 ? 3 : f >= plus1 + 2 ? 2 : 1;
  const picked = f >= mensal + 2;
  const dates = [ramp(f, mensal + 6, mensal + 20, EASE.out), ramp(f, plus1 + 4, plus1 + 18, EASE.out), ramp(f, plus2 + 4, plus2 + 18, EASE.out)];
  const st = stage(c, { a: 110, b: 760 });
  const { u, device } = st;
  const bg = rise;
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="14:51"
      taps={[
        { T: day, at: 'day-12', tone: 'dark' },
        { T: slot, at: `slot-${SEQUENCIA.time}`, tone: 'dark' },
        { T: mensal, at: 'repeat-Mensal', tone: 'dark' },
        { T: plus1, at: 'repeat-plus', tone: 'dark' },
        { T: plus2, at: 'repeat-plus', tone: 'dark' },
        { T: confirm, at: 'confirmar', tone: 'light' },
      ]}
      extra={(root) => (
        <>
          <Float s={st} c={c} f={f} at={mensal + 4} until={confirm} y={st.lane.h * 0.02}>
            <Pill u={u} size={24} tone="tile">
              <span style={{ color: COLOR.ink500 }}>Exemplo</span>
            </Pill>
          </Float>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-ab-sequence]')} from={liftAt} to={confirm - 12} at={laneAt(st, c, st.lane.h * 0.16)} scale={1.3} pad={8} radius={12} badge={<Badge u={u} p={enter(f, liftAt + 10)}>3 retornos, mensal</Badge>} />
        </>
      )}
    >
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 44 * (1 - 0.6 * bg), transform: `translateY(${(bg * 10).toFixed(2)}px) scale(${(1 - 0.06 * bg).toFixed(4)})`, transformOrigin: '50% 0%' }}>
        <Finish s={finish(f, { step: 3, sign: 'finishing' })} />
      </div>
      {bg > 0 ? <span style={{ position: 'absolute', inset: 0, background: T.scrim, opacity: 0.22 * bg, zIndex: 30 }} /> : null}
      <DoctorReconsulta
        s={{
          t: f,
          rise,
          pageLabel: SEQUENCIA.pageLabel,
          weekdays: SEQUENCIA.weekdays,
          days: SEQUENCIA.days,
          selected: f >= day + 2 ? SEQUENCIA.pick : null,
          dateLabel: f >= day + 2 ? SEQUENCIA.dateLabel : 'quinta-feira, 10 de setembro',
          slots: SEQUENCIA.slots,
          slotsIn: f >= day + 2 ? ramp(f, day + 4, day + 16, EASE.out) : 1,
          time: f >= slot + 2 ? SEQUENCIA.time : null,
          repeat: f >= slot + 6 ? { in: ramp(f, slot + 8, slot + 22, EASE.out), options: SEQUENCIA.options, picked: picked ? SEQUENCIA.picked : SEQUENCIA.options[0], count } : null,
          dates: SEQUENCIA.dates,
          datesIn: picked ? dates : [0, 0, 0],
          confirm: count > 1 ? `Confirmar ${String(count)} reconsultas` : 'Confirmar reconsulta',
          pressed: pressedAt(f, [
            [day, 'day-12'],
            [slot, `slot-${SEQUENCIA.time}`],
            [mensal, 'repeat-Mensal'],
            [plus1, 'repeat-plus'],
            [plus2, 'repeat-plus'],
            [confirm, 'confirmar'],
          ]),
        }}
      />
      <Toast p={ramp(f, closeAt + 10, closeAt + 24, EASE.out)} text={SEQUENCIA.toast} />
    </PhoneBeat>
  );
}

export const MEDICO_SALA_BEATS: BeatDef[] = [
  {
    id: 'pre-consulta-ia',
    label: 'A IA prepara a consulta',
    hint: 'Pré-consulta: o resumo da anamnese se escreve; na aba Plano da IA, o plano da consulta com os grupos (Perguntar, Diagnósticos a atentar…). Deixas: resumo, plano.',
    group: 'Médico · antes da consulta',
    audience: 'medico',
    frames: 240,
    render: (c) => <PreConsultaIa c={c} />,
  },
  {
    id: 'ia-falta-perguntar',
    label: 'O que falta perguntar?',
    hint: 'Na sala, IA da consulta: toque em "O que falta perguntar?"; a IA lê a conversa e lista o que ainda não foi perguntado. Deixas: falta, conversa, pergunta.',
    group: 'Médico · na sala',
    audience: 'medico',
    frames: 240,
    opts: [SELF_OPT],
    render: (c) => <Faltam c={c} />,
  },
  {
    id: 'sugerir-cid',
    label: 'Sugerir CID',
    hint: 'IA da consulta: "Sugerir CID" → proposta para Diagnóstico → Como fica no prontuário → Aplicar; I10 entra no prontuário. Deixas: CID/diagnóstico, aplica.',
    group: 'Médico · na sala',
    audience: 'medico',
    frames: 300,
    opts: [SELF_OPT],
    render: (c) => <SugerirCid c={c} />,
  },
  {
    id: 'orientacoes-ia',
    label: 'Orientações escritas pela IA',
    hint: 'Na sala, a IA sugere as Orientações a partir do que ouviu; Aceitar abre a prévia e "Inserir no prontuário" grava. Deixas: sugere, orientações, insere/aceita.',
    group: 'Médico · na sala',
    audience: 'medico',
    frames: 260,
    opts: [SELF_OPT],
    render: (c) => <Orientacoes c={c} />,
  },
  {
    id: 'revisao-ia',
    label: 'A IA revisa antes de assinar',
    hint: 'Finalizar consulta: "Gerar com IA" na revisão (receita, auditoria ou plano de retorno), o achado entra, Aceitar, depois Assinar e finalizar. Deixas: revisa, encontra/alerta, aceita, assina.',
    group: 'Médico · finalizar',
    audience: 'medico',
    frames: 270,
    sample: { review: 'receita' },
    opts: [{ key: 'review', label: 'Revisão', kind: 'select', options: ['receita', 'auditoria', 'plano-retorno'] }],
    render: (c) => <Revisao c={c} />,
  },
  {
    id: 'exames-ia-medico',
    label: 'A IA lê os exames',
    hint: 'Super IA do médico com a Maria selecionada: anexa o PDF do laboratório, pede a análise; a resposta lista valor e referência e destaca o LDL. Deixas: exames, analisa, resultado.',
    group: 'Médico · Super IA',
    audience: 'medico',
    frames: 260,
    render: (c) => <ExamesMedico c={c} />,
  },
  {
    id: 'exemplo-sequencia-consultas',
    label: 'Sequência de retornos (exemplo)',
    hint: 'Exemplo (ainda não está no app): na folha Solicitar reconsulta, o médico escolhe 12/09 10:30, repete mensal ×3 e os retornos 12/09, 12/10 e 12/11 aparecem numa linha do tempo; confirmar. Deixas: retorno, mensal, três, confirma.',
    group: 'Exemplos',
    audience: 'medico',
    frames: 280,
    render: (c) => <Sequencia c={c} />,
  },
];
