import patient1 from '@screens/../assets/people/patients/01.png';
import patient2 from '@screens/../assets/people/patients/02.png';
import patient3 from '@screens/../assets/people/patients/03.png';
import patient4 from '@screens/../assets/people/patients/04.png';
import patient5 from '@screens/../assets/people/patients/05.png';
import anaPhoto from '@screens/../assets/people/ana.jpg';
import { doctorWebBase } from '@screens/fixtures/doctor-web';

const page = <T,>(results: T[]) => ({ links: { next: null, previous: null }, total: results.length, page: 1, page_size: 20, total_pages: 1, results });
const d = (iso: string) => `${iso}-03:00`;
const phone = (value: string) => [{ id: `c-${value}`, created_at: d('2026-02-01T10:00:00'), updated_at: d('2026-02-01T10:00:00'), value, principal: true }];
const all = { scope: 'doctor', ficha: true, exams: true, consultations: true, everything: true };
const partial = { scope: 'consultation', ficha: true, exams: false, consultations: false, everything: false };
const none = { scope: null, ficha: false, exams: false, consultations: false, everything: false };

type Seed = { id: string; name: string; email: string; birth: string; gender: 'MALE' | 'FEMALE'; avatar: string | null; phone: string; count: number; last: string; next: string | null; access: typeof all };

const seeds: Seed[] = [
  { id: 'patient-helena', name: 'Helena Souza', email: 'helena.souza@email.com', birth: '1989-04-12', gender: 'FEMALE', avatar: null, phone: '11987654321', count: 7, last: '2026-11-24T15:00:00', next: '2026-11-27T09:00:00', access: all },
  { id: 'patient-marcos', name: 'Marcos Oliveira', email: 'marcos.oliveira@email.com', birth: '1975-06-18', gender: 'MALE', avatar: patient3, phone: '11976543210', count: 12, last: '2026-11-24T15:00:00', next: '2026-12-02T14:30:00', access: all },
  { id: 'patient-beatriz', name: 'Beatriz Almeida', email: 'beatriz.almeida@email.com', birth: '1998-11-30', gender: 'FEMALE', avatar: patient2, phone: '21998877665', count: 3, last: '2026-11-23T11:00:00', next: null, access: all },
  { id: 'patient-rafael', name: 'Rafael Lima', email: 'rafael.lima@email.com', birth: '1984-01-27', gender: 'MALE', avatar: patient1, phone: '11965432109', count: 5, last: '2026-11-20T16:00:00', next: '2026-12-04T10:00:00', access: partial as never },
  { id: 'patient-ana', name: 'Ana Souza', email: 'ana.souza@email.com', birth: '1992-09-03', gender: 'FEMALE', avatar: anaPhoto, phone: '11954321098', count: 4, last: '2026-11-19T10:00:00', next: '2026-11-28T14:00:00', access: all },
  { id: 'patient-joao', name: 'João Pereira', email: 'joao.pereira@email.com', birth: '1968-02-09', gender: 'MALE', avatar: patient4, phone: '19943210987', count: 9, last: '2026-11-17T16:00:00', next: null, access: all },
  { id: 'patient-camila', name: 'Camila Ferreira', email: 'camila.ferreira@email.com', birth: '1995-07-22', gender: 'FEMALE', avatar: patient5, phone: '11932109876', count: 2, last: '2026-11-12T09:00:00', next: '2026-12-09T11:00:00', access: all },
  { id: 'patient-carlos', name: 'Carlos Eduardo Nunes', email: 'carlos.nunes@email.com', birth: '1959-12-05', gender: 'MALE', avatar: null, phone: '11921098765', count: 14, last: '2026-11-10T08:30:00', next: null, access: all },
  { id: 'patient-luiza', name: 'Luíza Martins', email: 'luiza.martins@email.com', birth: '2001-03-14', gender: 'FEMALE', avatar: null, phone: '31910987654', count: 1, last: '2026-11-05T17:00:00', next: null, access: none as never },
  { id: 'patient-paulo', name: 'Paulo Henrique Duarte', email: 'paulo.duarte@email.com', birth: '1980-10-01', gender: 'MALE', avatar: null, phone: '11909876543', count: 6, last: '2026-10-29T14:00:00', next: '2026-12-15T16:00:00', access: all },
  { id: 'patient-fernanda', name: 'Fernanda Costa', email: 'fernanda.costa@email.com', birth: '1987-05-26', gender: 'FEMALE', avatar: null, phone: '11998765432', count: 3, last: '2026-10-21T10:30:00', next: null, access: all },
  { id: 'patient-renato', name: 'Renato Barbosa', email: 'renato.barbosa@email.com', birth: '1972-08-19', gender: 'MALE', avatar: null, phone: '41987651234', count: 8, last: '2026-10-14T15:30:00', next: null, access: all },
];

