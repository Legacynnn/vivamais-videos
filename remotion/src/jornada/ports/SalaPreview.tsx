import { AbsoluteFill, useCurrentFrame } from 'remotion';
import '../../gen/site.css';
import '../kit/freeze.css';
import { Sala } from './Sala';
import {
  FINALIZE_SKILLS,
  MARIA,
  PLAN_ITEMS,
  ROOM_H,
  ROOM_SKILLS,
  ROOM_W,
  baseSala,
  evolucao,
  type FinalizeState,
  type FinalizeStep,
  type PlanItem,
  type SalaState,
} from './salaState';

const L1 = { at: '00:00', who: 'doctor', text: 'Oi, Maria. Li sua anamnese. Me conta como está a dor.' } as const;
const L2 = { at: '00:03', who: 'patient', text: 'Estou com dor de cabeça há três dias. Piora no fim da tarde, quando fico muito tempo no computador.' } as const;
const L3 = { at: '00:10', who: 'doctor', text: 'Teve febre? A luz incomoda?' } as const;
const L4 = { at: '00:13', who: 'patient', text: 'Febre não. Só um pouco de cansaço nos olhos no fim do dia.' } as const;

const SOAP_TEXT = 'Cefaleia há 3 dias, em pressão frontal, pior no fim da tarde, associada a uso prolongado de tela. Nega febre.';

const covered = (ids: Record<string, string>): PlanItem[] =>
  PLAN_ITEMS.map((item) => (ids[item.id] ? { ...item, covered: true, quote: ids[item.id], open: true } : item));

const RECEITA_DOC = {
  name: 'Receita Simples',
  detail: 'Paracetamol 750 mg',
  lines: ['1. Paracetamol 750 mg', '1 comprimido de 6 em 6 horas, se dor.'],
};

function full(frame: number): SalaState {
  const state = baseSala(frame);
  state.record.sections = [
    evolucao({
      Subjetivo: [{ kind: 'text', text: 'Cefaleia há três dias, em aperto, bilateral, pior no fim da tarde após longos períodos ao computador. Cansaço visual ao fim do dia. Nega febre, náusea ou alteração visual.' }],
      Objetivo: [{ kind: 'text', text: 'Bom estado geral, consciente e orientada. Sem sinais meníngeos referidos. Dor 6/10.' }],
      Avaliação: [{ kind: 'text', text: 'Quadro compatível com cefaleia tensional. Sem sinais de alarme.' }],
      Plano: [{ kind: 'text', text: 'Analgésico nas crises (evitar AINEs: alergia a ibuprofeno). Pausas a cada hora de tela, hidratação e ajuste de postura. Retorno se persistir por mais de uma semana.' }],
    }),
    { id: 'diagnostico', title: 'Diagnóstico', blocks: [{ kind: 'cid', code: 'G44.2', name: 'Cefaléia tensional' }, { kind: 'heading', text: 'Raciocínio clínico' }, { kind: 'text', text: 'Cefaleia em aperto, bilateral, relacionada a tela e postura, sem sinais de alarme.' }] },
    { id: 'orientacoes', title: 'Orientações', blocks: [] },
    { id: 'receita', title: 'Receita', blocks: [{ kind: 'drug', name: 'Paracetamol 750 mg', posology: '1 cp · 6/6 h · se dor' }, { kind: 'heading', text: 'Como usar' }] },
  ];
  state.widget = { lead: { kind: 'next', title: PLAN_ITEMS[0].text }, line: null };
  return state;
}

function finalize(step: FinalizeStep, extra: Partial<FinalizeState> = {}): FinalizeState {
  return {
    open: 1,
    step,
    signing: false,
    reviewOpen: false,
    reviews: FINALIZE_SKILLS,
    reconsulta: false,
    minutes: 4,
    document: RECEITA_DOC,
    scroll: 0,
    ...extra,
  };
}

