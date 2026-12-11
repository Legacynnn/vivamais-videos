import { companyId, companyName } from '@screens/fixtures/company';

export const channelId = '3b8e1d52-6a94-4c07-b2f1-7d05e9a4c618';
export const reportId = 'a41c7e90-2d58-4b36-8f03-96e1b7d2c504';
export const earlierReportId = '5e92b0d7-1c36-4a8f-9d47-0b83f6a1e2c9';

export const protocol = 'DEN-2026-0152';
export const earlierProtocol = 'DEN-2026-0139';

export const channelTitle = 'Canal de Ética Horizonte';
export const channelIntro = 'Um espaço seguro para você relatar o que viu ou viveu na Construtora Horizonte, sem medo de retaliação.';
export const channelGuidance = 'Relate situações de assédio, discriminação, fraude ou risco à segurança. Toda denúncia é tratada com sigilo pela equipe de compliance.';

export const channel = {
  id: channelId,
  company: { id: companyId, name: companyName, email: 'rh@construtorahorizonte.com.br', cnpj: '12.345.678/0001-90' },
  name: channelTitle,
  title: channelTitle,
  intro_text: channelIntro,
  guidance_text: channelGuidance,
  is_enabled: true,
  is_employee_enabled: true,
  is_all_employees: true,
  display_order: 0,
  public_id: 'horizonte-etica',
  is_public_enabled: true,
  image_url: null,
  created_at: '2026-08-04T10:00:00-03:00',
  updated_at: '2026-10-15T14:20:00-03:00',
};

export const categories = [
  { value: 'HARASSMENT', label: 'Assédio', description: 'Assédio moral ou sexual, humilhação, gritos ou constrangimento.' },
  { value: 'MISCONDUCT', label: 'Conduta inadequada', description: 'Comportamento que viola o código de conduta da empresa.' },
  { value: 'WORKPLACE_SAFETY', label: 'Segurança no trabalho', description: 'Risco à integridade física de quem trabalha, como falta de EPI ou obra sem proteção.' },
  { value: 'OTHER', label: 'Outro', description: 'Algo que não se encaixa nas outras opções.', requires_custom_text: true },
];

export const severities = [
  { value: 'LOW', label: 'Baixa', description: 'Situação pontual, sem risco imediato.', is_urgent: false },
  { value: 'MEDIUM', label: 'Média', description: 'Situação que precisa de atenção, sem risco imediato.', is_urgent: false },
  { value: 'HIGH', label: 'Alta', description: 'Situação séria, que a empresa deve tratar com urgência.', is_urgent: true },
  { value: 'CRITICAL', label: 'Crítica', description: 'Risco imediato a alguém. A empresa é avisada na hora.', is_urgent: true },
];

export const statuses = [
  { value: 'RECEIVED', label: 'Recebida' },
  { value: 'TRIAGE', label: 'Em triagem' },
  { value: 'IN_PROGRESS', label: 'Em andamento' },
  { value: 'WAITING_INFORMATION', label: 'Aguardando informações' },
  { value: 'RESOLVED', label: 'Resolvida' },
  { value: 'CLOSED', label: 'Encerrada' },
  { value: 'UNFOUNDED', label: 'Improcedente' },
];

export const options = { categories, severities, statuses };

export const reportTitle = 'Encarregado grita com a equipe à noite';
export const reportLocation = 'Canteiro · Bloco B';
export const reportDescription =
  'No turno da noite do Bloco B, o encarregado grita e humilha a equipe na frente de todo mundo quando a meta do dia não é batida. Já ameaçou mandar embora quem reclamar. Vi isso pelo menos três vezes nas últimas duas semanas, e outros colegas também presenciaram.';

export const reportMessages = {
  company: 'Obrigado pelo relato. Já abrimos a apuração e vamos te atualizar por aqui.',
  reporter: 'Aconteceu de novo ontem, no fim do turno.',
};

export const resolutionText =
  'Apuramos o relato, o encarregado foi afastado da equipe e passou por advertência formal. A equipe recebeu treinamento sobre conduta.';

export const attachments = [
  { id: 'att-1', display_name: 'audio-26-11.m4a', file_extension: 'm4a', mime_type: 'audio/m4a', file_size: 412000, download_url: 'https://example.invalid/audio-26-11.m4a', created_at: '2026-11-26T09:41:00-03:00' },
  { id: 'att-2', display_name: 'IMG_2041.jpg', file_extension: 'jpg', mime_type: 'image/jpeg', file_size: 2411724, download_url: 'https://example.invalid/IMG_2041.jpg', created_at: '2026-11-26T09:41:00-03:00' },
  { id: 'att-3', display_name: 'VID_2042.mov', file_extension: 'mov', mime_type: 'video/quicktime', file_size: 18874368, download_url: 'https://example.invalid/VID_2042.mov', created_at: '2026-11-26T09:41:00-03:00' },
];