export const patientList = seeds.map((s) => ({
  id: s.id,
  full_name: s.name,
  email: s.email,
  avatar_url: s.avatar,
  birth_date: s.birth,
  gender: s.gender,
  contacts: phone(s.phone),
  is_test_patient: false,
  has_history_access: s.access.ficha,
  history_access: s.access,
  consultations_count: s.count,
  last_consultation_at: d(s.last),
  next_consultation_at: s.next ? d(s.next) : null,
}));

export const doctorWebPatientsQueries: { key: unknown[]; data: unknown }[] = [
  ...doctorWebBase,
  { key: ['/medical-tools/clinical-patients/'], data: page(patientList) },
];

const helenaList = patientList[0];
const pageOf = <T,>(results: T[], size = 10) => ({ links: { next: null, previous: null }, total: results.length, page: 1, page_size: size, total_pages: 1, results });

const reasonAnamnese = (text: string) => ({
  id: `an-${text.length}`,
  sections: [{ id: 's1', title: 'Motivo', questions: [{ id: 'motivo', variable: 'motivo', label: 'Qual o motivo da consulta?', kind: 'short_text', required: true }] }],
  answers: { motivo: text },
});

const visit = (id: string, date: string, reason: string, extra: Record<string, unknown> = {}) => ({
  id,
  patient: helenaList.id,
  patient_name: 'Helena Souza',
  patient_avatar_url: null,
  doctor: 'profile-camila',
  doctor_name: 'Dra. Camila Rocha',
  specialty_name: 'Clínica geral',
  selected_specialty_name: 'Clínica geral',
  consultation_date: d(date),
  scheduled_end: d(date.replace(/T(\d\d):(\d\d)/, (_, h, m) => `T${h}:${String(Number(m) + 30).padStart(2, '0')}`)),
  consultation_type: 'online',
  consultation_channel: 'online_room',
  status: 'completed',
  no_show_side: null,
  is_test_patient: false,
  is_reconsulta: false,
  source: 'scheduled',
  price: '180.00',
  status_payement: true,
  anamnese: reasonAnamnese(reason),
  created_at: d('2026-01-10T10:00:00'),
  updated_at: d(date),
  ...extra,
});

export const helenaHistory = [
  visit('h-7', '2026-11-24T15:00:00', 'Renovação de levotiroxina', { is_reconsulta: true }),
  visit('h-6', '2026-10-27T09:30:00', 'Dor de cabeça frequente'),
  visit('h-5', '2026-09-15T16:00:00', 'Exames de tireoide', { is_reconsulta: true }),
  visit('h-4', '2026-08-18T10:00:00', 'Cansaço e queda de cabelo', { price: '180.00' }),
  visit('h-3', '2026-07-21T11:30:00', 'Retorno: ajuste de dose', { is_reconsulta: true, no_show_side: 'patient', status: 'completed' }),
  visit('h-2', '2026-05-12T14:00:00', 'Check-up anual'),
  visit('h-1', '2026-03-03T09:00:00', 'Hipotireoidismo: 1ª consulta'),
  visit('h-0', '2026-02-10T17:00:00', 'Dor de garganta e febre', { status: 'cancelled' }),
];

const upcoming = [visit('h-next', '2026-11-27T09:00:00', 'Retorno: resultado de exames', { status: 'scheduled', is_reconsulta: true, price: '120.00' })];

