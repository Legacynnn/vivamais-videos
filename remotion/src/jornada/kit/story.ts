import { staticFile } from 'remotion';
import { clock } from './motion';

export const DOCTOR = {
  name: 'Dra. Júlia Andrade',
  first: 'Júlia',
  register: 'CRM-SP 123456',
  greeting: 'Bom dia,',
  date: 'qui., 13 de agosto',
};

export const DAY = { iso: '2026-08-13', short: '13/08', long: '13/08/2026', weekday: 'Qui', now: '08:10', phoneNow: '08:14', phoneLater: '14:36' };

export const PATIENT = {
  name: 'Maria Lima',
  first: 'Maria',
  age: 34,
  sex: 'Feminino',
  email: 'maria.lima@email.com',
  cpf: '123.456.789-09',
  birth: '09/03/1992',
  phone: '(11) 99999-0134',
  specialty: 'Clínica geral',
  mode: 'Vídeo',
  slot: '14:30',
  slotLabel: 'Hoje, 14:30',
  allergy: 'Ibuprofeno',
  medication: 'Anticoncepcional oral',
  conditions: 'Rinite alérgica, astigmatismo leve',
  measures: '1,65 m · 62 kg · IMC 22,8 · PA 118/76',
};

export type AgendaItem = { time: string; end: string; name: string; specialty: string };

export const AGENDA = {
  availability: 'Seg a Sex · 08:00–18:00',
  week: ['Seg 10', 'Ter 11', 'Qua 12', 'Qui 13', 'Sex 14', 'Sáb 15', 'Dom 16'],
  today: 3,
  thursday: [
    { time: '09:00', end: '09:30', name: 'Carla Mendes', specialty: 'Clínica geral' },
    { time: '10:30', end: '11:00', name: 'João Pereira', specialty: 'Clínica geral' },
    { time: '14:00', end: '14:30', name: 'Helena Prado', specialty: 'Clínica geral' },
    { time: '15:30', end: '16:00', name: 'Rafael Tavares', specialty: 'Clínica geral' },
  ] as AgendaItem[],
  free: { from: '14:30', to: '15:30' },
  maria: { time: '14:30', end: '15:00', name: 'Maria Lima', specialty: 'Clínica geral' } as AgendaItem,
};

export const HOME = {
  start: { today: 4, nextName: 'Carla Mendes', nextIn: 'em 50 min', month: 38, attendance: '94%', free: 3 },
  end: { today: 4, nextName: 'Rafael Tavares', nextIn: 'em 25 min', month: 39, attendance: '94%', free: 1 },
};

export const ANAMNESE = {
  answer: 'Estou com dor de cabeça faz três dias e piora quando passo muito tempo no computador.',
  pain: '6 de 10',
  summary: ['Dor de cabeça há 3 dias, em pressão na testa, pior no fim da tarde depois de horas no computador.', 'Sem febre.', 'Cansaço nos olhos ao fim do dia.'],
};

export type PlanGroup = 'Perguntar' | 'Diagnósticos a atentar' | 'Informações importantes' | 'Verificar';
export type PlanPriority = 'Crítico' | 'Importante' | 'Informativo';
export type PlanItem = { n: number; group: PlanGroup; priority: PlanPriority; text: string; coveredAt: number | null; quote: string | null };

export const PLAN_GROUPS: readonly PlanGroup[] = ['Perguntar', 'Diagnósticos a atentar', 'Informações importantes', 'Verificar'];

export const PLAN: readonly PlanItem[] = [
  { n: 1, group: 'Perguntar', priority: 'Crítico', text: 'Sinais de alarme: pior dor da vida, febre, alteração visual', coveredAt: 3247, quote: '“Não, nada disso. É um peso na testa.” · na consulta' },
  { n: 2, group: 'Perguntar', priority: 'Importante', text: 'Tempo de tela e pausas no trabalho', coveredAt: 2550, quote: '“quando fico muito tempo no computador” · na consulta' },
  { n: 3, group: 'Perguntar', priority: 'Importante', text: 'Analgésicos usados nos últimos dias', coveredAt: 3258, quote: '“Tomei dipirona ontem e melhorou um pouco.” · na consulta' },
  { n: 4, group: 'Perguntar', priority: 'Informativo', text: 'Sono e consumo de café', coveredAt: null, quote: null },
  { n: 5, group: 'Diagnósticos a atentar', priority: 'Importante', text: 'Cefaleia do tipo tensional', coveredAt: null, quote: null },
  { n: 6, group: 'Informações importantes', priority: 'Informativo', text: 'Vitamina D normalizou em junho', coveredAt: null, quote: null },
  { n: 7, group: 'Informações importantes', priority: 'Crítico', text: 'Alergia a ibuprofeno: evitar anti-inflamatórios', coveredAt: null, quote: null },
  { n: 8, group: 'Verificar', priority: 'Importante', text: 'Ferritina limítrofe em março', coveredAt: null, quote: null },
];

