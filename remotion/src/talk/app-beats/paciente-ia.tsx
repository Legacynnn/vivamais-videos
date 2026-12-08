import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import { Img, continueRender, delayRender, staticFile } from 'remotion';
import { pressedAt } from '../../prontuario/kit/Tap';
import { streamed } from '../../jornada/kit/stream';
import { F } from '../../prontuario/ports/mobile';
import { COLOR, EASE, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';
import { Badge, Float, Lift, Orb, Pill, SHADOW, laneAt, stage, useFontsReady, type Stage } from './fx';
import { PhoneBeat, lerpDevice, type BeatTap } from './kit';
import { AI_NAME, COMPOSER_IDLE, INK, PatientChat, VIOLET, type ChatCard, type ChatFile, type ChatItem, type PatientChatState } from './ports/PatientChat';
import { Lucide } from './ports/PatientIcons';
import { PatientPlan, type PlanRow } from './ports/PatientPlan';
import {
  CONSULTA_DIA,
  DOC,
  EXAME_FILE,
  HABITOS,
  LAB_OUT,
  PLANO_PUSH,
  PLANTAO_CARD,
  PREPARAR_PROMPT,
  QA_CONSULTA,
  QA_DUVIDA,
  QA_EXAME,
  QA_HABITOS,
  QA_PREPARAR,
  QA_TRANSCRICAO,
  TRECHO_CHIP,
  type QA,
} from './story-paciente';

const CPS = 0.9;

const STREAM_CPS = 2.3;

type Plan = {
  qa: QA;
  title?: string;
  send: number;
  typed?: boolean;
  typeMin?: number;
  file?: { file: ChatFile; at: number };
  citations?: readonly string[];
  card?: ChatCard;
  cardCue?: string;
  pillUntil?: number;
};

type Seg = { text: string; start: number; end: number };

type Timeline = { cps: number; typeAt: number; typeEnd: number; send: number; segs: Seg[]; answer: number; done: number; card: number | null };

function timeline(c: BeatCtx, plan: Plan): Timeline {
  const typed = plan.typed !== false;
  const cps = Math.max(CPS, plan.qa.q.length / 50);
  const dur = typed ? Math.ceil(plan.qa.q.length / cps) : 0;
  const typeAt = typed ? Math.max(plan.typeMin ?? 14, plan.send - dur - 6) : plan.send;
  const typeEnd = typeAt + dur;
  const send = typed ? typeEnd + 6 : plan.send;
  const segs: Seg[] = [];
  plan.qa.segs.forEach((seg, i) => {
    const prev = segs[i - 1];
    const floor = prev ? prev.end + 4 : send + 30;
    const start = Math.max(floor, c.cue(seg.cue, prev ? prev.end + 12 : send + 36, seg.nth));
    segs.push({ text: seg.text, start, end: start + Math.max(12, Math.round(seg.text.length / STREAM_CPS)) });
  });
  const done = segs[segs.length - 1].end;
  const card = plan.card ? Math.max(done + 8, plan.cardCue ? c.cue(plan.cardCue, done + 10) : done + 10) : null;
  return { cps, typeAt, typeEnd, send, segs, answer: segs[0].start, done, card };
}

function chatState(c: BeatCtx, plan: Plan, tl: Timeline, over: { sheet?: number; pressed?: string | null } = {}): PatientChatState {
  const f = c.f;
  const { typeAt, typeEnd, send, answer, done } = tl;
  const typed = plan.typed !== false;
  const typing = typed && f >= typeAt && f < send;
  const text = typing ? plan.qa.q.slice(0, Math.max(0, Math.floor((f - typeAt) * tl.cps) + 1)) : '';
  const file = plan.file && f >= plan.file.at && f < send ? plan.file.file : null;
  const fileP = plan.file ? ramp(f, plan.file.at, plan.file.at + 8) : 0;
  const draft = text.length > 0 || file !== null;
  const open = draft ? Math.max(ramp(f, typeAt, typeAt + 8), file ? fileP : 0) : f >= send ? 1 - ramp(f, send, send + 8) : 0;
  const ready = draft ? Math.max(ramp(f, typeAt + 2, typeAt + 7), file ? fileP : 0) : 0;
  const focusOn = Math.min(typed ? typeAt : Infinity, plan.file ? plan.file.at : Infinity) - 4;
  const focus = f < send ? ramp(f, focusOn, focusOn + 8) : 1 - ramp(f, send + 2, send + 10);
  const body = tl.segs.map((s) => (f < s.start ? '' : streamed(s.text, f, s.start, s.end))).join('');
  const items: ChatItem[] = [
    { kind: 'user', id: 'q', text: plan.qa.q, time: plan.qa.time, file: plan.file?.file, p: ramp(f, send, send + 16) },
    { kind: 'ai', id: 'a', text: body, time: plan.qa.time, streaming: f < done, actions: ramp(f, done + 4, done + 14), citations: plan.citations, citeP: ramp(f, done + 2, done + 14), p: f < answer ? 0 : ramp(f, answer, answer + 8) },
  ];
  if (plan.card && tl.card !== null) items.push({ kind: 'card', id: 'card', card: plan.card, p: ramp(f, tl.card, tl.card + 16) });
  const thinking = f >= send + 6 && f < answer ? ramp(f, send + 6, send + 16) : 0;
  return {
    t: f,
    title: plan.title ?? AI_NAME,
    orb: f >= send + 2 && f < answer ? 'thinking' : f >= answer && f < done ? 'writing' : 'idle',
    status: f >= send + 2 && f < answer ? 'Analisando sua pergunta' : f >= answer && f < done ? 'Escrevendo' : null,
    empty: 1 - ramp(f, send, send + 8),
    items,
    thinking,
    thinkingLabel: 'Pensando…',
    composer: { ...COMPOSER_IDLE, text, caret: typing && (f < typeEnd || Math.floor(f / 8) % 2 === 0), open, focus, file, fileP, ready, busy: f >= send && f < done },
    sheet: over.sheet ?? 0,
    pressed: over.pressed ?? pressedAt(f, [[send, 'send']]),
  };
}

const TOP = { a: 0, b: 600 };
const BOTTOM = { a: 234, b: 844, align: 'bottom' as const };

function chatStage(c: BeatCtx, panAt: number) {
  const top = stage(c, TOP);
  const st = stage(c, BOTTOM);
  const pan = ramp(c.f, panAt, panAt + 22, EASE.inOut);
  return { st, device: lerpDevice(top.device, st.device, pan) };
}

const bubbleSection = (name: string) => (el: HTMLElement) => el.querySelector<HTMLElement>(`[data-ai-bubble="a"] [data-section="${name}"]`);

const bubbleMd = (index: number) => (el: HTMLElement) => el.querySelector<HTMLElement>(`[data-ai-bubble="a"] [data-md="${String(index)}"]`);

const sendTap = (tl: Timeline, plan: Plan): BeatTap[] => (plan.typed === false ? [] : [{ T: tl.send, at: 'send', tone: 'dark', ax: 0.5, ay: 0.5 }]);

function ChatBeat({ c, plan, time, panAt, taps = [], over, extra }: { c: BeatCtx; plan: Plan; time: string; panAt: number; taps?: BeatTap[]; over?: { sheet?: number; pressed?: string | null }; extra: (st: Stage, tl: Timeline, root: RefObject<HTMLDivElement | null>, device: Stage['device']) => ReactNode }) {
  const tl = timeline(c, plan);
  const { st, device } = chatStage(c, panAt);
  useFontsReady();
  return (
    <PhoneBeat
      c={c}
      device={device}
      time={time}
      taps={[...taps, ...sendTap(tl, plan)]}
      extra={(root) => (
        <>
          <Float s={st} c={c} f={c.f} at={6} until={plan.pillUntil ?? tl.send + 4} y={st.lane.h * 0.08}>
            <Pill u={st.u} size={30}>
              <Orb u={st.u} size={40} state="idle" f={c.f} />
              {plan.title ?? AI_NAME}
            </Pill>
          </Float>
          {extra(st, tl, root, device)}
        </>
      )}
    >
      <PatientChat s={chatState(c, plan, tl, over)} />
    </PhoneBeat>
  );
}

function sendCue(c: BeatCtx, words: readonly string[], fallback: number) {
  for (const w of words) {
    const hit = c.cue(w, -1);
    if (hit >= 0) return hit;
  }
  return fallback;
}

function Duvida({ c }: { c: BeatCtx }) {
  const plan: Plan = { qa: QA_DUVIDA, send: sendCue(c, ['pergunta', 'pergunte'], 96), card: c.opts.acao === 'none' ? undefined : PLANTAO_CARD, cardCue: 'plantao' };
  const tl = timeline(c, plan);
  const f = c.f;
  return (
    <ChatBeat
      c={c}
      plan={plan}
      time={QA_DUVIDA.time}
      panAt={tl.typeAt - 16}
      extra={(st, t, root, device) => (
        <>
          <Lift root={root} device={device} f={f} find={bubbleMd(0)} from={t.segs[0].end + 4} to={t.card === null ? undefined : t.card + 4} at={laneAt(st, c, st.lane.h * 0.06)} scale={1.2} pad={12} />
          {t.card !== null ? <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-action-card]')} from={t.card + 18} at={laneAt(st, c, st.lane.h * 0.1)} scale={1.12} pad={10} radius={22} /> : null}
        </>
      )}
    />
  );
}

function PromptCard({ k }: { k: number }) {
  return (
    <div style={{ transform: `scale(${k.toFixed(4)})`, transformOrigin: '100% 0', width: 340, background: '#FFFFFF', borderRadius: 20, boxShadow: SHADOW, padding: '14px 16px 4px', boxSizing: 'border-box' }}>
      <p style={{ fontFamily: F.text, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: '#55525F', margin: 0 }}>Para você agora</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 64, padding: '12px 0', boxSizing: 'border-box' }}>
        <div style={{ width: 24, display: 'flex', justifyContent: 'center' }}>
          <Lucide name="calendarCheck" size={20} color={VIOLET[600]} strokeWidth={1.8} />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <p style={{ fontFamily: F.text, fontSize: 16, lineHeight: '22px', fontWeight: 500, color: INK[900], margin: 0 }}>{PREPARAR_PROMPT.label}</p>
          <p style={{ fontFamily: F.text, fontSize: 13, lineHeight: '18px', color: INK[500], margin: 0 }}>{PREPARAR_PROMPT.caption}</p>
        </div>
        <Lucide name="arrowUpRight" size={18} color={INK[400]} />
      </div>
    </div>
  );
}