const docItem = (id: string, type: string, display: string, created: string, doctor: [string, string] = ['profile-camila', 'Dra. Camila Rocha']) => ({
  id,
  document_type: type,
  document_type_display: display,
  kind: null,
  document_id: `${id}-doc`,
  created_at: d(created),
  updated_at: d(created),
  consultation_id: 'h-7',
  medical_record_id: null,
  record_number: null,
  doctor_id: doctor[0],
  doctor_name: doctor[1],
  patient_id: helenaList.id,
  patient_name: 'Helena Souza',
  metadata: {},
  renewal_id: null,
  renewable: false,
  module_name: null,
  module_document: null,
});

export const helenaDocuments = [
  docItem('d-1', 'medication_prescription', 'Receita', '2026-11-24T15:32:00'),
  docItem('d-2', 'medical_test_request', 'Pedido de exame', '2026-11-24T15:30:00'),
  docItem('d-3', 'medical_certificate', 'Atestado', '2026-10-27T10:05:00'),
  docItem('d-4', 'medication_prescription', 'Receita', '2026-10-27T10:02:00'),
  docItem('d-5', 'medical_test_request', 'Pedido de exame', '2026-09-15T16:28:00'),
  docItem('d-6', 'medication_prescription', 'Receita', '2026-08-18T10:40:00'),
  docItem('d-7', 'medical_report', 'Laudo', '2026-05-12T14:45:00', ['profile-other', 'Rodrigo Menezes']),
];

const problem = (id: string, name: string) => ({ id, option: id, option_detail: { id, name, slug: id }, custom_name: '', created_at: d('2026-03-03T09:00:00'), updated_at: d('2026-03-03T09:00:00') });

export const helenaProfile = {
  id: 'hp-helena',
  client: helenaList.id,
  client_name: 'Helena Souza',
  weight: '64.50',
  height: '1.66',
  average_blood_pressure: '118/76',
  uses_continuous_medication: true,
  continuous_medication_details: 'Levotiroxina 75 mcg em jejum',
  is_smoker: false,
  smoker_details: '',
  has_high_blood_pressure: false,
  high_blood_pressure_details: '',
  is_diabetic: false,
  diabetic_details: '',
  has_allergic_history: true,
  allergic_history_details: 'Penicilina (urticária)',
  uses_or_used_drugs: false,
  drugs_details: '',
  current_step: 5,
  is_completed: true,
  completed_at: d('2026-03-02T20:10:00'),
  sections: [],
  progress_percentage: 100,
  health_problems: [problem('hipotireoidismo', 'Hipotireoidismo'), problem('cefaleia', 'Cefaleia tensional'), problem('rinite', 'Rinite alérgica')],
  documents: [],
  requested_exam_history: [],
  created_at: d('2026-03-02T20:00:00'),
  updated_at: d('2026-11-24T15:40:00'),
};

const exam = (id: string, title: string, date: string, type: string, size: number) => ({
  id,
  profile: 'hp-helena',
  medical_test_request: null,
  title,
  document_date: date,
  source: 'patient',
  original_filename: `${id}.pdf`,
  file_type: type,
  file_type_display: type === 'pdf' ? 'PDF' : 'Imagem',
  file_size: size,
  bucket: 'b',
  object_key: id,
  url: null,
  created_at: d(`${date}T12:00:00`),
  updated_at: d(`${date}T12:00:00`),
});

export const helenaExams = [
  exam('ex-1', 'TSH e T4 livre', '2026-11-18', 'pdf', 214_000),
  exam('ex-2', 'Hemograma completo', '2026-11-18', 'pdf', 188_000),
  exam('ex-3', 'Vitamina D e ferritina', '2026-09-10', 'pdf', 162_000),
  exam('ex-4', 'Ultrassom de tireoide', '2026-05-09', 'pdf', 940_000),
];

const tracked = (id: string, field: string, label: string, unit: string, value: string, at: string) => ({
  id,
  patient: helenaList.id,
  field,
  field_key: field,
  field_label: label,
  unit,
  value,
  scale_max: null,
  medical_record: null,
  consultation: null,
  anamnese_response: null,
  recorded_at: d(at),
  recorded_by: 'profile-camila',
});

