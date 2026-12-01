import Page from '@/app/painel-empresarial/grupos-assinatura/[id]/page';

import { panel } from '@screens/kit/panel';
import { baseQueries, companyId, companyName, companyUser, q, workforceOverview } from '@screens/fixtures/company';

export const meta = { audience: 'empresa', device: 'desktop', title: 'Grupos de assinatura', route: 'painel-empresarial/grupos-assinatura/[id]' };

const company = { id: companyId, name: companyName };
const subscription = {
  id: 'sig-co-1',
  company,
  value: '5037.00',
  expiration_date: '2027-03-01',
  payment_date: '2026-03-02',
  is_active: true,
  paid_subscription: true,
  canceled: false,
  reason_cancellation: null,
  created_at: '2026-02-20T10:00:00-03:00',
};

const group = (id: string, title: string, price: string, contracted: string, max: number, active: number, reserved: number, deps: number, limit: number | null) => ({
  id,
  company,
  signature_type: { id: `st-${id}`, title, price, tagline: 'Telemedicina 24h, especialistas e farmácia', features: [] },
  max_employees: max,
  contracted_unit_price: contracted,
  total_value: (Number(contracted) * max).toFixed(2),
  active_employees: active,
  reserved_employees: reserved,
  active_dependents: deps,
  dependents_enabled: true,
  dependent_limit_per_employee: limit,
  is_active: true,
  is_paid: true,
});

const groups = [
  group('g1', 'Viva+ Empresarial · Matriz', '44.90', '39.90', 100, 91, 94, 21, 3),
  group('g2', 'Viva+ Empresarial · Obras', '44.90', '34.90', 30, 27, 28, 10, 2),
];

const payments = [
  { id: 'pay-12', value: '5037.00', status: 'PENDING', description: 'Assinatura Viva+ Empresarial · dezembro', paymentDate: null, invoiceUrl: null, dueDate: '2026-12-02', payload_pix: '00020126580014br.gov.bcb.pix0136viva-mais-assinatura-demo', encodedImage: null },
  { id: 'pay-11', value: '4988.00', status: 'RECEIVED', description: 'Assinatura Viva+ Empresarial · novembro', paymentDate: '2026-11-02', invoiceUrl: null, dueDate: '2026-11-02' },
  { id: 'pay-10', value: '4890.00', status: 'RECEIVED', description: 'Assinatura Viva+ Empresarial · outubro', paymentDate: '2026-10-01', invoiceUrl: null, dueDate: '2026-10-02' },
  { id: 'pay-9', value: '4790.00', status: 'RECEIVED', description: 'Assinatura Viva+ Empresarial · setembro', paymentDate: '2026-09-02', invoiceUrl: null, dueDate: '2026-09-02' },
];

const finance = {
  has_contract: true,
  billing_cycle: 'MONTHLY',
  contract_active: true,
  service_start_date: '2026-03-02',
  monthly_amount: '5037.00',
  charge_amount: '5037.00',
  dependent_amount: '1237.00',
  plans: [
    { id: 'g1', title: 'Viva+ Empresarial · Matriz', lives: 100, unit_price: '39.90', monthly_amount: '3990.00' },
    { id: 'g2', title: 'Viva+ Empresarial · Obras', lives: 30, unit_price: '34.90', monthly_amount: '1047.00' },
  ],
};

export const states = {
  default: {
    user: companyUser,
    params: { id: companyId },
    pathname: `/painel-empresarial/grupos-assinatura/${companyId}`,
    queries: [
      ...baseQueries,
      q(`/companies/${companyId}/workforce/overview/`, workforceOverview),
      q(`/companies/${companyId}/finance/overview/`, finance),
      q('company-subscription-payments', payments),
    ],
    http: [
      { match: '/payments/', data: payments },
      { match: '/companies/signature-employees-company/', data: { results: groups } },
      { match: '/companies/signature/compnay', data: { results: [subscription] } },
    ],
  },
};

export default panel(Page);
