import { doctorConsultations, doctorProfileId, patients } from '@screens/fixtures/doctor';
import { doctorMe, doctorWebBase } from '@screens/fixtures/doctor-web';
import { plantaoAnamnese } from '@screens/fixtures/helena';
import helenaPhoto from '@screens/../assets/posts/photos/colaboradora-videochamada-casa.jpg';
import { receitaPage } from '@screens/web/mocks/lib/pdf-pages';
import camilaPhoto from '@screens/../assets/people/doctors/camila-rocha.jpg';

export const consultationId = 'cons-3';
export { doctorProfileId };

const option = (label: string) => ({ id: label.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-'), label });

export const anamnese = {
  ...plantaoAnamnese,
  id: 'anamnese-helena-cons-3',
  consultation: consultationId,
  patient_queue: null,
  form: { id: 'form-clinica', title: 'Anamnese de clínica geral' },
  form_version: 'form-clinica-v3',
  status: 'submitted',
  doctor_answers: null,
  doctor_answers_at: null,
  submitted_at: '2026-11-25T21:14:00-03:00',
  updated_at: '2026-11-25T21:14:00-03:00',
  sections: [
    {
      id: 'motivo',
      title: 'Motivo da consulta',
      questions: [
        { id: 'motivo', label: 'O que você está sentindo?', kind: 'long_text', required: true, variable: 'motivo' },
        { id: 'inicio', label: 'Desde quando?', kind: 'single_choice', required: true, options: ['Hoje', 'Ontem', 'Há 2 ou 3 dias', 'Há mais de uma semana'].map(option) },
        { id: 'sintomas', label: 'Outros sintomas', kind: 'multi_choice', options: ['Náusea', 'Sensibilidade à luz', 'Tontura', 'Febre', 'Cansaço'].map(option) },
      ],
    },
    { id: 'dor', title: 'Dor', questions: [{ id: 'dor', label: 'Onde dói?', kind: 'pain', required: true }] },
    {
      id: 'saude',
      title: 'Saúde',
      questions: [
        { id: 'alergias', label: 'Tem alguma alergia?', kind: 'allergies', required: true },
        { id: 'remedios', label: 'Usa algum remédio?', kind: 'medications', required: true },
        { id: 'sono', label: 'Como está o seu sono?', kind: 'single_choice', options: ['Bom', 'Irregular', 'Ruim'].map(option) },
      ],
    },
  ],
  answers: {
    motivo: 'Estou com uma dor de cabeça forte há 3 dias, latejante do lado direito. Piora com luz e barulho. Tomei dipirona e só alivia por poucas horas. Ontem tive náusea e estou dormindo mal por causa do trabalho.',
    inicio: 'ha-2-ou-3-dias',
    sintomas: ['nausea', 'sensibilidade-a-luz', 'cansaco'],
    dor: { none: false, locations: ['Cabeça (lado direito)'], qualities: ['Latejante / pulsante'], description: 'Piora ao abaixar a cabeça', level: 7 },
    alergias: ['Penicilina (manchas na pele)'],
    remedios: ['Levotiroxina 75 mcg, 1 comprimido em jejum', 'Anticoncepcional oral', 'Dipirona 500 mg, 4 comprimidos nos últimos 3 dias'],
    sono: 'ruim',
  },
};

export const healthProfile = {
  id: 'hp-helena',
  client: patients.helena.id,
  client_name: patients.helena.name,
  weight: '64',
  height: '1.66',
  average_blood_pressure: '118/76',
  uses_continuous_medication: true,
  continuous_medication_details: 'Levotiroxina 75 mcg; anticoncepcional oral',
  is_smoker: false,
  smoker_details: '',
  has_high_blood_pressure: false,
  high_blood_pressure_details: '',
  is_diabetic: false,
  diabetic_details: '',
  has_allergic_history: true,
  allergic_history_details: 'Penicilina (manchas na pele)',
  uses_or_used_drugs: false,
  drugs_details: '',
  current_step: 5,
  is_completed: true,
  completed_at: '2026-06-02T10:00:00-03:00',
  sections: [],
  progress_percentage: 100,
  health_problems: [
    { id: 'hpr-1', option_detail: { id: 'o1', name: 'Hipotireoidismo' }, custom_name: '' },
    { id: 'hpr-2', option_detail: { id: 'o2', name: 'Enxaqueca' }, custom_name: '' },
  ],
  documents: [],
  requested_exam_history: [],
  created_at: '2026-06-02T10:00:00-03:00',
  updated_at: '2026-11-02T10:00:00-03:00',
};

export const helenaConsultation = {
  ...doctorConsultations.find((c) => c.id === consultationId)!,
  consultation_date: '2026-11-26T10:00:00-03:00',
  scheduled_end: '2026-11-26T11:00:00-03:00',
  patient_avatar_url: helenaPhoto as string,
  is_test_patient: false,
  doctor: doctorProfileId,
  doctor_crm: '123456',
  doctor_register_label: 'CRM-SP',
  doctor_avatar_url: null,
  no_show_side: null,
  notes: '',
  medical_record: 'mr-helena',
  stream_call_id: null,
  status_payement: true,
  payment_outcome: 'paid',
  anamnese,
  rating: null,
  is_avulsa: false,
  is_reconsulta: false,
  has_unsigned_documents: false,
  documents_in_preparation: false,
  document_count: 0,
  pending_anamnese_requests: 0,
  has_chat_messages: false,
  origin_label: 'Agendada pelo paciente',
  scheduled_by_type: 'patient',
  source: 'scheduled',
  price: '180.00',
  patient_health_profile: healthProfile,
  patient_glp1_profile: null,
  can_request_reconsulta: false,
  can_view_history: true,
  history_access: { scope: 'everything', ficha: true, exams: true, consultations: true, everything: true },
  reconsulta: null,
  recording_consent: true,
};

const evidence = (section: string, quote: string) => ({ section, quote });
const item = (id: string, position: number, kind: string, level: string, text: string, rationale: string, ev: ReturnType<typeof evidence>[] = [], extra: Record<string, unknown> = {}) => ({
  id,
  position,
  kind,
  level,
  text,
  rationale,
  evidence: ev,
  source: 'ai',
  status: 'open',
  covered_quote: '',
  edited_by_doctor: false,
  updated_at: '2026-11-26T09:20:00-03:00',
  ...extra,
});

export const planItems = [
  item('pi-1', 0, 'question', 'critical', 'A dor começou de forma súbita, a “pior dor da vida”?', 'Descartar hemorragia subaracnóidea antes de tratar como enxaqueca.', [evidence('Anamnese', 'dor de cabeça forte há 3 dias')]),
  item('pi-2', 1, 'question', 'important', 'Já teve crises parecidas? O que funcionou?', 'Enxaqueca prévia registrada na ficha.', [evidence('Ficha', 'Enxaqueca')]),
  item('pi-3', 2, 'question', 'important', 'Viu luzes, zigue-zagues ou sentiu formigamento antes da dor?', 'Aura muda a escolha do anticoncepcional.'),
  item('pi-4', 3, 'question', 'info', 'Quantos comprimidos de dipirona por dia, e há quantos dias?', 'Relata 4 comprimidos nos últimos 3 dias.', [evidence('Anamnese', 'Dipirona 500 mg, 4 comprimidos nos últimos 3 dias')]),
  item('pi-5', 4, 'watch', 'critical', 'Sinais de alarme: febre, rigidez de nuca, déficit neurológico ou vômitos em jato', 'Cefaleia nova com piora progressiva pede exame neurológico completo.'),
  item('pi-6', 5, 'watch', 'important', 'Cefaleia por uso excessivo de analgésico', 'Uso diário de dipirona há 3 dias com alívio cada vez menor.'),
  item('pi-7', 6, 'watch', 'info', 'Enxaqueca sem aura x cefaleia tensional', 'Piora com luz e pulsátil favorece enxaqueca; sono ruim e estresse sugerem componente tensional.'),
  item('pi-8', 7, 'key_info', 'critical', 'Alergia a penicilina (manchas na pele)', 'Registrada na anamnese e na ficha.', [evidence('Anamnese', 'Penicilina (manchas na pele)')]),
  item('pi-9', 8, 'key_info', 'important', 'Usa anticoncepcional combinado', 'Se houver aura, risco aumentado de AVC isquêmico.', [evidence('Ficha', 'anticoncepcional oral')]),
  item('pi-10', 9, 'key_info', 'info', 'Hipotireoidismo em tratamento com levotiroxina 75 mcg', 'Último TSH há mais de 6 meses.'),
  item('pi-11', 10, 'check', 'important', 'Pressão arterial, exame neurológico básico e rigidez de nuca', 'Sem medida de hoje; média de 118/76 na ficha.'),
  item('pi-12', 11, 'check', 'info', 'Pedir TSH e hemograma se a cefaleia persistir', 'Sem exames nos últimos 6 meses.'),
];

export const plan = {
  id: 'plan-helena',
  consultation: consultationId,
  status: 'ready',
  reason: '',
  summary: 'Cefaleia unilateral pulsátil há 3 dias em paciente com enxaqueca prévia.',
  anamnese_summary:
    'Mulher de 37 anos, com hipotireoidismo em uso de levotiroxina, relata cefaleia latejante à direita há 3 dias, intensidade 7/10, com sensibilidade à luz e náusea. Alívio parcial com dipirona. Alergia a penicilina. Sono ruim.',
  anamnese_summary_status: 'ready',
  can_request_exams: true,
  monitor_enabled: false,
  uses_preferences: false,
  chat_conversation_id: null,
  last_checked_at: null,
  updated_at: '2026-11-26T09:20:00-03:00',
  items: planItems,
  nudges: [],
};

const past = [
  { ...doctorConsultations.find((c) => c.id === 'cons-9')!, patient: patients.helena.id, patient_name: patients.helena.name, consultation_date: '2026-08-14T15:00:00-03:00', status: 'completed', medical_record: 'mr-prev', duration_seconds: 1380 },
  { ...doctorConsultations.find((c) => c.id === 'cons-9')!, id: 'cons-prev-2', patient: patients.helena.id, patient_name: patients.helena.name, consultation_date: '2026-03-03T11:00:00-03:00', status: 'completed', medical_record: 'mr-prev-2', duration_seconds: 1500 },
];

const page = <T,>(results: T[]) => ({ links: { next: null, previous: null }, total: results.length, page: 1, page_size: 100, total_pages: 1, results });

const callState = {
  role: 'doctor',
  status: 'scheduled',
  server_now: '2026-11-26T10:00:00-03:00',
  preview_opens_at: '2026-11-26T10:15:00-03:00',
  call_opens_at: '2026-11-26T10:25:00-03:00',
  no_show_at: '2026-11-26T10:45:00-03:00',
  can_preview: true,
  can_join_call: false,
  doctor_in_call: false,
  admission: 'none',
  patient_ready_at: null,
  patient_admission_requested_at: null,
  patient_admitted_at: null,
  recording_consent: true,
  is_recording: false,
  is_test_patient: false,
  consultation_channel: 'online_room',
  has_video: true,
  channel_switch: null,
};

export const prepareQueries: { key: unknown[]; data: unknown }[] = [
  ...doctorWebBase,
  { key: ['/consultations/consultations/cons-3/'], data: helenaConsultation },
  { key: ['/consultations/consultations/cons-3/status/'], data: { status: 'scheduled' } },
  { key: ['/consultations/consultations/cons-3/call-state/'], data: callState },
  { key: ['/ai/consultations/cons-3/plan/'], data: plan },
  { key: ['/consultations/consultations/', { patient: patients.helena.id }], data: page(past) },
  { key: ['/consultations/consultations/'], data: page(past) },
  { key: ['/clients/patient-helena/'], data: { ...patients.helena, id: patients.helena.id, full_name: patients.helena.name, birth_date: patients.helena.birth, gender: 'FEMALE', avatar_url: helenaPhoto } },
];


const text = (value: string) => ({ type: 'text', text: value });
const para = (value: string, id: string) => ({ type: 'paragraph', attrs: { id }, content: value ? [text(value)] : [] });
const heading = (value: string, id: string) => ({ type: 'heading', attrs: { id, level: 3 }, content: [text(value)] });
const doc = (...content: unknown[]) => ({ type: 'doc', content });

const drug = (id: string, title: string, presentation: string, manufacturer: string, recipe = 'WHITE') => ({
  id,
  external_id: id,
  title,
  description: title,
  manufacturer,
  ownership: 'Genérico',
  drug_type: 'MEDICAMENTO',
  recipe_type: recipe,
  stripe: '',
  price: null,
  eans: [],
  source_query: '',
  collected_at: '2026-01-10T10:00:00-03:00',
  posologies: [],
  presentation,
  measurement_unit: 'comprimido',
  measurement_unit_plural: 'comprimidos',
  is_injectable: false,
  has_leaflet: true,
  created_at: '2026-01-10T10:00:00-03:00',
  updated_at: '2026-01-10T10:00:00-03:00',
});

const rxItem = (id: string, d: ReturnType<typeof drug>, dosage: string, duration: string, quantity: string, value: number, orientations = '') => ({
  id,
  prescription: 'rx-helena',
  medication: d.id,
  medication_details: d,
  dosage,
  treatment_duration: duration,
  quantity,
  quantity_value: value,
  measurement_unit: 'comprimido',
  other_orientations: orientations,
  created_at: '2026-11-26T10:20:00-03:00',
  updated_at: '2026-11-26T10:20:00-03:00',
});

export const rxItems = [
  rxItem('rxi-1', drug('drug-sumatriptana', 'Succinato de Sumatriptana 50 mg', 'Comprimido revestido, caixa com 2', 'Eurofarma', 'WHITE'), '1 comprimido ao início da crise; repetir após 2 h se necessário, máx. 2 por dia', '', '2 comprimidos', 2),
  rxItem('rxi-2', drug('drug-naproxeno', 'Naproxeno sódico 550 mg', 'Comprimido revestido, caixa com 10', 'EMS'), '1 comprimido de 12 em 12 horas, após as refeições', '3 dias', '6 comprimidos', 6),
  rxItem('rxi-3', drug('drug-metoclopramida', 'Cloridrato de metoclopramida 10 mg', 'Comprimido, caixa com 20', 'Neo Química'), '1 comprimido de 8 em 8 horas se náusea', '2 dias', '6 comprimidos', 6),
];

export const diagnoses = [
  { id: 'dx-1', role: 'primary', revision: 'cid10', level: null, code: 'G43.0', code_id: 'cid-g430', description: 'Enxaqueca sem aura', observation: '', hidden_in_documents: false },
  { id: 'dx-2', role: 'secondary', revision: 'cid10', level: null, code: 'E03.9', code_id: 'cid-e039', description: 'Hipotireoidismo não especificado', observation: '', hidden_in_documents: false },
];

const exams = [
  { id: 'ex-1', code: '40316521', term: 'TSH', created_at: '2026-11-26T10:22:00-03:00', updated_at: '2026-11-26T10:22:00-03:00' },
  { id: 'ex-2', code: '40316084', term: 'T4 livre', created_at: '2026-11-26T10:22:00-03:00', updated_at: '2026-11-26T10:22:00-03:00' },
  { id: 'ex-3', code: '40304361', term: 'Hemograma completo', created_at: '2026-11-26T10:22:00-03:00', updated_at: '2026-11-26T10:22:00-03:00' },
];

export const recordScope = { professions: ['medico'], can_prescribe: true, can_request_exams: true };

const moduleType = (code: string, name: string, document: string, icon: string | null = null) => ({ code, name, document, required_blocks: [], icon, is_own: false });
const entryBase = { section: null, slots: [], behavior: {}, locked_nodes: [], documents: [], document_classes: [], created_at: '2026-11-26T10:00:00-03:00', updated_at: '2026-11-26T10:25:00-03:00' };

const evolucao = doc(
  heading('Subjetivo', 'h-s'),
  para('Cefaleia latejante à direita há 3 dias, intensidade 7/10, com fotofobia e náusea. Alívio parcial com dipirona (4 comprimidos em 3 dias). Sono ruim e estresse no trabalho. Enxaqueca prévia, sem aura.', 'p-s'),
  heading('Objetivo', 'h-o'),
  para('PA 120/80 mmHg, FC 76 bpm, afebril. Sem rigidez de nuca. Pares cranianos preservados, força e sensibilidade normais. Fundo de olho sem alterações.', 'p-o'),
  heading('Avaliação', 'h-a'),
  para('Crise de enxaqueca sem aura, com possível componente de cefaleia por uso excessivo de analgésico. Sem sinais de alarme.', 'p-a'),
  { type: 'diagnosis', attrs: { id: 'n-dx1', diagnosis_id: 'dx-1', code: { revision: 'cid10', code_id: 'cid-g430', code: 'G43.0', description: 'Enxaqueca sem aura' } } },
  { type: 'diagnosis', attrs: { id: 'n-dx2', diagnosis_id: 'dx-2', code: { revision: 'cid10', code_id: 'cid-e039', code: 'E03.9', description: 'Hipotireoidismo não especificado' } } },
  heading('Plano', 'h-p'),
  para('Abortivo na crise e antiemético se náusea. Suspender dipirona. Evitar analgésicos por mais de 2 dias por semana. Solicitar TSH, T4 livre e hemograma. Diário de cefaleia. Retorno em 30 dias.', 'p-p'),
);

const receita = doc(
  { type: 'medication', attrs: { id: 'n-m1', prescription_item_id: 'rxi-1', prescription_class: null, item: null } },
  { type: 'medication', attrs: { id: 'n-m2', prescription_item_id: 'rxi-2', prescription_class: null, item: null } },
  { type: 'medication', attrs: { id: 'n-m3', prescription_item_id: 'rxi-3', prescription_class: null, item: null } },
  para('Suspender a dipirona. Evitar analgésicos por mais de 2 dias por semana.', 'p-r'),
);

const pedidoExames = doc(
  { type: 'exam', attrs: { id: 'n-e1', procedure_id: 'ex-1' } },
  { type: 'exam', attrs: { id: 'n-e2', procedure_id: 'ex-2' } },
  { type: 'exam', attrs: { id: 'n-e3', procedure_id: 'ex-3' } },
  para('', 'p-ex'),
);

const atestado = doc(para('Atesto que a paciente esteve em consulta médica no dia 26/11/2026 e necessita de afastamento por 1 dia por motivo de saúde.', 'p-at'));

export const moduleEntries = [
  { ...entryBase, id: 'me-evolucao', title: 'Evolução clínica', type: moduleType('evolucao', 'Evolução', 'nenhum', 'stethoscope'), content: evolucao, status: 'filled', signable: false, document_id: null, order: 0 },
  { ...entryBase, id: 'me-receita', title: 'Receita', type: moduleType('receita', 'Receita', 'receita', 'document'), content: receita, status: 'filled', signable: false, document_id: null, order: 1, document_classes: [{ code: 'simples', name: 'Receita simples', sncr_receita: null }], documents: [{ prescription_class: 'simples', name: 'Receita simples' }] },
  { ...entryBase, id: 'me-exames', title: 'Pedido de exames', type: moduleType('exames', 'Pedido de exames', 'pedido_exames', 'flask'), content: pedidoExames, status: 'filled', signable: false, document_id: null, order: 2 },
  { ...entryBase, id: 'me-atestado', title: 'Atestado', type: moduleType('atestado', 'Atestado', 'atestado', 'note'), content: atestado, status: 'filled', signable: false, document_id: null, order: 3 },
];

export const moduleEntriesSigned = moduleEntries.map((entry) => (entry.signable ? { ...entry, document_id: `pdf-${entry.id}` } : entry));

const sections = moduleEntries.map((entry, order) => ({ id: `sec-${entry.id}`, order, type: entry.type, title: entry.title, content: entry.content, slots: [], behavior: {}, locked_nodes: [], document_classes: entry.document_classes }));

export const recordModel = {
  id: 'model-clinica',
  title: 'Consulta clínica',
  owner: null,
  is_viva_mais: true,
  based_on: null,
  default_for: null,
  professions: ['medico'],
  specialties: [],
  sections,
  created_at: '2026-01-10T10:00:00-03:00',
  updated_at: '2026-01-10T10:00:00-03:00',
};

export const modulesFor = (signed: boolean) => ({ model: recordModel, entries: signed ? moduleEntriesSigned : moduleEntries, scope: recordScope });

const prescription = (signed: boolean) => ({
  id: 'rx-helena',
  medical_record: 'mr-helena',
  prescription_type: 'simples',
  prescription_type_details: { id: 'pt-simples', code: 'simples', name: 'Receita simples', description: '', allowed_recipe_types: ['WHITE'], order: 1, active: true, layout: '', created_at: null, updated_at: null, max_items: null, max_days: null, max_ampoules: null, validity_days: 30 },
  sncr: { receita: null, number: null, status: null, missing: false },
  patient_name: patients.helena.name,
  doctor_name: 'Dra. Camila Rocha',
  specialty_name: 'Clínica geral',
  items: rxItems,
  therapeutic_plan: null,
  document_id: signed ? 'pdf-rx-helena' : null,
  created_at: '2026-11-26T10:20:00-03:00',
  updated_at: '2026-11-26T10:25:00-03:00',
});

export const recordFor = (signed: boolean) => ({
  id: 'mr-helena',
  consultation: consultationId,
  consultation_info: null,
  record_number: '00431',
  is_test_patient: false,
  status: signed ? 'completed' : 'in_progress',
  status_display: signed ? 'Finalizado' : 'Em andamento',
  consent_term_accepted: true,
  consent_accepted_at: '2026-11-26T10:01:00-03:00',
  final_observations: '',
  template: null,
  template_info: null,
  finished_at: signed ? '2026-11-26T10:34:00-03:00' : null,
  consultation_time: signed ? '00:32:00' : null,
  consultation_time_display: signed ? '32 min' : null,
  medication_prescriptions: [prescription(signed)],
  medical_report: null,
  medical_certificate: { id: 'cert-helena', medical_record: 'mr-helena', record_number: '00431', certificate_days: 1, observations: '', document_id: signed ? 'pdf-me-atestado' : null, created_at: '2026-11-26T10:24:00-03:00', updated_at: '2026-11-26T10:24:00-03:00' },
  physical_exams: { id: 'pe-helena', requested_exams: exams, orientation: '', document_id: signed ? 'pdf-me-exames' : null, created_at: '2026-11-26T10:22:00-03:00', updated_at: '2026-11-26T10:22:00-03:00' },
  diagnoses,
  patient_info: null,
  doctor_info: null,
  document_only: false,
  document_id: signed ? 'pdf-record' : null,
  created_at: '2026-11-26T10:00:00-03:00',
  updated_at: '2026-11-26T10:25:00-03:00',
});

const t = (id: number, speaker: string, label: string, ms: number, value: string) => ({ id: `seg-${id}`, sequence: id, speaker, speaker_label: label, text: value, start_ms: ms, end_ms: ms + 6000, is_final: true, scribe_session: null, scribe_stream: null });

export const transcriptSegments = [
  t(1, 'doctor', 'Você', 8000, 'Oi, Helena, bom dia. Vi na sua anamnese que a dor de cabeça começou há três dias. Me conta como foi.'),
  t(2, 'patient', 'Helena', 21000, 'Começou na segunda, do lado direito, e foi piorando. Fica latejando, e a luz incomoda bastante.'),
  t(3, 'doctor', 'Você', 44000, 'Chegou a ter náusea, ver luzes ou algum formigamento antes da dor?'),
  t(4, 'patient', 'Helena', 58000, 'Náusea sim, ontem. Luzes ou formigamento não. Tomei dipirona umas quatro vezes e só alivia um pouco.'),
  t(5, 'doctor', 'Você', 92000, 'Já teve crises parecidas antes? Você tem enxaqueca na ficha.'),
  t(6, 'patient', 'Helena', 105000, 'Tive, mas nunca tão forte. Estou dormindo mal e o trabalho está bem puxado.'),
  t(7, 'doctor', 'Você', 187000, 'Sua pressão está boa e o exame neurológico está normal. Pelo que você descreve, parece uma crise de enxaqueca.'),
  t(8, 'doctor', 'Você', 214000, 'Vou receitar um remédio para a crise e outro para a náusea, e parar a dipirona. Também vou pedir TSH, porque você usa levotiroxina.'),
  t(9, 'patient', 'Helena', 246000, 'Pode ser, faz mais de um ano que não faço. Posso tomar o anticoncepcional normalmente?'),
  t(10, 'doctor', 'Você', 262000, 'Pode, porque você não tem aura. Se aparecer aura, me avise antes de continuar. Volte em 30 dias.'),
];

export const summary = {
  id: 'sum-helena',
  consultation: consultationId,
  status: 'ready',
  sections: {
    queixa_principal: ['Cefaleia latejante à direita há 3 dias, intensidade 7/10, com fotofobia e náusea.'],
    historia: ['Enxaqueca prévia sem aura; hipotireoidismo em uso de levotiroxina. Quatro comprimidos de dipirona em 3 dias, com alívio parcial.'],
    achados: ['PA 120/80 mmHg, afebril. Exame neurológico normal, sem rigidez de nuca.'],
    hipoteses: ['Crise de enxaqueca sem aura, com possível cefaleia por uso excessivo de analgésico.'],
    conduta: ['Sumatriptana na crise, metoclopramida se náusea; suspender dipirona. TSH, T4 livre e hemograma.'],
    orientacoes: ['Diário de cefaleia; procurar atendimento se houver aura, febre ou déficit neurológico.'],
    retorno: ['Retorno em 30 dias com os exames.'],
  },
  model_name: 'viva',
  generated_at: '2026-11-26T10:36:00-03:00',
  error: '',
  updated_at: '2026-11-26T10:36:00-03:00',
};

const historyDoc = (id: string, type: string, display: string, kind: string, created: string, extra: Record<string, unknown> = {}) => ({
  id,
  document_type: type,
  document_type_display: display,
  kind,
  document_id: `pdf-${id}`,
  created_at: created,
  updated_at: created,
  consultation_id: consultationId,
  medical_record_id: 'mr-helena',
  record_number: '00431',
  doctor_id: doctorProfileId,
  doctor_name: 'Dra. Camila Rocha',
  patient_id: patients.helena.id,
  patient_name: patients.helena.name,
  metadata: {},
  renewal_id: null,
  renewable: false,
  module_name: null,
  module_document: null,
  ...extra,
});

export const closeDocuments = [
  historyDoc('rx-helena', 'medication_prescription', 'Receita', 'prescription', '2026-11-26T10:34:00-03:00', { renewable: true }),
  historyDoc('pe-helena', 'medical_test_request', 'Pedido de exames', 'tests', '2026-11-26T10:34:00-03:00'),
  historyDoc('cert-helena', 'medical_certificate', 'Atestado', 'certificate', '2026-11-26T10:34:00-03:00'),
  historyDoc('dh-record', 'medical_record', 'Prontuário', 'record', '2026-11-26T10:35:00-03:00', { document_id: 'pdf-record' }),
];

export const closeConsultation = {
  ...helenaConsultation,
  status: 'completed',
  started_at: '2026-11-26T10:01:00-03:00',
  ended_at: '2026-11-26T10:33:00-03:00',
  doctor_finished_at: '2026-11-26T10:33:00-03:00',
  patient_finished_at: '2026-11-26T10:33:00-03:00',
  duration_seconds: 1920,
  document_count: 4,
  has_chat_messages: true,
  recording_consent: null,
  anamnese,
};

const mine = (queries: { key: unknown[]; data: unknown }[]) => [...queries, ...prepareQueries];

export const closeQueries: { key: unknown[]; data: unknown }[] = mine([
  { key: ['/consultations/consultations/cons-3/'], data: closeConsultation },
  { key: ['/consultations/consultations/cons-3/status/'], data: { status: 'completed' } },
  { key: ['/consultations/consultations/cons-3/summary/'], data: summary },
  { key: ['/consultations/consultations/cons-3/transcript/'], data: { segments: transcriptSegments, cursor: 10 } },
  { key: ['/consultations/medical-records/mr-helena/'], data: recordFor(true) },
  { key: ['/consultations/medical-records/mr-helena/modules/'], data: modulesFor(true) },
  { key: ['/consultations/consultations/documents-history/'], data: page(closeDocuments) },
  { key: ['/consultations/consultations/cons-3/record-release/'], data: { record: 'mr-helena', document_only: false, status: 'shared', requested_at: null, shared_at: '2026-11-26T10:36:00-03:00', document_id: 'pdf-record', evolution: [] } },
]);

const briefSummary = { ...summary, sections: { queixa_principal: summary.sections.queixa_principal, hipoteses: summary.sections.hipoteses, conduta: summary.sections.conduta } };

export const closeDocumentsQueries: { key: unknown[]; data: unknown }[] = [
  { key: ['/consultations/consultations/cons-3/summary/'], data: briefSummary },
  ...closeQueries,
];

const roomNotes = {
  content: doc(
    para('Dipirona 4x em 3 dias: pensar em cefaleia por uso excessivo.', 'n1'),
    para('Última TSH há mais de 1 ano.', 'n2'),
    para('Sem aura referida; manter anticoncepcional.', 'n3'),
  ),
  text: 'Dipirona 4x em 3 dias: pensar em cefaleia por uso excessivo.\nÚltima TSH há mais de 1 ano.\nSem aura referida; manter anticoncepcional.',
  version: 4,
  is_editable: true,
  updated_at: '2026-11-26T09:58:00-03:00',
};

export const roomConsultation = {
  ...helenaConsultation,
  status: 'in_progress',
  started_at: '2026-11-26T09:52:28-03:00',
  consultation_date: '2026-11-26T09:50:00-03:00',
  scheduled_end: '2026-11-26T10:20:00-03:00',
};

export const roomCallState = { ...callState, status: 'in_progress', can_join_call: true, doctor_in_call: true, admission: 'admitted', patient_admitted_at: '2026-11-26T09:52:00-03:00', is_recording: true };

const coveredPlan = {
  ...plan,
  items: planItems.map((entry, index) => (index < 3 ? { ...entry, status: 'covered', covered_quote: ['Começou na segunda, do lado direito, e foi piorando.', 'Tive, mas nunca tão forte.', 'Luzes ou formigamento não.'][index] } : entry)),
};

export const roomQueries: { key: unknown[]; data: unknown }[] = mine([
  { key: ['/ai/consultations/cons-3/plan/'], data: coveredPlan },
  { key: ['/consultations/consultations/cons-3/'], data: roomConsultation },
  { key: ['/consultations/consultations/cons-3/status/'], data: { status: 'in_progress' } },
  { key: ['/consultations/consultations/cons-3/call-state/'], data: roomCallState },
  { key: ['/consultations/medical-records/mr-helena/'], data: recordFor(false) },
  { key: ['/consultations/medical-records/mr-helena/modules/'], data: modulesFor(false) },
  { key: ['/consultations/consultations/cons-3/transcript/'], data: { segments: transcriptSegments.slice(0, 6), cursor: 6 } },
  ...moduleEntries.map((entry) => ({ key: [`/consultations/medical-records/mr-helena/modules/${entry.id}/`], data: entry })),
  { key: ['/consultations/record-models/'], data: page([recordModel]) },
  { key: ['/consultations/medical-records/mr-helena/modules/fields/'], data: [{ key: 'paciente.nome', label: 'Nome do paciente', value: 'Helena Souza' }, { key: 'paciente.idade', label: 'Idade', value: '37 anos' }] },
  { key: ['/consultations/consultations/cons-3/notes/'], data: roomNotes },
  { key: ['/consultations/consultations/cons-3/company-alerts/'], data: { company_name: null, alerts: [] } },
  { key: ['/ai/reviews/'], data: [] },
]);

const textPart = (value: string) => ({ type: 'text', text: value, state: 'done' });

export const roomChat = [
  { id: 'm1', role: 'user', parts: [textPart('Adicione no Diagnóstico o CID que melhor cabe no que foi conversado.')] },
  {
    id: 'm2',
    role: 'assistant',
    parts: [
      textPart('Pelo que a Helena contou, dor pulsátil à direita, com fotofobia e náusea, o CID **G43.0 Enxaqueca sem aura** já está no prontuário.\n\nComo ela usou dipirona 4 vezes em 3 dias e o alívio diminuiu, sugiro registrar também a **cefaleia por uso excessivo de analgésico** como diagnóstico secundário.'),
      {
        type: 'data-viva-record-edit',
        data: {
          document_id: 'doc-dx',
          module_type: 'diagnostico',
          entry_id: 'me-evolucao',
          section_id: null,
          title: 'Diagnóstico',
          structured: 'diagnosis',
          before: '',
          after: '',
          items: [{ id: 'it-dx1', title: 'Cefaleia induzida por drogas, não classificada em outra parte', detail: 'secundário', quantity: '', code: 'G44.4', op: 'add', original: null, allergy: '', prescription_class: '', drug: null, suggestions: [] }],
          reason: 'Uso de dipirona 4 vezes em 3 dias, com alívio cada vez menor.',
          origin: 'chat',
          ask: '',
          heard: [{ speaker: 'paciente', ms: 58000, text: 'Tomei dipirona umas quatro vezes e só alivia um pouco.' }],
        },
      },
    ],
  },
  { id: 'm3', role: 'user', parts: [textPart('O que ainda falta perguntar ao paciente?')] },
  {
    id: 'm4',
    role: 'assistant',
    parts: [textPart('Do plano da consulta, ainda não apareceram na conversa:\n\n- se ela já teve **aura** (luzes, formigamento) em crises anteriores, por causa do anticoncepcional;\n- há quanto tempo está sem fazer o **TSH**;\n- como está o **sono** e a rotina de trabalho nas últimas semanas.')],
  },
];

export const roomPhotos = { remotePhoto: helenaPhoto as string, localPhoto: camilaPhoto as string };
export const roomChats = [{ match: 'consultation_plan_chat', messages: roomChat }];

const skill = (id: string, title: string, summary: string) => ({ id, title, summary, instructions: '', suspended: false, placements: ['finalize'] });

const suggestion = (id: string, position: number, kind: string, level: string, topic: string, value: string, rationale = '', evidence: { section: string; quote: string }[] = []) => ({
  id,
  position,
  kind,
  level,
  topic,
  text: value,
  rationale,
  evidence,
  status: 'presented',
  edited_text: '',
  justification: '',
  decided_at: null,
});

const run = (id: string, skillId: string, suggestions: unknown[]) => ({
  run_id: id,
  skill_id: skillId,
  consultation: consultationId,
  doctor_skill: null,
  doctor_skill_name: null,
  doctor_skill_version: null,
  homologated: true,
  status: 'completed',
  reason: '',
  created_at: '2026-11-26T10:31:00-03:00',
  suggestions,
});

export const finalizeSkills = [
  skill('p09_prescription', 'Revisão da receita', 'Duplicidade, controlados, alergias e interações da receita.'),
  skill('p13_final_audit', 'Auditoria final', 'Confere se o prontuário está completo antes de assinar.'),
  skill('p15_return_plan', 'Plano de retorno', 'Sugere quando e por que a paciente deve voltar.'),
  skill('p16_record_review', 'Revisão do prontuário', 'O que faltou, o que melhorar e versões alternativas.'),
];

export const finalizeRuns = [
  run('run-p09', 'p09_prescription', [
    suggestion('s1', 0, 'finding', 'info', 'Alergia', 'Nenhum item da receita conflita com a alergia registrada a penicilina.'),
    suggestion('s2', 1, 'alert', 'important', 'Interação', 'Naproxeno por 3 dias: orientar a paciente a não usar outro anti-inflamatório junto, como a dipirona em dose alta.', 'A paciente usou dipirona 4 vezes em 3 dias.', [{ section: 'Anamnese', quote: 'Dipirona 500 mg, 4 comprimidos nos últimos 3 dias' }]),
    suggestion('s3', 2, 'finding', 'info', 'Duplicidade', 'Sem duplicidade de princípio ativo na receita.'),
  ]),
  run('run-p13', 'p13_final_audit', [
    suggestion('s4', 0, 'gap', 'important', '', 'O prontuário não registra se houve aura em crises anteriores, que muda a escolha do anticoncepcional.', '', [{ section: 'Transcrição', quote: 'Luzes ou formigamento não.' }]),
    suggestion('s5', 1, 'finding', 'info', '', 'Retorno em 30 dias com TSH, T4 livre e hemograma está registrado no plano.'),
  ]),
];

export const finalizeConsultation = { ...roomConsultation, patient_finished_at: '2026-11-26T10:33:00-03:00', duration_seconds: 1920 };

export const finalizeQueries: { key: unknown[]; data: unknown }[] = [
  { key: ['/consultations/consultations/cons-3/'], data: finalizeConsultation },
  { key: ['/ai/reviews/'], data: finalizeRuns },
  { key: ['/ai/skills/standard/'], data: finalizeSkills },
  { key: ['/integrations/bry/document-preview/'], data: { content_base64: 'cHJlc2NyaXB0aW9u' } },
  { key: ['pdf-pages'], data: [receitaPage] },
  ...roomQueries,
];

const reviewRecord = { ...recordFor(false), medical_certificate: null, physical_exams: null, patient_release_status: 'shared' };

export const finalizeReviewQueries: { key: unknown[]; data: unknown }[] = [
  { key: ['/consultations/medical-records/mr-helena/'], data: reviewRecord },
  { key: ['/ai/skills/standard/'], data: finalizeSkills.slice(1, 2) },
  ...finalizeQueries,
];
