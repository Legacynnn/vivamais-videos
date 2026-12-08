import { DOCTOR, PATIENT } from '../../jornada/kit/story';
import { DRUG, LAB, RETORNO } from './story';

export const DOC = { name: DOCTOR.name, first: DOCTOR.first, specialty: 'Clínica geral', photo: 'prontuario/julia.jpg' } as const;

export const CONSULTA_DIA = { label: '13 de agosto de 2026', slot: PATIENT.slot, duration: '18 min' } as const;

export const PLANTAO_CARD = {
  title: 'Plantão por vídeo',
  description: 'R$ 59,90 · o primeiro médico livre atende depois do pagamento.',
  cta: 'Ir para o pagamento',
} as const;

export type Seg = { text: string; cue: string; nth?: number };

export type QA = { q: string; time: string; segs: readonly Seg[] };

export const QA_DUVIDA: QA = {
  q: 'Posso tomar ibuprofeno com a losartana?',
  time: '21:40',
  segs: [
    { cue: 'resposta', text: 'Melhor **não tomar por conta própria**. O ibuprofeno pode **subir a pressão** e diminuir o efeito da losartana, além de pesar nos rins.' },
    { cue: 'medica', text: '\n\nPara a dor, fale antes com a **Dra. Júlia**. Se precisar de atendimento agora, o **plantão** atende em minutos.' },
    { cue: 'pronto', text: '\n\nDor forte com pressão muito alta ou visão embaçada: procure um pronto-socorro.' },
  ],
};

export const PREPARAR_PROMPT = {
  label: `O que perguntar a ${DOCTOR.name}?`,
  caption: `Clínica geral · amanhã às ${PATIENT.slot}`,
  message: `Tenho uma consulta de Clínica geral com ${DOCTOR.name} amanhã às ${PATIENT.slot}. Me ajude a montar uma lista de perguntas e o que devo contar ao médico.`,
} as const;

export const QA_PREPARAR: QA = {
  q: PREPARAR_PROMPT.message,
  time: '19:05',
  segs: [
    { cue: 'lista', text: 'Boa ideia chegar preparada. Leve isto para a consulta:\n\n### Para contar\n- As medidas de pressão das últimas 2 semanas, com dia e hora\n- Quando a dor de cabeça aparece e quanto tempo dura\n- Os remédios que você usa hoje' },
    { cue: 'perguntas', text: '\n\n### Para perguntar\n- Preciso de remédio para a pressão?\n- Quais exames devo fazer?\n- O que mudar na alimentação?' },
  ],
};

const labLine = (item: (typeof LAB.items)[number]) => `- **${item.name}** ${item.value} (ref. ${item.ref}): ${item.ok ? 'dentro da faixa' : '**um pouco acima**'}`;

export const EXAME_ASK = 'Explique meu último exame';

export const EXAME_FILE = { name: LAB.file, size: '1,2 MB' } as const;

export const QA_EXAME: QA = {
  q: EXAME_ASK,
  time: '18:32',
  segs: [
    { cue: 'resultado', text: `Seu exame de **${LAB.date}** tem ${String(LAB.items.length)} resultados:\n\n${LAB.items.filter((i) => i.ok).map(labLine).join('\n')}` },
    { cue: 'colesterol', text: `\n${LAB.items.filter((i) => !i.ok).map(labLine).join('\n')}` },
    { cue: 'retorno', text: '\n\nO LDL um pouco alto não é urgente, mas vale **mostrar à sua médica no retorno**.' },
  ],
};

export const LAB_OUT = LAB.items.find((i) => !i.ok)?.name ?? 'LDL colesterol';

export const QA_CONSULTA: Record<'manha' | 'sal', QA> = {
  manha: {
    q: 'Por que tenho que tomar de manhã?',
    time: '21:32',
    segs: [
      { cue: 'explica', text: `A Dra. Júlia orientou **${DRUG} uma vez ao dia, pela manhã**. Tomar sempre no mesmo horário mantém o remédio agindo ao longo do dia e ajuda a não esquecer.` },
      { cue: 'prontuario', text: '\n\nNas Orientações ela também pediu para **medir e anotar a pressão em casa**. Leve as medidas no **retorno em 30 dias**.' },
      { cue: 'horario', text: '\n\nSe precisar mudar o horário, combine antes com a médica.' },
    ],
  },
  sal: {
    q: 'Preciso cortar o sal?',
    time: '21:32',
    segs: [
      { cue: 'explica', text: 'Não precisa cortar tudo. A orientação da Dra. Júlia foi **dieta com pouco sal**, junto com a losartana.' },
      { cue: 'prontuario', text: '\n\nNa prática: tempere com ervas e limão, prove antes de salgar e evite embutidos, salgadinhos e temperos prontos.' },
      { cue: 'retorno', text: '\n\nNo **retorno em 30 dias**, ela vai rever a pressão que você anotou.' },
    ],
  },
};

export const HABITOS_ASK = 'Minha médica pediu menos sal e medir a pressão. Me ajuda a montar uma rotina?';

export const QA_HABITOS: QA = {
  q: HABITOS_ASK,
  time: '12:10',
  segs: [
    { cue: 'manha', text: `Claro. Uma rotina simples, com o que a Dra. Júlia orientou:\n\n### Manhã\n- ${DRUG}, sempre no mesmo horário\n- Medir a pressão antes do café e anotar` },
    { cue: 'sal', text: '\n\n### Refeições\n- Pouco sal: tempere com ervas, limão e alho\n- Evite embutidos, salgadinhos e temperos prontos' },
    { cue: 'caminhada', text: '\n\n### Na semana\n- Caminhada de 30 minutos, se a médica liberar\n\nLeve as anotações da pressão no retorno.' },
  ],
};

export const TRECHO = { time: '14:46', text: 'Tome a losartana de manhã, um comprimido, todo dia no mesmo horário.' } as const;

export const QA_TRANSCRICAO: QA = {
  q: 'A médica falou pra tomar de manhã ou à noite?',
  time: '22:14',
  segs: [
    { cue: 'responde', text: `De **manhã**. Na consulta de hoje, a Dra. Júlia disse:\n\n> ${TRECHO.text}` },
    { cue: 'orientacoes', text: '\n\nIsso também está nas **Orientações** da sua consulta.' },
  ],
};

export const TRECHO_CHIP = `Trecho da consulta · ${TRECHO.time}`;

export type Habito = { key: string; icon: 'pill' | 'activity' | 'utensils' | 'footprints'; title: string; detail: string; reminder: string | null; cue: string };

export const HABITOS: readonly Habito[] = [
  { key: 'losartana', icon: 'pill', title: DRUG, detail: '1 comprimido pela manhã', reminder: 'Lembrete às 08:00', cue: 'losartana' },
  { key: 'pressao', icon: 'activity', title: 'Medir a pressão', detail: '2 vezes ao dia, anotar no app', reminder: 'Lembretes às 08:00 e 20:00', cue: 'pressao' },
  { key: 'sal', icon: 'utensils', title: 'Menos sal', detail: 'Nas refeições, sem embutidos e temperos prontos', reminder: null, cue: 'sal' },
  { key: 'caminhada', icon: 'footprints', title: 'Caminhada de 30 min', detail: '5 vezes por semana', reminder: 'Lembrete às 18:30', cue: 'caminhada' },
];

export const PLANO_PUSH = { when: '08:00', title: 'Hora da losartana', body: `1 comprimido de ${DRUG}. Depois, meça a pressão.` } as const;

export const RETORNO_LINE = `Retorno com ${DOCTOR.name} · ${RETORNO.label}`;
