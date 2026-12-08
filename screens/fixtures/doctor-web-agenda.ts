import { credentialingApproved, doctorMe, doctorWebBase } from '@screens/fixtures/doctor-web';
import { doctorProfileId, patients } from '@screens/fixtures/doctor';
import patient5 from '@screens/../assets/people/patients/05.png';

const P = {
  ...patients,
  carla: { id: 'patient-carla', name: 'Carla Menezes', avatar: null as string | null },
  paulo: { id: 'patient-paulo', name: 'Paulo Henrique Dias', avatar: null as string | null },
  luciana: { id: 'patient-luciana', name: 'Luciana Barros', avatar: patient5 as string },
  thiago: { id: 'patient-thiago', name: 'Thiago Nascimento', avatar: null as string | null },
  renata: { id: 'patient-renata', name: 'Renata Figueiredo', avatar: null as string | null },
  gustavo: { id: 'patient-gustavo', name: 'Gustavo Teixeira', avatar: null as string | null },
  fernanda: { id: 'patient-fernanda', name: 'Fernanda Albuquerque', avatar: null as string | null },
  eduardo: { id: 'patient-eduardo', name: 'Eduardo Martins', avatar: null as string | null },
  patricia: { id: 'patient-patricia', name: 'Patrícia Lopes', avatar: null as string | null },
  antonio: { id: 'patient-antonio', name: 'Antônio Carvalho', avatar: null as string | null },
};
type Seed = { id: string; name: string; avatar: string | null };

const iso = (day: number, time: string) => `2026-11-${String(day).padStart(2, '0')}T${time}:00-03:00`;
const plus = (start: string, minutes: number) => new Date(new Date(start).getTime() + minutes * 60_000).toISOString();

const row = (id: string, p: Seed, day: number, time: string, status: 'scheduled' | 'completed', kind: 'online' | 'in_person', minutes = 30, extra: Record<string, unknown> = {}) => {
  const date = iso(day, time);
  return {
    id,
    patient: p.id,
    patient_name: p.name,
    patient_avatar_url: p.avatar,
    is_test_patient: false,
    doctor: doctorProfileId,
    doctor_name: 'Dra. Camila Rocha',
    doctor_crm: '123456',
    doctor_register_label: 'CRM-SP 123456',
    doctor_avatar_url: doctorMe.profile.avatar_url,
    specialty_name: 'Clínica geral',
    consultation_date: date,
    scheduled_end: plus(date, minutes),
    consultation_type: kind,
    consultation_channel: kind === 'online' ? 'online_room' : 'both',
    status,
    no_show_side: null,
    notes: '',
    medical_record: null,
    source: 'scheduled',
    price: '180.00',
    created_at: '2026-11-10T10:00:00-03:00',
    updated_at: '2026-11-20T10:00:00-03:00',
    ...extra,
  };
};

const D = 'completed' as const;
const S = 'scheduled' as const;

export const weekConsultations = [
  row('ag-01', P.rafael, 23, '08:00', D, 'online'),
  row('ag-02', P.carla, 23, '08:30', D, 'online'),
  row('ag-03', P.marcos, 23, '09:30', D, 'online', 45),
  row('ag-04', P.beatriz, 23, '11:00', D, 'online'),
  row('ag-05', P.paulo, 23, '14:00', D, 'in_person'),
  row('ag-06', P.luciana, 23, '15:00', D, 'online'),

  row('ag-08', P.thiago, 24, '08:30', D, 'online'),
  row('ag-09', P.helena, 24, '09:00', D, 'online'),
  row('ag-10', P.renata, 24, '10:30', D, 'in_person', 45),
  row('ag-11', P.gustavo, 24, '14:30', D, 'online'),
  row('ag-12', P.ana, 24, '15:30', D, 'online'),

  row('ag-14', P.eduardo, 25, '08:00', D, 'online'),
  row('ag-15', P.patricia, 25, '09:00', D, 'online'),
  row('ag-16', P.antonio, 25, '10:00', D, 'in_person', 45),
  row('ag-17', P.carla, 25, '11:30', D, 'online'),
  row('ag-18', P.rafael, 25, '14:00', D, 'online'),
  row('ag-19', P.luciana, 25, '15:00', D, 'online'),
  row('ag-20', P.marcos, 25, '16:00', D, 'online'),

  row('ag-21', P.helena, 26, '08:30', D, 'online'),
  row('ag-22', P.beatriz, 26, '09:30', D, 'online'),
  row('ag-23', P.thiago, 26, '10:30', S, 'online'),
  row('ag-24', P.renata, 26, '11:30', S, 'in_person'),
  row('ag-25', P.joao, 26, '14:00', S, 'online', 45),
  row('ag-26', P.paulo, 26, '15:30', S, 'online'),

  row('ag-28', P.gustavo, 27, '08:00', S, 'online'),
  row('ag-29', P.ana, 27, '09:00', S, 'online'),
  row('ag-30', P.eduardo, 27, '10:00', S, 'in_person', 45),
  row('ag-31', P.patricia, 27, '11:00', S, 'online'),
  row('ag-32', P.antonio, 27, '14:30', S, 'online'),
  row('ag-33', P.luciana, 27, '15:30', S, 'online'),

  row('ag-35', P.rafael, 28, '08:30', S, 'in_person'),
  row('ag-36', P.helena, 28, '09:30', S, 'in_person'),
  row('ag-37', P.marcos, 28, '10:30', S, 'in_person'),
];