function withRecord(state: SalaState, ink: boolean): SalaState {
  state.record.sections[0] = evolucao({ 'Queixa e história': [{ kind: 'text', text: SOAP_TEXT, ghost: !ink }] });
  return state;
}

const PRESETS: ((frame: number) => SalaState)[] = [
  (frame) => ({ ...full(frame), clock: '08:06', call: { seconds: 9.6, speaking: false, ended: false, recording: false } }),
  (frame) => ({
    ...full(frame),
    clock: '00:09',
    call: { seconds: 6, speaking: true, ended: false, recording: false },
    side: 'transcript',
    transcript: { lines: [L1, { ...L2, text: 'Estou com dor de cabeça há três dias. Piora no fim', partial: true }], pending: [], query: '' },
    hover: 'transcript-close',
  }),
  (frame) => ({
    ...baseSala(frame),
    clock: '00:24',
    widget: { lead: { kind: 'tip', title: PLAN_ITEMS[0].text, text: 'Lembrete do plano' }, line: L3 },
    bell: { dot: false, open: 1, notices: [{ id: 'n1', title: 'Lembrete do plano', ago: 'agora', text: PLAN_ITEMS[0].text, openLabel: 'Ver no plano' }] },
    plan: { ...baseSala().plan, items: covered({ p2: 'quando fico muito tempo no computador' }) },
  }),
  (frame) => ({ ...baseSala(frame), clock: '00:26', modal: { kind: 'ficha', open: 1, tab: 'summary' } }),
  (frame) => ({ ...baseSala(frame), clock: '00:28', modal: { kind: 'history', open: 1 } }),
  (frame) => ({
    ...baseSala(frame),
    clock: '01:24',
    ai: { open: 1, listening: true, messages: [], draft: '' },
    plan: { ...baseSala().plan, items: covered({ p2: 'quando fico muito tempo no computador' }) },
    hover: 'starter-soap',
  }),
  (frame) =>
    withRecord(
      {
        ...baseSala(frame),
        clock: '01:30',
        ai: {
          open: 1,
          listening: true,
          draft: '',
          messages: [
            { kind: 'user', text: 'Escreva na Evolução clínica um resumo da anamnese em SOAP.' },
            { kind: 'answer', text: 'Resumi a anamnese na Queixa e história da Evolução clínica.', proposal: { section: 'Evolução clínica', count: 1, stage: 'card' } },
          ],
        },
        modal: {
          kind: 'proposal',
          open: 1,
          section: 'Evolução clínica',
          count: 1,
          lines: [
            { heading: true, text: 'Queixa e história' },
            { text: SOAP_TEXT, ghost: true },
            { heading: true, text: 'Exame' },
            { heading: true, text: 'Impressão clínica' },
            { heading: true, text: 'Conduta' },
          ],
        },
        hover: 'proposal-apply',
      },
      false,
    ),
  (frame) => {
    const state = withRecord(
      {
        ...baseSala(frame),
        clock: '01:48',
        ai: {
          open: 1,
          listening: true,
          draft: '',
          messages: [
            { kind: 'user', text: 'Com o que ela contou, quais hipóteses?' },
            {
              kind: 'answer',
              text: 'Sem sinais de alarme até aqui. O quadro é compatível com cefaleia do tipo tensional: dor em pressão, sem febre, pior com o uso de tela.',
              differential: {
                items: [
                  { name: 'Cefaleia do tipo tensional', code: 'G44.2', likelihood: 'Alta', favor: 'dor em pressão; piora com tela; sem febre' },
                  { name: 'Enxaqueca sem aura', code: 'G43.0', likelihood: 'Baixa', against: 'sem náusea nem fotofobia' },
                  { name: 'Cefaleia por uso excessivo de analgésicos', code: 'G44.4', likelihood: 'Baixa' },
                ],
              },
            },
            { kind: 'user', text: 'Adicione no Diagnóstico o CID que melhor cabe no que foi conversado.' },
            { kind: 'answer', text: '', proposal: { section: 'Diagnóstico', count: 1, stage: 'applied' } },
          ],
        },
        toasts: [{ id: 'apply', kind: 'undo', text: '1 alteração no prontuário', enter: 1 }],
      },
      true,
    );
    state.record.sections[1] = { id: 'diagnostico', title: 'Diagnóstico', landed: 0.6, blocks: [{ kind: 'cid', code: 'G44.2', name: 'Cefaleia do tipo tensional' }, { kind: 'heading', text: 'Raciocínio clínico' }] };
    state.record.scroll = 120;
    return state;
  },
  (frame) => ({
    ...full(frame),
    clock: '02:58',
    plan: {
      ...baseSala().plan,
      open: 1,
      monitor: true,
      summary: 'Cefaleia em aperto há três dias, bilateral, pior no fim da tarde com uso prolongado de tela. Sem febre referida. Alergia a ibuprofeno.',
      items: covered({ p1: 'Não, nada disso. É um peso na testa.', p2: 'quando fico muito tempo no computador', p3: 'Tomei dipirona ontem e melhorou um pouco.' }),
      scroll: 0,
      skills: ROOM_SKILLS.map((skill) =>
        skill.id === 'p02'
          ? { ...skill, state: 'done', items: [{ id: 'q1', level: 'info', kind: 'question', text: 'Como tem dormido?' }, { id: 'q2', level: 'info', kind: 'question', text: 'Quanto café por dia?' }] }
          : skill,
      ),
    },
    hover: 'plan-switch',
  }),
  (frame) => ({
    ...baseSala(frame),
    clock: '03:10',
    ai: {
      open: 1,
      listening: true,
      draft: '',
      scroll: 0,
      messages: [
        { kind: 'user', text: 'Paracetamol funciona em cefaleia tensional?' },
        {
          kind: 'answer',
          text: 'Sim, com benefício pequeno em 2 horas [1]. O ibuprofeno também funciona [2], mas a Maria tem alergia registrada. Sem sinais de alarme, não há indicação de imagem [3].',
          comparison: {
            question: 'Paracetamol ou ibuprofeno para a Maria?',
            rows: ['Indicação', 'Contraindicações'],
            drugs: [
              { name: 'Paracetamol', cells: { Indicação: 'Dor leve a moderada', Contraindicações: 'Doença hepática grave' } },
              { name: 'Ibuprofeno', allergy: MARIA.allergy, cells: { Indicação: 'Dor e inflamação', Contraindicações: 'Alergia a anti-inflamatórios' } },
            ],
            verdict: 'paracetamol; o ibuprofeno está na alergia registrada.',
          },
          evidence: [
            { title: 'Paracetamol (acetaminophen) for acute tension-type headache in adults', locator: 'Cochrane, 2016', id: 'pubmed 27306653' },
            { title: 'Ibuprofen for acute treatment of episodic tension-type headache in adults', locator: 'Cochrane, 2015', id: 'pubmed 26230487' },
            { title: 'Neuroimaging in headache: SNNOOP10 list', locator: 'Neurology, 2019', id: 'pubmed 30587518' },
          ],
        },
      ],
    },
  }),
  (frame) => ({
    ...baseSala(frame),
    clock: '03:16',
    record: { ...baseSala().record, suggestion: { section: 'evolucao', text: 'Paracetamol se dor. Pausas de tela a cada hora.' } },
    modal: {
      kind: 'proactive',
      open: 1,
      typeName: 'Evolução / sessão',
      quote: { at: '14:33', who: 'Você', text: 'Melhor só o paracetamol. E pausas na tela a cada hora.' },
      heading: 'Conduta',
      text: 'Paracetamol se dor. Pausas de tela a cada hora.',
      reveal: 1,
    },
    hover: 'proactive-insert',
  }),
  (frame) => {
    const state: SalaState = { ...baseSala(frame), clock: '03:22' };
    state.record = {
      ...state.record,
      scroll: 360,
      sections: state.record.sections.map((section) =>
        section.id === 'receita' ? { ...section, blocks: [{ kind: 'drugLine', query: 'ibu', caret: true }, { kind: 'heading', text: 'Como usar' }] } : section,
      ),
      drugSearch: {
        section: 'receita',
        results: [{ name: 'Ibuprofeno 400 mg', detail: 'comprimido revestido · fabricante', allergy: MARIA.allergy, confirm: true }],
        active: 0,
      },
    };
    return state;
  },
  (frame) => ({ ...full(frame), clock: '03:30', finalize: finalize('request') }),
  (frame) => ({
    ...full(frame),
    clock: '03:31',
    call: { seconds: 10, speaking: false, ended: true, recording: false },
    finalize: finalize('review', {
      reviewOpen: false,
      scroll: 0,
      reviews: FINALIZE_SKILLS.map((skill) =>
        skill.id === 'p09'
          ? { ...skill, state: 'done', items: [{ id: 'r1', level: 'important', kind: 'alert', topic: 'Posologia', text: 'Posologia sem limite diário. Sugestão: máximo de 4 comprimidos por dia.', decision: 'accepted' }] }
          : skill.id === 'p15'
            ? { ...skill, state: 'done', items: [{ id: 'r2', level: 'info', kind: 'task', text: 'Retorno em 30 dias, ou antes se a dor mudar de padrão.' }] }
            : skill,
      ),
    }),
    hover: 'review-aceitar-r2',
  }),
  (frame) => ({ ...baseSala(frame), clock: '03:33', call: { seconds: 10, speaking: false, ended: true, recording: false }, finalize: finalize('done') }),
  (frame) => ({
    ...baseSala(frame),
    clock: '03:18',
    plan: {
      ...baseSala().plan,
      open: 1,
      monitor: true,
      items: covered({ p1: 'Não, nada disso. É um peso na testa.', p2: 'quando fico muito tempo no computador', p3: 'Tomei dipirona ontem e melhorou um pouco.' }),
      skillsScroll: 420,
      skills: ROOM_SKILLS.map((skill) =>
        skill.id === 'p12'
          ? {
              ...skill,
              state: 'done',
              items: [
                {
                  id: 'd1',
                  level: 'info',
                  kind: 'draft',
                  text: 'Paciente com cefaleia em pressão há 3 dias, pior ao fim da tarde e com o uso de tela. Nega febre, pior dor da vida e alteração visual.',
                },
              ],
            }
          : skill,
      ),
    },
  }),
];

