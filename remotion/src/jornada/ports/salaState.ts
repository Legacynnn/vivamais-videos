export const ROOM_W = 1280;
export const ROOM_H = 800;

export type Who = 'doctor' | 'patient';
export type Level = 'critical' | 'important' | 'info';
export type PlanKind = 'question' | 'watch' | 'key_info' | 'check';

export type TranscriptLine = { at: string; who: Who; text: string; partial?: boolean };

export type PlanItem = {
  id: string;
  kind: PlanKind;
  level: Level;
  text: string;
  covered?: boolean;
  quote?: string;
  open?: boolean;
  fade?: number;
};

export type ReviewKind = 'alert' | 'gap' | 'inconsistency' | 'question' | 'finding' | 'hypothesis' | 'exam' | 'task' | 'draft';

export type ReviewItem = {
  id: string;
  level: Level;
  kind: ReviewKind;
  text: string;
  topic?: string;
  decision?: 'accepted' | 'rejected' | 'edited';
  fade?: number;
};

export type SkillRow = {
  id: string;
  title: string;
  summary: string;
  state: 'idle' | 'running' | 'done';
  items?: ReviewItem[];
};

export type WidgetLead =
  | { kind: 'next'; title: string }
  | { kind: 'tip'; title: string; text: string; done?: boolean }
  | { kind: 'suggestion'; title: string; text: string }
  | { kind: 'alert'; title: string; text: string; critical?: boolean };

export type Notice = { id: string; title: string; ago?: string; text: string; critical?: boolean; openLabel?: string };

export type DiffItem = { name: string; code?: string; likelihood: 'Alta' | 'Média' | 'Baixa'; favor?: string; against?: string };
export type DrugColumn = { name: string; allergy?: string; cells: Record<string, string> };
export type Comparison = { question: string; rows: string[]; drugs: DrugColumn[]; verdict?: string; source?: string };
export type Evidence = { title: string; url?: string; locator: string; id: string };

export type ProposalCard = { section: string; count: number; stage: 'card' | 'applied' | 'discarded' };

export type AiMessage =
  | { kind: 'user'; text: string; fade?: number }
  | { kind: 'work'; label: string }
  | {
      kind: 'answer';
      text: string;
      reveal?: number;
      working?: string;
      differential?: { items: DiffItem[]; note?: string; reveal?: number };
      comparison?: Comparison & { reveal?: number };
      evidence?: Evidence[];
      sources?: string[];
      proposal?: ProposalCard;
    };

export type AiPanel = {
  open: number;
  listening: boolean;
  messages: AiMessage[];
  draft: string;
  caret?: boolean;
  busy?: string;
  scroll?: number;
};

export type RecordBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'text'; text: string; ghost?: boolean; fade?: number }
  | { kind: 'cid'; code: string; name: string; ghost?: boolean; fade?: number; principal?: boolean }
  | { kind: 'drug'; name: string; posology: string; caret?: boolean; fade?: number }
  | { kind: 'drugLine'; query: string; caret?: boolean };

export type RecordSection = { id: string; title: string; blocks: RecordBlock[]; landed?: number };

export type DrugResult = { name: string; detail: string; allergy?: string; confirm?: boolean; dot?: 'plain' | 'control' };
export type DrugSearch = {
  section: string;
  renewals?: string[];
  results?: DrugResult[];
  active?: number;
  status?: string;
};
export type PosologyMenu = {
  section: string;
  groups: { title: string; rows: { text: string; hint?: string }[] }[];
  active?: string;
};

export type RecordState = {
  tab: 'anamnese' | 'record';
  scroll: number;
  sections: RecordSection[];
  suggestion: { section: string; text: string; busy?: boolean } | null;
  drugSearch: DrugSearch | null;
  posology: PosologyMenu | null;
  askBar: boolean;
};

export type NoteLine = { text: string; ai?: string; fade?: number; caret?: boolean };

export type PlanState = {
  items: PlanItem[];
  open: number;
  monitor: boolean;
  summary?: string;
  skills: SkillRow[];
  scroll: number;
  skillsScroll?: number;
};

