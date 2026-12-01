import Page from '@/app/painel-empresarial/creditos/[id]/page';

import { panel } from '@screens/kit/panel';
import { baseQueries, billingCycles, companyId, companyUser, creditOverview, creditSettings, q } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Créditos', route: 'painel-empresarial/creditos/[id]' };

const common = {
  user: companyUser,
  params: { id: companyId },
  pathname: `/painel-empresarial/creditos/${companyId}`,
  queries: [
    ...baseQueries,
    q('/companies/credits/settings/', creditSettings),
    q('/companies/credits/overview/', creditOverview),
    q('company-credit-invoices', billingCycles),
  ],
};

export const states = {
  consumo: common,
  configuracao: { ...common, search: { tab: 'configuracao' } },
  faturas: { ...common, search: { tab: 'faturas' } },
};

export default panel(Page);
