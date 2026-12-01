export const companyId = '6f1c2a9e-4b7d-4e3a-9c15-0d8b7a2e5f41';
export const companyName = 'Construtora Horizonte';

export const companyUser = {
  id: 'u-9f3b1c20-7a44-4d0e-8e11-2b6a90c1d555',
  email: 'rh@construtorahorizonte.com.br',
  name: 'Fernanda Albuquerque',
  alternative_email: '',
  user_type: 'company',
  profile: {
    id: companyId,
    type: 'company',
    name: companyName,
    full_name: 'Construtora Horizonte Ltda',
    corporate_name: 'Construtora Horizonte Ltda',
    logo_url: null,
    avatar_url: null,
    document: '12.345.678/0001-90',
    medical_register: '',
    signature: {
      id: 'sig-co-1',
      status: 'ACTIVE',
      is_active: true,
      canceled: false,
      value: '5037.00',
      signature_type: { id: 'plan-viva', title: 'Viva+ Empresarial', type: 'COMPANY', audience: 'COMPANY', is_free: false, price: '39.90', features: [], created_at: '2026-01-01T00:00:00-03:00', updated_at: '2026-01-01T00:00:00-03:00', payment_tolerance_days: 5 },
    },
  },
};

export const q = (path: string, data: unknown) => ({ key: [path], data });
export const co = (path: string) => `/companies/${companyId}/${path}`;