export type Modal =
  | {
      kind: 'proposal';
      open: number;
      section: string;
      count: number;
      heard?: string;
      lines: { heading?: boolean; text: string; ghost?: boolean }[];
    }
  | {
      kind: 'proactive';
      open: number;
      typeName: string;
      quote?: { at: string; who: 'Você' | 'Paciente'; text: string };
      heading?: string;
      text: string;
      reveal: number;
    }
  | { kind: 'ficha'; open: number; tab: 'summary' | 'conditions' | 'habits' | 'exams' }
  | { kind: 'history'; open: number; scroll?: number };

export type FinalizeStep = 'request' | 'waiting' | 'review' | 'done';

export type FinalizeState = {
  open: number;
  step: FinalizeStep;
  signing: boolean;
  reviewOpen: boolean;
  reviews: SkillRow[];
  reconsulta: boolean;
  minutes: number;
  document: { name: string; detail: string; lines: string[] };
  documents?: FinalizeDocument[];
  scroll: number;
};

export type FinalizeDocument = { name: string; detail: string; kind: 'receita' | 'prontuario' };

export type Toast = { id: string; kind: 'undo' | 'done' | 'info'; text: string; enter: number; leave?: number };

export type SalaState = {
  frame: number;
  clock: string;
  call: { seconds: number; speaking: boolean; ended: boolean; recording: boolean };
  ai: AiPanel | null;
  side: 'widget' | 'transcript';
  transcript: { lines: TranscriptLine[]; pending: Who[]; query: string; enter?: number };
  widget: { lead: WidgetLead | null; line: TranscriptLine | null; leadEnter?: number };
  bell: { dot: boolean; open: number; notices: Notice[] };
  menu: number;
  record: RecordState;
  notes: NoteLine[];
  plan: PlanState;
  modal: Modal | null;
  finalize: FinalizeState | null;
  toasts: Toast[];
  pressed: string | null;
  hover: string | null;
};

export const MARIA = {
  name: 'Maria Lima',
  first: 'Maria',
  age: '34 anos',
  sex: 'Feminino',
  birth: '09/03/1992',
  phone: '(11) 99999-0134',
  email: 'maria.lima@email.com',
  allergy: 'Ibuprofeno',
  medication: 'Anticoncepcional oral',
  weight: '62 kg',
  height: '1,65 m',
  bmi: '22,8',
  bp: '118/76',
  doctor: 'Dra. Júlia Andrade',
};

export const PLAN_ITEMS: PlanItem[] = [
  { id: 'p1', kind: 'question', level: 'critical', text: 'Sinais de alarme: pior dor da vida, febre, alteração visual' },
  { id: 'p2', kind: 'question', level: 'important', text: 'Tempo de tela e pausas no trabalho' },
  { id: 'p3', kind: 'question', level: 'important', text: 'Analgésicos usados nos últimos dias' },
  { id: 'p4', kind: 'question', level: 'info', text: 'Sono e consumo de café' },
  { id: 'p5', kind: 'watch', level: 'important', text: 'Cefaleia do tipo tensional' },
  { id: 'p6', kind: 'key_info', level: 'info', text: 'Vitamina D normalizou em junho' },
  { id: 'p7', kind: 'key_info', level: 'critical', text: 'Alergia a ibuprofeno: evitar anti-inflamatórios' },
  { id: 'p8', kind: 'check', level: 'important', text: 'Ferritina limítrofe em março' },
];

export const ROOM_SKILLS: SkillRow[] = [
  { id: 'p01', title: 'Resumo da pré-consulta', summary: 'O que o paciente trouxe, organizado por tópico, com a fonte de cada linha.', state: 'idle' },
  { id: 'p02', title: 'Perguntas que faltam', summary: 'Até 5 perguntas que a anamnese ainda não respondeu.', state: 'idle' },
  { id: 'p04', title: 'Hipóteses e diferenciais', summary: 'Hipóteses compatíveis com o caso e o que fala a favor de cada uma.', state: 'idle' },
  { id: 'p05', title: 'Exames pertinentes', summary: 'Exames que ajudam a confirmar ou afastar as hipóteses do caso.', state: 'idle' },
  { id: 'p07', title: 'Resumo longitudinal', summary: 'A história do paciente ao longo do tempo, com datas e fontes.', state: 'idle' },
  { id: 'p08', title: 'Análise de exames', summary: 'Resultados dos exames enviados, com os valores fora da referência em destaque.', state: 'idle' },
  { id: 'p09', title: 'Revisão da receita', summary: 'Duplicidade, controlados, alergias e interações da receita antes de assinar.', state: 'idle' },
  { id: 'p12', title: 'Evolução assistida', summary: 'Um rascunho da evolução clínica a partir do que foi registrado.', state: 'idle' },
  { id: 'p14', title: 'Organização de documentos', summary: 'Os documentos do paciente em ordem do que importa para esta consulta.', state: 'idle' },
];