PRESETS.push((frame) => ({
  ...full(frame),
  clock: '08:09',
  ai: {
    open: 1,
    listening: true,
    draft: '',
    caret: true,
    messages: [
      { kind: 'user', text: 'Qual analgésico posso prescrever com segurança, considerando a alergia a ibuprofeno?' },
      {
        kind: 'answer',
        text: 'Para a cefaleia tensional da Maria, prefira **paracetamol 750 mg** de 6 em 6 horas se dor. Evite ibuprofeno e outros AINEs pela alergia referida na anamnese. Reforce pausas de tela e hidratação, e oriente retorno se a dor persistir por mais de uma semana.',
      },
    ],
  },
}));

for (const tab of ['conditions', 'habits', 'exams'] as const) PRESETS.push((frame) => ({ ...full(frame), clock: '00:26', modal: { kind: 'ficha', open: 1, tab } }));
PRESETS.push((frame) => ({ ...full(frame), clock: '00:28', modal: { kind: 'history', open: 1, scroll: 260 } }));

export const SALA_PREVIEW_FRAMES = PRESETS.length;

export function SalaPreview() {
  const frame = useCurrentFrame();
  const preset = PRESETS[Math.min(frame, PRESETS.length - 1)];
  return (
    <AbsoluteFill className="jornada" style={{ background: '#ecebef' }}>
      <div style={{ width: ROOM_W, height: ROOM_H }}>
        <Sala state={preset(frame * 7)} />
      </div>
    </AbsoluteFill>
  );
}