export const planCovered = (item: PlanItem, frame: number) => item.coveredAt !== null && frame >= item.coveredAt;

export const planCount = (frame: number) => PLAN.filter((item) => planCovered(item, frame)).length;

export const planChip = (frame: number) => `Plano ${String(planCount(frame))}/${String(PLAN.length)}`;

export type CallLine = { id: string; who: 'Você' | 'Maria'; stamp: string; from: number; to: number; text: string };

export const CALL: readonly CallLine[] = [
  { id: 'l1', who: 'Você', stamp: '00:00', from: 1936, to: 1990, text: 'Oi, Maria. Li sua anamnese. Me conta como está a dor.' },
  { id: 'l2', who: 'Maria', stamp: '00:03', from: 1998, to: 2122, text: 'Estou com dor de cabeça há três dias. Piora no fim da tarde, quando fico muito tempo no computador.' },
  { id: 'l3', who: 'Você', stamp: '00:10', from: 2142, to: 2181, text: 'Teve febre? A luz incomoda?' },
  { id: 'l4', who: 'Maria', stamp: '00:13', from: 2200, to: 2282, text: 'Febre não. Só um pouco de cansaço nos olhos no fim do dia.' },
  { id: 'l5', who: 'Você', stamp: '01:52', from: 3123, to: 3168, text: 'Alguma vez foi a pior dor da sua vida, ou a vista embaçou?' },
  { id: 'l6', who: 'Maria', stamp: '01:55', from: 3168, to: 3235, text: 'Não, nada disso. É um peso na testa. Tomei dipirona ontem e melhorou um pouco.' },
  { id: 'l7', who: 'Você', stamp: '03:00', from: 3330, to: 3356, text: 'Vou conferir o que funciona melhor no seu caso.' },
  { id: 'l8', who: 'Você', stamp: '03:14', from: 3567, to: 3601, text: 'Melhor só o paracetamol. E pausas na tela a cada hora.' },
];

export const CALL_START = 1790;
export const CALL_END = 3860;

// Header timer in seconds: still at 00:00 until Maria connects, two visible skips (00:28 → 01:24, 01:58 → 02:58), stops when the call ends.
export const callSeconds = (frame: number) =>
  clock(frame, [
    [1790, 0],
    [1928, 0],
    [2538, 28],
    [2550, 84],
    [3235, 118],
    [3247, 178],
    [CALL_END, 178 + (CALL_END - 3247) / 30],
  ]);

export const mmss = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
};

export const callTimer = (frame: number) => mmss(callSeconds(frame));

export const MARIA_CLIP = { seconds: 14.233, listening: [11.45, 14.1] as const };

const SPOKEN: readonly (readonly [number, number, number, number])[] = [
  [1998, 2122, 0.35, 4.45],
  [2200, 2282, 4.75, 7.5],
  [3168, 3235, 8.45, 10.7],
];

// Speech maps onto the clip's talking stretch; listening ping-pongs its closing smile, so the tile never loops on a hard jump.
export function mariaClip(frame: number) {
  for (const [from, to, a, b] of SPOKEN) if (frame >= from && frame < to) return a + ((b - a) * (frame - from)) / (to - from);
  const [lo, hi] = MARIA_CLIP.listening;
  const span = hi - lo;
  const since = SPOKEN.filter(([, to]) => to <= frame).at(-1)?.[1] ?? CALL_START;
  const x = ((frame - since) / 30 / span) % 2;
  return lo + span * (x <= 1 ? x : 2 - x);
}


export const NOTE_LINE = { text: 'Dor em pressão, pior com tela. Sem febre.', stamp: 'IA · 01:20' };

export const HISTORY = [
  { date: '12/07/2026', specialty: 'Clínica geral', reason: 'Dor nas costas', cid: 'M54.5 Dor lombar baixa' },
  { date: '03/02/2026', specialty: 'Clínica geral', reason: 'Check-up anual', cid: null },
];

export const EXAMS = [
  { name: 'Hemograma completo', date: 'mar. 2026', kind: 'PDF' },
  { name: 'Exame de refração', date: 'nov. 2025', kind: 'Imagem' },
];

export const DIFFERENTIAL = ['Cefaleia do tipo tensional', 'Enxaqueca sem aura', 'Cefaleia por uso excessivo de analgésicos'];

export const CID = 'G44.2 Cefaleia do tipo tensional';