function Preparar({ c }: { c: BeatCtx }) {
  const plan: Plan = { qa: QA_PREPARAR, typed: false, send: sendCue(c, ['preparar', 'antes'], 44) };
  const f = c.f;
  return (
    <ChatBeat
      c={c}
      plan={plan}
      time={QA_PREPARAR.time}
      panAt={plan.send - 4}
      extra={(st, t, root, device) => (
        <>
          <Float s={st} c={c} f={f} at={4} until={t.send + 14} y={st.lane.h * 0.08}>
            <PromptCard k={Math.min(1.4, st.device.k * 1.05)} />
          </Float>
          <Lift root={root} device={device} f={f} find={bubbleSection('Para contar')} from={t.segs[0].end + 4} to={t.segs[1].end - 6} at={laneAt(st, c, st.lane.h * 0.06)} scale={1.2} pad={12} />
          <Lift root={root} device={device} f={f} find={bubbleSection('Para perguntar')} from={t.segs[1].end + 6} at={laneAt(st, c, st.lane.h * 0.06)} scale={1.2} pad={12} />
        </>
      )}
    />
  );
}

function Exame({ c }: { c: BeatCtx }) {
  const plus = c.cue('exame', 26);
  const doc = plus + 30;
  const fileAt = doc + 12;
  const plan: Plan = { qa: QA_EXAME, send: sendCue(c, ['explica', 'explique'], fileAt + 44), typeMin: fileAt + 10, file: { file: EXAME_FILE, at: fileAt }, pillUntil: fileAt + 2 };
  const f = c.f;
  const sheet = ramp(f, plus + 2, plus + 18, EASE.morph) * (1 - ramp(f, doc + 2, doc + 14, EASE.inOut));
  const tl = timeline(c, plan);
  const pressed = pressedAt(f, [
    [plus, 'plus'],
    [doc, 'attach-document'],
    [tl.send, 'send'],
  ]);
  const ldl = (el: HTMLElement) => el.querySelector<HTMLElement>(`[data-ai-bubble="a"] [data-li^="${LAB_OUT}"]`);
  return (
    <ChatBeat
      c={c}
      plan={plan}
      time={QA_EXAME.time}
      panAt={plus - 30}
      over={{ sheet, pressed }}
      taps={[
        { T: plus, at: 'plus', ax: 0.5, ay: 0.5 },
        { T: doc, at: 'attach-document', ax: 0.3, ay: 0.5 },
      ]}
      extra={(st, t, root, device) => (
        <>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-composer-file]')} from={fileAt + 8} to={t.send - 2} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.2} pad={8} radius={18} />
          <Lift
            root={root}
            device={device}
            f={f}
            find={ldl}
            from={t.segs[1].end + 6}
            at={laneAt(st, c, st.lane.h * 0.1)}
            scale={1.2}
            pad={22}
            badge={<Badge u={st.u} p={ramp(f, t.segs[1].end + 16, t.segs[1].end + 28, EASE.pop)}>Acima da referência</Badge>}
          />
        </>
      )}
    />
  );
}

