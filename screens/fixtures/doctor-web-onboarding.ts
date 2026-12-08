import { doctorAccess, doctorUser } from '@screens/fixtures/doctor';
import { credentialingApproved, doctorMe, doctorWebBase } from '@screens/fixtures/doctor-web';

const at = (day: number, hour: number, minute = 0) => `2026-11-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00-03:00`;

const KEYS = ['professional', 'specialties', 'profile', 'contact', 'address', 'availability', 'diploma', 'certificate', 'payout'] as const;
const REQUIRED = new Set(['professional', 'specialties', 'profile', 'contact', 'availability', 'diploma']);

const SUMMARY: Record<string, string> = {
  professional: 'Médica · CRM-SP 123456',
  specialties: 'Clínica geral · R$ 180,00',
  profile: 'Foto e apresentação',
  contact: '(11) 98765-4321',
  address: 'Av. Paulista, 1578 · São Paulo',
  availability: 'Seg a sex · 8h às 18h',
  diploma: 'diploma-camila-rocha.pdf',
  certificate: 'A1 · válido até 14/08/2027',
  payout: 'Banco Itaú · ag. 0412',
};

const steps = (done: readonly string[]) => KEYS.map((key) => ({ key, state: done.includes(key) ? 'done' : 'pending', summary: done.includes(key) ? SUMMARY[key] : null, required: REQUIRED.has(key) }));

const onboardingSteps = (done: readonly string[]) => ['personal', 'contact', 'professional', 'certificate', 'availability', 'submit'].map((key) => ({ key, state: done.includes(key) ? 'done' : 'pending', required: true }));

const build = (opts: { done: readonly string[]; status?: string; submitted?: string | null; stage: string; tier: 'registered' | 'verified' | 'approved'; changed?: string }) => ({
  status: opts.status ?? 'UNDER_REVIEW',
  reason: null,
  submitted_for_review_at: opts.submitted ?? null,
  status_changed_at: opts.changed ?? at(24, 9, 12),
  items: steps(opts.done),
  document_hints: [],
  onboarding: {
    stage: opts.stage,
    email_confirmed: true,
    phone_confirmed: true,
    steps: onboardingSteps(opts.done.filter((key) => key !== 'profile')),
    next_step: null,
    completed_steps: opts.done.length,
    last_activity_at: at(25, 16, 40),
  },
});

const meFor = (tier: 'registered' | 'verified' | 'approved', status: string) => ({
  ...doctorMe,
  doctor_access: { ...doctorAccess, tier, registro_verification: tier === 'registered' ? null : { status: 'verified', register: '123456/SP', council: 'CRM', checked_by: 'cfm', reason: '', checked_at: at(24, 9, 14) }, missing: tier === 'approved' ? [] : ['certificate'], capabilities: doctorAccess.capabilities.map((c) => ({ ...c, allowed: tier === 'approved' ? true : c.key === 'ai_chat' || c.key === 'test_consultations' || (tier === 'verified' && c.key === 'guided_consultation'), required_tier: c.required_tier })), test_consultations: { used: 0, limit: 3 } },
  profile: { ...doctorMe.profile, status },
});

export const credentialingStates = {
  boasVindas: build({ done: [], stage: 'not_started', tier: 'registered', changed: at(26, 8, 5) }),
  inicio: build({ done: ['contact', 'profile'], stage: 'in_progress', tier: 'registered' }),
  emAndamento: build({ done: ['professional', 'specialties', 'profile', 'contact', 'availability'], stage: 'in_progress', tier: 'verified' }),
  emAnalise: build({ done: ['professional', 'specialties', 'profile', 'contact', 'availability', 'diploma', 'certificate'], stage: 'submitted', tier: 'verified', submitted: at(25, 17, 42), changed: at(25, 17, 42) }),
  aprovado: credentialingApproved,
};

export const tierFor = { boasVindas: 'registered', inicio: 'registered', emAndamento: 'verified', emAnalise: 'verified', aprovado: 'approved' } as const;

export const onboardingQueries = (state: keyof typeof credentialingStates, extra: { key: unknown[]; data: unknown }[] = []) => {
  const tier = tierFor[state];
  const me = meFor(tier, tier === 'approved' ? 'APPROVED' : 'UNDER_REVIEW');
  return [
    { key: ['/users/me/'], data: me },
    { key: ['/partners/me/credentialing/'], data: credentialingStates[state] },
    ...doctorWebBase.filter((q) => (q.key[0] as string) !== '/users/me/' && (q.key[0] as string) !== '/partners/me/credentialing/'),
    ...extra,
  ];
};

export const professions = [
  { value: 'doctor', label: 'Médico(a)', register_label: 'CRM', council_name: 'Conselho Regional de Medicina', can_have_rqe: true, register_placeholder: '123456', register_example: '123456', register_region_kind: 'uf', register_suffix: '', register_suffix_required: false, register_number_max_length: 10 },
  { value: 'psychologist', label: 'Psicólogo(a)', register_label: 'CRP', council_name: 'Conselho Regional de Psicologia', can_have_rqe: false, register_placeholder: '06/12345', register_example: '06/12345', register_region_kind: 'region', register_suffix: '', register_suffix_required: false, register_number_max_length: 10 },
  { value: 'nutritionist', label: 'Nutricionista', register_label: 'CRN', council_name: 'Conselho Regional de Nutrição', can_have_rqe: false, register_placeholder: '12345', register_example: '12345', register_region_kind: 'region', register_suffix: '', register_suffix_required: false, register_number_max_length: 10 },
];

export const registrations = [{ id: 'reg-camila-crm', profession: 'doctor', profession_name: 'Médico(a)', council_acronym: 'CRM', number: '123456', uf: 'SP', register: 'CRM-SP 123456', created_at: at(12, 10), updated_at: at(12, 10) }];

export const icpCertificates = {
  count: 1,
  next: null,
  previous: null,
  results: [{ id: 'icp-camila', partner: doctorUser.profile.id, type: 'A1', file_path: 'certificado-camila-rocha.pfx', fingerprint: 'A4:1F:6C:92:0B:7D', issued_at: at(14, 9), expires_at: '2027-08-14T09:00:00-03:00', is_valid: true, days_to_expire: 261, last_used_at: null, created_at: at(14, 9), updated_at: at(14, 9) }],
};

export const sheetPartner = {
  ...doctorMe.profile,
  profession: 'doctor',
  specialties: doctorMe.profile.specialties.map((s: Record<string, unknown>) => ({
    ...s,
    partner: doctorMe.profile.id,
    categories: [],
    max_duration: '00:30:00',
    vivamais_price: '180.00',
    vivamais_plan_price: '135.00',
    has_negotiated_vivamais_price: false,
    specialty: { ...(s.specialty as object), profession: 'doctor', can_have_rqe: true, allowed_durations: ['00:20:00', '00:30:00', '00:45:00'] },
  })),
};
