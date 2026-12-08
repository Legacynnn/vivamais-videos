import { doctorProfileId, patients } from '@screens/fixtures/doctor';
import { doctorMe, doctorWebBase } from '@screens/fixtures/doctor-web';

export { doctorMe, doctorWebBase, doctorProfileId };

type Seed = { id: string; name: string; avatar: string | null };

const people: Seed[] = [
  { id: patients.helena.id, name: patients.helena.name, avatar: patients.helena.avatar },
  { id: patients.rafael.id, name: patients.rafael.name, avatar: patients.rafael.avatar },
  { id: patients.marcos.id, name: patients.marcos.name, avatar: patients.marcos.avatar },
  { id: patients.beatriz.id, name: patients.beatriz.name, avatar: patients.beatriz.avatar },
  { id: patients.joao.id, name: patients.joao.name, avatar: patients.joao.avatar },
  { id: patients.ana.id, name: patients.ana.name, avatar: patients.ana.avatar },
  { id: 'patient-lucia', name: 'Lúcia Ferreira', avatar: null },
  { id: 'patient-thiago', name: 'Thiago Martins', avatar: null },
  { id: 'patient-camila', name: 'Camila Duarte', avatar: null },
  { id: 'patient-paulo', name: 'Paulo Nogueira', avatar: null },
];
const byName = (name: string) => people.find((p) => p.name === name) ?? people[0];

const consultationRow = (
  id: string,
  name: string,
  date: string,
  extra: Record<string, unknown> = {},
) => {
  const p = byName(name);
  return {
    id,
    patient: p.id,
    patient_name: p.name,
    patient_avatar_url: p.avatar,
    is_test_patient: false,
    doctor: doctorProfileId,
    doctor_name: 'Dra. Camila Rocha',
    specialty_name: 'Clínica geral',
    consultation_date: date,
    scheduled_end: new Date(new Date(date).getTime() + 30 * 60_000).toISOString(),
    consultation_type: 'online',
    consultation_channel: 'online_room',
    source: 'scheduled',
    status: 'completed',
    no_show_side: null,
    is_reconsulta: false,
    catalog_benefit: null,
    price: '180.00',
    anamnese: null,
    ...extra,
  };
};

const consultationHistory = [
  consultationRow('h-1', 'Rafael Lima', '2026-11-26T08:30:00-03:00'),
  consultationRow('h-2', 'Marcos Oliveira', '2026-11-26T09:30:00-03:00', { is_reconsulta: true, price: '90.00' }),
  consultationRow('h-3', 'Helena Souza', '2026-11-26T10:30:00-03:00'),
  consultationRow('h-4', 'Lúcia Ferreira', '2026-11-26T11:30:00-03:00', { catalog_benefit: 'benefit-1', price: '135.00' }),
  consultationRow('h-5', 'Thiago Martins', '2026-11-25T14:00:00-03:00', { source: 'on_call', price: '120.00' }),
  consultationRow('h-6', 'Beatriz Almeida', '2026-11-25T15:00:00-03:00'),
  consultationRow('h-7', 'João Pereira', '2026-11-25T16:30:00-03:00', { no_show_side: 'patient', price: '0.00' }),
  consultationRow('h-8', 'Camila Duarte', '2026-11-24T09:00:00-03:00', { consultation_type: 'in_person' }),
  consultationRow('h-9', 'Ana Souza', '2026-11-24T10:30:00-03:00', { is_reconsulta: true, price: '90.00' }),
  consultationRow('h-10', 'Paulo Nogueira', '2026-11-24T15:00:00-03:00', { status: 'cancelled', price: '0.00' }),
  consultationRow('h-11', 'Rafael Lima', '2026-11-23T11:00:00-03:00', { source: 'on_call', price: '120.00' }),
  consultationRow('h-12', 'Helena Souza', '2026-11-23T14:30:00-03:00', { catalog_benefit: 'benefit-1', price: '135.00' }),
];

const page = <T,>(results: T[], total = results.length) => ({
  links: { next: null, previous: null },
  total,
  page: 1,
  page_size: 20,
  total_pages: 1,
  results,
});