export const helenaTracked = [
  tracked('t-1', 'weight', 'Peso', 'kg', '64,5', '2026-11-24T15:10:00'),
  tracked('t-2', 'weight', 'Peso', 'kg', '66,2', '2026-10-27T09:40:00'),
  tracked('t-3', 'weight', 'Peso', 'kg', '67,0', '2026-08-18T10:10:00'),
  tracked('t-4', 'pressure', 'Pressão arterial', 'mmHg', '118/76', '2026-11-24T15:12:00'),
  tracked('t-5', 'pressure', 'Pressão arterial', 'mmHg', '122/80', '2026-10-27T09:42:00'),
  tracked('t-6', 'tsh', 'TSH', 'mUI/L', '2,8', '2026-11-18T08:00:00'),
  tracked('t-7', 'tsh', 'TSH', 'mUI/L', '4,6', '2026-09-10T08:00:00'),
  tracked('t-8', 'glucose', 'Glicemia em jejum', 'mg/dL', '88', '2026-11-18T08:00:00'),
];

const doc = 'profile-camila';
const stats = (total: number) => ({ total, completed: total, online: total, in_person: 0, on_call: 0, by_status: [], monthly: [] });

export const doctorWebPatientQueries: { key: unknown[]; data: unknown }[] = [
  { key: ['/medical-tools/clinical-patients/patient-helena/'], data: helenaList },
  { key: ['/consultations/consultations/', { patient: helenaList.id, doctor: doc, status_in: ['scheduled', 'waiting', 'in_progress'], date_from: '2026-11-26', ordering: 'consultation_date', page_size: 5 }], data: pageOf(upcoming, 5) },
  { key: ['/consultations/consultations/stats/', { patient: helenaList.id, doctor: doc, status_in: ['completed', 'cancelled'], no_show: true }], data: stats(1) },
  { key: ['/consultations/consultations/stats/', { patient: helenaList.id, doctor: doc, status: 'cancelled', no_show: false }], data: stats(1) },
  { key: ['/consultations/consultations/', { date_to: '2026-11-26', ordering: '-consultation_date', status_in: ['completed', 'cancelled'], patient: helenaList.id, doctor: doc, page: 1, page_size: 10 }], data: pageOf(helenaHistory) },
  { key: ['/patient-profile/health-profiles/', { client: helenaList.id, page_size: 1 }], data: pageOf([helenaProfile], 1) },
  { key: ['/patient-profile/health-profile-documents/', { profile__client: helenaList.id, page_size: 100 }], data: pageOf(helenaExams, 100) },
  { key: ['/consultations/tracked-field-values/', { patient: helenaList.id, page_size: 100 }], data: pageOf(helenaTracked, 100) },
  { key: ['/consultations/consultations/documents-history/', { patient_id: helenaList.id, page_size: 50 }], data: pageOf(helenaDocuments, 50) },
  { key: ['/patient-profile/access-requests/'], data: pageOf([], 1) },
  ...doctorWebBase,
];
export { upcoming as helenaUpcoming };

const T = (v: string) => ({ type: 'text', text: v });
const para = (v: string, id: string) => ({ type: 'paragraph', attrs: { id }, content: v ? [T(v)] : [] });
const heading = (v: string, id: string) => ({ type: 'heading', attrs: { id, level: 3 }, content: [T(v)] });
const docOf = (...content: unknown[]) => ({ type: 'doc', content });
const ts = d('2026-11-26T09:20:00');

const levo = {
  id: 'drug-levotiroxina',
  external_id: 'drug-levotiroxina',
  title: 'Levotiroxina sódica 75 mcg',
  description: 'Levotiroxina sódica 75 mcg',
  manufacturer: 'Merck',
  ownership: 'Referência',
  drug_type: 'MEDICAMENTO',
  recipe_type: 'WHITE',
  stripe: '',
  price: null,
  eans: [],
  source_query: '',
  collected_at: ts,
  posologies: [],
  presentation: 'Comprimido, caixa com 30',
  measurement_unit: 'comprimido',
  measurement_unit_plural: 'comprimidos',
  is_injectable: false,
  has_leaflet: true,
  created_at: ts,
  updated_at: ts,
};

