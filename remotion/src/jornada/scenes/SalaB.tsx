import { useFilmFrame } from '../kit/film';
import { Keys } from '../kit/keys';
import { clock, progress, typed } from '../kit/motion';
import { Shot, type CameraKey } from '../kit/pane';
import { Cursor, type PointerKey } from '../kit/pointer';
import { TimeSkip } from '../kit/skip';
import { streamed } from '../kit/stream';
import { CALL, DIFFERENTIAL, EVOLUCAO, PATIENT, PLAN, callSeconds, mariaClip, mmss } from '../kit/story';
import type { ShotProps } from '../kit/timeline';
import { Sala } from '../ports/Sala';
import { SALA_A_END, SALA_A_END_CAMERA, SALA_A_END_POINTER } from './SalaA';
import {
  FINALIZE_SKILLS,
  PLAN_ITEMS,
  ROOM_SKILLS,
  ROOM_H,
  ROOM_W,
  type AiMessage,
  type FinalizeState,
  type FinalizeStep,
  type RecordBlock,
  type RecordSection,
  type ReviewItem,
  type SalaState,
  type SkillRow,
} from '../ports/salaState';

const CID_ASK = 'Adicione no Diagnóstico o CID que melhor cabe no que foi conversado.';
const CID_ANSWER = 'O CID que melhor cabe no que foi conversado é G44.2, cefaléia tensional.';
const DIFF_ASK = 'Com o que ela contou, quais hipóteses?';
const DIFF_ANSWER = 'Sem sinais de alarme até aqui. O quadro é compatível com cefaleia do tipo tensional: dor em pressão, sem febre, pior com o uso de tela.';
const PUBMED_ASK = 'Paracetamol funciona em cefaleia tensional?';
const PUBMED_ANSWER = 'Sim, com benefício pequeno em 2 horas [1]. O ibuprofeno também funciona [2], mas a Maria tem alergia registrada. Sem sinais de alarme, não há indicação de imagem [3].';
const CID_LINE = 'G44.2 Cefaléia tensional';
const POSOLOGY = '1 cp · 6/6 h · se dor';
const FINDING = 'Posologia sem limite diário. Sugestão: máximo de 4 comprimidos por dia.';

const DIFFERENTIAL_ITEMS = [
  { name: DIFFERENTIAL[0], code: 'G44.2', likelihood: 'Alta' as const, favor: 'dor em pressão; piora com tela; sem febre' },
  { name: DIFFERENTIAL[1], code: 'G43.0', likelihood: 'Baixa' as const, against: 'sem náusea nem fotofobia' },
  { name: DIFFERENTIAL[2], code: 'G44.4', likelihood: 'Baixa' as const },
];

const COMPARISON = {
  question: 'Paracetamol ou ibuprofeno para a Maria?',
  rows: ['Indicação', 'Posologia usual', 'Contraindicações', 'Interações com uso atual', 'Genérico · preço'],
  drugs: [
    {
      name: 'Paracetamol',
      cells: {
        Indicação: 'Dor leve a moderada',
        'Posologia usual': '750 mg a cada 6 a 8 horas',
        Contraindicações: 'Doença hepática grave',
        'Interações com uso atual': 'Nenhuma com anticoncepcional oral',
        'Genérico · preço': 'Sim · baixo custo',
      },
    },
    {
      name: 'Ibuprofeno',
      allergy: PATIENT.allergy.toLowerCase(),
      cells: {
        Indicação: 'Dor e inflamação',
        'Posologia usual': '400 mg a cada 8 horas',
        Contraindicações: 'Alergia a anti-inflamatórios',
        'Interações com uso atual': 'Nenhuma relevante',
        'Genérico · preço': 'Sim · baixo custo',
      },
    },
  ],
  verdict: 'paracetamol; o ibuprofeno está na alergia registrada.',
};

const EVIDENCE = [
  { title: 'Paracetamol (acetaminophen) for acute tension-type headache in adults', locator: 'Cochrane, 2016', id: 'pubmed 27306653' },
  { title: 'Ibuprofen for acute treatment of episodic tension-type headache in adults', locator: 'Cochrane, 2015', id: 'pubmed 26230487' },
  { title: 'Neuroimaging in headache: SNNOOP10 list', locator: 'Neurology, 2019', id: 'pubmed 30587518' },
];