function Consulta({ c }: { c: BeatCtx }) {
  const key = c.opts.pergunta === 'sal' ? 'sal' : 'manha';
  const plan: Plan = { qa: QA_CONSULTA[key], title: 'Análise da consulta', send: sendCue(c, ['pergunta', 'duvida'], 90) };
  const tl = timeline(c, plan);
  const f = c.f;
  return (
    <ChatBeat
      c={c}
      plan={plan}
      time={plan.qa.time}
      panAt={tl.typeAt - 16}
      extra={(st, t, root, device) => (
        <Lift
          root={root}
          device={device}
          f={f}
          find={bubbleMd(0)}
          from={t.segs[0].end + 4}
          at={laneAt(st, c, st.lane.h * 0.06)}
          scale={1.2}
          pad={22}
          badge={<Badge u={st.u} p={ramp(f, t.segs[0].end + 14, t.segs[0].end + 26, EASE.pop)}>Do prontuário da consulta</Badge>}
        />
      )}
    />
  );
}

function Habitos({ c }: { c: BeatCtx }) {
  const plan: Plan = { qa: QA_HABITOS, send: sendCue(c, ['rotina', 'habitos'], 92) };
  const tl = timeline(c, plan);
  const f = c.f;
  return (
    <ChatBeat
      c={c}
      plan={plan}
      time={QA_HABITOS.time}
      panAt={tl.typeAt - 16}
      extra={(st, t, root, device) => (
        <>
          {['Manhã', 'Refeições', 'Na semana'].map((name, i) => (
            <Lift key={name} root={root} device={device} f={f} find={bubbleSection(name)} from={t.segs[i].end + 4} to={i < 2 ? t.segs[i + 1].end - 8 : undefined} at={laneAt(st, c, st.lane.h * 0.08)} scale={1.18} pad={14} />
          ))}
        </>
      )}
    />
  );
}