export const PUBMED = [
  { n: 1, source: 'Cochrane, 2016 · revisão sistemática, 23 estudos', finding: 'Paracetamol: mais pacientes sem dor em 2 horas que placebo. Benefício pequeno.', pmid: '27306653', url: 'https://pubmed.ncbi.nlm.nih.gov/27306653/', allergyTag: false },
  { n: 2, source: 'Cochrane, 2015 · revisão sistemática, 12 estudos', finding: 'Ibuprofeno 400 mg também alivia em 2 horas.', pmid: '26230487', url: 'https://pubmed.ncbi.nlm.nih.gov/26230487/', allergyTag: true },
  { n: 3, source: 'Neurology, 2019 · lista SNNOOP10', finding: 'Sem sinais de alerta, não há indicação de neuroimagem.', pmid: '30587518', url: 'https://pubmed.ncbi.nlm.nih.gov/30587518/', allergyTag: false },
];

export const RECEITA = {
  drug: 'Paracetamol 750 mg',
  form: 'comprimido',
  dose: '1 cp · 6/6 h · se dor',
  patientText: '1 comprimido de 6 em 6 horas, se dor. Máximo de 4 por dia.',
};

export const EVOLUCAO =
  'Paciente com cefaleia em pressão há 3 dias, pior ao fim da tarde e com o uso de tela. Nega febre, pior dor da vida e alteração visual. Uso de dipirona com melhora parcial. Alergia a ibuprofeno.';

export const SUMMARY = [
  { label: 'Queixa', text: 'Cefaleia há 3 dias, pior no fim da tarde, ligada à tela.' },
  { label: 'Hipótese', text: 'Cefaleia do tipo tensional, sem sinais de alarme.' },
  { label: 'Conduta', text: 'Paracetamol se dor e pausas na tela a cada hora.' },
];

export const RETURN = { date: 'qui., 27/08/2026', short: '27/08', time: '14:30' };

export const PEOPLE = ['Maria Lima', 'Carla Mendes', 'João Pereira', 'Helena Prado', 'Rafael Tavares', 'Lúcia Ramos', 'Pedro Alves', 'Gustavo Ramos', 'Ricardo Nunes'] as const;

export type Person = (typeof PEOPLE)[number];

export const PHOTO: Record<Person, string> = {
  'Maria Lima': staticFile('jornada/people/maria-lima.jpg'),
  'Carla Mendes': staticFile('jornada/people/carla-mendes.png'),
  'João Pereira': staticFile('jornada/people/joao-pereira.png'),
  'Helena Prado': staticFile('jornada/people/helena-prado.png'),
  'Rafael Tavares': staticFile('jornada/people/rafael-tavares.png'),
  'Lúcia Ramos': staticFile('jornada/people/lucia-ramos.jpg'),
  'Pedro Alves': staticFile('jornada/people/pedro-alves.png'),
  'Gustavo Ramos': staticFile('jornada/people/gustavo-ramos.png'),
  'Ricardo Nunes': staticFile('jornada/people/ricardo-nunes.png'),
};

export const photoOf = (name: string): string | null => (name in PHOTO ? PHOTO[name as Person] : null);

export const MARIA = {
  name: 'Maria Lima',
  age: 34,
  birth: '09/03/1992',
  sex: 'Feminino',
  job: 'Designer gráfica',
  screen: '~9 h/dia de tela',
  allergy: { name: 'Ibuprofeno', detail: 'Urticária, 2019' },
  medications: [
    { name: 'Anticoncepcional oral', detail: 'Uso contínuo' },
    { name: 'Colecalciferol 7.000 UI/semana', detail: 'Desde mar/2026' },
  ],
  conditions: [
    { name: 'Rinite alérgica', detail: '' },
    { name: 'Astigmatismo leve', detail: 'Óculos para tela' },
  ],
  habits: { sleep: 'Sono ~6 h', coffee: '3 cafés/dia', exercise: 'Atividade física 1×/semana' },
  measures: { height: '1,65 m', weight: '62 kg', bmi: 'IMC 22,8', bp: 'PA 118/76' },
};

export type MariaVisit = { date: string; specialty: string; doctor: string; cid: string | null; diagnosis: string; note: string };

