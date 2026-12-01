import Page from '@/app/painel-empresarial/alertas/[id]/page';

import { panel } from '@screens/kit/panel';
import { baseQueries, companyId, companyUser, q } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Alertas de saúde', route: 'painel-empresarial/alertas/[id]' };

const doc = (text: string) => ({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] });

const alert = (
  id: string,
  severity: string,
  kind: string,
  title: string,
  text: string,
  employee: string,
  doctor: string,
  specialty: string,
  date: string,
  unread: boolean
) => ({
  id,
  severity,
  kind,
  title,
  content: doc(text),
  created_at: date,
  read_at: unread ? null : date,
  company: companyId,
  company_name: 'Construtora Horizonte',
  employee: `emp-${id}`,
  employee_name: employee,
  doctor: `doc-${id}`,
  doctor_name: doctor,
  doctor_specialty: specialty,
  consultation: `cons-${id}`,
  consultation_date: date,
});

const results = [
  alert('a1', 'HIGH', 'LEAVE', 'Afastamento recomendado por 5 dias', 'Colaborador com lombalgia aguda após esforço no canteiro. Recomendado repouso e retorno com avaliação ortopédica.', 'Rafael Moreira Lima', 'Dra. Helena Prado', 'Ortopedia', '2026-11-25T16:20:00-03:00', true),
  alert('a2', 'MEDIUM', 'ATTENTION', 'Sinais de sobrecarga emocional', 'Relata cansaço persistente e dificuldade para dormir nas últimas semanas. Sugerida conversa sobre carga de trabalho.', 'Camila Rodrigues', 'Dra. Marina Cordeiro', 'Psicologia', '2026-11-24T11:05:00-03:00', true),
  alert('a3', 'HIGH', 'LEAVE', 'Afastamento de 3 dias por quadro viral', 'Febre alta e mialgia. Recomendado repouso e hidratação, sem contato com a equipe até melhora.', 'Anderson Silva Pires', 'Dr. André Figueiredo', 'Clínica geral', '2026-11-21T09:40:00-03:00', true),
  alert('a4', 'LOW', 'FOLLOW_UP', 'Acompanhamento de pressão arterial', 'Pressão elevada na consulta. Recomendado acompanhamento mensal e atenção a esforço físico intenso.', 'Marcos Vinícius Tavares', 'Dr. Ricardo Vasconcelos', 'Cardiologia', '2026-11-19T15:15:00-03:00', false),
  alert('a5', 'MEDIUM', 'ATTENTION', 'Dermatite de contato por material de obra', 'Reação cutânea associada a contato com cimento. Sugerida avaliação de EPI adequado para as mãos.', 'José Roberto Santos', 'Dra. Paula Nogueira', 'Dermatologia', '2026-11-17T10:30:00-03:00', false),
  alert('a6', 'LOW', 'FOLLOW_UP', 'Retorno recomendado em 30 dias', 'Quadro de ansiedade leve em acompanhamento. Boa adesão ao plano terapêutico.', 'Luciana Barbosa', 'Dra. Marina Cordeiro', 'Psicologia', '2026-11-12T14:00:00-03:00', false),
  alert('a7', 'MEDIUM', 'LEAVE', 'Afastamento de 2 dias por cefaleia intensa', 'Cefaleia com sensibilidade à luz. Repouso recomendado e retorno com sintomas controlados.', 'Eduardo Campos', 'Dr. André Figueiredo', 'Clínica geral', '2026-11-10T08:50:00-03:00', false),
];

const summary = {
  month: '2026-11-01',
  total: 11,
  unread: 3,
  previous_total: 8,
  kinds: [{ kind: 'LEAVE', count: 4 }, { kind: 'ATTENTION', count: 4 }, { kind: 'FOLLOW_UP', count: 3 }],
  all_total: 46,
  all_unread: 3,
  severities: [{ severity: 'HIGH', count: 2 }, { severity: 'MEDIUM', count: 5 }, { severity: 'LOW', count: 4 }],
};

export const states = {
  default: {
    user: companyUser,
    params: { id: companyId },
    pathname: `/painel-empresarial/alertas/${companyId}`,
    queries: [
      ...baseQueries,
      q('/companies/alerts/summary/', summary),
      q('/companies/alerts/', { links: { next: null, previous: null }, total: 46, page: 1, page_size: 20, total_pages: 3, results }),
    ],
  },
};

export default panel(Page);