const blocks = [
  { id: 'blk-1', start: iso(26, '12:00'), end: iso(26, '14:00'), reason: 'Almoço e reunião de equipe', is_all_day: false },
  { id: 'blk-2', start: iso(27, '12:00'), end: iso(27, '14:00'), reason: 'Congresso de clínica médica', is_all_day: false },
  { id: 'blk-3', start: iso(24, '12:00'), end: iso(24, '14:00'), reason: 'Almoço', is_all_day: false },
  { id: 'blk-4', start: iso(25, '12:00'), end: iso(25, '13:30'), reason: 'Almoço', is_all_day: false },
];

const av = (id: string, type: 'online' | 'in_person', weekday: number, start: string, end: string) => ({
  id, type, weekday, start_time: `${start}:00`, end_time: `${end}:00`, created_at: '2026-01-10T10:00:00-03:00', updated_at: '2026-01-10T10:00:00-03:00',
});

export const availabilities = [
  ...[0, 1, 2, 3, 4].map((d) => av(`av-${d}`, 'online', d, '08:00', '18:00')),
  av('av-5', 'in_person', 5, '08:00', '12:00'),
];

const ts = '2026-01-10T10:00:00-03:00';

const specialtyRow = (id: string, name: string, icon: string, price: string, planPrice: string, rqe: string) => ({
  id,
  partner: doctorProfileId,
  specialty: { id: `cat-${id}`, name, description: null, can_prescribe: true, can_issue_certificate: true, can_have_rqe: true, profession: 'doctor', profession_name: 'Médico', council_acronym: 'CRM', icon, allowed_durations: [20, 30, 45, 60] },
  name,
  rqe,
  categories: [],
  has_custom_price: true,
  price,
  plan_price: planPrice,
  vivamais_price: price,
  vivamais_plan_price: planPrice,
  has_negotiated_vivamais_price: false,
  max_duration: '00:30:00',
  created_at: ts,
  updated_at: ts,
});