export const consultationsQueries = [
  { key: ['/consultations/consultations/stats/'], data: { total: 128, completed: 112, online: 94, in_person: 18, on_call: 23, by_status: [], monthly: [] } },
  { key: ['/consultations/consultations/'], data: page(consultationHistory, 128) },
];

export const consultationsExtra = [
  { key: ['/partners/profile-camila/'], data: { id: doctorProfileId, specialties: [{ specialty: { id: 'cat-clinica', name: 'Clínica geral' } }, { specialty: { id: 'cat-medfam', name: 'Medicina de família' } }] } },
  { key: ['/partners/subscription-benefits/'], data: { results: [{ catalog_benefit: 'benefit-1', benefit_description: 'Consulta clínica geral' }] } },
];

const remuneration = (id: string, name: string, amount: string, status: string, created: string, extra: Record<string, unknown> = {}) => {
  const p = byName(name);
  return {
    id,
    doctor: doctorProfileId,
    doctor_name: 'Dra. Camila Rocha',
    remuneration_type: 'CONSULTATION',
    remuneration_type_display: 'Consulta',
    consultation: { id: `c-${id}`, patient: p.id, patient_name: p.name, doctor: doctorProfileId, doctor_name: 'Dra. Camila Rocha', consultation_date: created, status: 'completed' },
    purchase_of_service: null,
    amount,
    status,
    status_display: status,
    billing_type: 'PIX',
    days_release_withdrawal: 0,
    release_at: null,
    available_for_withdrawal: false,
    paid_at: null,
    created_at: created,
    updated_at: created,
    ...extra,
  };
};

const avail = { available_for_withdrawal: true };
const remunerations = [
  remuneration('r1', 'Rafael Lima', '144.00', 'PENDING', '2026-11-26T08:30:00-03:00', { ...avail, billing_type: 'CREDIT_CARD' }),
  remuneration('r2', 'Marcos Oliveira', '72.00', 'PENDING', '2026-11-26T09:30:00-03:00', { ...avail }),
  remuneration('r3', 'Helena Souza', '144.00', 'PENDING', '2026-11-26T10:30:00-03:00', { days_release_withdrawal: 1, billing_type: 'CREDIT_CARD' }),
  remuneration('r4', 'Lúcia Ferreira', '108.00', 'PENDING', '2026-11-26T11:30:00-03:00', { release_at: '2026-12-07', billing_type: 'COMPANY_INVOICE' }),
  remuneration('r5', 'Thiago Martins', '96.00', 'PENDING', '2026-11-25T14:00:00-03:00', { ...avail }),
  remuneration('r6', 'Beatriz Almeida', '144.00', 'PENDING', '2026-11-25T15:00:00-03:00', { ...avail, billing_type: 'CREDIT_CARD' }),
  remuneration('r7', 'Camila Duarte', '144.00', 'PROCESSING', '2026-11-24T09:00:00-03:00'),
  remuneration('r8', 'Ana Souza', '72.00', 'PROCESSING', '2026-11-24T10:30:00-03:00'),
  remuneration('r9', 'Rafael Lima', '96.00', 'PAID', '2026-11-19T11:00:00-03:00', { paid_at: '2026-11-21T10:00:00-03:00' }),
  remuneration('r10', 'Helena Souza', '108.00', 'PAID', '2026-11-18T14:30:00-03:00', { paid_at: '2026-11-21T10:00:00-03:00', billing_type: 'COMPANY_INVOICE' }),
];