export const draftFiles = [
  { uri: 'file:///draft/foto-bloco-b.jpg', name: 'foto-bloco-b.jpg', mimeType: 'image/jpeg', size: 2411724 },
  { uri: 'file:///draft/audio-turno-noite.mp3', name: 'audio-turno-noite.mp3', mimeType: 'audio/mpeg', size: 1887436 },
];

const channelRef = { id: channelId, name: channel.name };

const reportBase = {
  id: reportId,
  channel: channelRef,
  protocol,
  title: reportTitle,
  source: 'EMPLOYEE',
  is_anonymous: true,
  category: 'HARASSMENT',
  category_other: null,
  category_display: 'Assédio',
  severity: 'HIGH',
  severity_display: 'Alta',
  has_company_response: false,
  resolved_at: null,
  created_at: '2026-11-26T09:41:00-03:00',
  updated_at: '2026-11-26T09:41:00-03:00',
};

export const reportListItem = { ...reportBase, status: 'RECEIVED', status_display: 'Recebida' };

export const earlierReportListItem = {
  ...reportBase,
  id: earlierReportId,
  protocol: earlierProtocol,
  title: 'Falta de EPI na montagem de andaimes',
  category: 'WORKPLACE_SAFETY',
  category_display: 'Segurança no trabalho',
  severity: 'MEDIUM',
  severity_display: 'Média',
  status: 'RESOLVED',
  status_display: 'Resolvida',
  has_company_response: true,
  resolved_at: '2026-11-09T16:30:00-03:00',
  created_at: '2026-10-28T08:15:00-03:00',
  updated_at: '2026-11-09T16:30:00-03:00',
};

const detailBase = {
  ...reportBase,
  company: channel.company,
  reported_person_name: '',
  reported_person_job_title: '',
  description: reportDescription,
  occurred_location: reportLocation,
  occurred_at: '2026-11-24T12:00:00-03:00',
  attachments,
  messages: [] as unknown[],
  status_history: [
    { id: 'h-1', previous_status: null, previous_status_display: null, new_status: 'RECEIVED', new_status_display: 'Recebida', reason: '', created_at: '2026-11-26T09:41:00-03:00' },
  ],
  company_position: null as unknown,
};

export const reportReceived = { ...detailBase, status: 'RECEIVED', status_display: 'Recebida' };

export const companyMessage = {
  id: 'msg-1',
  author_type: 'COMPANY',
  author_display: companyName,
  message: reportMessages.company,
  read_at: '2026-11-26T11:02:00-03:00',
  created_at: '2026-11-26T10:48:00-03:00',
};

export const reporterMessage = {
  id: 'msg-2',
  author_type: 'EMPLOYEE',
  author_display: 'Você',
  message: reportMessages.reporter,
  read_at: null,
  created_at: '2026-11-26T11:20:00-03:00',
};

export const reportInProgress = {
  ...detailBase,
  status: 'IN_PROGRESS',
  status_display: 'Em andamento',
  has_company_response: true,
  updated_at: '2026-11-26T11:20:00-03:00',
  messages: [companyMessage, reporterMessage],
  status_history: [
    ...detailBase.status_history,
    { id: 'h-2', previous_status: 'RECEIVED', previous_status_display: 'Recebida', new_status: 'IN_PROGRESS', new_status_display: 'Em andamento', reason: '', created_at: '2026-11-26T10:47:00-03:00' },
  ],
};

export const reportResolved = {
  ...reportInProgress,
  status: 'RESOLVED',
  status_display: 'Resolvida',
  resolved_at: '2026-11-26T15:10:00-03:00',
  updated_at: '2026-11-26T15:10:00-03:00',
  company_position: { status: 'RESOLVED', observation: resolutionText, created_at: '2026-11-26T15:10:00-03:00' },
  status_history: [
    ...reportInProgress.status_history,
    { id: 'h-3', previous_status: 'IN_PROGRESS', previous_status_display: 'Em andamento', new_status: 'RESOLVED', new_status_display: 'Resolvida', reason: resolutionText, created_at: '2026-11-26T15:10:00-03:00' },
  ],
};

export const reportsPage = (results: unknown[]) => ({
  links: { next: null, previous: null },
  total: results.length,
  page: 1,
  page_size: 20,
  total_pages: 1,
  results,
});

export const channelQueries = [
  { key: ['/whistleblowing/channel/'], data: channel },
  { key: ['/whistleblowing/channels/'], data: [channel] },
  { key: ['/whistleblowing/options/'], data: options },
];

export const reportsQuery = (...results: unknown[]) => ({ key: ['/whistleblowing/reports/'], data: reportsPage(results) });
export const detailQuery = (detail: { id: string }) => ({ key: [`/whistleblowing/reports/${detail.id}/`], data: detail });
