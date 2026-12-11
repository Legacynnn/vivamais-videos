import { baseQueries, companyId, companyUser, q } from '@screens/fixtures/company';
import * as d from '@screens/fixtures/denuncia';

export const channelId = d.channelId;
export const publicId = d.channel.public_id;

const options = d.options;
const labels: Record<string, string> = Object.fromEntries([...options.categories, ...options.severities, ...options.statuses].map((o) => [o.value, o.label]));

export const channel = {
  ...d.channel,
  company_name: d.channel.company.name,
  is_public_enabled: true,
  audiences: [],
  reports_count: 7,
  categories: options.categories,
  severities: options.severities,
};

const anonymous = { is_anonymous: true, display_name: 'Anônimo' };
const identified = (name: string, job: string, email: string) => ({ is_anonymous: false, display_name: name, full_name: name, job_title: job, email });

type Row = {
  n: string;
  id?: string;
  title: string;
  category: string;
  severity: string;
  status: string;
  at: string;
  reporter: typeof anonymous | ReturnType<typeof identified>;
  unread?: boolean;
  response?: boolean;
  resolved?: string;
};

const row = (r: Row) => ({
  id: r.id ?? `rep-${r.n}`,
  channel: { id: channelId, name: channel.name },
  protocol: `DEN-2026-${r.n}`,
  title: r.title,
  source: 'AUTHENTICATED_EMPLOYEE',
  is_anonymous: r.reporter.is_anonymous,
  category: r.category,
  category_other: null,
  category_display: labels[r.category],
  severity: r.severity,
  severity_display: labels[r.severity],
  status: r.status,
  status_display: labels[r.status],
  resolved_at: r.resolved ?? null,
  created_at: r.at,
  updated_at: r.at,
  has_company_response: Boolean(r.response),
  has_unread_employee_message: Boolean(r.unread),
  reporter: r.reporter,
});

const rows: Row[] = [
  { n: '0152', id: d.reportId, title: d.reportTitle, category: 'HARASSMENT', severity: 'HIGH', status: 'RECEIVED', at: '2026-11-26T09:41:00-03:00', reporter: anonymous, unread: true },
  { n: '0149', title: 'Escada improvisada no acesso ao Bloco C', category: 'WORKPLACE_SAFETY', severity: 'MEDIUM', status: 'TRIAGE', at: '2026-11-24T16:20:00-03:00', reporter: identified('Anderson Silva Pires', 'Eletricista', 'anderson.pires@construtorahorizonte.com.br') },
  { n: '0148', title: 'Condições de segurança no canteiro', category: 'WORKPLACE_SAFETY', severity: 'MEDIUM', status: 'IN_PROGRESS', at: '2026-11-21T14:10:00-03:00', reporter: anonymous, response: true },
  { n: '0146', title: 'Comentários ofensivos no grupo da equipe', category: 'MISCONDUCT', severity: 'LOW', status: 'WAITING_INFORMATION', at: '2026-11-19T11:05:00-03:00', reporter: identified('Camila Rodrigues', 'Assistente administrativa', 'camila.rodrigues@construtorahorizonte.com.br'), response: true },
  { n: '0141', title: 'Conduta inadequada de encarregado', category: 'MISCONDUCT', severity: 'MEDIUM', status: 'RECEIVED', at: '2026-11-17T09:42:00-03:00', reporter: anonymous },
  { n: '0139', id: d.earlierReportId, title: 'Falta de EPI na montagem de andaimes', category: 'WORKPLACE_SAFETY', severity: 'MEDIUM', status: 'RESOLVED', at: '2026-10-28T08:15:00-03:00', reporter: anonymous, response: true, resolved: '2026-11-09T16:30:00-03:00' },
];

export const reports = rows.map(row);

export const reportList = { count: reports.length, total: reports.length, page: 1, page_size: 20, total_pages: 1, next: null, previous: null, results: reports };

export const optionsData = options;

const detail = (source: typeof d.reportReceived) => ({
  ...source,
  source: 'AUTHENTICATED_EMPLOYEE',
  reporter: anonymous,
  channel: { id: channelId, name: d.channel.name },
  messages: (source.messages as { author_type: string }[]).map((m) => (m.author_type === 'EMPLOYEE' ? { ...m, author_display: 'Anônimo' } : m)),
  has_unread_employee_message: false,
  reported_person_job_title: '',
});

export const detailReceived = detail(d.reportReceived);
export const detailProgress = detail(d.reportInProgress as typeof d.reportReceived);
export const detailResolved = detail(d.reportResolved as unknown as typeof d.reportReceived);
export const detailProgressNew = { ...detailProgress, messages: [], has_company_response: false };
export const detailProgressAnswered = { ...detailProgress, messages: [detailProgress.messages[0]], has_company_response: true };
export const position = d.resolutionText;
export const companyReply = d.reportMessages.company;

export const publicReport = {
  ...detailReceived,
  id: 'a5d3f1c8-7b02-4e69-9c14-2f8e60b7d913',
  protocol: 'DEN-2026-0153',
  title: 'Desvio de material no almoxarifado',
  source: 'PUBLIC_LINK',
  category: 'MISCONDUCT',
  category_display: 'Conduta inadequada',
  severity: 'MEDIUM',
  severity_display: 'Média',
  description: 'Percebi que sacos de cimento e ferragens saem do almoxarifado sem registro de retirada. Acontece no fim do expediente, quase toda semana.',
  occurred_location: 'Almoxarifado central',
  occurred_at: '2026-11-25T17:30:00-03:00',
  attachments: [],
  created_at: '2026-11-26T09:58:00-03:00',
  updated_at: '2026-11-26T09:58:00-03:00',
  status_history: [{ id: 'h-1', previous_status: null, previous_status_display: null, new_status: 'RECEIVED', new_status_display: 'Recebida', reason: '', created_at: '2026-11-26T09:58:00-03:00' }],
};

export const inboxQueries = [
  ...baseQueries,
  q('company-whistleblowing-channels', [channel]),
  q('company-whistleblowing-audiences', []),
  q('whistleblowing-options', options),
  q('company-whistleblowing-reports', reportList),
];

export const pageCommon = {
  user: companyUser,
  params: { id: companyId },
  pathname: `/painel-empresarial/denuncias/${companyId}`,
};

export const withReport = (detail: { id: string }) => ({
  ...pageCommon,
  search: { report: detail.id },
  queries: [...inboxQueries, { key: ['company-whistleblowing-report', detail.id], data: detail }],
});
