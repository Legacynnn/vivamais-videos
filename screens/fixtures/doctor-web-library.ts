import { doctorWebBase } from '@screens/fixtures/doctor-web';

const page = <T,>(results: T[]) => ({ links: { next: null, previous: null }, total: results.length, page: 1, page_size: 100, total_pages: 1, results });

const type = (code: string, name: string, document: string, order: number, extra: Record<string, unknown> = {}) => ({
  code,
  name,
  document,
  required_blocks: [],
  icon: null,
  is_own: false,
  order,
  professions: [],
  ...extra,
});

export const moduleTypes = [
  type('anamnese', 'Anamnese', 'prontuario', 1),
  type('exame_fisico', 'Exame físico', 'prontuario', 2),
  type('diagnostico', 'Hipóteses diagnósticas', 'prontuario', 3),
  type('evolucao', 'Evolução', 'prontuario', 4),
  type('plano_terapeutico', 'Plano terapêutico', 'prontuario', 5),
  type('orientacoes', 'Orientações', 'prontuario', 6),
  type('receita', 'Receita', 'receita', 7, { required_blocks: ['medication'] }),
  type('exames', 'Pedido de exames', 'pedido_exames', 8),
  type('atestado', 'Atestado', 'atestado', 9),
  type('encaminhamento', 'Encaminhamento', 'encaminhamento', 10),
  type('relatorio', 'Relatório', 'relatorio', 11),
  type('avaliacao_infantil', 'Marcos do desenvolvimento', 'prontuario', 12, { icon: 'baby', is_own: true }),
  type('avaliacao_pele', 'Mapeamento de lesões', 'prontuario', 13, { icon: 'eye', is_own: true }),
  type('escala_humor', 'Escalas de humor', 'prontuario', 14, { icon: 'brain', is_own: true }),
];

const byCode = Object.fromEntries(moduleTypes.map((t) => [t.code, t]));

const text = (value: string) => ({ type: 'paragraph', content: [{ type: 'text', text: value }] });
const heading = (value: string) => ({ type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: value }] });

const sectionBodies: Record<string, { title: string; content: unknown[] }> = {
  anamnese: { title: 'Queixa e história da doença atual', content: [heading('Queixa principal'), text('Início, duração e evolução dos sintomas.'), heading('História da doença atual'), text('Fatores de melhora e piora, tratamentos já tentados.')] },
  exame_fisico: { title: 'Sinais vitais e exame segmentar', content: [heading('Sinais vitais'), text('PA, FC, FR, Tax, SpO₂.'), heading('Exame segmentar'), text('Aspecto geral, ausculta cardiopulmonar, abdome, extremidades.')] },
  diagnostico: { title: 'Hipóteses e CID-10', content: [text('Hipótese principal e diferenciais, com CID-10.')] },
  evolucao: { title: 'Evolução do retorno', content: [text('Resposta ao tratamento desde a última consulta.')] },
  plano_terapeutico: { title: 'Conduta', content: [text('Plano terapêutico, metas e prazo de reavaliação.')] },
  orientacoes: { title: 'Orientações ao paciente', content: [text('Cuidados, sinais de alerta e quando retornar.')] },
  receita: { title: 'Receita simples', content: [text('Medicamentos com posologia.')] },
  exames: { title: 'Exames laboratoriais e de imagem', content: [text('Exames laboratoriais e de imagem.')] },
  atestado: { title: 'Atestado de comparecimento', content: [text('Atesto que o paciente esteve em consulta.')] },
  encaminhamento: { title: 'Encaminhamento', content: [text('Encaminho para avaliação especializada.')] },
  relatorio: { title: 'Relatório médico', content: [text('Resumo clínico para fins de acompanhamento.')] },
  avaliacao_infantil: { title: 'Marcos do desenvolvimento', content: [heading('Motor'), text('Sustento cefálico, sentar, engatinhar, andar.'), heading('Linguagem'), text('Balbucio, primeiras palavras, frases.')] },
  avaliacao_pele: { title: 'Mapeamento de lesões', content: [text('Localização, tamanho, bordas, cor e evolução.')] },
  escala_humor: { title: 'Escalas de humor', content: [text('PHQ-9, GAD-7 e observações.')] },
};

const section = (modelId: string, index: number, code: string, title?: string) => ({
  id: `${modelId}-s${index}`,
  order: index + 1,
  type: byCode[code],
  title: title ?? sectionBodies[code].title,
  content: { type: 'doc', content: sectionBodies[code].content },
  slots: [],
  behavior: { standalone: code === 'receita' || code === 'atestado', requires_signature: ['receita', 'atestado', 'exames', 'encaminhamento', 'relatorio'].includes(code), patient_app: ['receita', 'atestado', 'exames'].includes(code) },
  locked_nodes: [],
  document_classes: [],
});