export const partnerDetail = {
  ...doctorMe.profile,
  id: doctorProfileId,
  type: 'DOCTOR',
  name: 'Camila Rocha',
  corporate_name: null,
  document: '12345678909',
  gender: 'FEMALE',
  birth_date: '1988-03-14',
  medical_register: 'CRM-SP 123456',
  register_label: 'CRM-SP 123456',
  bio: 'Clínica geral há 12 anos, com foco em atenção primária, prevenção e acompanhamento de doenças crônicas como diabetes e hipertensão. Atendo adultos e idosos, com consultas sem pressa e plano de cuidado combinado com você.',
  user: { id: 'user-camila', email: 'camila.rocha@vivamais.com', name: 'Camila Rocha', email_confirmed: true, alternative_email: null, status: 'online', status_description: '', last_seen: null, date_joined: '2025-08-12T10:00:00-03:00' },
  specialties: [
    specialtyRow('ps-camila-clinica', 'Clínica geral', 'clinica-geral', '180.00', '135.00', ''),
    specialtyRow('ps-camila-familia', 'Medicina de família e comunidade', 'clinica-geral', '200.00', '150.00', '48210'),
  ],
  clinic: null,
  contacts: [
    { id: 'ct-1', partner: doctorProfileId, type: 'WHATSAPP', value: '+55 (11) 98765-4321', principal: true, website: null, email: null, created_at: ts, updated_at: ts },
    { id: 'ct-2', partner: doctorProfileId, type: 'CELL', value: '+55 (11) 3456-7890', principal: false, website: null, email: null, created_at: ts, updated_at: ts },
  ],
  addresses: [
    { id: 'ad-1', partner: doctorProfileId, principal: true, street1: 'Rua Oscar Freire, 379, sala 82', street2: null, city: 'São Paulo', state: 'SP', country: 'BR', postal_code: '01426-001', neighborhood: 'Jardins', created_at: ts, updated_at: ts },
  ],
  doctors: null,
  attends_online: true,
  attends_presential: true,
  status: 'APPROVED',
  reason: null,
  availabilities,
  avatar_url: doctorMe.profile.avatar_url,
  wallpaper_url: null,
  gallery: [],
  Instant_booking: true,
  profession: 'doctor',
  diploma: null,
  certificates: [{ id: 'icp-1', type: 'A1', fingerprint: 'AB12', issued_at: '2026-07-01T10:00:00-03:00', expires_at: '2027-07-01T10:00:00-03:00', is_valid: true, days_to_expire: 215, last_used_at: '2026-11-25T16:00:00-03:00', created_at: '2026-07-01T10:00:00-03:00' }],
  average_rating: 4.9,
  rating_count: 214,
  benefits_services: [],
  years_of_experience: 12,
  accepts_on_call: true,
  on_call_mode: 'own_shift',
  accepts_prescription_renewal: true,
  prescription_renewal_price: '39.90',
  prescription_renewal_available: true,
  accepts_chat_scheduling: true,
  video_duration_minutes: 30,
  chat_duration_minutes: 30,
  total_consultations: 1860,
  public_profile_url: 'https://vivamais.ai/doctor/camila-rocha',
  submitted_for_review_at: '2025-08-14T10:00:00-03:00',
  created_at: '2025-08-12T10:00:00-03:00',
  updated_at: '2026-11-20T10:00:00-03:00',
};

const summaries: Record<string, string> = {
  professional: 'Médica · CRM-SP 123456',
  specialties: 'Clínica geral · R$ 180 · Medicina de família · R$ 200',
  diploma: 'diploma-medicina-usp.pdf',
  availability: 'Seg a Sex · 08:00–18:00 · Sáb · 08:00–12:00',
  certificate: 'A1 · válido até 01/07/2027',
  payout: 'Nubank · Pix CPF',
};

export const credentialingFull = {
  ...credentialingApproved,
  items: credentialingApproved.items.map((item) => ({ ...item, summary: summaries[item.key] ?? null })),
};

export const agendaQueries = (extra: { key: unknown[]; data: unknown }[] = []) => [
  ...extra,
  { key: ['/consultations/consultations/', { doctor: doctorProfileId, date_from: '2026-11-26', date_to: '2026-11-26', ordering: 'consultation_date', page_size: 500 }], data: { links: { next: null, previous: null }, total: 6, page: 1, page_size: 500, total_pages: 1, results: weekConsultations.filter((c) => c.consultation_date.startsWith('2026-11-26')) } },
  { key: ['/consultations/consultations/'], data: { links: { next: null, previous: null }, total: weekConsultations.length, page: 1, page_size: 500, total_pages: 1, results: weekConsultations } },
  { key: ['/partners/schedule-blocks/'], data: blocks },
  { key: [`/partners/${doctorProfileId}/`], data: partnerDetail },
  { key: ['/partners/me/credentialing/'], data: credentialingFull },
  { key: ['/medical-tools/type-subscriptions-doctos/'], data: { count: 0, next: null, previous: null, results: [] } },
  { key: ['/medical-tools/subscriptions-doctos/'], data: { count: 0, next: null, previous: null, results: [] } },
  ...doctorWebBase,
];

export { blocks };

const page = (results: unknown[]) => ({ count: results.length, next: null, previous: null, links: { next: null, previous: null }, total: results.length, page: 1, page_size: 100, total_pages: 1, results });

export const doctorWithPlan = { ...doctorMe, profile: { ...doctorMe.profile, signature: null } };

const credit = (id: string, kind: string, amount: number, balance: number, group: string, hoursAgo: number) => ({
  id, kind, amount, balance_after: balance, feature_key: '', group, units: 1, reason: '', created_at: new Date(Date.parse('2026-11-26T10:00:00-03:00') - hoursAgo * 3_600_000).toISOString(),
});

