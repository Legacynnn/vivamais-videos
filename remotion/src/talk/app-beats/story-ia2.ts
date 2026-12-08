import { PATIENT } from '../../jornada/kit/story';
import { DRUG, RETORNO } from './story';
import { DOC, type QA } from './story-paciente';

export const TODAY = { iso: '2026-09-10', time: '19:20' } as const;

export const DOC_CARD = {
  name: DOC.name,
  specialty: DOC.specialty,
  photo: DOC.photo,
  rating: '4,9',
  ratingCount: 128,
  register: 'CRM-SP 123456',
} as const;

export const AGENDA_SLOTS = [
  { key: 'a', label: 'Amanhã · 14:00' },
  { key: 'b', label: `Sáb, 12 set · ${RETORNO.time}` },
  { key: 'c', label: 'Seg, 14 set · 09:00' },
] as const;

export const AGENDA_PICK = 'b';

export const QA_AGENDA: QA = {
  q: `Quero marcar uma consulta com a ${DOC.name}`,
  time: TODAY.time,
  segs: [{ cue: 'horarios', text: `Estes são os horários mais próximos da ${DOC.name}.` }],
};

export const PROFILE = {
  doctor: DOC.name,
  register: DOC_CARD.register,
  rating: DOC_CARD.rating,
  reviews: `${String(DOC_CARD.ratingCount)} avaliações`,
  specialty: DOC.specialty,
  channel: 'Vídeo · 30 min',
  price: 'R$ 180,00',
  monthDay: 'sábado, 12 de setembro',
  days: [
    { wd: 'Qui', d: 10, n: 2 },
    { wd: 'Sex', d: 11, n: 6 },
    { wd: 'Sáb', d: 12, n: 4 },
    { wd: 'Seg', d: 14, n: 8 },
    { wd: 'Ter', d: 15, n: 7 },
    { wd: 'Qua', d: 16, n: 9 },
    { wd: 'Qui', d: 17, n: 5 },
  ],
  pickDay: 12,
  periods: [
    { key: 'manha', label: 'Manhã', n: 4 },
    { key: 'tarde', label: 'Tarde', n: 0 },
    { key: 'noite', label: 'Noite', n: 0 },
  ],
  slots: ['09:00', '09:30', RETORNO.time, '11:00'],
  pick: RETORNO.time,
  when: `Sáb, 12 set · ${RETORNO.time}`,
} as const;

export const QA_MEMORIA: QA = {
  q: `Lembra que eu tomo a ${DRUG.split(' ')[0].toLowerCase()} de manhã, às 8h.`,
  time: '08:12',
  segs: [
    { cue: 'anotei', text: `Anotei que você toma a **${DRUG} de manhã, às 8h**. Vou levar isso em conta nas próximas conversas.` },
    { cue: 'memoria', text: '\n\nVocê vê e apaga o que eu lembro em **Perfil › O que a IA lembra de você**.' },
  ],
};

export const MEMORIA = {
  title: 'O que a IA lembra de você',
  lead: 'Veja e apague o que a assistente guardou das suas conversas.',
  meta: 'Vale para você e seus dependentes.',
  consent: 'Permitir que a IA lembre informações de saúde que você contar. Você pode desligar quando quiser; desligar apaga essas informações.',
  preferences: [] as readonly string[],
  profile: PATIENT.name,
  items: ['Mede a pressão em casa antes do café', 'Faz dieta com pouco sal', `Toma ${DRUG} de manhã, às 8h`],
  fresh: 2,
} as const;

export const WPP = {
  business: 'Viva Mais',
  status: 'Conta comercial',
  day: 'Hoje',
  disclosure: 'Você está falando com a IA da Viva Mais. Ela orienta, mas não substitui o médico.',
  horario: {
    q: 'Que horas é meu retorno?',
    a: `Seu retorno com a ${DOC.name} é *${RETORNO.label}, às ${RETORNO.time}*, por vídeo. É só entrar pelo app uns minutinhos antes.`,
    time: '18:41',
  },
  receita: {
    q: 'Me manda minha receita?',
    a: `Aqui está a sua receita de *${DRUG}*, da consulta de 13/08 com a ${DOC.name}.`,
    file: 'Receita.pdf',
    meta: '1 página · PDF · 84 kB',
    time: '18:42',
  },
  marcar: {
    q: 'Quero marcar uma consulta',
    body: 'Vamos agendar sua consulta? Toque no botão abaixo.',
    button: 'Agendar',
    a: 'Pronto! Toque em *Agendar* para escolher o médico, o dia e o horário.',
    time: '18:43',
  },
} as const;

export const WPP_FLOW = {
  title: 'Agendar consulta',
  heading: 'Sua teleconsulta em poucos toques',
  intro: 'Você escolhe:',
  steps: ['o **formato**: vídeo ou chat', 'a **especialidade**', 'o **médico**', 'o **dia**, o **turno** e o **horário**'],
  caption: 'No final, você confirma e paga pelo app da Viva Mais.',
  label: 'Como prefere ser atendido?',
  options: [
    { id: 'online_room', title: 'Vídeo', description: 'Chamada de vídeo com o médico' },
    { id: 'chat_only', title: 'Chat', description: 'Conversa por mensagens com o médico' },
  ],
  footer: 'Começar',
  managed: 'Gerenciado pela empresa.',
  more: 'Saiba mais',
} as const;

export const RECEITA_RETEXT: readonly (readonly [string, string])[] = [
  ['Comprimido · 750 mg', 'Comprimido · 50 mg'],
  ['1 comprimido de 6 em 6 horas, se dor.', '1 comprimido ao dia, pela manhã.'],
];