const model = (id: string, title: string, isVivaMais: boolean, codes: string[], extra: Record<string, unknown> = {}) => ({
  id,
  title,
  owner: isVivaMais ? null : 'doc-camila',
  is_viva_mais: isVivaMais,
  based_on: null,
  default_for: null,
  professions: [],
  specialties: [],
  sections: codes.map((code, index) => section(id, index, code)),
  created_at: '2026-03-10T10:00:00-03:00',
  updated_at: '2026-11-18T16:20:00-03:00',
  ...extra,
});

const full = ['anamnese', 'exame_fisico', 'diagnostico', 'plano_terapeutico', 'orientacoes', 'receita', 'exames', 'atestado'];

export const recordModels = [
  model('mod-geral', 'Clínica geral', false, full),
  model('mod-retorno', 'Retorno', false, ['evolucao', 'exame_fisico', 'diagnostico', 'plano_terapeutico', 'receita', 'exames']),
  model('mod-pediatria', 'Pediatria', false, ['anamnese', 'avaliacao_infantil', 'exame_fisico', 'diagnostico', 'orientacoes', 'receita', 'atestado']),
  model('mod-mental', 'Saúde mental', false, ['anamnese', 'escala_humor', 'diagnostico', 'plano_terapeutico', 'orientacoes', 'receita']),
  model('mod-derma', 'Dermatologia', false, ['anamnese', 'avaliacao_pele', 'diagnostico', 'plano_terapeutico', 'receita', 'exames']),
  model('mod-vm-consulta', 'Consulta Viva Mais', true, full, { default_for: 'consulta' }),
  model('mod-vm-plantao', 'Plantão Viva Mais', true, ['anamnese', 'exame_fisico', 'diagnostico', 'orientacoes', 'receita', 'atestado'], { default_for: 'plantao' }),
  model('mod-vm-retorno', 'Retorno Viva Mais', true, ['evolucao', 'diagnostico', 'plano_terapeutico', 'receita']),
  model('mod-vm-soap', 'SOAP', true, ['anamnese', 'exame_fisico', 'diagnostico', 'plano_terapeutico']),
];

const cell = (id: string | null, source: string | null) => ({ id, source });

export const careDefaults = {
  main_profession: 'medico',
  professions: ['medico'],
  general: { anamnese_form: 'form-geral', record_model_consulta: 'mod-geral', record_model_plantao: null },
  specialties: [],
  effective: {
    general: {
      anamnese_form: cell('form-geral', 'general'),
      record_model_consulta: cell('mod-geral', 'general'),
      record_model_plantao: cell('mod-vm-plantao', 'viva_mais'),
    },
    specialties: [],
  },
};

const q = (n: number, label: string, kind: string, extra: Record<string, unknown> = {}) => ({ id: `q${n}`, label, kind, required: false, options: [], ...extra });
const opt = (id: string, label: string) => ({ id, label });

const anamneseSections = [
  {
    id: 'sec-queixa',
    title: 'Queixa e sintomas',
    one_per_screen: false,
    questions: [
      q(1, 'Qual o motivo da consulta?', 'long_text', { required: true, variable: 'queixa' }),
      q(2, 'Há quanto tempo você sente isso?', 'single_choice', { required: true, options: [opt('o1', 'Menos de 1 semana'), opt('o2', '1 a 4 semanas'), opt('o3', 'Mais de 1 mês')] }),
      q(3, 'Qual a intensidade da dor?', 'pain', { help: '0 é sem dor, 10 é a pior dor possível.' }),
      q(4, 'Teve febre?', 'yes_no'),
      q(5, 'Quando a febre começou?', 'date', { show_if: { question: 'q4', equals: true } }),
    ],
  },
  {
    id: 'sec-hist',
    title: 'Histórico de saúde',
    one_per_screen: false,
    questions: [
      q(6, 'Você tem alergias?', 'allergies', { variable: 'alergias' }),
      q(7, 'Usa algum medicamento?', 'medications', { variable: 'medicamentos' }),
      q(8, 'Condições já diagnosticadas', 'multi_choice', { options: [opt('c1', 'Hipertensão'), opt('c2', 'Diabetes'), opt('c3', 'Asma'), opt('c4', 'Tireoide'), opt('c5', 'Nenhuma')] }),
      q(9, 'Peso atual', 'number', { unit: 'kg', min: 2, max: 300, step: 0.1 }),
    ],
  },
  {
    id: 'sec-hab',
    title: 'Hábitos',
    one_per_screen: false,
    questions: [
      q(10, 'Como está o seu humor nos últimos dias?', 'mood'),
      q(11, 'Tem exames recentes para enviar?', 'attachments'),
    ],
  },
];