const T = {
  falar: 2830,
  cidPress: 2850,
  cidReplyAt: 2864,
  cidCard: 2874,
  modalOpen: 2876,
  apply: 2930,
  askFrom: 2970,
  askTo: 2986,
  send: 2992,
  diffAnswer: 3000,
  diffEnd: 3020,
  diffList: 3024,
  chip: 3074,
  sw: 3100,
  skipAt: 3247,
  tog1: 3272,
  tog3: 3286,
  gerar02: 3298,
  gerar02Done: 3314,
  close1: 3338,
  ask2From: 3356,
  ask2To: 3384,
  send2: 3390,
  work2End: 3424,
  ans2End: 3466,
  table: 3478,
  scrollBack: 3522,
  chip2: 3572,
  gerar12: 3592,
  gerar12Done: 3604,
  close2: 3662,
  aiClose: 3684,
  drugLine: 3718,
  ibuFrom: 3724,
  ibuTo: 3732,
  enter1: 3738,
  backFrom: 3790,
  backTo: 3798,
  parFrom: 3802,
  parTo: 3810,
  enter2: 3816,
  posology: 3820,
  posRow: 3836,
  finalizar: 3852,
  finOpen: 3858,
  pedir: 3888,
  confirm: 3908,
  toggle: 3918,
  gerarP09: 3930,
  findings: 3950,
  aceitar: 3960,
  sign: 3976,
  signed: 4000,
  voltar: 4022,
};

const CALL_END = 3860;

function lineOf(frame: number) {
  const found = CALL.filter((line) => line.from <= frame && line.from >= 3123).at(-1);
  return found ? { at: found.stamp, who: found.who === 'Você' ? ('doctor' as const) : ('patient' as const), text: found.text } : null;
}

const START = 2790;

const base = (): SalaState => structuredClone(SALA_A_END);

const panelClosed = () => base().ai === null;

type Step = { f: number; id?: string; at?: string; x?: number; y?: number; press?: boolean; move?: number };

const press = (f: number, id: string, move?: number): Step => ({ f, id, at: `[data-press="${id}"]`, press: true, move });
const rest = (f: number, id: string, move?: number): Step => ({ f, id, at: `[data-press="${id}"]`, move });
const backdrop = (f: number, y: number, move?: number): Step => ({ f, id: 'plan-backdrop', x: 540, y, press: true, move });

function steps(): Step[] {
  const list: Step[] = [{ f: START, ...SALA_A_END_POINTER }];
  if (panelClosed()) list.push(press(T.falar, 'falar-ia', 20));
  list.push(
    press(T.cidPress, 'starter-cid', 22),
    press(T.apply, 'proposal-apply', 22),
    rest(T.askFrom - 2, 'ai-composer', 20),
    press(T.send, 'ai-send', 14),
    press(T.chip, 'widget-plan', 26),
    press(T.sw, 'plan-switch', 20),
    press(T.tog1, 'plan-toggle-p1', 22),
    press(T.tog3, 'plan-toggle-p3', 12),
    press(T.gerar02, 'skill-gerar-p02', 14),
    backdrop(T.close1, 470, 18),
    rest(T.ask2From - 2, 'ai-composer', 26),
    press(T.send2, 'ai-send', 14),
    press(T.chip2, 'widget-plan', 30),
    press(T.gerar12, 'skill-gerar-p12', 18),
    backdrop(T.close2, 300, 22),
    press(T.aiClose, 'ai-close', 20),
    press(T.drugLine, 'drug-line', 18),
    press(T.posRow, 'posology-0', 18),
    press(T.finalizar, 'room-finalizar', 24),
    press(T.pedir, 'finalize-primary', 24),
    press(T.toggle, 'finalize-review-toggle', 20),
    press(T.gerarP09, 'review-gerar-p09', 16),
    press(T.aceitar, 'review-aceitar-r1', 14),
    press(T.sign, 'finalize-primary', 18),
    press(T.voltar, 'finalize-primary', 20),
  );
  return list;
}

const POINTER: PointerKey[] = steps().map((step) => ({ f: step.f, at: step.at, x: step.x, y: step.y, press: step.press, move: step.move }));

function pressedAt(frame: number) {
  const pressed = steps().find((step) => step.press && frame >= step.f && frame < step.f + 7);
  const hover = steps().find((step) => step.press && frame >= step.f - 16 && frame < step.f);
  return { pressed: pressed?.id ?? null, hover: hover?.id ?? null };
}