function Transcricao({ c }: { c: BeatCtx }) {
  const plan: Plan = { qa: QA_TRANSCRICAO, title: 'Análise da consulta', send: sendCue(c, ['pergunta', 'noite'], 96), citations: [TRECHO_CHIP] };
  const tl = timeline(c, plan);
  const f = c.f;
  return (
    <ChatBeat
      c={c}
      plan={plan}
      time={QA_TRANSCRICAO.time}
      panAt={tl.typeAt - 16}
      extra={(st, t, root, device) => (
        <>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-ai-bubble="a"] [data-quote]')} from={t.segs[0].end + 4} at={laneAt(st, c, st.lane.h * 0.08)} scale={1.2} pad={22} badge={<Badge u={st.u} p={ramp(f, t.segs[0].end + 14, t.segs[0].end + 26, EASE.pop)}>{`Dra. ${DOC.first} na consulta`}</Badge>} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-ai-bubble="a"] [data-cite]')} from={t.done + 16} at={laneAt(st, c, st.lane.h * 0.08 + 240 * st.u)} scale={1.3} pad={8} radius={24} />
        </>
      )}
    />
  );
}

function Push({ u }: { u: number }) {
  return (
    <div style={{ width: 540 * u, boxSizing: 'border-box', padding: `${18 * u}px ${24 * u}px ${20 * u}px`, borderRadius: 32 * u, background: 'rgba(255,255,255,0.96)', boxShadow: SHADOW, fontFamily: F.text, color: INK[900] }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 * u, fontSize: 20 * u, color: '#6b6876' }}>
        <Img src={staticFile('logos/icone-app.png')} style={{ width: 32 * u, height: 32 * u, borderRadius: 8 * u }} />
        <span style={{ flex: 1, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 500 }}>Viva Mais</span>
        <span>{PLANO_PUSH.when}</span>
      </div>
      <div style={{ marginTop: 8 * u, fontSize: 27 * u, lineHeight: 1.3, fontWeight: 600 }}>{PLANO_PUSH.title}</div>
      <div style={{ fontSize: 24 * u, lineHeight: 1.35, color: '#3b3846' }}>{PLANO_PUSH.body}</div>
    </div>
  );
}