const rxItems = [
  { id: 'rxi-levo', prescription: 'rx-rec', medication: levo.id, medication_details: levo, dosage: '1 comprimido em jejum, 30 minutos antes do café da manhã', treatment_duration: 'Uso contínuo', quantity: '3 caixas', quantity_value: 3, measurement_unit: 'caixa', other_orientations: 'Não tomar junto com cálcio ou ferro.', created_at: ts, updated_at: ts },
];

const reqExams = [
  { id: 'rex-1', code: '40316521', term: 'TSH', created_at: ts, updated_at: ts },
  { id: 'rex-2', code: '40316084', term: 'T4 livre', created_at: ts, updated_at: ts },
  { id: 'rex-3', code: '40302040', term: 'Colesterol total e frações', created_at: ts, updated_at: ts },
  { id: 'rex-4', code: '40301630', term: 'Glicemia de jejum', created_at: ts, updated_at: ts },
];

const evolucao = docOf(
  heading('Subjetivo', 'r-hs'),
  para('Paciente em seguimento de hipotireoidismo, sem queixas novas. Refere melhora do cansaço e da queda de cabelo desde o ajuste de dose. Sem palpitações, sem insônia. Cefaleia tensional espaçada, 1 episódio no último mês. Adesão regular à levotiroxina em jejum.', 'r-ps'),
  heading('Objetivo', 'r-ho'),
  para('Exames de 18/11: TSH 2,8 mUI/L (anterior 4,6), T4 livre 1,2 ng/dL, hemograma sem alterações, glicemia de jejum 88 mg/dL. Peso 64,5 kg (-1,7 kg em 30 dias). PA 118/76 mmHg.', 'r-po'),
  heading('Avaliação', 'r-ha'),
  para('Hipotireoidismo compensado com levotiroxina 75 mcg. Cefaleia tensional em controle.', 'r-pa'),
  { type: 'diagnosis', attrs: { id: 'r-dx1', diagnosis_id: 'rdx-1', code: { revision: 'cid10', code_id: 'cid-e039', code: 'E03.9', description: 'Hipotireoidismo não especificado' } } },
  { type: 'diagnosis', attrs: { id: 'r-dx2', diagnosis_id: 'rdx-2', code: { revision: 'cid10', code_id: 'cid-g442', code: 'G44.2', description: 'Cefaleia tensional' } } },
  heading('Plano', 'r-hp'),
  para('Manter levotiroxina 75 mcg em jejum. Renovar receita por 90 dias. Repetir TSH, T4 livre, perfil lipídico e glicemia em 6 meses. Orientado sobre sono e hidratação. Retorno em 3 meses ou antes se sintomas.', 'r-pp'),
);

const receita = docOf({ type: 'medication', attrs: { id: 'r-m1', prescription_item_id: 'rxi-levo', prescription_class: null, item: null } }, para('Tomar sempre no mesmo horário, com água.', 'r-pr'));
const exames = docOf(...reqExams.map((e, i) => ({ type: 'exam', attrs: { id: `r-e${i}`, procedure_id: e.id } })));

const moduleType = (code: string, name: string, document: string, icon: string) => ({ code, name, document, required_blocks: [], icon, is_own: false });
const entryBase = { section: null, slots: [], behavior: {}, locked_nodes: [], documents: [], document_classes: [], created_at: ts, updated_at: d('2026-11-26T09:42:00') };

const entries = [
  { ...entryBase, id: 'rme-evolucao', title: 'Evolução clínica', type: moduleType('evolucao', 'Evolução', 'nenhum', 'stethoscope'), content: evolucao, status: 'filled', signable: false, document_id: null, order: 0 },
  { ...entryBase, id: 'rme-receita', title: 'Receita', type: moduleType('receita', 'Receita', 'receita', 'document'), content: receita, status: 'filled', signable: true, document_id: null, order: 1, document_classes: [{ code: 'simples', name: 'Receita simples', sncr_receita: null }], documents: [{ prescription_class: 'simples', name: 'Receita simples' }] },
  { ...entryBase, id: 'rme-exames', title: 'Pedido de exames', type: moduleType('exames', 'Pedido de exames', 'pedido_exames', 'flask'), content: exames, status: 'filled', signable: true, document_id: null, order: 2 },
];