const CAMERA: CameraKey[] = [
  { f: START, frame: 'wide' },
  { f: 2880, frame: 'ai-panel', dur: 20 },
  { f: 2902, frame: 'proposal', dur: 20 },
  { f: 2960, frame: 'ai-panel', dur: 20 },
  { f: 3064, frame: 'wide', dur: 20 },
  { f: 3130, frame: 'plan-sheet', dur: 20 },
  { f: 3328, frame: 'wide', dur: 20 },
  { f: 3374, frame: 'ai-panel', dur: 20 },
  { f: 3562, frame: 'wide', dur: 20 },
  { f: 3622, frame: 'plan-sheet', dur: 20 },
  { f: 3652, frame: 'wide', dur: 22 },
  { f: 3770, frame: 'record', dur: 22 },
  { f: 3826, frame: 'wide', dur: 20 },
  { f: 3878, frame: 'finalize', dur: 16 },
  { f: 4012, frame: 'wide', dur: 22 },
];

const ratio = (shown: string, full: string) => (full.length === 0 ? 1 : shown.length / full.length);

function aiMessages(f: number): AiMessage[] {
  const out: AiMessage[] = [];
  if (f >= T.cidPress) out.push({ kind: 'user', text: CID_ASK, fade: progress(f, T.cidPress, T.cidPress + 6) });
  if (f >= T.cidPress && f < T.cidReplyAt) out.push({ kind: 'work', label: 'Pensando…' });
  if (f >= T.cidReplyAt) {
    const text = streamed(CID_ANSWER, f, T.cidReplyAt, T.cidCard);
    out.push({
      kind: 'answer',
      text: CID_ANSWER,
      reveal: ratio(text, CID_ANSWER),
      proposal: f >= T.cidCard ? { section: 'Diagnóstico', count: 1, stage: f >= T.apply ? 'applied' : 'card' } : undefined,
    });
  }
  if (f >= T.send) out.push({ kind: 'user', text: DIFF_ASK, fade: progress(f, T.send, T.send + 6) });
  if (f >= T.send && f < T.diffAnswer) out.push({ kind: 'work', label: 'Pensando…' });
  if (f >= T.diffAnswer) {
    const text = streamed(DIFF_ANSWER, f, T.diffAnswer, T.diffEnd);
    out.push({
      kind: 'answer',
      text: DIFF_ANSWER,
      reveal: ratio(text, DIFF_ANSWER),
      differential: f >= T.diffList ? { items: DIFFERENTIAL_ITEMS, reveal: progress(f, T.diffList, T.diffList + 12) } : undefined,
    });
  }
  if (f >= T.send2) out.push({ kind: 'user', text: PUBMED_ASK, fade: progress(f, T.send2, T.send2 + 6) });
  if (f >= T.send2 && f < T.work2End) out.push({ kind: 'work', label: 'Lendo 3 artigos do PubMed…' });
  if (f >= T.work2End) {
    const text = streamed(PUBMED_ANSWER, f, T.work2End, T.ans2End);
    const done = text.length === PUBMED_ANSWER.length;
    out.push({
      kind: 'answer',
      text: PUBMED_ANSWER,
      reveal: ratio(text, PUBMED_ANSWER),
      evidence: done ? EVIDENCE : undefined,
      comparison: done ? { ...COMPARISON, reveal: progress(f, T.table, T.table + 14) } : undefined,
    });
  }
  return out;
}

function aiPanel(f: number): SalaState['ai'] {
  const start = base().ai;
  const open = Math.min(start ? start.open : progress(f, T.falar, T.falar + 18), 1 - progress(f, T.aiClose, T.aiClose + 16));
  if ((!start && f < T.falar) || f >= T.aiClose + 16) return null;
  const messages = aiMessages(f);
  const typingOne = f >= T.askFrom && f < T.send;
  const typingTwo = f >= T.ask2From && f < T.send2;
  const draft = typingOne ? typed(DIFF_ASK, f, T.askFrom, T.askTo) : typingTwo ? typed(PUBMED_ASK, f, T.ask2From, T.ask2To) : '';
  const busy = messages.at(-1)?.kind === 'work' ? (messages.at(-1) as { label: string }).label : undefined;
  const scroll = f < T.ans2End ? 0 : 190 * (1 - progress(f, T.scrollBack, T.scrollBack + 26));
  return { open, listening: true, messages, draft, caret: typingOne || typingTwo, busy, scroll };
}

function modal(f: number): SalaState['modal'] {
  if (f < T.modalOpen || f >= T.apply + 38) return null;
  const open = f < T.apply + 30 ? progress(f, T.modalOpen, T.modalOpen + 12) : 1 - progress(f, T.apply + 30, T.apply + 38);
  return {
    kind: 'proposal',
    open,
    section: 'Diagnóstico',
    count: 1,
    lines: [{ text: CID_LINE, ghost: f < T.apply }, { heading: true, text: 'Raciocínio clínico' }],
  };
}