export const month = (offset: number) => {
  const d = new Date(2026, 10 + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
};

export const baseQueries = [
  q('/companies/alerts/unread-count/', { count: 3, unread: 3 }),
  q('/notifications/', { count: 0, results: [] }),
];

export const people = [
  ['Rafael Moreira Lima', 'Mestre de obras'],
  ['Juliana Costa Ferraz', 'Engenheira civil'],
  ['Carlos Eduardo Nunes', 'Técnico de segurança'],
  ['Patrícia Almeida', 'Analista de RH'],
  ['Marcos Vinícius Tavares', 'Pedreiro'],
  ['Luciana Barbosa', 'Arquiteta'],
  ['Anderson Silva Pires', 'Eletricista'],
  ['Camila Rodrigues', 'Assistente administrativa'],
  ['Eduardo Campos', 'Encarregado de obra'],
  ['Renata Duarte', 'Compradora'],
  ['Thiago Mendes', 'Operador de máquinas'],
  ['Bianca Ribeiro', 'Engenheira de segurança'],
  ['José Roberto Santos', 'Servente'],
  ['Larissa Oliveira', 'Analista financeira'],
  ['Felipe Araújo', 'Carpinteiro'],
  ['Vanessa Teixeira', 'Gerente de contratos'],
  ['Gustavo Henrique Reis', 'Almoxarife'],
  ['Mariana Cardoso', 'Estagiária de engenharia'],
  ['Paulo César Dias', 'Motorista'],
  ['Aline Freitas', 'Coordenadora de obras'],
] as const;

const firstNames = ['Rafael', 'Juliana', 'Carlos', 'Patrícia', 'Marcos', 'Luciana', 'Anderson', 'Camila', 'Eduardo', 'Renata', 'Thiago', 'Bianca', 'José', 'Larissa', 'Felipe', 'Vanessa', 'Gustavo', 'Mariana', 'Paulo', 'Aline', 'Diego', 'Fernanda', 'Leandro', 'Tatiane', 'Bruno', 'Priscila', 'Rodrigo', 'Daniela', 'Leonardo', 'Sabrina'];
const lastNames = ['Moreira Lima', 'Costa Ferraz', 'Nunes', 'Almeida', 'Tavares', 'Barbosa', 'Silva Pires', 'Rodrigues', 'Campos', 'Duarte', 'Mendes', 'Ribeiro', 'Santos', 'Oliveira', 'Araújo', 'Teixeira', 'Reis', 'Cardoso', 'Dias', 'Freitas', 'Gomes', 'Pereira', 'Martins', 'Cavalcanti'];
const jobs = ['Mestre de obras', 'Engenheira civil', 'Técnico de segurança', 'Analista de RH', 'Pedreiro', 'Arquiteta', 'Eletricista', 'Assistente administrativa', 'Encarregado de obra', 'Compradora', 'Operador de máquinas', 'Engenheira de segurança', 'Servente', 'Analista financeira', 'Carpinteiro', 'Gerente de contratos', 'Almoxarife', 'Estagiária de engenharia', 'Motorista', 'Coordenadora de obras'];
const statuses = ['active', 'active', 'active', 'active', 'active', 'active', 'active', 'on_leave', 'vacation', 'active', 'rehired', 'active'];
const access = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'PENDING', 'COMPLETED', 'NOT_SENT', 'COMPLETED', 'EXPIRED'];
const slug = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]+/g, '.');
const cpf = (n: number) => {
  const d = String(100000000 + ((n * 7919123) % 899999999)).padStart(9, '0');
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${String(10 + ((n * 37) % 89))}`;
};

export const employee = (n: number) => {
  const first = firstNames[n % firstNames.length];
  const last = lastNames[(n * 5 + 3) % lastNames.length];
  const full = `${first} ${last}`;
  const status = statuses[n % statuses.length];
  const state = access[n % access.length] as 'COMPLETED' | 'PENDING' | 'NOT_SENT' | 'EXPIRED';
  const done = state === 'COMPLETED';
  const deps = n % 4 === 0 ? 2 : n % 5 === 0 ? 1 : 0;
  const used = done ? (n * 37) % 180 : 0;
  return {
    id: `emp-${String(n + 1).padStart(3, '0')}`,
    full_name: full,
    email: `${slug(first)}.${slug(last.split(' ')[0])}@construtorahorizonte.com.br`,
    principal_email: `${slug(first)}.${slug(last.split(' ')[0])}@construtorahorizonte.com.br`,
    document: cpf(n + 11),
    birth_date: `${1970 + ((n * 7) % 32)}-${String(1 + (n % 12)).padStart(2, '0')}-${String(1 + ((n * 3) % 27)).padStart(2, '0')}`,
    phone: `(11) 9${String(8000 + n * 37).slice(-4)}-${String(1000 + n * 91).slice(-4)}`,
    principal_contact: { id: `ct-${n}`, type: 'WHATSAPP', value: `(11) 9${String(8000 + n * 37).slice(-4)}-${String(1000 + n * 91).slice(-4)}`, principal: true },
    status,
    job_title: jobs[n % jobs.length],
    gender: n % 3 === 0 ? 'FEMALE' : 'MALE',
    company: companyId,
    send_plan_whatsapp_notifications: true,
    assigned_signature: { signature_type: { id: 'plan-viva', title: 'Viva+ Empresarial', audience: 'COMPANY', is_free: false }, max_employees: 120, active_employees: 118, assignment_status: 'ACTIVE', assignment_start_date: '2026-03-01', is_scheduled: false },
    personal_signature: null,
    dependents_count: deps,
    covered_dependents_count: n % 8 === 0 ? 0 : deps,
    credit: { monthly_limit: '150.00', used_amount: `${used}.00` },
    first_access: {
      status: state,
      is_used: done,
      expires_at: state === 'PENDING' ? '2026-12-03T23:59:00-03:00' : state === 'EXPIRED' ? '2026-11-10T23:59:00-03:00' : null,
      can_resend: state !== 'COMPLETED',
      completed_at: done ? '2026-04-12T10:20:00-03:00' : null,
      last_login_at: done ? `2026-11-${String(10 + (n % 15)).padStart(2, '0')}T08:${String(10 + (n % 49))}:00-03:00` : null,
      has_logged_in: done,
    },
  };
};

export const employees = Array.from({ length: 124 }, (_, n) => employee(n));

export const workforceOverview = {
  employees_total: 124,
  status_counts: [
    { status: 'active', count: 101 },
    { status: 'on_leave', count: 7 },
    { status: 'vacation', count: 9 },
    { status: 'rehired', count: 7 },
  ],
  access_counts: { completed: 87, pending: 14, expired: 6, not_sent: 17, resendable: 37, logged_in: 87 },
  groups_total: 2,
  seats_total: 130,
  seats_active: 118,
  seats_reserved: 4,
  seats_free: 8,
  seats_unavailable: 0,
  dependents_registered: 38,
  dependents_covered: 31,
  dependents_uncovered: 7,
  dependents_active: 29,
  dependents_pending: 9,
  employees_with_dependents: 26,
};

const day = (n: number) => `2026-11-${String(n).padStart(2, '0')}`;

export const creditSettings = {
  id: 'cs-1',
  credit_mode: 'PREPAID',
  billing_day: 1,
  migration_scheduled_for: null,
  pending_billing_day: null,
  next_billing_date: '2026-12-01',
  prepaid_amount: '10000.00',
  carry_over_balance: true,
  default_limit_mode: 'AMOUNT',
  default_limit_amount: '150.00',
  default_limit_consultations: null,
  balance_alerts_enabled: true,
  balance_alert_marks: [50, 20, 10],
  near_limit_alert_enabled: true,
  near_limit_alert_percent: 80,
  weekly_summary_enabled: true,
  alert_email: 'rh@construtorahorizonte.com.br',
  default_reach: { default: 98, own: 20 },
};

const dailyUse = [210, 380, 0, 0, 520, 640, 410, 380, 300, 0, 0, 720, 560, 480, 390, 450, 0, 0, 680, 590, 520, 470, 430, 0, 0, 610, 540];
let running = 0;
const days = Array.from({ length: 30 }, (_, i) => {
  const d = i + 1;
  const past = d <= 26;
  const amount = past ? dailyUse[i] ?? 0 : null;
  if (amount !== null) running += amount;
  return {
    date: day(d),
    amount: amount === null ? null : amount.toFixed(2),
    cumulative: amount === null ? null : running.toFixed(2),
    ideal: ((10000 / 30) * d).toFixed(2),
    projected: d >= 26 ? (running + (d - 26) * 297).toFixed(2) : null,
  };
});

export const creditOverview = {
  cycle: { start: '2026-11-01', end: '2026-11-30', is_current: true },
  cycles: [
    { start: '2026-11-01', end: '2026-11-30', is_current: true },
    { start: '2026-10-01', end: '2026-10-31', is_current: false },
    { start: '2026-09-01', end: '2026-09-30', is_current: false },
  ],
  credit_mode: 'PREPAID',
  carry_over_balance: true,
  balance: '3715.00',
  budget: '10000.00',
  used: '6285.00',
  used_percent: 63,
  lives_used: 64,
  lives_authorized: 118,
  adoption_percent: 54,
  next_invoice: { date: '2026-12-01', days_until: 5, recharge: '10000.00', estimated_charge: '6285.00', estimated_discount: '0.00' },
  series: { daily_average: '297.00', runs_out_on: null, days },
  specialties: [
    { name: 'Clínica geral', value: '2510.00', count: 29, percent: 40 },
    { name: 'Ortopedia', value: '1195.00', count: 14, percent: 19 },
    { name: 'Psicologia', value: '945.00', count: 11, percent: 15 },
    { name: 'Dermatologia', value: '690.00', count: 8, percent: 11 },
    { name: 'Cardiologia', value: '500.00', count: 6, percent: 8 },
    { name: 'Outras', value: '445.00', count: 4, percent: 7 },
  ],
  average_cost: '87.30',
  average_cost_change: -4,
  top_consumers: [
    { id: 'emp-001', full_name: 'Rafael Moreira Lima', job_title: 'Mestre de obras', value: '620.00', count: 7 },
    { id: 'emp-007', full_name: 'Camila Rodrigues', job_title: 'Assistente administrativa', value: '455.00', count: 5 },
    { id: 'emp-006', full_name: 'Anderson Silva Pires', job_title: 'Eletricista', value: '390.00', count: 4 },
    { id: 'emp-002', full_name: 'Juliana Costa Ferraz', job_title: 'Engenheira civil', value: '340.00', count: 4 },
    { id: 'emp-004', full_name: 'Marcos Vinícius Tavares', job_title: 'Pedreiro', value: '265.00', count: 3 },
  ],
  sectors: [
    { name: 'Obra', value: '3410.00', lives: 41, percent: 54 },
    { name: 'Engenharia', value: '1260.00', lives: 19, percent: 20 },
    { name: 'Administrativo', value: '1005.00', lives: 20, percent: 16 },
    { name: 'Segurança do trabalho', value: '610.00', lives: 7, percent: 10 },
  ],
  movements_count: 72,
};

const usageItems = (n: number, base: string) =>
  Array.from({ length: n }, (_, i) => ({
    id: `${base}-u${i}`,
    value: (80 + ((i * 37) % 90)).toFixed(2),
    description: 'Consulta por vídeo',
    employee_full_name: employees[(i * 3) % 40].full_name,
    consultation: `cons-${base}-${i}`,
    is_reversed: false,
    created_at: '2026-10-12T10:00:00-03:00',
  }));

export const billingCycles = [
  { id: 'bc-5', usage_items: usageItems(72, 'bc-5'), start_date: '2026-11-01', end_date: '2026-11-30', total_billed_amount: '10000.00', status: 'PENDING', invoiceUrl: null, payment_date: null, payload_pix: '00020126580014br.gov.bcb.pix0136a1b2c3d4-e5f6-7890-abcd-ef1234567890520400005303986540510000.005802BR5925CONSTRUTORA HORIZONTE LTDA6009SAO PAULO62070503***6304ABCD', encodedImage: 'data:image/png;base64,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', created_at: '2026-11-01T06:00:00-03:00' },
  { id: 'bc-4', usage_items: usageItems(58, 'bc-4'), start_date: '2026-10-01', end_date: '2026-10-31', total_billed_amount: '10000.00', status: 'PAID', invoiceUrl: null, payment_date: '2026-11-02', created_at: '2026-10-01T06:00:00-03:00' },
  { id: 'bc-3', usage_items: usageItems(49, 'bc-3'), start_date: '2026-09-01', end_date: '2026-09-30', total_billed_amount: '9200.00', status: 'PAID', invoiceUrl: null, payment_date: '2026-10-02', created_at: '2026-09-01T06:00:00-03:00' },
  { id: 'bc-2', usage_items: usageItems(46, 'bc-2'), start_date: '2026-08-01', end_date: '2026-08-31', total_billed_amount: '8800.00', status: 'PAID', invoiceUrl: null, payment_date: '2026-08-31', created_at: '2026-08-01T06:00:00-03:00' },
  { id: 'bc-1', usage_items: usageItems(38, 'bc-1'), start_date: '2026-07-01', end_date: '2026-07-31', total_billed_amount: '7500.00', status: 'PAID', invoiceUrl: null, payment_date: '2026-08-01', created_at: '2026-07-01T06:00:00-03:00' },
];