export const profileQueries = [
  { key: ['/users/me/'], data: doctorWithPlan },
  { key: ['/prescription-sncr/numbering/balance/'], data: { ready: true, issues: [], uf: 'SP', balances: [
    { receita: 'NRB', name: 'Notificação de receita B', kind: 'notificacao', available: 18, reserved: 0, used: 42, record_reserved: 0, requestable: 20 },
    { receita: 'RCE', name: 'Receita de controle especial', kind: 'receita_especial_retencao', available: 36, reserved: 0, used: 64, record_reserved: 0, requestable: 40 },
  ] } },
  { key: ['/consultations/on-call-shifts/me/status/'], data: { has_on_call_specialty: true, is_on_shift: false } },
  { key: ['/ai/doctor-memories/'], data: [
    { id: 'm1', area: '', text: 'Prefere receitas com posologia detalhada e orientações em linguagem simples.', source_channel: 'chat', created_at: '2026-09-02T10:00:00-03:00', last_used_at: '2026-11-24T10:00:00-03:00' },
    { id: 'm2', area: '', text: 'Atende mais pacientes crônicos, com retorno a cada 3 meses.', source_channel: 'chat', created_at: '2026-10-11T10:00:00-03:00', last_used_at: '2026-11-20T10:00:00-03:00' },
    { id: 'm3', area: '', text: 'Gosta de resumos curtos no fim da consulta.', source_channel: 'chat', created_at: '2026-10-30T10:00:00-03:00', last_used_at: null },
  ] },
  { key: ['/ai/doctor-memories/settings/'], data: { memory_enabled: true } },
  { key: ['/credits/wallet/'], data: {
    audience: 'doctor', balance: 1240, debt: 0, level: 'ok', reference: 1500, spent_today: 40, daily_cap: 400, daily_remaining: 360, daily_resets_at: '2026-11-27T00:00:00-03:00',
    can_buy_packs: true, packs_reason: '', is_clinic_wallet: false, clinic_name: null,
    auto_top_up: { available: false, can_manage: true, enabled: false, pack: null, threshold: 0, card: null, paused_reason: '', paused_at: null, last_charged_at: null },
    next_grant: { credits: 1500, at: '2026-12-12T10:00:00-03:00' }, spent_month: 260, lots: [],
  } },
  { key: ['/credits/prices/'], data: { groups: [{ group: 'message', name: 'Conversa com a IA', charge_unit: 'message', credits: 4 }, { group: 'document', name: 'Documentos', charge_unit: 'document', credits: 10 }], features: [] } },
  { key: ['/credits/statement/', { page_size: 3 }], data: page([
    credit('e1', 'capture', -8, 1240, 'message', 3),
    credit('e2', 'capture', -10, 1248, 'document', 20),
    credit('e3', 'capture', -4, 1258, 'message', 26),
  ]) },
  { key: ['/whatsapp/links/me/'], data: { linked: true, phone: '+55 11 98765-4321', moved_to_other_account: false } },
  { key: ['/icp/certificates/'], data: page([partnerDetail.certificates[0]]) },
];

const freeDay = (date: string, times: string[]) => ({
  key: ['/partners/available-times/', { doctor_id: doctorProfileId, date }],
  data: {
    doctor_id: doctorProfileId,
    date,
    total_available: times.length,
    available_times: times.map((time) => ({ time: `${time}:00`, datetime: `${date}T${time}:00-03:00`, duration_minutes: 30, consultation_type: 'online', specialty: { id: 'cat-clinica', name: 'Clínica geral' }, specialties: [] })),
  },
});

export const homeQueries = [
  { key: ['/prescription-renewals/doctor/', { page_size: 20, status: 'approved' }], data: page([]) },
  { key: ['/prescription-renewals/doctor/count/'], data: { pending: 3, approved: 0 } },
  freeDay('2026-11-26', ['16:00', '16:30', '17:00']),
  freeDay('2026-11-27', ['12:00', '13:00', '16:00', '16:30']),
  freeDay('2026-11-28', ['11:00', '11:30']),
  freeDay('2026-11-30', ['09:00', '09:30', '10:00', '15:00']),
  freeDay('2026-12-01', ['08:00', '08:30', '14:00', '14:30']),
  freeDay('2026-12-02', ['10:00', '11:00', '15:30']),
  { key: ['/medical-tools/type-subscriptions-doctos/'], data: page([]) },
  { key: ['/medical-tools/subscriptions-doctos/'], data: page([]) },
];