function covered(f: number) {
  return PLAN_ITEMS.map((item, index) => {
    const row = PLAN[index];
    const at = row.coveredAt;
    const done = at !== null && f >= at;
    const quote = row.quote ? row.quote.replace(/^“/, '').replace(/” · na consulta$/, '') : undefined;
    const toggles: Record<string, number> = { p1: T.tog1, p3: T.tog3 };
    const opened = toggles[item.id] !== undefined && f >= toggles[item.id];
    return {
      ...item,
      covered: done,
      fade: done && at !== null && at >= T.skipAt ? progress(f, at, at + 6) : 1,
      quote: done ? quote : undefined,
      open: done && opened,
    };
  });
}

function skills(f: number): SkillRow[] {
  return ROOM_SKILLS.map((skill) => {
    if (skill.id === 'p02') {
      if (f >= T.gerar02Done)
        return {
          ...skill,
          state: 'done' as const,
          items: [
            { id: 'q1', level: 'info' as const, kind: 'question' as const, text: 'Como tem dormido?' },
            { id: 'q2', level: 'info' as const, kind: 'question' as const, text: 'Quanto café por dia?' },
          ],
        };
      if (f >= T.gerar02) return { ...skill, state: 'running' as const };
    }
    if (skill.id === 'p12') {
      if (f >= T.gerar12Done) {
        const text = streamed(EVOLUCAO, f, T.gerar12Done, T.gerar12Done + 30);
        return { ...skill, state: 'done' as const, items: [{ id: 'd1', level: 'info' as const, kind: 'draft' as const, text }] };
      }
      if (f >= T.gerar12) return { ...skill, state: 'running' as const };
    }
    return skill;
  });
}

function planOpen(f: number) {
  const first = progress(f, T.chip, T.chip + 14) * (1 - progress(f, T.close1, T.close1 + 12));
  const second = progress(f, T.chip2, T.chip2 + 14) * (1 - progress(f, T.close2, T.close2 + 12));
  return Math.max(first, second);
}

const SKILLS_SCROLL = 570;

function recordFor(f: number, start: SalaState['record']): SalaState['record'] {
  const record = start;
  const scroll = clock(f, [[START, start.scroll], [T.apply, start.scroll], [T.apply + 34, 96], [T.close2 + 6, 96], [T.drugLine, 480]]);
  const applied = f >= T.apply;
  const diagnostico: RecordSection = {
    id: 'diagnostico',
    title: 'Diagnóstico',
    landed: applied ? 0.6 * (1 - progress(f, T.apply, T.apply + 40)) : undefined,
    blocks: [...(applied ? ([{ kind: 'cid', code: 'G44.2', name: 'Cefaléia tensional', principal: true }] as RecordBlock[]) : []), { kind: 'heading', text: 'Raciocínio clínico' }],
  };
  const query = f < T.drugLine ? '' : f < T.backFrom ? typed('ibu', f, T.ibuFrom, T.ibuTo) : f < T.parFrom ? 'ibu'.slice(0, Math.max(0, 3 - Math.ceil(progress(f, T.backFrom, T.backTo, (n) => n) * 3))) : typed('par', f, T.parFrom, T.parTo);
  const added = f >= T.enter2;
  const picked = f >= T.posRow;
  const receitaBlocks: RecordBlock[] = added
    ? [{ kind: 'drug', name: 'Paracetamol 750 mg', posology: picked ? POSOLOGY : '', caret: !picked }, { kind: 'heading', text: 'Como usar' }]
    : [{ kind: 'drugLine', query, caret: f >= T.drugLine }, { kind: 'heading', text: 'Como usar' }];
  const receita: RecordSection = { id: 'receita', title: 'Receita', blocks: receitaBlocks };
  record.sections = record.sections.map((section) => (section.id === 'diagnostico' ? diagnostico : section.id === 'receita' ? receita : section));
  record.scroll = scroll;
  if (f >= T.drugLine && !added) {
    const ibu = query === 'ibu' && f < T.backFrom;
    const par = query === 'par';
    record.drugSearch = {
      section: 'receita',
      renewals: query.length < 3 ? ['Anticoncepcional oral'] : undefined,
      results: ibu
        ? [{ name: 'Ibuprofeno 400 mg', detail: 'comprimido revestido · Medley', allergy: PATIENT.allergy.toLowerCase(), confirm: f >= T.enter1 }]
        : par
          ? [{ name: 'Paracetamol 750 mg', detail: 'comprimido · EMS' }]
          : undefined,
      active: ibu || par ? 0 : undefined,
    };
  }
  if (f >= T.posology && !picked)
    record.posology = {
      section: 'receita',
      groups: [
        { title: 'Suas posologias', rows: [{ text: POSOLOGY }] },
        { title: 'Do catálogo', rows: [{ text: '1 cp · 8/8 h · 5 dias' }] },
        { title: 'Modelos comuns', rows: [{ text: '1 cp · 12/12 h · 7 dias' }] },
      ],
      active: f >= T.posRow - 8 ? POSOLOGY : undefined,
    };
  return record;
}

