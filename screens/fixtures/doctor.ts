import camilaPhoto from '@screens/../assets/people/doctors/camila-rocha.jpg';
import patient1 from '@screens/../assets/people/patients/01.png';
import patient2 from '@screens/../assets/people/patients/02.png';
import patient3 from '@screens/../assets/people/patients/03.png';
import patient4 from '@screens/../assets/people/patients/04.png';
import { submittedAnamnese as helenaAnamnese } from '@screens/fixtures/helena';
import anaPhoto from '@screens/../assets/people/ana.jpg';

const MIN = 60_000;
const now = Date.now();
const rounded = now - (now % (5 * MIN));
export const at = (minutes: number) => new Date(rounded + minutes * MIN).toISOString();
const dayAgo = (days: number, hour = 10) => {
  const d = new Date(rounded);
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};
const dayAhead = (days: number, hour = 10) => dayAgo(-days, hour);

export const doctorProfileId = 'profile-camila';

const specialty = {
  id: 'ps-camila-clinica',
  rqe: '',
  name: 'Clínica geral',
  specialty: { id: 'cat-clinica', name: 'Clínica geral', icon: 'clinica-geral', council_acronym: 'CRM' },
  has_custom_price: true,
  price: '180.00',
  plan_price: '135.00',
  created_at: '2026-01-10T10:00:00-03:00',
  updated_at: '2026-01-10T10:00:00-03:00',
};

const onboardingSteps = ['personal', 'contact', 'professional', 'certificate', 'availability', 'submit'].map((key) => ({ key, state: 'done', required: true }));

export const doctorAccess = {
  tier: 'approved',
  demoted: false,
  missing: [],
  registro_verification: null,
  capabilities: ['ai_chat', 'guided_consultation', 'standalone_documents', 'sign_documents', 'own_patients', 'test_consultations', 'paid_consultations', 'listing', 'on_call', 'prescription_renewal'].map((key) => ({ key, allowed: true, required_tier: 'approved' })),
  test_consultations: { used: 1, limit: 3 },
  test_patient_id: null,
  onboarding: { stage: 'approved', email_confirmed: true, phone_confirmed: true, steps: onboardingSteps, next_step: null, completed_steps: 6, last_activity_at: dayAgo(30) },
};

export const doctorUser = {
  id: 'user-camila',
  email: 'camila.rocha@vivamais.com',
  name: 'Camila Rocha',
  date_joined: '2025-08-12T10:00:00-03:00',
  user_type: 'partner',
  doctor_access: doctorAccess,
  profile: {
    id: doctorProfileId,
    type: 'DOCTOR',
    name: 'Camila Rocha',
    document: '12345678909',
    medical_register: 'CRM-SP 123456',
    register_label: 'CRM-SP 123456',
    profession: 'doctor',
    specialties: [specialty],
    contacts: [],
    addresses: [],
    doctors: null,
    services: null,
    attends_online: true,
    attends_presential: false,
    availabilities: [],
    avatar_url: camilaPhoto as string,
    bio: 'Clínica geral com foco em prevenção e acompanhamento de doenças crônicas.',
    status: 'APPROVED',
    updated_at: '2026-11-20T10:00:00-03:00',
  },
};

export const patients = {
  helena: { id: 'patient-helena', name: 'Helena Souza', birth: '1989-04-12', gender: 'FEMALE', avatar: null as string | null, email: 'helena.souza@email.com' },
  ana: { id: 'patient-ana', name: 'Ana Souza', birth: '1992-09-03', gender: 'FEMALE', avatar: anaPhoto as string, email: 'ana.souza@email.com' },
  rafael: { id: 'patient-rafael', name: 'Rafael Lima', birth: '1984-01-27', gender: 'MALE', avatar: patient1 as string, email: 'rafael.lima@email.com' },
  marcos: { id: 'patient-marcos', name: 'Marcos Oliveira', birth: '1975-06-18', gender: 'MALE', avatar: patient3 as string, email: 'marcos.oliveira@email.com' },
  beatriz: { id: 'patient-beatriz', name: 'Beatriz Almeida', birth: '1998-11-30', gender: 'FEMALE', avatar: patient2 as string, email: 'beatriz.almeida@email.com' },
  joao: { id: 'patient-joao', name: 'João Pereira', birth: '1968-02-09', gender: 'MALE', avatar: patient4 as string, email: 'joao.pereira@email.com' },
};

