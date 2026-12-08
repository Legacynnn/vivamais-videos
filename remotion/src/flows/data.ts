import type { Step } from './Flow';

export type Audience = 'paciente' | 'medico' | 'empresa';

export type FlowDef = {
  id: string;
  title: string;
  audience: Audience;
  group: string;
  tags: string[];
  description: string;
  steps: Step[];
};

const TALL = 166;

export const FLOWS: FlowDef[] = [
  {
    id: 'flow-buscar-especialista',
    title: 'Buscar especialista',
    audience: 'paciente',
    group: 'Buscar e agendar',
    tags: ['busca', 'especialidade', 'filtros', 'médicos'],
    description: 'Escolhe a especialidade, abre os filtros, marca Amanhã e vê os médicos disponíveis.',
    steps: [
      { shot: 'client-home-specialties--default', tap: 'cardio', hold: 28, label: 'Início' },
      { shot: 'search-results--cardio', tap: 'filters', hold: 20, label: 'Resultados' },
      { shot: 'search-filters--default', tap: 'amanha', enter: 'sheet', hold: 18, label: 'Filtros' },
      { shot: 'search-filters--set', tap: 'ver', enter: 'fade', hold: 18, label: 'Amanhã marcado' },
      { shot: 'search-results--cardio-filtered', enter: 'fade', hold: 30, label: 'Médicos de amanhã' },
    ],
  },
  {
    id: 'flow-agendar-horario',
    title: 'Agendar consulta',
    audience: 'paciente',
    group: 'Buscar e agendar',
    tags: ['agendamento', 'horário', 'calendário', 'consulta'],
    description: 'No perfil do médico, abre o calendário, escolhe o dia e o horário e deixa a consulta pronta para agendar.',
    steps: [
      { shot: 'doctor-profile--default', scroll: TALL, tap: 'calBtn', hold: 22, label: 'Perfil do médico' },
      { shot: 'doctor-calendar--open', scroll: TALL, tap: 'day', enter: 'sheet', hold: 14, label: 'Calendário' },
      { shot: 'doctor-calendar--picked', scroll: TALL, tap: 'ver', enter: 'fade', hold: 12, label: 'Dia escolhido' },
      { shot: 'doctor-profile--day', scroll: TALL, tap: 'tarde', enter: 'fade', hold: 14, label: 'Horários do dia' },
      { shot: 'doctor-profile--day-tarde', scroll: TALL, tap: 'slot', enter: 'fade', hold: 12, label: 'Período' },
      { shot: 'doctor-profile--slot', scroll: TALL, enter: 'fade', hold: 26, label: 'Pronto para agendar' },
    ],
  },
  {
    id: 'flow-anamnese',
    title: 'Anamnese antes da consulta',
    audience: 'paciente',
    group: 'Consulta',
    tags: ['anamnese', 'sintomas', 'pré-consulta'],
    description: 'Responde sintomas, início, dor e histórico de saúde em passos curtos; o médico lê antes da consulta.',
    steps: [
      { shot: 'anamnese-fill--symptom', tap: 'dor', hold: 26, label: 'Sintomas' },
      { shot: 'anamnese-fill--since', tap: 'ontem', hold: 16, label: 'Desde quando' },
      { shot: 'anamnese-fill--pain', tap: 'level', hold: 16, label: 'Dor' },
      { shot: 'anamnese-fill--health', tap: 'next', hold: 18, label: 'Saúde' },
      { shot: 'anamnese-fill--sent', hold: 34, label: 'Enviada' },
    ],
  },
  {
    id: 'flow-super-ia-paciente',
    title: 'Dúvida com a Super IA',
    audience: 'paciente',
    group: 'Super Inteligência',
    tags: ['ia', 'super ia', 'medicamento', 'chat'],
    description: 'Toca em dúvida sobre medicamento e recebe a resposta da Super IA no chat.',
    steps: [
      { shot: 'ai-chat--empty', tap: 'duvida', hold: 30, label: 'Chat vazio' },
      { shot: 'ai-chat-duvida--answer', enter: 'fade', hold: 60, label: 'Resposta' },
    ],
  },
  {
    id: 'flow-plantao-paciente',
    title: 'Entrar no plantão 24h',
    audience: 'paciente',
    group: 'Plantão 24h',
    tags: ['plantão', 'vídeo', 'pagamento', 'fila'],
    description: 'Escolhe vídeo, responde a anamnese, paga e entra na fila do plantão.',
    steps: [
      { shot: 'plantao-hub--video', tap: 'entrar', hold: 28, label: 'Plantão' },
      { shot: 'plantao-anamnese--symptom', tap: 'next', hold: 20, label: 'Anamnese' },
      { shot: 'plantao-checkout--default', tap: 'pagar', hold: 20, label: 'Pagamento' },
      { shot: 'plantao-queue--position-3', hold: 40, label: 'Fila' },
    ],
  },
  {
    id: 'flow-medico-agenda',
    title: 'Agenda do dia do médico',
    audience: 'medico',
    group: 'Início',
    tags: ['agenda', 'consultas', 'dia'],
    description: 'Do início do médico para a agenda do dia e os detalhes da consulta.',
    steps: [
      { shot: 'doctor-dashboard--default', tap: 'agenda', hold: 28, label: 'Início' },
      { shot: 'doctor-agenda--list', tap: 'helena', hold: 20, label: 'Próximas' },
      { shot: 'doctor-client-details--agendada', hold: 40, label: 'Detalhes da consulta' },
    ],
  },
  {
    id: 'flow-medico-pacientes',
    title: 'Ficha do paciente',
    audience: 'medico',
    group: 'Pacientes',
    tags: ['pacientes', 'ficha', 'histórico'],
    description: 'Abre um paciente da lista e vê resumo, consultas e próximas consultas.',
    steps: [
      { shot: 'doctor-patients--default', tap: 'helena', hold: 30, label: 'Pacientes' },
      { shot: 'doctor-patient-detail--default', hold: 52, label: 'Ficha' },
    ],
  },
  {
    id: 'flow-medico-renovacoes',
    title: 'Renovação de receita',
    audience: 'medico',
    group: 'Pacientes',
    tags: ['receita', 'renovação', 'prescrição'],
    description: 'Dos pedidos de renovação no início para a lista de pedidos a responder.',
    steps: [
      { shot: 'doctor-dashboard--default', tap: 'renovacoes', hold: 28, label: 'Início' },
      { shot: 'doctor-renewals--default', hold: 56, label: 'Pedidos para responder' },
    ],
  },
  {
    id: 'flow-medico-super-ia',
    title: 'Super IA do médico',
    audience: 'medico',
    group: 'Super Inteligência',
    tags: ['ia', 'super ia', 'conduta', 'chat'],
    description: 'Abre uma nova conversa com a Super IA e recebe a resposta sobre interação medicamentosa.',
    steps: [
      { shot: 'doctor-assistente--default', tap: 'nova', hold: 28, label: 'Conversas' },
      { shot: 'doctor-ai-chat--empty', hold: 26, label: 'Nova conversa' },
      { shot: 'doctor-ai-chat--answer', enter: 'fade', hold: 56, label: 'Resposta' },
    ],
  },
  {
    id: 'flow-medico-plantao',
    title: 'Atender no plantão',
    audience: 'medico',
    group: 'Plantão',
    tags: ['plantão', 'fila', 'atendimento'],
    description: 'Vê a fila do plantão e atende o próximo paciente que está pronto.',
    steps: [
      { shot: 'doctor-shift--queue', tap: 'atender', hold: 34, label: 'Fila' },
      { shot: 'doctor-shift-patient--default', hold: 48, label: 'Paciente' },
    ],
  },
];
