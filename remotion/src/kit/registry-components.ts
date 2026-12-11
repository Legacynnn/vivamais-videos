import type { ComponentType } from 'react';
import type { Entry } from '../registry';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const FOLDER = 'Kit · Componentes';
const V = 1080;

type Def = { id: string; title: string; frames: number; description: string; usage: string; source: string; tags: string[]; pick: () => Promise<unknown> };

const make = (d: Def): Entry => ({
  id: d.id,
  title: d.title,
  folder: FOLDER,
  fps: 30,
  width: V,
  height: 1920,
  description: d.description,
  usage: d.usage,
  source: d.source,
  tags: d.tags,
  load: async () => ({ component: as(await d.pick()), durationInFrames: d.frames }),
});

const DEFS: Def[] = [
  { id: 'comp-callout', title: 'Callout na tela', frames: 100, description: 'Rótulo com haste apontando para um detalhe da tela real. Use para nomear um botão ou card sem tirar o aparelho do quadro.', usage: `<UiCallout targets={[{ at: pointOn(place, x, y), label: "Super IA", from: 14, side: "above", reach: 90 }]} />`, source: 'remotion/src/kit/components/ui-callout.tsx', tags: ['callout','rótulo','tela'], pick: async () => (await import('./components/demos')).DemoCallout },
  { id: 'comp-bento', title: 'Grade de recursos', frames: 100, description: 'Cards claros montando uma grade de recursos, um a um. Use no resumo de benefícios (até 5 cards, um pode ocupar a linha toda).', usage: `<BentoBuild tiles={[{ title: "Consulta", text: "...", icon: "calendar" }, { title: "Super IA", text: "...", icon: "sparkle", span: 2 }]} />`, source: 'remotion/src/kit/components/bento.tsx', tags: ['grade','recursos','benefícios'], pick: async () => (await import('./components/demos')).DemoBento },
  { id: 'comp-cta-marca', title: 'CTA vira a marca', frames: 120, description: 'Chips dos recursos se juntam e viram o símbolo Viva Mais, depois título e botão. Use no fecho do vídeo. O logo vem de brand/logos, sem recolorir.', usage: `<CtaMark chips={["Consulta", "Receita"]} title="Mais saúde pra você" action="Baixe o Viva Mais" />`, source: 'remotion/src/kit/components/cta-mark.tsx', tags: ['fecho','cta','logo'], pick: async () => (await import('./components/demos')).DemoCta },
  { id: 'comp-agente', title: 'IA trabalhando', frames: 120, description: 'Passos da Super IA rodando: spinner violeta vira check, com detalhe de cada resultado. Use para mostrar a IA preparando algo.', usage: `<AgentRun steps={[{ label: "Lendo seu histórico", detail: "3 consultas" }]} />`, source: 'remotion/src/kit/components/agent-run.tsx', tags: ['ia','passos','agente'], pick: async () => (await import('./components/demos')).DemoAgent },
  { id: 'comp-digitando', title: 'Digitando num campo', frames: 110, description: 'Campo que recebe texto letra a letra com cursor piscando e botão que ativa e é pressionado. Use em formulários e anamnese.', usage: `<TypeField label="Qual o seu sintoma?" value="Dor no joelho" button="Continuar" />`, source: 'remotion/src/kit/components/type-field.tsx', tags: ['campo','digitação','formulário'], pick: async () => (await import('./components/demos')).DemoType },
  { id: 'comp-tour', title: 'Passeio por telas', frames: 140, description: 'Celular que troca de tela real em sequência, com rótulo e indicador do passo. Use para mostrar um fluxo curto.', usage: `<ScreenTour steps={[{ id: "client-home--helena", label: "Início", at: 0 }, { id: "search-results--cardio", label: "Busque", at: 40 }]} />`, source: 'remotion/src/kit/components/screen-tour.tsx', tags: ['fluxo','telas','passos'], pick: async () => (await import('./components/demos')).DemoTour },
  { id: 'comp-palco', title: 'Palco e destaque', frames: 110, description: 'Aparelho que sobe ao palco e um contorno violeta que destaca uma área inteira da tela com legenda. Use para chamar o olhar sem zoom.', usage: `<Stage><Phone place={place}>...</Phone></Stage>
<Spotlight place={place} rect={rect} from={36} label="Sua próxima consulta" />`, source: 'remotion/src/kit/components/stage.tsx', tags: ['destaque','palco','foco'], pick: async () => (await import('./components/demos')).DemoStage },
  { id: 'comp-toast', title: 'Notificação chegando', frames: 110, description: 'Notificação que desce do topo: consulta confirmada e receita pronta. Use para marcar um resultado do app.', usage: `<Toast icon="calendar" title="Consulta confirmada" body="Dr. Rafael Menezes, amanhã às 10:00" from={10} />`, source: 'remotion/src/kit/components/toast.tsx', tags: ['notificação','aviso'], pick: async () => (await import('./components/demos')).DemoToast },
  { id: 'comp-chat-ia', title: 'Conversa com a Super IA', frames: 130, description: 'Balão violeta do usuário, pensando e resposta da IA palavra a palavra, no visual do chat real.', usage: `<ChatExchange question="Como tomo a receita?" answer="Dipirona 500 mg de 6 em 6 horas." />`, source: 'remotion/src/kit/components/chat.tsx', tags: ['ia','chat','super ia'], pick: async () => (await import('./components/demos')).DemoChat },
  { id: 'comp-numeros', title: 'Números e selos', frames: 100, description: 'Cards de número com contagem e selos de confiança. Use para dados rápidos e provas.', usage: `<StatChip stat={{ value: 98, suffix: "%", label: "atendidos no dia" }} from={8} />
<Badge label="CRM conferido" from={34} />`, source: 'remotion/src/kit/components/stat-chip.tsx', tags: ['número','selo','métrica'], pick: async () => (await import('./components/demos')).DemoStat },
  { id: 'comp-medico', title: 'Card de médico', frames: 90, description: 'Retrato, nome, CRM, especialidade, nota e próximo horário. Use ao apresentar o especialista.', usage: `<DoctorCard doctor={DOCTOR_RAFAEL} from={8} />`, source: 'remotion/src/kit/components/doctor-card.tsx', tags: ['médico','perfil','crm'], pick: async () => (await import('./components/demos')).DemoDoctor },
  { id: 'comp-checklist', title: 'Checklist com progresso', frames: 130, description: 'Card com barra de progresso e itens que marcam um a um. Use para preparação de consulta e etapas.', usage: `<ChecklistCard title="Antes de entrar" items={["Documento enviado", "Anamnese preenchida"]} />`, source: 'remotion/src/kit/components/checklist.tsx', tags: ['progresso','checklist'], pick: async () => (await import('./components/demos')).DemoChecklist },
  { id: 'comp-plano', title: 'Card de plano e preço', frames: 100, description: 'Plano com preço grande, benefícios que entram em fila e botão. Os valores são exemplo: troque pelo preço aprovado.', usage: `<PlanCard plan={{ name: "Plano Viva Mais", price: "R$ 29,90", period: "/mês", perks: [...], cta: "Assinar agora" }} />`, source: 'remotion/src/kit/components/plan-card.tsx', tags: ['preço','plano'], pick: async () => (await import('./components/demos')).DemoPlan },
  { id: 'comp-data', title: 'Escolha de data e horário', frames: 110, description: 'Faixa de dias e horários livres; dia e horário são marcados em sequência. Use ao mostrar o agendamento.', usage: `<DatePick day={1} slot={1} dayAt={30} slotAt={54} />`, source: 'remotion/src/kit/components/date-pick.tsx', tags: ['agenda','data','horário'], pick: async () => (await import('./components/demos')).DemoDate },
  { id: 'comp-fileira-planos', title: 'Fileira de planos', frames: 240, description: 'Cartões de plano apagados numa trilha; o destaque anda de um para o outro, o escolhido sobe e ganha cor com equipe e recursos. Sem preço.', usage: `<PlanRow plans={[{ name: "Essencial", team: "Clínico", features: ["Receita digital, se indicada"] }]} steps={[34, 96, 150]} />`, source: 'remotion/src/kit/components/plan-row.tsx', tags: ['candidato','planos','cartões'], pick: async () => (await import('./components/plan-row.demo')).DemoPlanRow },
  { id: 'comp-diagrama-hub', title: 'Diagrama com a marca no centro', frames: 150, description: 'Tile violeta com o símbolo encolhe até o tamanho de ícone e liga dois nós de foto por pontilhados que se desenham da esquerda para a direita.', usage: `<HubDiagram centre={{ x: 540, y: 900 }} reach={392} tileAt={14} left={{ label: "Médicos", at: 36, slot: true }} right={{ label: "Paciente", at: 52, photo: "people/glp1/paciente.jpg" }} />`, source: 'remotion/src/kit/components/hub-diagram.tsx', tags: ['candidato','diagrama','marca'], pick: async () => (await import('./components/hub-diagram.demo')).DemoHub },
  { id: 'comp-fileira-medicos', title: 'Pilha que abre em fileira', frames: 180, description: 'Pilha de três avatares abre numa fileira de cartões de profissionais que deriva para a esquerda. Só especialidade no rótulo.', usage: `<AvatarRow people={people} stackAt={{ x: 148, y: 900 }} from={0} openAt={40} y={900} />`, source: 'remotion/src/kit/components/avatar-row.tsx', tags: ['candidato','médicos','fileira'], pick: async () => (await import('./components/avatar-row.demo')).DemoAvatarRow },
  { id: 'comp-esteira-pills', title: 'Esteira de pills', frames: 160, description: 'Pills de texto e de logo entram rolando pelas laterais em fileiras de sentidos opostos e seguem em deriva lenta.', usage: `<PillConveyor rows={[{ y: 1040, dir: "left", items: [{ logo: "logos/pharmacies/drogasil.svg", ratio: 3.2 }, { text: "Cupom nas farmácias parceiras" }] }]} from={10} />`, source: 'remotion/src/kit/components/pill-conveyor.tsx', tags: ['candidato','pills','esteira'], pick: async () => (await import('./components/pill-conveyor.demo')).DemoPillConveyor },
];

export const COMPONENT_ENTRIES: Entry[] = DEFS.map(make);
