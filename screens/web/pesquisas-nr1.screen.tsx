import Page from '@/app/painel-empresarial/pesquisas-nr1/[id]/page';

import { panel } from '@screens/kit/panel';
import { baseQueries, companyId, companyUser, q } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Pesquisas NR-1', route: 'painel-empresarial/pesquisas-nr1/[id]' };

const row = (id: string, title: string, questionnaire: string, status: string, starts: string, ends: string, invited: number, responded: number, risk: string | null) => ({
  id,
  title,
  questionnaire_title: questionnaire,
  status,
  is_scheduled: false,
  starts_at: starts,
  ends_at: ends,
  invited,
  responded,
  adhesion_percent: invited ? Math.round((responded / invited) * 100) : null,
  overall_risk: risk,
});

const panelData = {
  highlight: {
    id: 'sv-3',
    title: 'Riscos psicossociais NR-1 · 2º semestre 2026',
    invited: 124,
    responded: 96,
    pending: 28,
    adhesion_percent: 77,
    is_scheduled: false,
    starts_at: '2026-11-03T12:00:00-03:00',
    invites_sent_at: '2026-11-03T09:00:00-03:00',
    last_reminder_at: '2026-11-19T09:00:00-03:00',
    ends_at: '2026-12-15T12:00:00-03:00',
    closes_in_days: 19,
    sectors: [
      { name: 'Administrativo', adhesion_percent: 92 },
      { name: 'Engenharia', adhesion_percent: 86 },
      { name: 'Segurança do trabalho', adhesion_percent: 80 },
      { name: 'Obra', adhesion_percent: 68 },
    ],
  },
  risk: {
    survey_id: 'sv-2',
    period: '1º semestre 2026',
    previous_period: '2º semestre 2025',
    dimensions: [
      { title: 'Carga de trabalho', risk_percent: 42, risk: 'MODERATE', previous_risk_percent: 51, trend: 'down' },
      { title: 'Autonomia e controle', risk_percent: 26, risk: 'LOW', previous_risk_percent: 31, trend: 'down' },
      { title: 'Relações interpessoais', risk_percent: 19, risk: 'LOW', previous_risk_percent: 18, trend: 'up' },
      { title: 'Reconhecimento', risk_percent: 57, risk: 'HIGH', previous_risk_percent: 55, trend: 'up' },
      { title: 'Segurança psicológica', risk_percent: 33, risk: 'MODERATE', previous_risk_percent: 40, trend: 'down' },
    ],
  },
  counts: { total: 5, draft: 1, active: 1, finished: 3, canceled: 0 },
  rows: [
    row('sv-3', 'Riscos psicossociais NR-1 · 2º semestre 2026', 'Inventário de riscos psicossociais', 'ACTIVE', '2026-11-03T12:00:00-03:00', '2026-12-15T12:00:00-03:00', 124, 96, null),
    row('sv-4', 'Clima e engajamento · canteiros', 'Pesquisa de clima', 'DRAFT', '2027-01-11T12:00:00-03:00', '2027-01-29T12:00:00-03:00', 0, 0, null),
    row('sv-2', 'Riscos psicossociais NR-1 · 1º semestre 2026', 'Inventário de riscos psicossociais', 'FINISHED', '2026-05-04T12:00:00-03:00', '2026-05-22T12:00:00-03:00', 118, 101, 'MODERATE'),
    row('sv-1', 'Riscos psicossociais NR-1 · 2º semestre 2025', 'Inventário de riscos psicossociais', 'FINISHED', '2025-11-03T12:00:00-03:00', '2025-11-21T12:00:00-03:00', 109, 88, 'MODERATE'),
    row('sv-0', 'Piloto NR-1 · equipe administrativa', 'Inventário de riscos psicossociais', 'FINISHED', '2025-06-02T12:00:00-03:00', '2025-06-13T12:00:00-03:00', 24, 22, 'LOW'),
  ],
};

export const states = {
  default: {
    user: companyUser,
    params: { id: companyId },
    pathname: `/painel-empresarial/pesquisas-nr1/${companyId}`,
    queries: [...baseQueries, q('/questionnaires/company-surveys/panel/', panelData)],
  },
};

export default panel(Page);