type PatientSeed = (typeof patients)[keyof typeof patients];

const patientDetails = (p: PatientSeed) => ({
  id: p.id,
  user: { id: `user-${p.id}`, email: p.email, name: p.name },
  full_name: p.name,
  birth_date: p.birth,
  document: '12345678909',
  gender: p.gender,
  avatar_url: p.avatar,
  contacts: [],
  created_at: '2026-02-01T10:00:00-03:00',
  updated_at: '2026-02-01T10:00:00-03:00',
});

const submittedAnamnese = helenaAnamnese;

const consultation = (id: string, p: PatientSeed, date: string, status: string, extra: Record<string, unknown> = {}) => ({
  id,
  patient: p.id,
  patient_name: p.name,
  patient_avatar_url: p.avatar,
  doctor_name: 'Dra. Camila Rocha',
  specialty_name: 'Clínica geral',
  selected_specialty_name: 'Clínica geral',
  consultation_date: date,
  scheduled_end: new Date(new Date(date).getTime() + 30 * MIN).toISOString(),
  consultation_type: 'online',
  consultation_channel: 'online_room',
  status,
  created_at: dayAgo(5),
  updated_at: dayAgo(1),
  price: '180.00',
  patientDetails: patientDetails(p),
  ...extra,
});

export const doctorConsultations = [
  consultation('cons-1', patients.rafael, at(-210), 'completed', { duration_seconds: 1620, medical_record: 'mr-1' }),
  consultation('cons-2', patients.marcos, at(-130), 'completed', { duration_seconds: 1500 }),
  consultation('cons-3', patients.helena, at(25), 'scheduled', { anamnese: submittedAnamnese }),
  consultation('cons-4', patients.ana, at(85), 'scheduled', { anamnese: submittedAnamnese, is_reconsulta: true }),
  consultation('cons-5', patients.beatriz, at(150), 'scheduled'),
  consultation('cons-6', patients.joao, at(215), 'scheduled', { anamnese: submittedAnamnese }),
  consultation('cons-7', patients.helena, dayAhead(1, 9), 'scheduled'),
  consultation('cons-8', patients.ana, dayAhead(2, 14), 'scheduled'),
  consultation('cons-9', patients.marcos, dayAgo(2, 15), 'completed'),
  consultation('cons-10', patients.beatriz, dayAgo(3, 11), 'completed'),
  consultation('cons-11', patients.joao, dayAgo(4, 16), 'cancelled'),
];

const page = <T,>(results: T[]) => ({ links: { next: null, previous: null }, total: results.length, page: 1, page_size: 100, total_pages: 1, results });

export const clinicalPatients = Object.values(patients).map((p, index) => ({
  id: p.id,
  full_name: p.name,
  email: p.email,
  avatar_url: p.avatar,
  birth_date: p.birth,
  gender: p.gender,
  contacts: [],
  is_test_patient: false,
  has_history_access: true,
  history_access: { scope: 'all', ficha: true, exams: true, consultations: true, everything: true },
  consultations_count: 6 - index,
  last_consultation_at: dayAgo(index + 1),
  next_consultation_at: index < 3 ? dayAhead(index + 1) : null,
}));

const docItem = (id: string, type: string, display: string, patient: { id: string; name: string }, created: string, extra: Record<string, unknown> = {}) => ({
  id,
  document_type: type,
  document_type_display: display,
  kind: null,
  document_id: `${id}-doc`,
  created_at: created,
  updated_at: created,
  consultation_id: 'cons-1',
  medical_record_id: 'mr-1',
  record_number: null,
  doctor_id: doctorProfileId,
  doctor_name: 'Dra. Camila Rocha',
  patient_id: patient.id,
  patient_name: patient.name,
  metadata: {},
  renewal_id: null,
  renewable: false,
  module_name: null,
  module_document: null,
  ...extra,
});

