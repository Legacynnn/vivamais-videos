import Page from '@/app/painel-empresarial/funcionarios/[id]/page';

import { panel } from '@screens/kit/panel';
import { baseQueries, companyId, companyUser, employees, q, workforceOverview } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Colaboradores', route: 'painel-empresarial/funcionarios/[id]' };

const common = {
  user: companyUser,
  params: { id: companyId },
  pathname: `/painel-empresarial/funcionarios/${companyId}`,
  queries: [...baseQueries, q(`/companies/${companyId}/workforce/overview/`, workforceOverview)],
};

export const states = {
  default: { ...common, http: [{ match: '/companies/employees/', data: { results: employees.filter((e) => e.status === 'active').slice(0, 10), total: 101, total_pages: 11 } }] },
};

export default panel(Page);