export const FINALIZE_SKILLS: SkillRow[] = [
  { id: 'p09', title: 'Revisão da receita', summary: 'Duplicidade, controlados, alergias e interações da receita antes de assinar.', state: 'idle' },
  { id: 'p13', title: 'Auditoria final', summary: 'Alertas, inconsistências e lacunas do prontuário antes de assinar.', state: 'idle' },
  { id: 'p15', title: 'Plano de retorno', summary: 'Tarefas e lembretes para o retorno, a partir da conduta registrada.', state: 'idle' },
  { id: 'p16', title: 'Revisão do prontuário', summary: 'O que ficou faltando para o objetivo da consulta e como deixar o registro melhor.', state: 'idle' },
];

export const STARTERS = [
  { id: 'starter-revisar', label: 'Revisar o prontuário' },
  { id: 'starter-soap', label: 'Resumir a anamnese no SOAP', text: 'Escreva na Evolução clínica um resumo da anamnese em SOAP.' },
  { id: 'starter-cid', label: 'Sugerir CID pelo que foi conversado', text: 'Adicione no Diagnóstico o CID que melhor cabe no que foi conversado.' },
  { id: 'starter-plano', label: 'Reescrever o plano mais curto', text: 'Reescreva o Plano da Evolução clínica, mais curto.' },
  { id: 'starter-falta', label: 'O que falta perguntar?', text: 'O que ainda falta perguntar ao paciente?' },
] as const;

export const EVOLUCAO_HEADINGS = ['Subjetivo', 'Objetivo', 'Avaliação', 'Plano'] as const;

export const LEGACY_HEADINGS = { 'Queixa e história': 'Subjetivo', Exame: 'Objetivo', 'Impressão clínica': 'Avaliação', Conduta: 'Plano' } as const;

type EvolucaoKey = (typeof EVOLUCAO_HEADINGS)[number] | keyof typeof LEGACY_HEADINGS;

export function evolucao(parts: Partial<Record<EvolucaoKey, RecordBlock[]>> = {}): RecordSection {
  const merged: Partial<Record<string, RecordBlock[]>> = {};
  for (const [key, blocks] of Object.entries(parts)) {
    const heading = LEGACY_HEADINGS[key as keyof typeof LEGACY_HEADINGS] ?? key;
    merged[heading] = [...(merged[heading] ?? []), ...(blocks ?? [])];
  }
  return {
    id: 'evolucao',
    title: 'Evolução clínica',
    blocks: EVOLUCAO_HEADINGS.flatMap((heading): RecordBlock[] => [{ kind: 'heading', text: heading }, ...(merged[heading] ?? [])]),
  };
}

export function finalizeDocuments(state: FinalizeState): FinalizeDocument[] {
  return (
    state.documents ?? [
      { name: state.document.name, detail: state.document.detail, kind: 'receita' },
      { name: 'Prontuário completo', detail: 'Com a evolução; vai ao paciente só se você enviar', kind: 'prontuario' },
    ]
  );
}

export function baseRecord(): RecordState {
  return {
    tab: 'record',
    scroll: 0,
    sections: [
      evolucao(),
      { id: 'diagnostico', title: 'Diagnóstico', blocks: [{ kind: 'heading', text: 'Raciocínio clínico' }] },
      { id: 'orientacoes', title: 'Orientações', blocks: [] },
      { id: 'receita', title: 'Receita', blocks: [{ kind: 'drugLine', query: '' }, { kind: 'heading', text: 'Como usar' }] },
    ],
    suggestion: null,
    drugSearch: null,
    posology: null,
    askBar: true,
  };
}