export const documentsHistory = [
  docItem('doc-1', 'medication_prescription', 'Receita', patients.rafael, at(-190)),
  docItem('doc-2', 'medical_certificate', 'Atestado', patients.marcos, at(-110)),
  docItem('doc-3', 'medical_test_request', 'Pedido de exame', patients.beatriz, dayAgo(1, 16)),
  docItem('doc-4', 'medication_prescription', 'Receita', patients.helena, dayAgo(1, 11)),
  docItem('doc-5', 'medical_report', 'Laudo', patients.joao, dayAgo(3, 15)),
  docItem('doc-6', 'medical_record', 'Prontuário', patients.ana, dayAgo(4, 10), { record_number: '00412' }),
];

export const recordModuleTypes = [
  { code: 'receita', name: 'Receita', document: 'receita', required_blocks: [], icon: null, is_own: false, order: 1, professions: [] },
  { code: 'atestado', name: 'Atestado', document: 'atestado', required_blocks: [], icon: null, is_own: false, order: 2, professions: [] },
  { code: 'pedido_exames', name: 'Pedido de exames', document: 'pedido_exames', required_blocks: [], icon: null, is_own: false, order: 3, professions: [] },
  { code: 'laudo', name: 'Laudo', document: 'laudo', required_blocks: [], icon: null, is_own: false, order: 4, professions: [] },
];

export const homeSummary = {
  daily: Array.from({ length: 14 }, (_, i) => ({ date: dayAgo(13 - i).slice(0, 10), count: [3, 4, 2, 0, 0, 5, 4, 3, 6, 4, 0, 0, 5, 4][i] })),
  attendance: { attended: 46, missed: 3 },
  month: { start: new Date(new Date(rounded).getFullYear(), new Date(rounded).getMonth(), 1).toISOString().slice(0, 10), attended: 18, previous_attended: 41, on_call: 6, reconsultas: 4 },
  payout: { total: '3240.00', previous_total: '7380.00', weeks: ['820.00', '910.00', '1040.00', '470.00'] },
  top_clients: clinicalPatients.slice(0, 4).map((p) => ({ id: p.id, name: p.full_name, birth_date: p.birth_date, avatar_url: p.avatar_url, consultations: p.consultations_count, last_consultation_at: p.last_consultation_at })),
  pending_renewals: 3,
};

export const billingSummary = { available: '1840.00', available_count: 9, locked: '620.00', locked_count: 3, next_release_in_days: 2, in_flight: '780.00' };

const entrada = (id: string, name: string, amount: number, status: string, createdAt: string, extra: Record<string, unknown> = {}) => ({
  id,
  kind: 'consultation',
  title: name,
  amount,
  status,
  statusLabel: status === 'PAID' ? 'Recebida' : status === 'PENDING' ? 'Disponível' : 'Em saque',
  createdAt: new Date(createdAt),
  paidAt: status === 'PAID' ? new Date(createdAt) : null,
  serviceDate: new Date(createdAt),
  billingType: 'PIX',
  releaseInDays: null,
  withdrawable: status === 'PENDING',
  ...extra,
});

export const entradas = [
  entrada('ent-1', 'Rafael Lima', 180, 'PENDING', at(-205)),
  entrada('ent-2', 'Marcos Oliveira', 180, 'PENDING', at(-125)),
  entrada('ent-3', 'Beatriz Almeida', 150, 'PENDING', dayAgo(1)),
  entrada('ent-4', 'Joao Pereira', 180, 'PROCESSING', dayAgo(2)),
  entrada('ent-5', 'Helena Souza', 180, 'PAID', dayAgo(3)),
  entrada('ent-6', 'Ana Souza', 120, 'PAID', dayAgo(4)),
];