export const MARIA_HISTORY: readonly MariaVisit[] = [
  { date: '18/05/2026', specialty: 'Neurologia', doctor: 'Dra. Paula Reis', cid: 'G44.2', diagnosis: 'Cefaleia tensional episódica', note: 'Higiene do sono, pausas; sem sinais de alarme.' },
  { date: '03/03/2026', specialty: 'Clínica geral', doctor: 'Dr. Ricardo Nunes', cid: 'E55.9', diagnosis: 'Vitamina D baixa (18 ng/mL)', note: 'Iniciada reposição.' },
  { date: '21/11/2025', specialty: 'Oftalmologia', doctor: 'Dr. André Lima', cid: 'H52.2', diagnosis: 'Astigmatismo leve', note: 'Óculos para tela.' },
  { date: '12/07/2025', specialty: 'Clínica geral', doctor: 'Dr. Ricardo Nunes', cid: 'M54.5', diagnosis: 'Dor lombar baixa', note: '' },
  { date: '03/02/2025', specialty: 'Ginecologia', doctor: 'Dra. Camila Rocha', cid: null, diagnosis: 'Rotina', note: 'Mantém anticoncepcional.' },
];

export type ExamFlag = 'normal' | 'baixo' | 'limitrofe' | 'melhorou';

export type MariaExam = { name: string; date: string; result: string; flag: ExamFlag; analysis: string };

export const MARIA_EXAMS: readonly MariaExam[] = [
  { name: '25-OH vitamina D', date: '10/06/2026', result: '31 ng/mL', flag: 'melhorou', analysis: 'Normalizou após reposição (era 18 em mar.)' },
  { name: '25-OH vitamina D', date: '03/03/2026', result: '18 ng/mL', flag: 'baixo', analysis: 'Baixo' },
  { name: 'Hemograma completo', date: '03/03/2026', result: 'Hb 13,4 g/dL', flag: 'normal', analysis: 'Sem alterações' },
  { name: 'Ferritina', date: '03/03/2026', result: '22 ng/mL', flag: 'limitrofe', analysis: 'Limítrofe baixa' },
  { name: 'TSH', date: '03/03/2026', result: '2,1 mUI/L', flag: 'normal', analysis: 'Normal' },
  { name: 'Exame de refração', date: '21/11/2025', result: 'Astigmatismo 0,75 D', flag: 'normal', analysis: 'Óculos para tela prescritos' },
];

export const MARIA_FILES = ['exames-marco-2026.pdf', 'vitamina-d-junho.pdf', 'refracao-nov-2025.pdf', 'neuro-maio-2026.pdf'] as const;

export const CREATE_PATIENT = {
  prompt: 'Cadastra a Maria Lima com esses exames.',
  reading: 'Lendo 4 arquivos…',
  card: { title: 'Cadastrar paciente', meta: '34 anos · Feminino', docs: '4 documentos · 6 exames analisados', approve: 'Aprovar' },
  done: 'Paciente cadastrada · Maria Lima',
};

export const HISTORY_WITH_YOU = 'Primeira consulta com este paciente.';

export const RESUMO_IA =
  'Maria, 34, designer, relata cefaleia em aperto há 3 dias, na testa e na nuca, 6/10, pior no fim da tarde após horas de tela; nega febre, vômitos ou alteração visual. Neurologia em maio: cefaleia tensional episódica, sem sinais de alarme. Vitamina D baixa em março, normalizada em junho com reposição; ferritina limítrofe. Usa óculos para tela desde nov/2025. Dorme ~6 h e toma 3 cafés por dia. Alergia a ibuprofeno.';

export type QaBullet = { label: string; text: string };

export const ANALISE_QA: { question: string; bullets: readonly QaBullet[]; markdown: string } = {
  question: 'O que mudou desde a última consulta dela?',
  bullets: [
    { label: 'Vitamina D', text: '18 → 31 ng/mL após reposição.' },
    { label: 'Ferritina', text: '22 ng/mL, limítrofe.' },
    { label: 'Neurologia em maio', text: 'cefaleia tensional episódica, sem sinais de alarme.' },
    { label: 'Visão', text: 'óculos para tela desde nov/2025.' },
    { label: 'Agora', text: 'crises mais longas (3 dias) e ligadas à tela.' },
    { label: 'Sugestão', text: 'perguntar sono, cafeína e pausas.' },
  ],
  markdown: '',
};

ANALISE_QA.markdown = ANALISE_QA.bullets.map((bullet) => `- **${bullet.label}:** ${bullet.text}`).join('\n');

export const ANAMNESE_QA = {
  question: 'Ela diz 3 dias de dor, pior na tela. Tem algo na ficha ou no histórico que muda o plano?',
  intro: 'Sim, três coisas da ficha que a anamnese não traz:',
  bullets: [
    { label: 'Ferritina 22 ng/mL', text: 'em março, limítrofe; cansaço pode somar à dor.' },
    { label: 'Vitamina D', text: 'baixa em março, normalizou em junho com reposição.' },
    { label: 'Neurologia em maio:', text: 'tensional episódica, sem sinais de alarme.' },
  ] as readonly QaBullet[],
  close: 'Regenere o plano para incluir ferritina e vitamina D.',
};
