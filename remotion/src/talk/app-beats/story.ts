import { CALL, CID, SUMMARY } from '../../jornada/kit/story';
import { EVOLUCAO as PORT_EVOLUCAO } from '../../prontuario/scenes/shared';

export const DRUG = 'Losartana 50 mg';

export const DX = 'I10 Hipertensão essencial (primária)';

export const EVOLUCAO = 'Cefaleia ao fim do dia há 2 semanas. PA domiciliar em torno de 150/95 mmHg. Nega febre e outros sintomas.';

export const ORIENTACOES = 'Losartana 50 mg uma vez ao dia, pela manhã. Medir e anotar a pressão em casa. Dieta com pouco sal. Retorno em 30 dias com exames.';

export const EXAMS = 'Creatinina, potássio, perfil lipídico e glicemia';

export const TRANSCRIPT = [
  'Oi, Maria. Vi as medidas de pressão que você mandou. Me conta como está.',
  'Tenho dor de cabeça no fim do dia, e a pressão em casa deu perto de 15 por 9,5 nessas duas semanas.',
  'Teve febre, falta de ar ou dor no peito?',
  'Febre não, nem falta de ar. É só a dor de cabeça no fim do dia.',
  'Alguma alteração na visão ou inchaço nas pernas?',
  'Não, nada disso. Só ando comendo bastante coisa salgada no trabalho.',
  'Vou prescrever losartana 50 miligramas, uma vez ao dia.',
  'E vamos pedir exames de sangue e você anota a pressão em casa.',
] as const;

export const SUMMARIES = [
  {
    label: 'Linguagem médica',
    text: 'HAS estágio 2 (I10): PA domiciliar em torno de 150/95 mmHg há 2 semanas, com cefaleia ao fim do dia. Nega febre e outros sintomas. Inicia losartana 50 mg 1x/dia, dieta hipossódica e MRPA.',
  },
  {
    label: 'Para o paciente',
    text: 'Maria, sua pressão está alta. Tome 1 comprimido de losartana por dia, pela manhã, anote a pressão em casa e diminua o sal. Faça os exames antes do retorno.',
  },
  {
    label: 'Próxima consulta',
    text: 'Histórico: PA em torno de 150/95 mmHg há 2 semanas; losartana 50 mg iniciada hoje. Em 30 dias: rever o diário da pressão e os exames (creatinina, potássio, perfil lipídico e glicemia).',
  },
] as const;

export const PORT_RESUME = [
  SUMMARY[0].text,
  `${CID}.`,
  'Paracetamol se dor e pausas de tela a cada 50 minutos.',
  'Retorno em 14 dias.',
].join(' ');

export const STORY_TEXT: readonly (readonly [string, string])[] = [
  ...CALL.map((line, index) => [line.text, TRANSCRIPT[index]] as const),
  ['Paracetamol 750 mg', DRUG],
  [CID, 'I10 Hipertensão essencial'],
  ['alergia a ibuprofeno', 'alergia a penicilina'],
  [PORT_EVOLUCAO, EVOLUCAO],
  ['Cefaleia em pressão na testa há 3 dias, pior no fim da tarde depois de horas de tela.', 'Cefaleia ao fim do dia há 2 semanas. PA domiciliar em torno de 150/95 mmHg.'],
  ['Sem febre.', 'Nega febre e outros sintomas.'],
  ['Pausas de tela a cada 50 minutos.', 'Losartana 50 mg uma vez ao dia.'],
  ['Aumentar a ingestão de água.', 'Medir e anotar a pressão em casa. Dieta com pouco sal.'],
  ['Retorno em 14 dias.', 'Retorno em 30 dias com exames.'],
];

export const LAB = {
  file: 'exames-maria-lima.pdf',
  date: '07/09/2026',
  items: [
    { name: 'Creatinina', value: '0,8 mg/dL', ref: '0,5–1,1', ok: true },
    { name: 'Potássio', value: '4,3 mEq/L', ref: '3,5–5,1', ok: true },
    { name: 'Glicemia de jejum', value: '92 mg/dL', ref: '70–99', ok: true },
    { name: 'LDL colesterol', value: '138 mg/dL', ref: '< 130', ok: false },
  ],
} as const;

export const PA_SERIE = [
  { dia: '13/08', pa: '150/95' },
  { dia: '12/09', pa: '134/86' },
  { dia: '14/10', pa: '126/80' },
] as const;

export const RETORNO = { date: '12/09/2026', label: 'sáb., 12 de setembro', time: '10:30' } as const;