function Plano({ c }: { c: BeatCtx }) {
  const f = c.f;
  const fallback = [26, 46, 66, 86];
  const enters: number[] = [];
  HABITOS.forEach((h, i) => enters.push(Math.max(i ? enters[i - 1] + 14 : 16, c.cue(h.cue, fallback[i]))));
  const switches = HABITOS.filter((h) => h.reminder);
  const taps: number[] = [];
  switches.forEach((_, i) => taps.push(i ? taps[i - 1] + 22 : Math.max(enters[enters.length - 1] + 26, c.cue('lembrete', enters[enters.length - 1] + 30))));
  const pushAt = Math.max(taps[taps.length - 1] + 24, c.cue('avisa', taps[taps.length - 1] + 28));
  const scrollY = 150 * ramp(f, enters[1], enters[2] + 12, EASE.inOut);
  const rows: PlanRow[] = HABITOS.map((h, i) => {
    const j = switches.indexOf(h);
    return { key: h.key, icon: h.icon, title: h.title, detail: h.detail, reminder: h.reminder, p: ramp(f, enters[i], enters[i] + 18), on: j < 0 ? 0 : ramp(f, taps[j], taps[j] + 8, EASE.out) };
  });
  const pressed = pressedAt(f, switches.map((h, j) => [taps[j], `switch-${h.key}`] as const));
  const st = stage(c, { a: 80, b: 690 });
  const { u, device } = st;
  useFontsReady();
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="14:52"
      taps={switches.map((h, j) => ({ T: taps[j], at: `switch-${h.key}`, ax: 0.5, ay: 0.5 }))}
      extra={(root) => (
        <>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-plan-row="losartana"]')} from={taps[0] + 10} to={pushAt - 4} at={laneAt(st, c, st.lane.h * 0.06)} scale={1.16} pad={10} radius={18} />
          <Float s={st} c={c} f={f} at={pushAt} y={st.lane.h * 0.06}>
            <Push u={u} />
          </Float>
          <Float s={st} c={c} f={f} at={pushAt + 10} y={st.lane.h * 0.06 + 230 * u}>
            <Pill u={u} size={28}>
              <Lucide name="bell" size={28 * u} color={COLOR.violet600} strokeWidth={2.2} />
              {switches.length} lembretes ligados
            </Pill>
          </Float>
        </>
      )}
    >
      <PatientPlan
        s={{
          doctor: DOC,
          meta: `Vídeo · ${CONSULTA_DIA.label} · ${CONSULTA_DIA.duration}`,
          stats: [
            { value: 3, label: 'documentos' },
            { value: 1, label: 'remédio' },
            { value: 4, label: 'exames' },
          ],
          rows,
          scrollY,
          pressed,
          note: `Montado a partir das Orientações da ${DOC.name}. Você muda os lembretes quando quiser.`,
        }}
      />
    </PhoneBeat>
  );
}