const recordModel = {
  id: 'model-clinica',
  title: 'Consulta clínica',
  owner: null,
  is_viva_mais: true,
  based_on: null,
  default_for: null,
  professions: ['medico'],
  specialties: [],
  sections: entries.map((e, order) => ({ id: `sec-${e.id}`, order, type: e.type, title: e.title, content: e.content, slots: [], behavior: {}, locked_nodes: [], document_classes: e.document_classes })),
  created_at: ts,
  updated_at: ts,
};

export const standaloneRecord = {
  id: 'mr-avulso',
  consultation: null,
  consultation_info: null,
  record_number: '00437',
  is_test_patient: false,
  status: 'in_progress',
  status_display: 'Em andamento',
  consent_term_accepted: true,
  consent_accepted_at: ts,
  final_observations: '',
  template: null,
  template_info: null,
  finished_at: null,
  consultation_time: null,
  consultation_time_display: null,
  medication_prescriptions: [{
    id: 'rx-rec',
    medical_record: 'mr-avulso',
    prescription_type: 'simples',
    prescription_type_details: { id: 'pt-simples', code: 'simples', name: 'Receita simples', description: '', allowed_recipe_types: ['WHITE'], order: 1, active: true, layout: '', created_at: null, updated_at: null, max_items: null, max_days: null, max_ampoules: null, validity_days: 30 },
    sncr: { receita: null, number: null, status: null, missing: false },
    patient_name: 'Helena Souza',
    doctor_name: 'Dra. Camila Rocha',
    specialty_name: 'Clínica geral',
    items: rxItems,
    therapeutic_plan: null,
    document_id: null,
    created_at: ts,
    updated_at: ts,
  }],
  medical_report: null,
  medical_certificate: null,
  physical_exams: { id: 'pe-avulso', requested_exams: reqExams, orientation: '', document_id: null, created_at: ts, updated_at: ts },
  diagnoses: [
    { id: 'rdx-1', role: 'primary', revision: 'cid10', level: null, code: 'E03.9', code_id: 'cid-e039', description: 'Hipotireoidismo não especificado', observation: '', hidden_in_documents: false },
    { id: 'rdx-2', role: 'secondary', revision: 'cid10', level: null, code: 'G44.2', code_id: 'cid-g442', description: 'Cefaleia tensional', observation: '', hidden_in_documents: false },
  ],
  patient_info: { id: 'patient-helena', full_name: 'Helena Souza', document: '12345678909', birth_date: '1989-04-12', gender: 'FEMALE', email: 'helena.souza@email.com' },
  doctor_info: { name: 'Dra. Camila Rocha', crm: 'CRM-SP 123456', register_label: 'CRM-SP 123456', specialties: ['Clínica geral'], email: 'camila.rocha@vivamais.ai' },
  document_only: false,
  partner_specialty: 'clinica-geral',
  patient_release_status: 'unsigned',
  patient_requested_at: null,
  patient_shared_at: null,
  created_at: ts,
  updated_at: d('2026-11-26T09:42:00'),
};

export const doctorWebRecordQueries: { key: unknown[]; data: unknown }[] = [
  { key: ['/consultations/medical-records/mr-avulso/'], data: standaloneRecord },
  { key: ['/consultations/medical-records/mr-avulso/modules/'], data: { model: recordModel, entries, scope: { professions: ['medico'], can_prescribe: true, can_request_exams: true } } },
  ...entries.map((entry) => ({ key: [`/consultations/medical-records/mr-avulso/modules/${entry.id}/`], data: entry })),
  ...reqExams.map((exam) => ({ key: [`/tuss/procedures-health-events/${exam.id}/`], data: exam })),
  { key: ['/consultations/medical-records/mr-avulso/modules/fields/'], data: [] },
  { key: ['/consultations/record-models/', { page_size: 100 }], data: pageOf([recordModel], 100) },
  ...doctorWebBase,
];
