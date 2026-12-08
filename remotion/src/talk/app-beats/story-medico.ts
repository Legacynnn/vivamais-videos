import { ANAMNESE, PATIENT } from '../../jornada/kit/story';
import type { DoctorPlanItem } from './ports/DoctorPlan';
import type { ReviewItem, ReviewSkillView } from './ports/DoctorReview';
import type { Heard } from './ports/DoctorSheet';
import { DRUG, LAB, ORIENTACOES, RETORNO } from './story';

export const FALTA_ANSWER = [
  'Pelo que já foi conversado, ainda faltam três pontos:',
  [
    '1. **Anti-inflamatórios**: usa ibuprofeno ou parecido para a dor de cabeça? Eles sobem a pressão e interagem com a losartana.',
    '2. **Histórico familiar**: pais ou irmãos com pressão alta?',
    '3. **Sono**: ronca ou acorda cansada? Apneia também eleva a pressão.',
  ].join('\n'),
].join('\n\n');

export const CID_ANSWER = 'Pela PA domiciliar em torno de 150/95 mmHg há duas semanas, sem outra causa na conversa, o CID que melhor cabe é **I10 Hipertensão essencial (primária)**.';

export const CID_ROW = 'I10 Hipertensão essencial (primária)';

export const CID_HEARD: readonly Heard[] = [{ who: 'Paciente', at: '00:03', text: 'A pressão em casa deu perto de 15 por 9,5 nessas duas semanas.' }];

export const ORIENT_LABEL = 'Ouvido às 14:41 · conduta combinada na consulta';

export const ORIENT_HEARD: readonly Heard[] = [{ who: 'Você', at: '04:12', text: 'E vamos pedir exames de sangue e você anota a pressão em casa.' }];

export const ORIENT_TEXT = ORIENTACOES;

export const LAB_FILE = { name: LAB.file, size: '384 KB' };

export const LAB_ASK = 'Analise os resultados destes exames.';

export const LAB_ANSWER = [
  `Li o arquivo de ${LAB.date}:`,
  LAB.items.map((item) => `- **${item.name}** ${item.value} (ref. ${item.ref})${item.ok ? '' : ': **acima da referência**'}`).join('\n'),
  'Função renal e potássio normais para seguir com a losartana. O LDL vale conversar no retorno.',
].join('\n\n');

export const LAB_FLAG = LAB.items.findIndex((item) => !item.ok);

export const PRE_RETEXT: readonly (readonly [string, string])[] = [
  [ANAMNESE.answer, 'A pressão em casa está dando perto de 15 por 9,5 e tenho dor de cabeça no fim do dia.'],
  [ANAMNESE.summary.join(' '), 'PA domiciliar em torno de 150/95 mmHg há 2 semanas, com cefaleia ao fim do dia. Nega febre e outros sintomas.'],
  [PATIENT.allergy, 'Penicilina'],
];

export const PRE_PLAN_SUMMARY = 'Primeira consulta por pressão alta em casa: confirmar a hipertensão, afastar sinais de alarme e definir o tratamento.';

export const PRE_PLAN: readonly DoctorPlanItem[] = [
  { id: 'q1', kind: 'question', level: 'critical', text: 'Sinais de alarme: dor no peito, falta de ar, alteração visual' },
  { id: 'q2', kind: 'question', level: 'important', text: 'Uso de anti-inflamatórios para a dor de cabeça' },
  { id: 'q3', kind: 'question', level: 'info', text: 'Sal, álcool e atividade física' },
  { id: 'w1', kind: 'watch', level: 'important', text: 'Hipertensão arterial estágio 2' },
  { id: 'k1', kind: 'key_info', level: 'important', text: 'Alergia a penicilina' },
  { id: 'c1', kind: 'check', level: 'important', text: 'Função renal e potássio antes de iniciar a losartana' },
];

export type ReviewKey = 'receita' | 'auditoria' | 'plano-retorno';

export const REVIEWS: Record<ReviewKey, { view: ReviewSkillView; items: readonly ReviewItem[] }> = {
  receita: {
    view: { title: 'Revisão da receita', description: 'Duplicidade, controlados, alergias e interações da receita antes de assinar.', showLevel: true, editable: false, grouped: true },
    items: [
      {
        id: 'r1',
        level: 'important',
        kind: 'Alerta',
        topic: 'Interação',
        text: 'Losartana com ibuprofeno, que a paciente usa para a dor de cabeça: o anti-inflamatório reduz o efeito da losartana e pode piorar a função renal.',
        evidence: [
          { quote: DRUG, section: 'receita' },
          { quote: 'Tomo ibuprofeno quando a dor de cabeça aperta.', section: 'anamnese' },
        ],
      },
    ],
  },
  auditoria: {
    view: { title: 'Auditoria final', description: 'Alertas, inconsistências e lacunas do prontuário antes de assinar.', showLevel: true, editable: false, grouped: false },
    items: [
      {
        id: 'a1',
        level: 'important',
        kind: 'Alerta',
        text: 'Sinais de alarme da hipertensão (dor no peito, falta de ar, alteração visual) não constam nas orientações.',
        evidence: [{ quote: ORIENTACOES, section: 'Orientações' }],
      },
    ],
  },
  'plano-retorno': {
    view: { title: 'Plano de retorno', description: 'Tarefas e lembretes para o retorno, a partir da conduta registrada.', showLevel: false, editable: false, grouped: false },
    items: [
      { id: 'p1', level: 'info', kind: null, text: 'Reavaliar pressão em 30 dias', evidence: [{ quote: 'Retorno em 30 dias com exames.', section: 'Orientações' }] },
      { id: 'p2', level: 'info', kind: null, text: 'Conferir potássio e creatinina no retorno', evidence: [{ quote: 'Creatinina, potássio, perfil lipídico e glicemia', section: 'Pedido de exame' }] },
      { id: 'p3', level: 'info', kind: null, text: 'Rever o diário da pressão no retorno', evidence: [{ quote: 'Medir e anotar a pressão em casa.', section: 'Orientações' }] },
    ],
  },
};

export const SEQUENCIA = {
  pageLabel: '10 de set.',
  weekdays: ['Qui', 'Sex', 'Sáb', 'Dom', 'Seg', 'Ter', 'Qua'],
  days: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
  pick: 2,
  dateLabel: 'sábado, 12 de setembro',
  slots: ['08:30', '09:00', RETORNO.time, '11:30'],
  time: RETORNO.time,
  options: ['Não repetir', 'Semanal', 'Mensal'],
  picked: 'Mensal',
  dates: [
    { day: '12/09', label: 'sáb., 12/09', time: RETORNO.time },
    { day: '12/10', label: 'seg., 12/10', time: RETORNO.time },
    { day: '12/11', label: 'qui., 12/11', time: RETORNO.time },
  ],
  toast: 'Reconsultas agendadas. O paciente será avisado.',
} as const;