export const saques = [
  { id: 'saq-1', amount: 780, status: 'PROCESSING', createdAt: new Date(dayAgo(1)), paidAt: null, failReason: null, items: [] },
  { id: 'saq-2', amount: 1450, status: 'PAID', createdAt: new Date(dayAgo(9)), paidAt: new Date(dayAgo(8)), failReason: null, items: [] },
];

const icpCertificate = { id: 'icp-1', type: 'A1', issued_at: dayAgo(120), expires_at: dayAhead(245), is_valid: true, days_to_expire: 245, last_used_at: dayAgo(1), fingerprint: 'AB12', created_at: dayAgo(120), updated_at: dayAgo(1) };

const bankAccount = { id: 'bank-1', partner: doctorProfileId, account_type: 'bank', account_type_display: 'Conta bancária', bank_account_type: 'checking_account', bank_account_type_display: 'Conta corrente', asaas_bank_account_type: 'CONTA_CORRENTE', bank_name: 'Nubank', bank_code: '260', agency_number: '0001', account_number: '1234567', account_digit: '8', cpfCnpj: '12345678909', owner_name: 'Camila Rocha', accepts_pix: true, pix_key_choice: 'cpf', pix_key_choice_display: 'CPF', pix_key: '12345678909', created_at: dayAgo(100), updated_at: dayAgo(100) };

export const doctorQueries: { key: unknown[]; data: unknown }[] = [
  { key: ['userProfile'], data: doctorUser },
  { key: ['/notifications/unread-count/'], data: { count: 3 } },
  { key: ['doctor-consultations', doctorProfileId, 'range'], data: page(doctorConsultations) },
  { key: ['/financial/doctor-billing/summary/'], data: billingSummary },
  { key: ['/medical-tools/home-summary/'], data: homeSummary },
  { key: ['/partners/me/home-shortcuts/'], data: { codes: ['receita', 'atestado', 'pedido_exames', 'laudo'], is_custom: false } },
  { key: ['clinical-patients'], data: page(clinicalPatients) },
  { key: ['/consultations/record-module-types/'], data: recordModuleTypes },
  { key: ['/consultations/consultations/documents-history/'], data: page(documentsHistory) },
  { key: ['billing', 'entradas', { status: 'PENDING' }], data: entradas.filter((e) => e.status === 'PENDING') },
  { key: ['billing', 'entradas'], data: entradas },
  { key: ['billing', 'saques'], data: saques },
  { key: ['icp-certificates'], data: [icpCertificate] },
  { key: ['bank-accounts'], data: [bankAccount] },
];

const queuePatient = (id: string, name: string, position: number, status: string, waitingMinutes: number | null, extra: Record<string, unknown> = {}) => ({
  id,
  status,
  consultationId: null,
  paymentId: `pay-${id}`,
  position,
  hasAnamnese: status !== 'pending_anamnesis',
  anamnese: null,
  consultationChannel: 'online_room',
  waitingSince: waitingMinutes === null ? null : at(-waitingMinutes),
  patient: { id: `client-${id}`, name, email: `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '.')}@email.com` },
  ...extra,
});

export const shiftQueue = [
  queuePatient('q-1', 'Helena Souza', 1, 'waiting', 6),
  queuePatient('q-2', 'Rafael Lima', 2, 'waiting', 3),
  queuePatient('q-3', 'Beatriz Almeida', 3, 'pending_anamnesis', null),
];

export const shiftLive = {
  connectionStatus: 'connected',
  shiftActive: true,
  shiftStartedAt: at(-47),
  shiftExpiresAt: at(60 * 11),
  queue: shiftQueue,
  consultationsFinished: 2,
};

