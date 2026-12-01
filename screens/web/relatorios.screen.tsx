import Page from '@/app/painel-empresarial/relatorios/[id]/page';

import { panel } from '@screens/kit/panel';
import { baseQueries, companyId, companyUser, month, q } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Relatórios', route: 'painel-empresarial/relatorios/[id]' };

const kpi = (value: number, previous: number, series: number[], extra: Record<string, unknown> = {}) => ({
  value,
  previous,
  change_percent: previous ? Math.round(((value - previous) / previous) * 100) : null,
  change_points: null,
  series,
  ...extra,
});

const overview = {
  month: month(0),
  previous_month: month(-1),
  kpis: {
    consultations: kpi(72, 58, [38, 46, 52, 61, 58, 72]),
    active_lives: kpi(87, 74, [51, 58, 63, 70, 74, 87], { total: 124 }),
    adhesion: { ...kpi(70, 63, [41, 47, 51, 57, 63, 70]), change_percent: null, change_points: 7 },
    leave_days: kpi(7, 10, [9, 12, 8, 14, 10, 7]),
    clima: { value: 7.8, previous: 7.5, change_percent: null, change_points: null, series: [7.4, 7.5, 7.3, 7.6, 7.5, 7.8] },
  },
  monthly: [-5, -4, -3, -2, -1, 0].map((o, i) => ({ month: month(o), consultations: [38, 46, 52, 61, 58, 72][i], leave_days: [9, 12, 8, 14, 10, 7][i] })),
  specialties: [
    { name: 'Clínica geral', count: 29 },
    { name: 'Ortopedia', count: 14 },
    { name: 'Psicologia', count: 11 },
    { name: 'Dermatologia', count: 8 },
    { name: 'Cardiologia', count: 6 },
    { name: 'Outras', count: 4 },
  ],
  adhesion: { percent: 70, used: 87, eligible: 124, goal_percent: 75, channels: { video: 41, chat: 18, on_call: 13 } },
  sectors: [
    { name: 'Engenharia', lives: 22, used: 19, percent: 86, change_points: 5 },
    { name: 'Administrativo', lives: 24, used: 20, percent: 83, change_points: 2 },
    { name: 'Segurança do trabalho', lives: 10, used: 7, percent: 70, change_points: -4 },
    { name: 'Obra', lives: 68, used: 41, percent: 60, change_points: 8 },
  ],
  heatmap: {
    days: 30,
    weekdays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    slots: ['6h–9h', '9h–12h', '12h–15h', '15h–18h', '18h–21h', '21h–0h'],
    cells: [[2, 6, 5, 4, 2, 0], [3, 7, 4, 5, 3, 1], [1, 5, 6, 3, 2, 0], [2, 8, 5, 4, 3, 1], [1, 4, 3, 2, 1, 0], [0, 1, 1, 0, 1, 0], [0, 0, 1, 1, 0, 0]],
    total: 72,
    peak: { weekday: 3, slot: 1, title: 'Quinta, 9h–12h', count: 8 },
    after_hours_percent: 21,
  },
};

const bandKeys = [['very_bad', 'Muito ruim'], ['bad', 'Ruim'], ['neutral', 'Neutro'], ['good', 'Bom'], ['very_good', 'Muito bom']] as const;
const mix = [[2, 6, 18, 42, 32], [3, 5, 20, 40, 32], [2, 8, 22, 38, 30], [1, 6, 19, 44, 30], [2, 5, 17, 41, 35], [1, 4, 16, 43, 36]];
const wellbeing = {
  view: 'weeks',
  scale_max: 10,
  min_group: 5,
  average: 7.8,
  average_change: 0.3,
  response_rate: 74,
  response_rate_change: 6,
  responses: 412,
  bands: bandKeys.map(([key, title], i) => ({ key, title, min: i * 2, max: i * 2 + 2 })),
  buckets: mix.map((row, w) => ({
    title: `Sem. ${w + 1}`,
    start: `2026-10-${String(19 + w * 7 > 31 ? 19 + w * 7 - 31 : 19 + w * 7).padStart(2, '0')}`,
    total: 62 + w,
    hidden: false,
    average: [7.4, 7.5, 7.3, 7.6, 7.7, 7.8][w],
    bands: bandKeys.map(([key, title], i) => ({ key, title, count: Math.round((row[i] * (62 + w)) / 100), percent: row[i] })),
  })),
  comments: [],
  checkin_weekdays: [1, 2, 3, 4, 5],
};

const filters = {
  sectors: [{ value: 'Obra', title: 'Obra' }, { value: 'Engenharia', title: 'Engenharia' }, { value: 'Administrativo', title: 'Administrativo' }, { value: 'Segurança do trabalho', title: 'Segurança do trabalho' }],
  plans: [{ value: 'plan-viva', title: 'Viva+ Empresarial' }],
  groups: [{ value: 'g1', title: 'Matriz · São Paulo' }, { value: 'g2', title: 'Obras · Campinas' }],
};

export const states = {
  default: {
    user: companyUser,
    params: { id: companyId },
    pathname: `/painel-empresarial/relatorios/${companyId}`,
    queries: [...baseQueries, q('/companies/usage-report/filters/', filters), q('/companies/usage-report/overview/', overview), q('/companies/usage-report/wellbeing/', wellbeing)],
  },
};

export default panel(Page);