const transfers = [
  { id: 't1', doctor: doctorProfileId, total_amount: '216.00', status: 'PROCESSING', fail_reason: null, created_at: '2026-11-25T09:10:00-03:00', paid_at: null, items: remunerations.slice(6, 8).map((r) => ({ id: `i-${r.id}`, remuneration: r.id })) },
  { id: 't2', doctor: doctorProfileId, total_amount: '204.00', status: 'PAID', fail_reason: null, created_at: '2026-11-20T16:00:00-03:00', paid_at: '2026-11-21T10:00:00-03:00', items: remunerations.slice(8).map((r) => ({ id: `i-${r.id}`, remuneration: r.id })) },
  { id: 't3', doctor: doctorProfileId, total_amount: '1450.00', status: 'PAID', fail_reason: null, created_at: '2026-11-12T11:20:00-03:00', paid_at: '2026-11-13T09:00:00-03:00', items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ id: `i-old-${n}`, remuneration: `old-${n}` })) },
  { id: 't4', doctor: doctorProfileId, total_amount: '1180.00', status: 'PAID', fail_reason: null, created_at: '2026-10-28T10:00:00-03:00', paid_at: '2026-10-29T09:00:00-03:00', items: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `i-older-${n}`, remuneration: `older-${n}` })) },
];

export const financeQueries = [
  { key: ['/financial/doctor-billing/summary/'], data: { available: '456.00', available_count: 4, locked: '252.00', locked_count: 2, next_release_in_days: 1, in_flight: '216.00' } },
  { key: ['/medical-tools/remunerations/', { doctor_id: doctorProfileId, status: 'PENDING' }], data: page(remunerations.filter((r) => r.status === 'PENDING')) },
  { key: ['/medical-tools/remunerations/'], data: page(remunerations, 47) },
  { key: ['/medical-tools/remuneration-transfers/'], data: page(transfers) },
];

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const queueEntry = (id: string, name: string, status: string, waiting: number | null, avatar: string | null = null, extra: Record<string, unknown> = {}) => ({
  id,
  status,
  position: null,
  enqueued_at: minutesAgo(waiting ?? 2),
  waiting_started_at: waiting === null ? null : minutesAgo(waiting),
  consultation: null,
  anamnese: null,
  patient: { id: `client-${id}`, name, email: `${id}@email.com`, avatar_url: avatar ?? undefined },
  ...extra,
});

export const onCallQueue = [
  queueEntry('q1', 'Thiago Martins', 'waiting', 9),
  queueEntry('q2', 'Lúcia Ferreira', 'waiting', 6),
  queueEntry('q3', 'Paulo Nogueira', 'waiting', 3),
  queueEntry('q4', 'Camila Duarte', 'pending_anamnesis', null),
];

export const onCallQueueInCall = [
  queueEntry('q0', 'Rafael Lima', 'in_progress', null, patients.rafael.avatar, { consultation: { id: 'c-live', status: 'in_progress' } }),
  onCallQueue[1],
  onCallQueue[2],
  onCallQueue[3],
];

const aiList = (id: string, title: string, minutes: number, patient: { id: string; name: string } | null = null, fav = false) => ({
  id,
  conversation_type: 'free_chat',
  skill_id: '',
  lead_company: null,
  consultation_id: null,
  medical_record_id: null,
  title,
  patient,
  last_message_at: minutesAgo(minutes),
  is_favorite: fav,
  expires_at: null,
  created_at: minutesAgo(minutes + 6),
  updated_at: minutesAgo(minutes),
});

const aiConversations = [
  aiList('conv-w1', 'Losartana e anti-inflamatórios em hipertenso', 18, { id: patients.marcos.id, name: patients.marcos.name }, true),
  aiList('conv-w2', 'Ajuste de dose de metformina com TFG reduzida', 95),
  aiList('conv-w3', 'Interação entre sertralina e tramadol', 60 * 22),
  aiList('conv-w4', 'Conduta em cefaleia tensional recorrente', 60 * 26, { id: patients.helena.id, name: patients.helena.name }),
  aiList('conv-w5', 'Dose de amoxicilina em criança de 18 kg', 60 * 52),
  aiList('conv-w6', 'Exames de rotina para rastreio em adulto de 45 anos', 60 * 76),
  aiList('conv-w7', 'Anticoagulante oral e uso de amiodarona', 60 * 120),
];

