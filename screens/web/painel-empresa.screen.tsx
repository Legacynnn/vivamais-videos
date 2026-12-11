import { CompanyHomeScreen } from '@/components/companies/home/CompanyHomeScreen';

import { panel } from '@screens/kit/panel';
import { baseQueries, companyId, companyUser, month, q } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Painel da empresa', route: 'painel-empresarial/home/[id]' };

const monthly = [-5, -4, -3, -2, -1, 0];
const dashboard = {
  period: { month: month(0), months: 6, is_current_month: true, start: month(-5), end: '2026-11-30' },
  kpis: {
    total_lives: 124, total_lives_previous: 118, total_lives_change_percent: 5,
    lives_without_plan: 6, active_lives: 87, active_lives_previous: 74, active_lives_change_percent: 18,
    active_lives_percent: 70, active_lives_percent_previous: 63, active_lives_percent_change: 7,
    credits_used: '8420.00', credits_previous: '7310.00', credits_change_percent: 15,
    plans_active: 118, plans_active_previous: 112, plans_active_change_percent: 5, new_lives: 6,
    credits_monthly: monthly.map((o, i) => ({ month: month(o), value: ['4850.00', '5620.00', '6180.00', '6940.00', '7310.00', '8420.00'][i] })),
    new_lives_monthly: monthly.map((o, i) => ({ month: month(o), count: [3, 5, 2, 7, 4, 6][i] })),
  },
  consultations: {
    monthly: monthly.map((o, i) => ({ month: month(o), consultations: [38, 46, 52, 61, 58, 72][i], leave_days: [9, 12, 8, 14, 10, 7][i] })),
    current: { consultations: 72, previous_consultations: 58, consultations_change_percent: 24, leave_days: 7, previous_leave_days: 10, leave_days_change_percent: -30 },
  },
  lives: { total: 124, with_plan: 118, without_plan: 6, active: 87, active_percent: 70, consulted: 64, access_no_consult: 23, no_access: 31, no_access_no_consult: 31 },
  alerts: {
    monthly: monthly.map((o, i) => ({ month: month(o), high: [1, 0, 2, 1, 1, 2][i], medium: [3, 4, 2, 5, 3, 4][i], low: [5, 6, 4, 6, 7, 5][i] })),
    total: 11, unread: 3,
  },
  specialties: {
    total: 72,
    rows: [
      { name: 'Clínica geral', count: 29, percent: 40, icon: null },
      { name: 'Ortopedia', count: 14, percent: 19, icon: null },
      { name: 'Psicologia', count: 11, percent: 15, icon: null },
      { name: 'Dermatologia', count: 8, percent: 11, icon: null },
      { name: 'Cardiologia', count: 6, percent: 8, icon: null },
    ],
  },
  survey: {
    id: 'sv-nr1-2026', title: 'Riscos psicossociais NR-1 · 2º semestre', ends_at: '2026-12-15',
    participation: { invited: 124, answered: 96, percent: 77 },
    dimensions: [
      { title: 'Carga de trabalho', band: 'moderate', favorable_percent: 58 },
      { title: 'Autonomia', band: 'low', favorable_percent: 74 },
      { title: 'Relacionamento', band: 'low', favorable_percent: 81 },
      { title: 'Reconhecimento', band: 'high', favorable_percent: 43 },
    ],
  },
  satisfaction: { average: 4.7, count: 58, previous_average: 4.5, distribution: [{ stars: 5, count: 42 }, { stars: 4, count: 11 }, { stars: 3, count: 3 }, { stars: 2, count: 1 }, { stars: 1, count: 1 }] },
  usage_by_role: {
    overall_percent: 70,
    rows: [
      { title: 'Obra', eligible: 68, used: 41, percent: 60, change_percent_points: 8 },
      { title: 'Engenharia', eligible: 22, used: 19, percent: 86, change_percent_points: 5 },
      { title: 'Administrativo', eligible: 24, used: 20, percent: 83, change_percent_points: 2 },
      { title: 'Segurança do trabalho', eligible: 10, used: 7, percent: 70, change_percent_points: -4 },
    ],
  },
  on_call: {
    average_wait_minutes: 6, previous_average_wait_minutes: 9, wait_change_minutes: -3, attendances: 72, on_call: 31, scheduled: 41, share_on_call: 43,
    weekly: [4, 5, 5, 7, 8, 6, 6].map((m, i) => ({ week_start: `2026-10-${String(5 + i * 7 > 31 ? 5 + i * 7 - 31 : 5 + i * 7).padStart(2, '0')}`, average_wait_minutes: m })),
  },
  whistleblowing: {
    open: 2, resolved_this_month: 3, average_response_days: 4,
    recent: [
      { id: 'w1', protocol: 'DEN-2026-0148', title: 'Condições de segurança no canteiro', status: 'IN_PROGRESS', status_label: 'Em análise', created_at: '2026-11-21T14:10:00-03:00' },
      { id: 'w2', protocol: 'DEN-2026-0141', title: 'Conduta inadequada de encarregado', status: 'RECEIVED', status_label: 'Recebida', created_at: '2026-11-17T09:42:00-03:00' },
    ],
  },
  top_users: [
    { id: 't1', name: 'Rafael Moreira Lima', job_title: 'Mestre de obras', consultations: 7 },
    { id: 't2', name: 'Camila Rodrigues', job_title: 'Assistente administrativa', consultations: 5 },
    { id: 't3', name: 'Anderson Silva Pires', job_title: 'Eletricista', consultations: 4 },
    { id: 't4', name: 'Juliana Costa Ferraz', job_title: 'Engenheira civil', consultations: 4 },
    { id: 't5', name: 'Marcos Vinícius Tavares', job_title: 'Pedreiro', consultations: 3 },
  ],
};

const params = { id: companyId };
const pathname = `/painel-empresarial/home/${companyId}`;
const queries = [...baseQueries, q(`/companies/${companyId}/dashboard/`, dashboard)];

export const states = {
  default: { user: companyUser, params, pathname, queries },
};

export default panel(CompanyHomeScreen);
