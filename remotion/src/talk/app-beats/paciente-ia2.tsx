import { createPortal } from 'react-dom';
import type { ReactNode, RefObject } from 'react';
import { pressedAt } from '../../prontuario/kit/Tap';
import { streamed } from '../../jornada/kit/stream';
import { COLOR, EASE, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';
import { Badge, Float, Lift, Orb, Pill, laneAt, stage, useFontsReady, type Stage } from './fx';
import { PhoneBeat, lerpDevice, useHost, type BeatTap } from './kit';
import { AI_NAME, COMPOSER_IDLE, PatientChat, type ChatItem, type PatientChatState } from './ports/PatientChat';
import { DoctorProfile } from './ports/PatientDoctorProfile';
import { PatientMemory } from './ports/PatientMemory';
import { AvailabilityCard } from './ports/PatientSlots';
import { WhatsAppChat, type WaItem } from './ports/WhatsAppChat';
import { AGENDA_PICK, AGENDA_SLOTS, DOC_CARD, MEMORIA, PROFILE, QA_AGENDA, QA_MEMORIA, RECEITA_RETEXT, WPP, WPP_FLOW } from './story-ia2';
import type { QA } from './story-paciente';

const CPS = 0.9;
const STREAM_CPS = 2.3;

type Plan = { qa: QA; send: number; typeMin?: number };

type Seg = { text: string; start: number; end: number };

type Timeline = { cps: number; typeAt: number; typeEnd: number; send: number; segs: Seg[]; answer: number; done: number };

const at = (c: BeatCtx, share: number) => Math.round(c.frames * share);

function firstCue(c: BeatCtx, words: readonly string[], fallback: number) {
  for (const w of words) {
    const hit = c.cue(w, -1);
    if (hit >= 0) return hit;
  }
  return fallback;
}

function timeline(c: BeatCtx, plan: Plan): Timeline {
  const cps = Math.max(CPS, plan.qa.q.length / 50);
  const dur = Math.ceil(plan.qa.q.length / cps);
  const typeAt = Math.max(plan.typeMin ?? 14, plan.send - dur - 6);
  const typeEnd = typeAt + dur;
  const send = typeEnd + 6;
  const segs: Seg[] = [];
  plan.qa.segs.forEach((seg, i) => {
    const prev = segs[i - 1];
    const floor = prev ? prev.end + 4 : send + 30;
    const start = Math.max(floor, c.cue(seg.cue, prev ? prev.end + 12 : send + 36, seg.nth));
    segs.push({ text: seg.text, start, end: start + Math.max(12, Math.round(seg.text.length / STREAM_CPS)) });
  });
  return { cps, typeAt, typeEnd, send, segs, answer: segs[0].start, done: segs[segs.length - 1].end };
}

function chatState(f: number, plan: Plan, tl: Timeline, pressed: string | null): PatientChatState {
  const { typeAt, typeEnd, send, answer, done } = tl;
  const typing = f >= typeAt && f < send;
  const text = typing ? plan.qa.q.slice(0, Math.max(0, Math.floor((f - typeAt) * tl.cps) + 1)) : '';
  const draft = text.length > 0;
  const focus = f < send ? ramp(f, typeAt - 4, typeAt + 4) : 1 - ramp(f, send + 2, send + 10);
  const body = tl.segs.map((s) => (f < s.start ? '' : streamed(s.text, f, s.start, s.end))).join('');
  const items: ChatItem[] = [
    { kind: 'user', id: 'q', text: plan.qa.q, time: plan.qa.time, p: ramp(f, send, send + 16) },
    { kind: 'ai', id: 'a', text: body, time: plan.qa.time, streaming: f < done, actions: ramp(f, done + 4, done + 14), p: f < answer ? 0 : ramp(f, answer, answer + 8) },
  ];
  return {
    t: f,
    title: AI_NAME,
    orb: f >= send + 2 && f < answer ? 'thinking' : f >= answer && f < done ? 'writing' : 'idle',
    status: f >= send + 2 && f < answer ? 'Analisando sua pergunta' : f >= answer && f < done ? 'Escrevendo' : null,
    empty: 1 - ramp(f, send, send + 8),
    items,
    thinking: f >= send + 6 && f < answer ? ramp(f, send + 6, send + 16) : 0,
    thinkingLabel: 'Pensando…',
    composer: { ...COMPOSER_IDLE, text, caret: typing && (f < typeEnd || Math.floor(f / 8) % 2 === 0), open: draft ? ramp(f, typeAt, typeAt + 8) : f >= send ? 1 - ramp(f, send, send + 8) : 0, focus, ready: draft ? ramp(f, typeAt + 2, typeAt + 7) : 0, busy: f >= send && f < done },
    sheet: 0,
    pressed: pressed ?? pressedAt(f, [[send, 'send']]),
  };
}

const TOP = { a: 0, b: 600 };
const BOTTOM = { a: 234, b: 844, align: 'bottom' as const };

function AiPill({ st, c, until }: { st: Stage; c: BeatCtx; until: number }) {
  return (
    <Float s={st} c={c} f={c.f} at={6} until={until} y={st.lane.h * 0.08}>
      <Pill u={st.u} size={30}>
        <Orb u={st.u} size={40} state="idle" f={c.f} />
        {AI_NAME}
      </Pill>
    </Float>
  );
}

function Push({ p, under, over }: { p: number; under: ReactNode; over: ReactNode }) {
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(-30 * p).toFixed(2)}%)` }}>
        {under}
        <div style={{ position: 'absolute', inset: 0, background: '#0D0C12', opacity: 0.08 * p, zIndex: 30 }} />
      </div>
      {p > 0 ? <div style={{ position: 'absolute', inset: 0, zIndex: 31, transform: `translateX(${((1 - p) * 100).toFixed(2)}%)`, boxShadow: '-8px 0 24px rgba(13,12,18,0.12)' }}>{over}</div> : null}
    </>
  );
}

function SlotsPortal({ root, p, pressed }: { root: RefObject<HTMLDivElement | null>; p: number; pressed: string | null }) {
  const host = useHost(root, (el) => el.querySelector<HTMLElement>('[data-ai-bubble="a"]')?.parentElement?.parentElement ?? null);
  if (!host || p <= 0) return null;
  const done = p >= 1;
  return createPortal(
    <div style={{ maxHeight: done ? undefined : 260 * Math.min(1, p * 1.25), overflow: done ? 'visible' : 'hidden' }}>
      <div style={{ padding: '0 16px 16px', opacity: Math.min(1, p * 1.4), transform: `translateY(${((1 - p) * 18).toFixed(2)}px)` }}>
        <AvailabilityCard s={{ doctor: DOC_CARD.name, specialty: DOC_CARD.specialty, photo: DOC_CARD.photo, rating: DOC_CARD.rating, ratingCount: DOC_CARD.ratingCount, register: DOC_CARD.register, slots: AGENDA_SLOTS, enter: AGENDA_SLOTS.map(() => 1), pressed }} />
      </div>
    </div>,
    host,
  );
}

function Agenda({ c }: { c: BeatCtx }) {
  const f = c.f;
  const plan: Plan = { qa: QA_AGENDA, send: firstCue(c, ['marcar', 'agendar', 'retorno'], at(c, 0.26)) };
  const tl = timeline(c, plan);
  const cardAt = tl.done + 4;
  const tap = Math.max(cardAt + 44, c.cue('escolhe', cardAt + 52));
  const nav = tap + 6;
  const push = ramp(f, nav, nav + 20, EASE.inOut);
  const scrollAt = Math.max(nav + 30, c.cue('horario', nav + 34, 1));
  const scroll = 96 * ramp(f, scrollAt, scrollAt + 26, EASE.inOut);
  const pressed = pressedAt(f, [
    [tl.send, 'send'],
    [tap, `slot-${AGENDA_PICK}`],
  ]);
  const top = stage(c, TOP);
  const st = stage(c, BOTTOM);
  const device = lerpDevice(top.device, st.device, ramp(f, tl.typeAt - 16, tl.typeAt + 6, EASE.inOut));
  const taps: BeatTap[] = [
    { T: tl.send, at: 'send', tone: 'dark' },
    { T: tap, at: `slot-${AGENDA_PICK}`, tone: 'dark' },
  ];
  useFontsReady();
  return (
    <PhoneBeat
      c={c}
      device={device}
      time={QA_AGENDA.time}
      bar={f >= nav + 10 ? 'light' : 'dark'}
      taps={taps}
      extra={(root) => (
        <>
          <AiPill st={st} c={c} until={tl.send + 4} />
          <SlotsPortal root={root} p={ramp(f, cardAt, cardAt + 16)} pressed={pressed} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-slots-card]')} from={cardAt + 18} to={tap - 16} at={laneAt(st, c, st.lane.h * 0.04)} scale={1.12} pad={8} radius={22} badge={<Badge u={st.u} p={ramp(f, cardAt + 28, cardAt + 40, EASE.out)}>Horários na conversa</Badge>} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-booking-bar]')} from={scrollAt + 30} at={laneAt(st, c, st.lane.h * 0.1)} scale={1.22} pad={6} radius={18} clean={(el) => Object.assign(el.style, { position: 'relative', left: 'auto', right: 'auto', bottom: 'auto', paddingBottom: '12px', borderTop: 'none' })} badge={<Badge u={st.u} p={ramp(f, scrollAt + 40, scrollAt + 52, EASE.out)}>Horário já marcado</Badge>} />
        </>
      )}
    >
      <Push
        p={push}
        under={<PatientChat s={chatState(f, plan, tl, pressed)} />}
        over={
          <DoctorProfile
            s={{
              doctor: PROFILE.doctor,
              photo: DOC_CARD.photo,
              register: PROFILE.register,
              rating: PROFILE.rating,
              reviews: PROFILE.reviews,
              specialty: PROFILE.specialty,
              channel: PROFILE.channel,
              price: PROFILE.price,
              days: PROFILE.days,
              day: PROFILE.pickDay,
              dayLabel: PROFILE.monthDay,
              periods: PROFILE.periods,
              period: 'manha',
              slots: PROFILE.slots,
              slot: PROFILE.pick,
              when: PROFILE.when,
              pressed: null,
              scroll,
            }}
          />
        }
      />
    </PhoneBeat>
  );
}

const MEM_FOCUS = { a: 47, b: 800 };

function Memoria({ c }: { c: BeatCtx }) {
  const f = c.f;
  const plan: Plan = { qa: QA_MEMORIA, send: firstCue(c, ['lembra', 'lembrar'], at(c, 0.22)) };
  const tl = timeline(c, plan);
  const nav = Math.max(tl.done + 20, c.cue('perfil', tl.done + 26));
  const push = ramp(f, nav, nav + 20, EASE.inOut);
  const top = stage(c, TOP);
  const st = stage(c, BOTTOM);
  const mem = stage(c, MEM_FOCUS);
  const chatDevice = lerpDevice(top.device, st.device, ramp(f, tl.typeAt - 16, tl.typeAt + 6, EASE.inOut));
  const device = lerpDevice(chatDevice, mem.device, ramp(f, nav - 4, nav + 22, EASE.inOut));
  const rowAt = nav + 30;
  useFontsReady();
  return (
    <PhoneBeat
      c={c}
      device={device}
      time={QA_MEMORIA.time}
      taps={[{ T: tl.send, at: 'send', tone: 'dark' }]}
      extra={(root) => (
        <>
          <AiPill st={st} c={c} until={tl.send + 4} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-ai-bubble="a"] [data-md="0"]')} from={tl.segs[0].end + 4} to={nav - 8} at={laneAt(st, c, st.lane.h * 0.06)} scale={1.2} pad={14} badge={<Badge u={st.u} p={ramp(f, tl.segs[0].end + 14, tl.segs[0].end + 26, EASE.out)}>Guardado na memória</Badge>} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-memory-row="fresh"]')} from={rowAt} at={laneAt(mem, c, mem.lane.h * 0.1)} scale={1.24} pad={10} radius={14} badge={<Badge u={mem.u} p={ramp(f, rowAt + 10, rowAt + 22, EASE.out)}>Você vê e apaga quando quiser</Badge>} />
        </>
      )}
    >
      <Push
        p={push}
        under={<PatientChat s={chatState(f, plan, tl, null)} />}
        over={
          <PatientMemory
            s={{
              title: MEMORIA.title,
              lead: MEMORIA.lead,
              meta: MEMORIA.meta,
              consent: MEMORIA.consent,
              memoryOn: true,
              healthOn: true,
              preferences: MEMORIA.preferences,
              profile: MEMORIA.profile,
              items: MEMORIA.items,
              fresh: MEMORIA.fresh,
              freshP: 1,
              pressed: null,
            }}
          />
        }
      />
    </PhoneBeat>
  );
}

const SHEET = { a: 40, b: 844, align: 'bottom' as const };

type Turn = { q: string; typeAt: number; send: number; cps: number };

function turn(q: string, send: number, floor: number): Turn {
  const cps = Math.max(CPS, q.length / 30);
  const dur = Math.ceil(q.length / cps);
  const s = Math.max(send, floor + dur + 6);
  return { q, typeAt: s - dur - 6, send: s, cps };
}

function WhatsApp({ c }: { c: BeatCtx }) {
  const f = c.f;
  const mode = String(c.opts.trocas ?? 'todas');
  const showHora = mode !== 'marcar';
  const showMarcar = mode !== 'horario-receita';
  const t1 = turn(WPP.horario.q, firstCue(c, ['horario', 'hora', 'retorno'], at(c, showMarcar ? 0.12 : 0.18)), 10);
  const r1 = t1.send + 34;
  const t2 = turn(WPP.receita.q, Math.max(r1 + 40, firstCue(c, ['receita'], showMarcar ? at(c, 0.36) : at(c, 0.55))), r1 + 14);
  const r2 = t2.send + 32;
  const d2 = r2 + 16;
  const m0 = showHora ? d2 + 30 : 10;
  const t3 = turn(WPP.marcar.q, Math.max(m0 + 20, firstCue(c, ['marcar', 'agendar'], showHora ? at(c, 0.62) : at(c, 0.3))), m0);
  const f3 = t3.send + 34;
  const a3 = f3 + 12;
  const tapFlow = Math.max(a3 + 34, c.cue('formulario', a3 + 40));
  const sheet = ramp(f, tapFlow + 4, tapFlow + 26, EASE.morph);
  const turns = [...(showHora ? [t1, t2] : []), ...(showMarcar ? [t3] : [])];
  const live = turns.find((x) => f >= x.typeAt && f < x.send);
  const text = live ? live.q.slice(0, Math.max(0, Math.floor((f - live.typeAt) * live.cps) + 1)) : '';
  const items: WaItem[] = [{ kind: 'day', id: 'day', label: WPP.day, p: 1 }];
  const grow = (from: number) => ramp(f, from, from + 12, EASE.out);
  if (showHora) {
    items.push(
      { kind: 'text', id: 'q1', me: true, text: WPP.horario.q, time: WPP.horario.time, p: grow(t1.send) },
      { kind: 'text', id: 'r1', me: false, text: `_${WPP.disclosure}_\n\n${WPP.horario.a}`, time: WPP.horario.time, p: grow(r1) },
      { kind: 'text', id: 'q2', me: true, text: WPP.receita.q, time: WPP.receita.time, p: grow(t2.send) },
      { kind: 'text', id: 'r2', me: false, text: WPP.receita.a, time: WPP.receita.time, p: grow(r2), tail: false },
      { kind: 'doc', id: 'd2', file: WPP.receita.file, meta: WPP.receita.meta, time: WPP.receita.time, p: grow(d2) },
    );
  }
  if (showMarcar) {
    items.push(
      { kind: 'text', id: 'q3', me: true, text: WPP.marcar.q, time: WPP.marcar.time, p: grow(t3.send) },
      { kind: 'flow', id: 'f3', body: WPP.marcar.body, button: WPP.marcar.button, time: WPP.marcar.time, p: grow(f3) },
      { kind: 'text', id: 'a3', me: false, text: showHora ? WPP.marcar.a : `_${WPP.disclosure}_\n\n${WPP.marcar.a}`, time: WPP.marcar.time, p: grow(a3) },
    );
  }
  const replies = [...(showHora ? [[t1.send, r1], [t2.send, r2]] : []), ...(showMarcar ? [[t3.send, f3]] : [])];
  const typing = replies.some(([s, r]) => f >= s + 10 && f < r);
  const pressed = pressedAt(f, [...turns.map((x) => [x.send, 'wa-send'] as const), ...(showMarcar ? [[tapFlow, 'wa-flow'] as const] : [])]);
  const st = stage(c, BOTTOM);
  const first = turns[0]?.typeAt ?? 30;
  const chatDevice = lerpDevice(stage(c, TOP).device, st.device, ramp(f, first - 16, first + 6, EASE.inOut));
  const device = showMarcar ? lerpDevice(chatDevice, stage(c, SHEET).device, ramp(f, tapFlow + 2, tapFlow + 28, EASE.inOut)) : chatDevice;
  const taps: BeatTap[] = [...turns.map((x) => ({ T: x.send, at: 'wa-send', tone: 'dark' as const })), ...(showMarcar ? [{ T: tapFlow, at: 'wa-flow', tone: 'dark' as const }] : [])];
  const lane = laneAt(st, c, st.lane.h * 0.06);
  useFontsReady();
  return (
    <PhoneBeat
      c={c}
      device={device}
      time={WPP.horario.time}
      bar={sheet > 0.5 ? 'light' : 'dark'}
      taps={taps}
      retext={RECEITA_RETEXT}
      extra={(root) => (
        <>
          <Float s={st} c={c} f={f} at={6} until={(turns[0]?.send ?? 40) + 4} y={st.lane.h * 0.34}>
            <Pill u={st.u} size={30}>
              <svg width={34 * st.u} height={34 * st.u} viewBox="0 0 24 24" fill="none" stroke={COLOR.violet600} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
              Viva Mais no WhatsApp
            </Pill>
          </Float>
          {showHora ? (
            <>
              <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-wa="r1"]')} from={r1 + 14} to={t2.send - 4} at={lane} scale={1.18} pad={6} radius={14} badge={<Badge u={st.u} p={ramp(f, r1 + 24, r1 + 36, EASE.out)}>Responde na hora</Badge>} />
              <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-wa="d2"]')} from={d2 + 14} to={showMarcar ? t3.send - 4 : undefined} at={lane} scale={1.18} pad={6} radius={14} badge={<Badge u={st.u} p={ramp(f, d2 + 24, d2 + 36, EASE.out)}>A receita em PDF</Badge>} />
            </>
          ) : null}
          {showMarcar ? <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-wa="f3"]')} from={f3 + 14} to={tapFlow - 14} at={lane} scale={1.18} pad={6} radius={14} badge={<Badge u={st.u} p={ramp(f, f3 + 24, f3 + 36, EASE.out)}>Formulário do WhatsApp</Badge>} /> : null}
          {showMarcar ? <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-wa-radios]')} from={Math.max(tapFlow + 40, c.cue('video', tapFlow + 46))} at={laneAt(stage(c, SHEET), c, st.lane.h * 0.12)} scale={1.3} pad={10} radius={16} badge={<Badge u={st.u} p={ramp(f, tapFlow + 56, tapFlow + 68, EASE.out)}>Vídeo ou chat</Badge>} /> : null}
        </>
      )}
    >
      <WhatsAppChat s={{ name: WPP.business, status: WPP.status, typing, items, composer: { text, caret: live !== undefined && Math.floor(f / 8) % 2 === 0 }, pressed, sheet, flow: WPP_FLOW, choice: WPP_FLOW.options[0].id }} />
    </PhoneBeat>
  );
}

export const PACIENTE_IA2_BEATS: BeatDef[] = [
  {
    id: 'ia-agenda',
    label: 'IA: agende por mensagem',
    hint: 'Maria pede uma consulta à Super Inteligência; a IA responde numa frase e mostra o card real de horários da Dra. Júlia (Próximos horários). Maria toca em sáb, 12 set · 10:30 e abre o perfil da médica com o dia e o horário já marcados (a IA não agenda sozinha). Deixas: marcar / agendar → envia; horários → resposta; escolhe → toque; horário (2ª) → rola até o horário.',
    group: 'IA do paciente',
    audience: 'paciente',
    frames: 330,
    sample: {},
    render: (c) => <Agenda c={c} />,
  },
  {
    id: 'ia-memoria',
    label: 'IA: lembra de você',
    hint: 'Maria diz "Lembra que eu tomo a losartana de manhã"; a IA responde "Anotei que…" e a tela Perfil › O que a IA lembra de você mostra o item em Sobre Maria Lima, com Apagar. Deixas: lembra → envia; anotei → confirmação; memória → onde ver; perfil → abre a tela.',
    group: 'IA do paciente',
    audience: 'paciente',
    frames: 330,
    sample: {},
    render: (c) => <Memoria c={c} />,
  },
  {
    id: 'whatsapp-ia',
    label: 'IA no WhatsApp',
    hint: 'Conversa com a Viva Mais no WhatsApp: horário do retorno, a receita de losartana em PDF e, para marcar, o formulário do WhatsApp (botão Agendar abre o formulário nativo). Deixas: horário / retorno → 1ª pergunta; receita → PDF; marcar / agendar → formulário; formulário → abre.',
    group: 'IA do paciente',
    audience: 'paciente',
    frames: 600,
    sample: { trocas: 'todas' },
    opts: [{ key: 'trocas', label: 'Trocas', kind: 'select', options: ['todas', 'horario-receita', 'marcar'] }],
    render: (c) => <WhatsApp c={c} />,
  },
];