const t = (m: number) => minutesAgo(m);
const uiMessages = [
  { id: 'wm-1', role: 'user', parts: [{ type: 'text', text: 'Marcos usa losartana 50 mg e veio com dor lombar. Posso prescrever ibuprofeno?' }] },
  {
    id: 'wm-2',
    role: 'assistant',
    parts: [
      {
        type: 'text',
        text:
          'Com losartana, o ibuprofeno merece cautela. AINEs podem **reduzir o efeito anti-hipertensivo** do bloqueador do receptor de angiotensina e aumentam o risco de **lesão renal aguda**, sobretudo se houver desidratação, idade avançada ou uso de diurético.\n\n**Pontos para a conduta**\n- Preferir paracetamol ou dipirona como primeira linha para a dor lombar.\n- Se o AINE for necessário, usar a menor dose pelo menor tempo e orientar hidratação.\n- Checar creatinina e pressão arterial se o uso passar de alguns dias.\n- Evitar a associação com diurético e BRA ao mesmo tempo (“triple whammy”).\n\nA decisão final de prescrição é sua, conforme o quadro clínico do Marcos.',
      },
      {
        type: 'data-viva-evidence',
        data: {
          items: [
            { source_id: 'ev-1', source_type: 'pubmed', title: 'AINEs, inibidores do SRAA e diuréticos: risco de lesão renal aguda (“triple whammy”)', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=triple+whammy+nsaid+acute+kidney+injury', locator: 'Revisão', excerpt: 'A associação de AINE com BRA ou IECA e diurético eleva o risco de lesão renal aguda.' },
            { source_id: 'ev-2', source_type: 'institutional', title: 'Diretriz Brasileira de Hipertensão Arterial – 2020', url: 'https://abccardiol.org/', locator: 'Seção de interações', excerpt: 'AINEs podem atenuar o efeito dos anti-hipertensivos.' },
          ],
        },
      },
      { type: 'data-viva-suggestions', data: { suggestions: ['Qual a dose máxima de paracetamol por dia?', 'Resuma o histórico renal do Marcos', 'Quais sinais de alerta orientar ao paciente?'] } },
    ],
  },
];

export const aiQueries = [
  { key: ['/ai/conversations/', { page_size: 100 }], data: page(aiConversations) },
  { key: ['/ai/conversations/conv-w1/'], data: { ...aiConversations[0], messages: [], ui_messages: uiMessages } },
  { key: ['/ai/conversations/'], data: page(aiConversations) },
];
const libPrompt = (id: string, title: string, text: string, category: string) => ({ id, title, text, category, origin: 'viva' });
export const promptLibrary = {
  categories: [],
  prompts: [
    libPrompt('p1', 'Checar interação', 'Losartana com ibuprofeno tem interação relevante?', 'conduct'),
    libPrompt('p2', 'Revisar conduta', 'Quais exames pedir para cefaleia recorrente em adulto jovem?', 'exams'),
    libPrompt('p3', 'Ajustar dose', 'Qual a dose de amoxicilina para uma criança de 18 kg?', 'prescription'),
    libPrompt('p4', 'Dose em insuficiência renal', 'Como ajustar a metformina com TFG de 40?', 'prescription'),
    libPrompt('p5', 'Interação sertralina e tramadol', 'Qual o risco de síndrome serotoninérgica ao associar sertralina e tramadol?', 'conduct'),
    libPrompt('p7', 'Rastreio por faixa etária', 'Quais exames de rotina pedir para adulto de 45 anos sem queixas?', 'exams'),
    libPrompt('p8', 'Anticoagulante e amiodarona', 'Como ajustar a varfarina ao iniciar amiodarona?', 'prescription'),
    libPrompt('p9', 'Retorno após alta', 'Qual o melhor intervalo de retorno após ajuste de anti-hipertensivo?', 'conduct'),
    libPrompt('p10', 'Dose pediátrica de dipirona', 'Qual a dose de dipirona para uma criança de 12 kg?', 'prescription'),
    libPrompt('p6', 'Revisar plano terapêutico', 'Revise a conduta de hipertensão com losartana e hidroclorotiazida.', 'conduct'),
  ],
};
aiQueries.push({ key: ['/ai/prompts/'], data: promptLibrary });
export const aiConversationId = 'conv-w1';
void t;