export function baseSala(frame = 0): SalaState {
  return {
    frame,
    clock: '00:00',
    call: { seconds: 9.6, speaking: false, ended: false, recording: false },
    ai: null,
    side: 'widget',
    transcript: { lines: [], pending: [], query: '' },
    widget: { lead: null, line: null },
    bell: { dot: false, open: 0, notices: [] },
    menu: 0,
    record: baseRecord(),
    notes: [],
    plan: { items: PLAN_ITEMS, open: 0, monitor: false, skills: ROOM_SKILLS, scroll: 0 },
    modal: null,
    finalize: null,
    toasts: [],
    pressed: null,
    hover: null,
  };
}

export function planCount(items: readonly PlanItem[]) {
  return { covered: items.filter((item) => item.covered).length, total: items.length };
}

export const SALA_PRESS = [
  'room-back', 'room-organizar', 'room-finalizar',
  'tab-anamnese', 'tab-prontuario', 'record-more', 'falar-ia', 'patient-line', 'askbar',
  'menu-historico', 'menu-ficha', 'menu-preview',
  'drug-line', 'drug-row-0', 'drug-row-1', 'posology-0', 'suggestion-row',
  'widget-line', 'widget-plan', 'widget-chat', 'widget-transcricao', 'widget-bell', 'widget-feito', 'widget-ver', 'widget-dismiss',
  'notice-ver-plano', 'notice-dismiss',
  'transcript-close', 'transcript-search', 'panel-chat', 'panel-ia', 'transcript-now',
  'video-sair', 'video-mic', 'video-camera',
  'ai-close', 'ai-expand', 'ai-listening', 'ai-composer', 'ai-send', 'ai-review',
  'starter-revisar', 'starter-soap', 'starter-cid', 'starter-plano', 'starter-falta',
  'proposal-card', 'proposal-undo', 'proposal-apply', 'proposal-discard', 'proposal-close',
  'proactive-insert', 'proactive-discard', 'proactive-close',
  'ficha-tab-summary', 'ficha-tab-conditions', 'ficha-tab-habits', 'ficha-tab-exams', 'ficha-close', 'ficha-ask',
  'history-close',
  'plan-close', 'plan-switch', 'plan-regenerar', 'plan-toggle-<item>', 'plan-check-<item>', 'skill-gerar-<skill>',
  'finalize-close', 'finalize-primary', 'finalize-secondary', 'finalize-review-toggle', 'review-gerar-<skill>',
  'review-aceitar-<item>', 'review-editar-<item>', 'review-rejeitar-<item>', 'finalize-reconsulta',
] as const;

export const SALA_PARTS = [
  'header', 'timer', 'patient-allergy', 'record', 'record-header', 'record-tabs', 'section-<id>', 'askbar',
  'video', 'call-name', 'self-tile', 'widget', 'widget-lead', 'notes', 'notes-line-<i>', 'notes-stamp-<i>',
  'transcript', 'transcript-row-<i>', 'transcript-pending', 'transcript-footer',
  'notices', 'notice-<id>', 'menu',
  'ai-panel', 'ai-empty', 'ai-msg-<i>', 'ai-working', 'differential', 'comparison', 'comparison-allergy', 'evidence',
  'proposal-modal', 'proactive-modal', 'ficha-modal', 'ficha-measures', 'ficha-alergias', 'ficha-remedios', 'ficha-exams',
  'history-modal', 'history-row-<i>',
  'plan-sheet', 'plan-count', 'plan-switch-row', 'plan-group-<kind>', 'plan-item-<id>', 'plan-quote-<id>', 'skills', 'skill-<id>', 'skill-items-<id>',
  'finalize-sheet', 'finalize-steps', 'finalize-notice', 'finalize-pendencias', 'finalize-docs', 'finalize-paciente',
  'finalize-review', 'review-<skill>', 'review-item-<item>', 'finalize-certificate', 'finalize-done', 'finalize-preview',
  'drug-search', 'drug-result-<i>', 'posology-menu', 'suggestion-row', 'toast-<id>',
] as const;