const aiConversations = [
  { id: 'conv-d1', conversation_type: 'free_chat', skill_id: '', lead_company: null, consultation_id: null, medical_record_id: null, title: 'Interações de losartana com anti-inflamatórios', patient: null, last_message_at: at(-35), is_favorite: true, expires_at: null, created_at: at(-40), updated_at: at(-35) },
  { id: 'conv-d2', conversation_type: 'free_chat', skill_id: '', lead_company: null, consultation_id: 'cons-2', medical_record_id: null, title: 'Resumo do histórico de Marcos Oliveira', patient: { id: 'patient-marcos', name: 'Marcos Oliveira' }, last_message_at: at(-140), is_favorite: false, expires_at: null, created_at: at(-150), updated_at: at(-140) },
  { id: 'conv-d3', conversation_type: 'free_chat', skill_id: '', lead_company: null, consultation_id: null, medical_record_id: null, title: 'Conduta em cefaleia tensional recorrente', patient: { id: 'patient-helena', name: 'Helena Souza' }, last_message_at: dayAgo(1, 17), is_favorite: false, expires_at: null, created_at: dayAgo(1, 17), updated_at: dayAgo(1, 17) },
  { id: 'conv-d4', conversation_type: 'free_chat', skill_id: '', lead_company: null, consultation_id: null, medical_record_id: null, title: 'Rascunho de atestado para Beatriz', patient: { id: 'patient-beatriz', name: 'Beatriz Almeida' }, last_message_at: dayAgo(3, 9), is_favorite: false, expires_at: null, created_at: dayAgo(3, 9), updated_at: dayAgo(3, 9) },
];

const renewalOf = (id: string, p: PatientSeed, status: string, created: string, medication: string, dosage: string, note: string) => ({
  id,
  status,
  source_prescription: `rx-${id}`,
  consultation: { id: 'cons-9', consultation_date: dayAgo(40) },
  doctor: { id: doctorProfileId, name: 'Dra. Camila Rocha', photo: null },
  patient: { id: p.id, name: p.name, photo: p.avatar },
  prescription_type: 'simple',
  class_label: 'Receita simples',
  items: [{ medication, title: medication, dosage, treatment_duration: '90 dias', quantity: '1 caixa' }],
  price: '39.90',
  patient_note: note,
  billing_type: 'PIX',
  refund_status: 'none',
  cancellation_origin: '',
  rejection_reason: '',
  created_at: created,
  paid_at: created,
  expires_at: dayAhead(1),
  approved_at: null,
  rejected_at: null,
  issued_at: null,
  cancelled_at: null,
  prescriptions: [],
});

const renewals = [
  renewalOf('ren-1', patients.marcos, 'pending', at(-95), 'Losartana 50 mg', '1 comprimido pela manhã', 'Continuo com a pressão controlada, só preciso renovar.'),
  renewalOf('ren-2', patients.helena, 'pending', at(-300), 'Levotiroxina 75 mcg', '1 comprimido em jejum', 'Sem mudanças desde a última consulta.'),
  renewalOf('ren-3', patients.joao, 'pending', dayAgo(1, 18), 'Metformina 850 mg', '1 comprimido após o almoço e o jantar', ''),
];

const shiftSummary = {
  shift_id: 'shift-1',
  started_at: at(-290),
  ended_at: at(-20),
  duration_seconds: 270 * 60,
  consultations_finished: 7,
  estimated_earnings: '630.00',
  patients: [
    { consultation_id: 'c-a', patient_first_name: 'Helena', finished_at: at(-40), channel: 'online_room' },
    { consultation_id: 'c-b', patient_first_name: 'Rafael', finished_at: at(-75), channel: 'online_room' },
    { consultation_id: 'c-c', patient_first_name: 'Beatriz', finished_at: at(-120), channel: 'chat_only' },
    { consultation_id: 'c-d', patient_first_name: 'Marcos', finished_at: at(-170), channel: 'online_room' },
  ],
};

const historyItem = (id: string, date: string, doctorName: string, specialtyName: string, mine: boolean, diagnoses: string[], documents: string[]) => ({
  id,
  consultation: id,
  record: `rec-${id}`,
  record_number: `00${id.slice(-3)}`,
  date,
  doctor: mine ? doctorProfileId : 'doc-other',
  doctor_name: doctorName,
  specialty: specialtyName,
  consultation_status: 'completed',
  record_status: 'completed',
  document_id: `doc-${id}`,
  has_evolution: true,
  mine,
  readable: true,
  reason: null,
  diagnoses,
  documents,
});

