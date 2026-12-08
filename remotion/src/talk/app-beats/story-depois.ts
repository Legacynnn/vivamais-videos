import { DRUG, ORIENTACOES, RETORNO } from './story';
import { CONSULTA_DIA, DOC } from './story-paciente';

export const POST = {
  meta: `Vídeo · ${CONSULTA_DIA.label} · ${CONSULTA_DIA.duration}`,
  guidelines: ORIENTACOES,
  meds: [{ key: 'losartana', name: DRUG, detail: '1 comprimido pela manhã · Uso contínuo' }],
  exams: ['Creatinina', 'Potássio', 'Perfil lipídico', 'Glicemia de jejum'],
  docs: [
    { key: 'receita', kind: 'receita', title: 'Receita simples', issued: '13/08/2026' },
    { key: 'exame', kind: 'exame', title: 'Pedido de exames', issued: '13/08/2026' },
    { key: 'prontuario', kind: 'prontuario', title: 'Prontuário da consulta', issued: '13/08/2026' },
  ],
  generated: 'Gerado em 13/08/2026 15:02',
} as const;

export const PUSH_TIME = '15:02';

export const RECEITA_RETEXT: readonly (readonly [string, string])[] = [
  ['Comprimido · 750 mg', 'Comprimido · 50 mg'],
  ['1 comprimido de 6 em 6 horas, se dor', '1 comprimido pela manhã, uso contínuo'],
  ['· 22 min', `· ${CONSULTA_DIA.duration}`],
  ['—', '90 dias'],
];

const PRICE = 'R$ 39,90';

export const RENOVACAO = {
  price: PRICE,
  classLabel: 'Receita simples',
  anchor: '13/08/2026',
  created: '12/10/2026',
  dosage: '1 comprimido pela manhã',
  note: 'Tomo todo dia de manhã. A pressão em casa está perto de 12,6 por 8.',
  deadline: 'Prazo do médico: 2 dias e 23 h restantes.',
  banner: `${DOC.name} renova por ${PRICE}, sem uma nova consulta.`,
} as const;

export const RETORNO_SLOT = {
  scheduled: { title: 'Retorno agendado', note: `${RETORNO.label.replace(/^[^,]+, /, '')}, às ${RETORNO.time}, sem custo.` },
  offer: { title: 'Precisa de um retorno?', note: 'O retorno sem custo é marcado pelo médico até 11/11/2026. Toque para falar com ele.' },
} as const;

export const COLABORADOR = {
  name: 'Rafael Tavares',
  first: 'Rafael',
  company: 'Construtora Horizonte',
  score: 8,
  comment: 'Semana puxada, mas estou bem.',
  time: '09:12',
} as const;
