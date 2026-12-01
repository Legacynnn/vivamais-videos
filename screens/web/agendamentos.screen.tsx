import Page from '@/app/painel-empresarial/agendamentos/[id]/page';

import { panel } from '@screens/kit/panel';
import { baseQueries, companyId, companyUser, employees, q } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Agendar consulta', route: 'painel-empresarial/agendamentos/[id]' };

const patients = employees.filter((e) => e.status === 'active').slice(0, 14).map((e, i) => ({
  id: e.id,
  kind: 'employee',
  full_name: e.full_name,
  job_title: e.job_title,
  plan_title: 'Viva+ Empresarial',
  blocked_reason: null,
  holder: null,
  relationship: '',
  dependents: e.covered_dependents_count ? [{ id: `${e.id}-d`, full_name: `${['Lucas', 'Helena', 'Miguel'][i % 3]} ${e.full_name.split(' ').slice(-1)[0]}`, relationship: 'FILHO' }] : [],
}));

const upcoming = {
  results: [
    ['c1', 'Rafael Moreira Lima', 'Dra. Helena Prado', 'Ortopedia', '2026-11-27T09:30:00-03:00', 'video'],
    ['c2', 'Camila Rodrigues', 'Dr. André Figueiredo', 'Clínica geral', '2026-11-27T14:00:00-03:00', 'video'],
    ['c3', 'Anderson Silva Pires', 'Dra. Marina Cordeiro', 'Psicologia', '2026-11-30T10:15:00-03:00', 'video'],
  ].map(([id, patient, doctor, specialty, date, channel]) => ({
    id,
    code: `C-${id}`,
    status: 'scheduled',
    consultation_date: date,
    duration_minutes: 30,
    channel,
    price: '90.00',
    refunded: false,
    benefit_name: null,
    patient: { id: `p-${id}`, full_name: patient, is_holder: true },
    holder: null,
    doctor: { id: `d-${id}`, name: doctor },
    specialty,
    partner_specialty_id: null,
    plan_title: 'Viva+ Empresarial',
    company_note: '',
    cancellation_reason: '',
    can_cancel: true,
    can_reschedule: true,
  })),
  total: 3,
  counts: { all: 94, scheduled: 3, completed: 88, cancelled: 3 },
};

const slot = (day: string, time: string) => ({ start: `${day}T${time}:00-03:00`, time });
const doctor = (id: string, name: string, reg: string, specialty: string, rating: number, count: number, price: string, day: string, times: string[], more: number, benefit = true) => ({
  id,
  name,
  avatar_url: null,
  register_label: 'CRM-SP',
  medical_register: reg,
  specialty: { id: `s-${id}`, specialty_id: `ss-${id}`, name: specialty, icon: 'stethoscope', price, base_price: '120.00', benefit: benefit ? { id: 'b1', name: 'Consultas da empresa', covered: true } : null },
  tags: ['Telemedicina', 'Atende adultos'],
  rating,
  rating_count: count,
  day,
  slots: times.map((t) => slot(day, t)),
  more_slots: more,
  price,
  base_price: '120.00',
  benefit: benefit ? { id: 'b1', name: 'Consultas da empresa', covered: true } : null,
});

const doctors = {
  patient: patients[0],
  benefits: [{ id: 'b1', name: 'Consultas da empresa', free: false, price: '90.00', discount_percent: null, any_specialty: true, specialties: [], unlimited: true, quantity: 0, used: 4, renews_on: '2026-12-01' }],
  total: 38,
  results: [
    doctor('d1', 'Dra. Helena Prado', '184220', 'Ortopedia', 4.9, 213, '90.00', '2026-11-26', ['15:30', '16:00', '17:30'], 6),
    doctor('d2', 'Dr. André Figueiredo', '152904', 'Clínica geral', 4.8, 342, '90.00', '2026-11-26', ['15:00', '16:30', '18:00'], 9),
    doctor('d3', 'Dra. Marina Cordeiro', '201377', 'Psicologia', 5, 128, '90.00', '2026-11-27', ['09:00', '10:30', '14:00'], 4),
    doctor('d4', 'Dr. Ricardo Vasconcelos', '139845', 'Cardiologia', 4.9, 187, '90.00', '2026-11-27', ['08:30', '11:00', '16:00'], 5),
    doctor('d5', 'Dra. Paula Nogueira', '176530', 'Dermatologia', 4.7, 96, '90.00', '2026-11-30', ['09:30', '13:00', '15:30'], 7),
  ],
  specialties: [
    { id: 'sp1', name: 'Clínica geral', icon: 'stethoscope', doctors: 12 },
    { id: 'sp2', name: 'Psicologia', icon: 'brain', doctors: 9 },
    { id: 'sp3', name: 'Ortopedia', icon: 'bone', doctors: 5 },
    { id: 'sp4', name: 'Dermatologia', icon: 'skin', doctors: 4 },
    { id: 'sp5', name: 'Cardiologia', icon: 'heart', doctors: 3 },
    { id: 'sp6', name: 'Ginecologia', icon: 'women', doctors: 5 },
  ],
};

const common = {
  user: companyUser,
  params: { id: companyId },
  pathname: `/painel-empresarial/agendamentos/${companyId}`,
  queries: [
    ...baseQueries,
    q('/companies/scheduling/patients/', { counts: { employees: 118, dependents: 31 }, results: patients }),
    q('/companies/scheduling/consultations/', upcoming),
    q('/companies/scheduling/doctors/', doctors),
  ],
};

export const states = {
  pessoa: common,
  medicos: { ...common, search: { patient: patients[0].id } },
};

export default panel(Page);
