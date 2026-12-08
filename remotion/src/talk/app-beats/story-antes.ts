import { DOCTOR, PATIENT } from '../../jornada/kit/story';
import { DOC } from './story-paciente';

export const BOOK_DOC = {
  name: DOC.name,
  specialty: DOC.specialty,
  photo: DOC.photo,
  credentials: DOCTOR.register,
  rating: '4,9',
  reviews: 128,
  price: 'R$ 180,00',
  consult: 'Vídeo · 30 min',
  next: 'Hoje 16:00',
} as const;

export const OTHER_DOCS = [
  { name: 'Dra. Beatriz Lima', rating: '4,8', reviews: 164, price: 'R$ 110,00', next: 'Amanhã 08:30', photo: null },
  { name: 'Dra. Mariana Costa', rating: '4,7', reviews: 87, price: 'R$ 130,00', next: 'Amanhã 11:30', photo: 'people/mariana.jpg' },
] as const;

export type BookDay = { iso: string; wd: string; d: number; manha: readonly string[]; tarde: readonly string[] };

export const BOOK_DAYS: readonly BookDay[] = [
  { iso: '2026-08-11', wd: 'Ter', d: 11, manha: [], tarde: ['16:00', '17:30'] },
  { iso: '2026-08-12', wd: 'Qua', d: 12, manha: ['09:00', '10:30', '11:00'], tarde: ['15:00', '16:30', '17:00'] },
  { iso: '2026-08-13', wd: 'Qui', d: 13, manha: ['08:30', '09:00', '09:30', '10:30', '11:00'], tarde: ['14:00', PATIENT.slot, '15:30', '16:00', '17:00'] },
  { iso: '2026-08-14', wd: 'Sex', d: 14, manha: ['08:00', '09:30', '10:00', '11:30'], tarde: ['14:30', '15:00', '16:00', '17:30'] },
  { iso: '2026-08-15', wd: 'Sáb', d: 15, manha: ['09:00'], tarde: [] },
  { iso: '2026-08-17', wd: 'Seg', d: 17, manha: ['08:30', '10:00'], tarde: ['14:00', '15:30', '16:30'] },
];

export const BOOK_PICK = { day: 2, dayTitle: 'quinta, 13 de agosto', slot: PATIENT.slot, when: `Qui, 13 ago · ${PATIENT.slot}` } as const;

export const ANAMNESE_ANSWERS = {
  symptom: 'Dor de cabeça',
  since: 'Há mais de uma semana',
  where: 'Cabeça',
  quality: 'Aperto / pressão',
  words: 'Piora no fim do dia. Em casa, a pressão deu 15 por 9,5.',
  level: 5,
  allergy: 'Penicilina',
} as const;

export const SHARE_COUNTS = { exams: 2, consultations: 1 } as const;

export const PLANTAO_DOC = { name: 'Dra. Camila Rocha', line: 'CRM SP 123456 · Clínica geral', photo: 'people/camila-rocha.jpg' } as const;

export const QUEUE = [
  { position: 3, wait: 'Espera estimada ~9 min' },
  { position: 2, wait: 'Espera estimada ~5 min' },
  { position: 1, wait: 'Espera estimada menos de 1 min' },
] as const;

export const CALL_CHAT = {
  ask: { time: '14:31', text: `Oi, ${PATIENT.first}! Pode me mandar as medidas de pressão que você anotou?` },
  file: { time: '14:32', name: 'medidas-pressao.pdf', size: '84 KB' },
  reply: { time: '14:32', text: 'Recebi. Vou olhar aqui com você.' },
} as const;

export const PA_DIARY = [
  { dia: '30/07', hora: '20:10', pa: '148/94' },
  { dia: '01/08', hora: '19:45', pa: '152/96' },
  { dia: '03/08', hora: '20:30', pa: '150/95' },
  { dia: '05/08', hora: '07:50', pa: '146/92' },
  { dia: '07/08', hora: '20:05', pa: '153/97' },
  { dia: '09/08', hora: '19:55', pa: '151/95' },
  { dia: '11/08', hora: '20:20', pa: '149/94' },
] as const;