const anamneseForm = (id: string, title: string, kind: string, isVivaMais: boolean, sections: unknown[], extra: Record<string, unknown> = {}) => ({
  id,
  title,
  kind,
  owner: isVivaMais ? null : 'doc-camila',
  is_viva_mais: isVivaMais,
  professions: [],
  specialties: [],
  based_on: null,
  based_on_form: null,
  based_on_number: null,
  update_available: false,
  latest_version: { id: `${id}-v${extra.version ?? 1}`, number: extra.version ?? 1, sections, scoring: { enabled: false, ranges: [] }, created_at: '2026-10-20T09:00:00-03:00' },
  versions: Array.from({ length: Number(extra.version ?? 1) }, (_, i) => ({ id: `${id}-v${i + 1}`, number: i + 1, created_at: new Date(Date.UTC(2026, 2 + i * 2, 12, 12)).toISOString() })),
  created_at: '2026-03-12T09:00:00-03:00',
  updated_at: '2026-11-10T15:00:00-03:00',
});

const shortSections = (n: number) => [
  { id: 'sec-a', title: 'Perguntas', one_per_screen: false, questions: Array.from({ length: n }, (_, i) => q(i + 1, ['Como você se sente hoje?', 'O sintoma piora à noite?', 'Teve mudança de apetite?', 'Dorme bem?', 'Alguma novidade desde a última consulta?', 'Tem dúvidas para o médico?', 'Está usando os medicamentos como combinado?', 'Houve piora nos últimos dias?'][i % 8], 'yes_no')) },
];

export const anamneseForms = [
  anamneseForm('form-geral', 'Anamnese clínica geral', 'consulta', false, anamneseSections, { version: 3 }),
  anamneseForm('form-retorno', 'Anamnese de retorno', 'consulta', false, shortSections(5), { version: 2 }),
  anamneseForm('form-pediatria', 'Anamnese pediátrica', 'consulta', false, shortSections(8)),
  anamneseForm('form-phq9', 'PHQ-9 · rastreio de depressão', 'instrumento', true, shortSections(8)),
  anamneseForm('form-gad7', 'GAD-7 · rastreio de ansiedade', 'instrumento', true, shortSections(7)),
  anamneseForm('form-vm', 'Anamnese Viva Mais', 'consulta', true, anamneseSections, { version: 5 }),
  anamneseForm('form-plantao', 'Anamnese do plantão', 'plantao', true, shortSections(6)),
];

export const trackedFields = [
  { id: 'tf-pa', key: 'pressao_arterial', label: 'Pressão arterial', kind: 'number', unit: 'mmHg', options: [], owner: null, is_viva_mais: true, created_at: '2026-03-01T10:00:00-03:00', updated_at: '2026-03-01T10:00:00-03:00' },
  { id: 'tf-peso', key: 'peso', label: 'Peso', kind: 'number', unit: 'kg', options: [], owner: null, is_viva_mais: true, created_at: '2026-03-01T10:00:00-03:00', updated_at: '2026-03-01T10:00:00-03:00' },
];

const skill = (id: string, title: string, summary: string, placements: string[], instructions: string) => ({ id, title, summary, instructions, suspended: false, placements });

export const standardSkills = [
  skill('p01_pre_consult_summary', 'Resumo pré-consulta', 'Resume a anamnese e o histórico antes de entrar na sala', ['precall'], 'Resuma a anamnese em até cinco linhas, destacando queixa, alergias e medicamentos em uso.'),
  skill('p02_missing_questions', 'Perguntas que faltam', 'Sugere o que ainda não foi perguntado durante a consulta', ['room'], 'Compare a conversa com a anamnese e liste o que falta perguntar.'),
  skill('p03_alarm_signs', 'Sinais de alarme', 'Avisa quando a conversa traz sinais de gravidade', ['room'], 'Alerte para sinais de alarme citados pelo paciente.'),
  skill('p04_hypotheses', 'Hipóteses e diferenciais', 'Organiza hipóteses diagnósticas e diferenciais', ['room'], 'Liste hipóteses ordenadas por probabilidade, com os achados que sustentam cada uma.'),
  skill('p05_exams', 'Exames pertinentes', 'Sugere exames conforme as hipóteses', ['room'], 'Sugira exames pertinentes e justifique cada um.'),
  skill('p09_prescription', 'Revisão da receita', 'Confere duplicidade, controlados, alergias e interações', ['finalize'], 'Revise a receita procurando duplicidades, interações e conflitos com alergias.'),
  skill('p12_evolution_draft', 'Evolução assistida', 'Rascunha a evolução clínica a partir da consulta', ['finalize'], 'Escreva um rascunho de evolução clínica no estilo SOAP.'),
  skill('p13_final_audit', 'Auditoria final', 'Confere o prontuário antes de assinar', ['finalize'], 'Confira se queixa, hipóteses e conduta estão coerentes e completas.'),
  skill('p15_return_plan', 'Plano de retorno', 'Propõe o prazo e os motivos de retorno', ['finalize'], 'Proponha prazo de retorno e sinais para antecipar.'),
];