const EX = 'Exemplo (ainda não está no app): ';

export const PACIENTE_IA_BEATS: BeatDef[] = [
  {
    id: 'ia-duvida',
    label: 'IA: dúvida sobre remédio',
    hint: 'Super Inteligência: Maria pergunta se pode tomar ibuprofeno com a losartana; a IA responde e mostra o card do plantão. Deixas: pergunta → envia; resposta / médica / pronto → cada parágrafo; plantão → card.',
    group: 'IA do paciente',
    audience: 'paciente',
    frames: 400,
    sample: { acao: 'plantao' },
    opts: [{ key: 'acao', label: 'Card de ação', kind: 'select', options: ['plantao', 'none'] }],
    render: (c) => <Duvida c={c} />,
  },
  {
    id: 'ia-preparar',
    label: 'IA: preparar a consulta',
    hint: 'Prompt da home "O que perguntar a Dra. Júlia Andrade?" vira mensagem; a IA devolve o que contar e o que perguntar. Deixas: preparar → mensagem; lista → o que contar; perguntas → o que perguntar.',
    group: 'IA do paciente',
    audience: 'paciente',
    frames: 300,
    render: (c) => <Preparar c={c} />,
  },
  {
    id: 'ia-exame',
    label: 'IA: explica o exame',
    hint: 'Anexa o PDF do laboratório pelo +, pergunta "Explique meu último exame"; a IA lista valor e referência e destaca o LDL. Deixas: exame → anexar; explica → envia; resultado → lista; colesterol → LDL; retorno → fecho.',
    group: 'IA do paciente',
    audience: 'paciente',
    frames: 390,
    render: (c) => <Exame c={c} />,
  },
  {
    id: 'ia-consulta',
    label: 'IA: entenda sua consulta',
    hint: 'Chat "Análise da consulta": a IA explica o que ficou registrado (Orientações e receita), sem transcrição. Deixas: pergunta → envia; explica / prontuário → resposta.',
    group: 'IA do paciente',
    audience: 'paciente',
    frames: 360,
    sample: { pergunta: 'manha' },
    opts: [{ key: 'pergunta', label: 'Pergunta', kind: 'select', options: ['manha', 'sal'] }],
    render: (c) => <Consulta c={c} />,
  },
  {
    id: 'ia-habitos',
    label: 'IA: rotina para a pressão',
    hint: 'Maria pede uma rotina; a IA responde em texto com manhã, refeições e caminhada (não cria lembretes). Deixas: rotina / hábitos → envia; manhã, sal, caminhada → cada bloco.',
    group: 'IA do paciente',
    audience: 'paciente',
    frames: 390,
    render: (c) => <Habitos c={c} />,
  },
  {
    id: 'exemplo-duvida-transcricao',
    label: 'Exemplo: IA cita a consulta',
    hint: `${EX}à noite Maria pergunta se é de manhã ou à noite; a IA responde citando a fala da médica com a fonte "Trecho da consulta · 14:46". Deixas: pergunta → envia; responde → citação; orientações → fecho.`,
    group: 'Exemplos',
    audience: 'paciente',
    frames: 360,
    render: (c) => <Transcricao c={c} />,
  },
  {
    id: 'exemplo-plano-habitos',
    label: 'Exemplo: plano com lembretes',
    hint: `${EX}no pós-consulta, "Seu plano" monta a rotina a partir das Orientações (losartana, pressão, sal, caminhada) e os lembretes são ligados. Deixas: losartana, pressão, sal, caminhada → cada item; lembrete → liga; avisa → notificação.`,
    group: 'Exemplos',
    audience: 'paciente',
    frames: 300,
    render: (c) => <Plano c={c} />,
  },
];