function timer(f: number) {
  const until = Math.min(f, CALL_END);
  return mmss(callSeconds(until) + Math.max(0, Math.min(f, T.confirm) - CALL_END) / 30);
}

const REVIEWS = (f: number): SkillRow[] =>
  FINALIZE_SKILLS.map((skill) => {
    if (skill.id !== 'p09') return skill;
    if (f >= T.findings) {
      const item: ReviewItem = { id: 'r1', level: 'important', kind: 'alert', topic: 'Posologia', text: FINDING, decision: f >= T.aceitar ? 'accepted' : undefined };
      return { ...skill, state: 'done' as const, items: [item] };
    }
    if (f >= T.gerarP09) return { ...skill, state: 'running' as const };
    return skill;
  });

function finalizeFor(f: number): FinalizeState | null {
  if (f < T.finalizar) return null;
  const step: FinalizeStep = f < T.pedir ? 'request' : f < T.confirm ? 'waiting' : f < T.signed ? 'review' : 'done';
  const scroll = step === 'review' ? 250 * progress(f, T.toggle, T.toggle + 22) : 0;
  return {
    open: progress(f, T.finalizar, T.finOpen + 10),
    step,
    signing: f >= T.sign && f < T.signed,
    reviewOpen: f >= T.toggle,
    reviews: REVIEWS(f),
    reconsulta: false,
    minutes: 4,
    document: { name: 'Receita Simples', detail: 'Paracetamol 750 mg', lines: ['1. Paracetamol 750 mg', '1 comprimido de 6 em 6 horas, se dor.'] },
    scroll,
  };
}

function stateAt(f: number): SalaState {
  const s = base();
  const line = lineOf(f);
  const toastIn = progress(f, T.apply, T.apply + 12);
  const toastOut = progress(f, T.apply + 66, T.apply + 82);
  s.frame = f;
  s.clock = timer(f);
  s.call = {
    seconds: mariaClip(f),
    speaking: CALL.some((entry) => entry.from >= 3123 && f >= entry.from && f < entry.to),
    ended: f >= T.confirm,
    recording: s.call.recording,
  };
  if (line) s.widget = { ...s.widget, line };
  if (f >= T.skipAt) s.widget = { ...s.widget, lead: null };
  s.ai = aiPanel(f);
  s.record = recordFor(f, s.record);
  s.modal = modal(f);
  s.toasts = f >= T.apply && f < T.apply + 84 ? [{ id: 'apply', kind: 'undo', text: '1 alteração no prontuário', enter: toastIn, leave: toastOut }] : [];
  s.plan = {
    ...s.plan,
    items: covered(f),
    open: planOpen(f),
    monitor: f >= T.sw,
    skills: skills(f),
    skillsScroll: f >= T.chip2 ? SKILLS_SCROLL * progress(f, T.chip2 + 6, T.chip2 + 24) : 0,
  };
  s.finalize = finalizeFor(f);
  const { pressed, hover } = pressedAt(f);
  s.pressed = pressed;
  s.hover = hover;
  return s;
}

function Room() {
  const frame = useFilmFrame();
  return (
    <Shot w={ROOM_W} h={ROOM_H} keys={CAMERA}>
      <Sala state={stateAt(frame)} />
      <Cursor keys={POINTER} />
    </Shot>
  );
}

export function SalaB({ shot: _shot }: ShotProps) {
  const cues = [
    ...(panelClosed() ? [{ f: T.falar, keys: 'mod+j' }] : []),
    { f: T.enter1, keys: 'enter' },
    { f: T.enter2, keys: 'enter' },
  ];
  return (
    <>
      <TimeSkip at={T.skipAt}>
        <Room />
      </TimeSkip>
      <Keys cues={cues} />
    </>
  );
}
