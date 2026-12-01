import Page from '@/app/painel-empresarial/dependentes/[id]/page';

import { panel } from '@screens/kit/panel';
import { baseQueries, companyId, companyUser, employees, q, workforceOverview } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Dependentes', route: 'painel-empresarial/dependentes/[id]' };

const holders = employees.filter((e) => e.dependents_count > 0).slice(0, 9);
const kids = [['Lucas', 'FILHO', 9], ['Helena', 'FILHA', 6], ['Beatriz', 'FILHA', 14], ['Miguel', 'FILHO', 4], ['Sofia', 'FILHA', 11], ['Davi', 'FILHO', 7], ['Marina', 'CONJUGE', 34], ['Gabriel', 'FILHO', 16], ['Alice', 'FILHA', 3], ['Rodrigo', 'CONJUGE', 38], ['Laura', 'FILHA', 8], ['Pedro', 'FILHO', 12]] as const;

const coverages = holders.flatMap((holder, i) =>
  Array.from({ length: holder.dependents_count }, (_, j) => {
    const [name, relation, age] = kids[(i * 2 + j) % kids.length];
    return {
      id: `cov-${i}-${j}`,
      employee: holder.id,
      employee_name: holder.full_name,
      employee_avatar_url: null,
      dependent: `dep-${i}-${j}`,
      dependent_name: `${name} ${holder.full_name.split(' ').slice(-1)[0]}`,
      dependent_birth_date: `${2026 - age}-04-12`,
      dependent_relationship: relation,
      dependent_age: age,
      plan: 'plan-dep',
      plan_title: 'Viva+ Dependente',
      monthly_price: '39.90',
      start_date: '2026-0' + (3 + (i % 6)) + '-01',
      end_date: null,
      status: i === 2 && j === 0 ? 'PENDING' : 'ACTIVE',
    };
  })
);

const eligible = employees.slice(0, 30).map((e) => ({ id: e.id, full_name: e.full_name, plan: 'Viva+ Empresarial', dependent_coverages: e.covered_dependents_count, dependent_limit: 3, remaining: 3 - e.covered_dependents_count }));

export const states = {
  default: {
    user: companyUser,
    params: { id: companyId },
    pathname: `/painel-empresarial/dependentes/${companyId}`,
    queries: [
      ...baseQueries,
      q(`/companies/${companyId}/workforce/overview/`, workforceOverview),
      q('company-dependent-employees', eligible),
      q('company-dependent-plans', [{ id: 'plan-dep', title: 'Viva+ Dependente', price: '39.90', tagline: 'Consultas e farmácia para a família' }]),
      q('company-dependent-coverages', coverages),
      q('company-dependent-costs', { current_cost: '1157.10', next_cycle_cost: '1237.00', effective_date: '2026-12-01', billing_sync_pending: false }),
      q('company-dependent-candidates', { dependents: [], suggested_plan: null, rule: { enabled: true, max_dependents_per_employee: 3 } }),
    ],
  },
};

export default panel(Page);