const version = (number: number, instructions: string, createdAt: string) => ({ number, instructions, created_at: createdAt });

const ownSkill = (id: string, name: string, description: string, base: string | undefined, versions: ReturnType<typeof version>[]) => ({
  id,
  name,
  description,
  ...(base ? { base_skill: base } : {}),
  current_version: versions[versions.length - 1],
  versions,
  created_at: versions[0].created_at,
  updated_at: versions[versions.length - 1].created_at,
});

export const doctorSkills = [
  ownSkill('sk-hipert', 'Hipertensão: checklist de retorno', 'Confere adesão, medidas domiciliares e metas pressóricas nos retornos.', 'p13_final_audit', [
    version(1, 'Confira adesão ao anti-hipertensivo, medidas domiciliares e meta de PA.', '2026-09-02T11:00:00-03:00'),
    version(2, 'Confira adesão, medidas domiciliares, meta de PA e sintomas de lesão de órgão-alvo.', '2026-10-14T09:30:00-03:00'),
  ]),
  ownSkill('sk-pediatria', 'Orientações pediátricas em linguagem simples', 'Reescreve as orientações para os responsáveis, sem jargão.', undefined, [
    version(1, 'Reescreva as orientações em linguagem simples para os responsáveis, com sinais de alerta.', '2026-10-28T15:10:00-03:00'),
  ]),
  ownSkill('sk-evolucao', 'Minha evolução', 'Evolução no meu formato: queixa, achados, conduta.', 'p12_evolution_draft', [
    version(1, 'Escreva a evolução em três parágrafos: queixa, achados, conduta.', '2026-08-19T10:00:00-03:00'),
    version(2, 'Escreva a evolução em três parágrafos curtos: queixa, achados, conduta. Sem abreviações incomuns.', '2026-11-05T17:45:00-03:00'),
    version(3, 'Escreva a evolução em três parágrafos curtos: queixa, achados, conduta. Cite o CID principal.', '2026-11-20T08:20:00-03:00'),
  ]),
];

export const standardSkillsShort = standardSkills.filter((s) => ['p01_pre_consult_summary', 'p04_hypotheses', 'p09_prescription', 'p12_evolution_draft', 'p13_final_audit'].includes(s.id));

export const libraryQueries: { key: unknown[]; data: unknown }[] = [
  { key: ['/consultations/record-module-types/'], data: moduleTypes },
  { key: ['/consultations/record-models/'], data: page(recordModels) },
  { key: ['/consultations/care-defaults/'], data: careDefaults },
  { key: ['/consultations/anamnese-forms/plantao/'], data: anamneseForms[6] },
  { key: ['/consultations/anamnese-forms/'], data: page(anamneseForms) },
  { key: ['/consultations/tracked-fields/'], data: page(trackedFields) },
  { key: ['/ai/skills/standard/'], data: standardSkillsShort },
  { key: ['/ai/doctor-skills/'], data: doctorSkills },
  { key: ['/ai/preferences/'], data: { plan_instructions: 'Comece pelas perguntas de adesão ao tratamento, destaque interações medicamentosas e não liste exames de rotina.', updated_at: '2026-11-12T09:00:00-03:00' } },
  ...recordModels.map((m) => ({ key: [`/consultations/record-models/${m.id}/`], data: m })),
  ...anamneseForms.map((f) => ({ key: [`/consultations/anamnese-forms/${f.id}/`], data: f })),
  ...doctorSkills.map((s) => ({ key: [`/ai/doctor-skills/${s.id}/`], data: s })),
];

export const libraryBase = [...libraryQueries, ...doctorWebBase];