const historyItems = [
  historyItem('hist-101', dayAgo(1, 10), 'Dra. Camila Rocha', 'Clínica geral', true, ['R51 Cefaleia'], ['Receita', 'Atestado']),
  historyItem('hist-102', dayAgo(45, 15), 'Dr. Rafael Menezes', 'Cardiologia', false, ['I10 Hipertensão essencial'], ['Pedido de exames']),
  historyItem('hist-103', dayAgo(120, 9), 'Dra. Mariana Costa', 'Dermatologia', false, ['L20 Dermatite atópica'], ['Receita']),
];

const consultationRecords = Object.fromEntries(doctorConsultations.map((c) => [c.id, c]));

const record = {
  id: 'mr-1',
  consultation: 'cons-1',
  consultation_info: { id: 'cons-1', consultation_date: at(-210), patient_name: 'Rafael Lima', doctor_name: 'Dra. Camila Rocha' },
  record_number: '00418',
  status: 'completed',
  status_display: 'Finalizado',
  consent_term_accepted: true,
  final_observations: 'Paciente orientado quanto a hidratação e retorno em 15 dias.',
  finished_at: at(-185),
  consultation_time: '00:27:00',
  consultation_time_display: '27 min',
  medication_prescriptions: [],
  medical_report: null,
  medical_certificate: null,
  physical_exams: null,
  diagnoses: [],
  patient_info: null,
  doctor_info: null,
  document_id: 'doc-record-1',
  created_at: at(-210),
  updated_at: at(-185),
};

export const doctorExtraQueries: { key: unknown[]; data: unknown }[] = [
  ...doctorConsultations.map((c) => ({ key: ['consultation', c.id], data: consultationRecords[c.id] })),
  ...Object.values(patients).map((p) => ({ key: ['client', p.id], data: patientDetails(p) })),
  { key: ['/consultations/anamnese-responses/'], data: { count: 1, next: null, previous: null, results: [{ ...submittedAnamnese, consultation: 'cons-3', patient_queue: null }] } },
  { key: ['/consultations/patients/patient-helena/history/'], data: historyItems },
  { key: ['/consultations/medical-records/mr-1/modules/'], data: [] },
  { key: ['medical-record', 'mr-1'], data: record },
  { key: ['medical-record', 'by-consultation', 'cons-1'], data: record },
  { key: ['/ai/conversations/'], data: page(aiConversations) },
  { key: ['/prescription-renewals/doctor/'], data: page(renewals) },
  { key: ['/consultations/on-call-shifts/shift-1/summary/'], data: shiftSummary },
  { key: ['/consultations/on-call-shifts/latest-summary/'], data: shiftSummary },
  { key: ['/medical-tools/clinical-patients/patient-helena/'], data: clinicalPatients[0] },
  { key: ['/consultations/consultations/stats/'], data: { total: 1, completed: 0, online: 0, in_person: 0, on_call: 0, by_status: [], monthly: [] } },
  { key: ['/consultations/consultations/'], data: page(doctorConsultations.filter((c) => c.patient === 'patient-helena' && c.status === 'scheduled')) },
];

doctorQueries.push(...doctorExtraQueries);

const t0 = at(-12);
export const doctorAiMessages = [
  { id: 'dm-1', role: 'user', content: 'Quais as interações de losartana com anti-inflamatórios? Tenho um paciente hipertenso com dor lombar.', model_name: null, character_count: 98, created_at: t0, cards: [] },
  {
    id: 'dm-2',
    role: 'assistant',
    content:
      'AINEs como ibuprofeno e diclofenaco **reduzem o efeito anti-hipertensivo** da losartana e aumentam o risco de lesão renal aguda, principalmente em idosos e desidratados.\n\n**Conduta sugerida:**\n- Preferir paracetamol ou dipirona para a dor lombar.\n- Se o AINE for necessário, usar o menor tempo possível e monitorar creatinina e PA.\n- Orientar hidratação adequada.',
    model_name: 'viva',
    character_count: 420,
    created_at: t0,
    cards: [],
  },
];
