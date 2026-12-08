# Talk flows: catálogo de beats do app

Plano para a biblioteca de beats dos vídeos Médico real (`remotion/talks/<id>.json`, `src/talk/app-beats/`). Só plano; nada aqui foi construído.

Regra: todo beat mostra algo que existe no produto no pin atual (`monorepo.lock`, hml `36fb7fac4`, 2026-12-03). Cada linha cita o código.

Siglas de caminho:
- `M` = `.monorepo/apps/mobile/src/`
- `W` = `.monorepo/apps/web/`
- `C` = backend `apps/core/apps/`, fora do `.monorepo`. Ler com `git -C ~/www/vivamais/vivamais-monorepo show 36fb7fac4:apps/core/apps/<path>`.
- `R` = `remotion/src/`
- `S:` = id de tela em `screens/dist` (`node tools/screens-list.mjs paciente|medico|empresa`)
- `shot` = PNG já em `remotion/public/shots`

## 1. Mapa de funcionalidades

### Paciente (app mobile; web espelha a maior parte)

**Antes da consulta**
- Buscar especialista e filtrar: `M app/(client)/search.tsx`, `search-filters.tsx`, `search-specialty.tsx`. S: `search-results--*`, `search-filters--*`, `specialty-picker--*`.
- Perfil do médico, calendário e horário: `M app/(client)/doctor/[id].tsx`, `doctor-calendar.tsx`, `components/scheduling/ScheduleConsultationScreen.tsx`. S: `doctor-profile--*`, `doctor-calendar--*`.
- Pagamento (PIX, cartão, cupom): `M app/(client)/checkout/*`.
- Anamnese: passos, escala de dor, anexos e, no fim, compartilhar o histórico. Código: `M components/anamnese/AnamneseFillScreen.tsx`, `PainField.tsx`, `AttachmentsField.tsx`, `ShareStep.tsx`. S: `anamnese-fill--*`.
- Histórico compartilhado: opções "Só esta consulta" e "Todas as consultas", por categoria. Código: `M components/sharing/SharePicker.tsx`, `app/(client)/profile/privacy/professionals.tsx`.
- Pré-consulta do paciente: ticket, checklist, pagamento e anamnese pendente. Na home, o card mostra "Anamnese pendente", "Pagar consulta" ou "Tudo pronto". Código: `M components/consultation/pre-consultation/PreConsultationScreen.tsx`, `PrepChecklistCard.tsx`, `components/home/NextConsultHero.tsx`.
- Reagendar e cancelar: `M components/scheduling/RescheduleFlow.tsx`, `app/(client)/cancel-consultation.tsx`.
- Ficha de saúde em 4 passos: Dados básicos, Hábitos, Condições, Documentos (exames e laudos). Código: `M lib/profile/health-profile-steps.ts`, `components/profile/health-profile/DocumentsFields.tsx`. S: `health-profile--default`.

**Plantão 24h**
- Hub, anamnese do plantão, checkout, fila ("Você é o próximo"), mini-jogo "Pega Saúde" na fila e "Médico chamou". Código: `M components/plantao/*`, `plantao/game/CatchGameScreen.tsx:360`, `plantao/game/QueueTicker.tsx`. S: `plantao-*`.

**Durante a consulta**
- Videochamada: `M app/(client)/video-call.tsx`. S: `video-call--in-call`.
- Chat na chamada com envio de foto ou PDF: `M components/chat/CallChat`. S: `call-chat--photo`, `call-chat--pdf`.
- Consulta só por chat. S: `consult-chat--*`.

**Depois da consulta**
- Pós-consulta: bloco "Resumo" com diagnóstico, remédios e exames, mais "Orientações" (`therapeutic_plan.patient_guidelines`). Código: `M components/consultation/post/PostConsultationScreen.tsx`, `ConductBlock.tsx:52,166`, `lib/consultation/post/conduct.ts:105`. S: `post-consultation--preparing`, `--ready`.
- "Perguntar à IA": abre um chat da consulta com a skill `consultation_analysis`. Código: `M components/consultation/post/AskAiCard.tsx`, `app/(client)/consultation-ai-chat.tsx`.
- Documentos (receita, pedido, atestado) e push de documento assinado: `M components/consultation/post/DocumentList.tsx`, `components/documents/*`.
- Liberação do prontuário ("Pedir ao profissional"): `M components/consultation/post/RecordReleaseBlock.tsx`.
- Retorno:
  - O retorno sem custo quem marca é o médico. O paciente vê "Precisa de um retorno?" e depois "Retorno agendado · {dia}, sem custo." (`M lib/consultation/post/state.ts:155-176`, `ReconsultaBanner.tsx`).
  - Tocar no banner abre o perfil do médico (`PostConsultationScreen.tsx:334`).
- Renovação de receita ("Renove esta receita"), com checkout, pedidos e cancelamento. Código: `M components/consultation/post/RenewalBanner.tsx`, `components/renewal/RenewalCheckoutScreen.tsx`, `RenewalSuccessScreen.tsx`, `RenewalsScreen.tsx`.
- Avaliação da consulta: `M components/consultation/post/RatingSheet.tsx`.
- Campo acompanhado (tendência de um valor ao longo do tempo): `M components/tracked-values/TrackedFieldScreen.tsx`, `TrendLine.tsx`. Só leitura; os valores vêm de respostas de anamnese ou de blocos do prontuário.

**Super Inteligência (IA do paciente)**
- Chat livre: `M app/(client)/ai-chat.tsx`, `components/ai-chat/VivaAIChatScreen.tsx`.
  - Sugestões fixas: "Entender um sintoma", "Interpretar exame", "Dúvida sobre medicamento", "Preparar para consulta", "Saúde mental", "Hábitos saudáveis" (`M lib/ai-chat/ai-suggestions.ts:28-80`).
  - Prompts da home: "Entenda sua consulta", "Agende por mensagem", "Explique um exame" (`:92-117`) e "O que perguntar a {médico}?" (`components/ai-chat/home-prompts.ts:63`).
- Anexo de imagem, PDF ou áudio: `M components/ai-chat/AIComposer.tsx`, `lib/ai-chat/attachments.ts:19`.
- Horários dentro da conversa:
  - Card do médico com "Próximos horários" e "Ver agenda completa" (`M components/ai-chat/AIAvailabilityCard.tsx:164-196`).
  - O toque no horário abre o agendamento.
  - A IA não marca sozinha no app (`C ai/toolsets/availability.py`: só busca).
- Cards de ação para plantão e planos: `M components/ai-chat/AIAppActionCards.tsx`. Citações: `AICitations.tsx`.
- Memória da IA: `M app/(client)/profile/ai-memory.tsx`. Backend: `C ai/toolsets/memory.py` (`remember`, `forget_memory`, consentimento de saúde).
- Créditos de IA: `M app/(client)/ai-credits/*`.
- O que a análise da consulta lê: consulta, anamnese e prontuário. Não lê a transcrição (`C ai/runtime/skill_runs.py` `_scope`, `C ai/context/builders.py:67`).

**WhatsApp**
- A mesma IA responde no WhatsApp: `C ai/prompts/channels/whatsapp.md`.
- Envia documentos: `C ai/toolsets/documents.py` `get_document`.
- Abre o formulário (Flow) para marcar consulta: `C ai/toolsets/booking_flow.py:37` `open_booking_flow`.

**Planos e conta**
- Planos e checkout: `M app/(client)/plans/*`.
- Carteirinha: `M app/(client)/membership-card.tsx`. S: `my-plan--company`.
- Dependentes: `M app/(client)/profile/dependents/*`.
- Parceiros (clínica, laboratório, farmácia): `M app/(client)/partners/*`.

**Colaborador**
- Home de colaborador. S: `client-home-company--default`.
- Check-in "Como você está hoje?": `M components/home/WellbeingCheckinCard.tsx`.
- Crédito da empresa: `M app/(client)/profile/company-credit.tsx`, `credit-request.tsx`.
- Canal de denúncias: `M app/(client)/profile/reports/*`.

**GLP-1**
- Ficha GLP-1: `M components/glp1-quiz/Glp1QuizScreen.tsx`.

### Médico (app mobile e web desktop)

**Início e agenda**
- Home: próxima consulta, agenda do dia, renovações e resumo do mês. Código: `M components/dashboard/DoctorNextHero.tsx`, `TodayAgenda.tsx`, `RenewalRequestsCard.tsx`, `MonthSummary.tsx`. S: `doctor-dashboard--default`.
- Agenda e folga: `M components/doctor-agenda/DoctorAgendaScreen.tsx`, `BlockSheet.tsx`. S: `doctor-agenda--*`.
- Web: arrastar na grade, "Nova consulta" e "Novo paciente" (`R jornada/PRODUCT-FLOWS.md §2-3`).
- Nova consulta e novo paciente no mobile: `M app/(doctor)/create-consultation.tsx`, `new-patient.tsx`. Web: `W components/doctor/patients/PatientPicker.tsx`, `NewPatientSheet.tsx`.

**Pré-consulta**
- Resumo da anamnese por IA, pontos de atenção e "Plano da consulta" (grupos Perguntar, Diagnósticos a atentar, Informações importantes, Verificar). O painel diz "A IA confere a conversa a cada minuto." Código: `M components/consultation/doctor/PreConsultationDetails.tsx`, `components/ai-review/AnamneseAiCard.tsx`, `ai-review/plan/ConsultationPlanPanel.tsx`. Web: `W components/doctor/consultation/PrepareView.tsx`, `ai-plan/PlanWorkspace.tsx`.
- Lembrar o paciente: `M hooks/consultation/usePatientNotice.ts:29` ("Lembrete de consulta").
- Pedir outra anamnese: `M app/(doctor)/anamnese-request.tsx`.
- Pedir acesso ao histórico: `M components/patients/AccessRequestSheet.tsx`.

**Na sala**
- Transcrição ao vivo e folha "Ao vivo": `M components/medical-record/room/RoomLiveSheet.tsx`, `RoomTranscript.tsx`. Web: `W components/doctor/consultation-room/TranscriptPanel.tsx`.
- IA da consulta: atalhos "Revisar prontuário", "O que falta perguntar?", "Resumir a anamnese", "Sugerir CID" (`M components/ai-notebook/room/RoomAiStarters.tsx`).
- Propostas no prontuário:
  - A IA propõe, o médico aplica: `M ai-notebook/room/ProposalPreviewSheet.tsx`, `W consultation-room/ai/ProposalSheet.tsx`.
  - Backend: `C ai/toolsets/record.py:70` `suggest_record_edit`.
- Sugestão proativa: `M app/(doctor)/medical-record/suggestion.tsx`, `W components/doctor/ai-notebook/proactive/`.
- Plano ao vivo e avisos ("Lembrete", "Alerta", "Sugere incluir"): `M lib/ai-review/plan.ts:194`, `ai-review/plan/PlanNudges.tsx`.
- Widgets da IA: diferencial, comparação de remédios, casos semelhantes. Código: `W consultation-room/ai/parts/DifferentialList.tsx`, `DrugComparisonTable.tsx`, `SimilarCasesList.tsx`. Backend: `C ai/toolsets/widgets.py`.
- A IA lê a transcrição: `C ai/toolsets/consultation.py:26` `get_consultation_transcript`.
- Anotações privadas com linhas "IA · MM:SS": `W components/doctor/medical-record/PrivateNoteEditor.tsx`. Backend: `C ai/toolsets/notes.py`.
- Gravador presencial: `M components/scribe/ScribeSetupSheet.tsx`, `ScribeBand.tsx`, `VoiceChip.tsx`. Web: `W components/doctor/scribe/InPersonScribe.tsx`.
- Ficha do paciente na sala (abas Resumo, Condições, Hábitos, Exames): `W components/doctor/medical-record/PatientContextSheet.tsx`.

**Prescrição, documentos e finalização**
- Receita escrita no prontuário: `M components/medical-record/prescription/DrugSearch.tsx`, `PosologyField.tsx`, `ClassChips.tsx`. Web: `W components/doctor/medical-record/blocks/MedicationLine.tsx`.
- Bloco "Retorno": `W .../blocks/index.ts:230`.
- SNCR: `M components/sncr/SncrAuthModal.tsx`, `SncrNumberingSheet.tsx`.
- Assinatura A3: `M app/(doctor)/a3-authorization.tsx`.
- Receita avulsa: `M app/(doctor)/standalone/prescription.tsx`.
- Finalizar:
  - Fluxo: `M components/medical-record/finish/FinishFlow.tsx`.
  - Revisão por IA ("Revisar com a IA e ver versões alternativas"): `ai-review/FinishReviews.tsx`.
  - "Liberar reconsulta", com a nota "Retorno sem custo. Você escolhe o horário em seguida.": `finish/PatientBlock.tsx:80`.
  - Skills de revisão: receita, auditoria final, plano de retorno, revisão do prontuário (`C ai/skills/clinical/p09`, `p13`, `p15`, `p16`).

**Depois da consulta**
- Dossiê da consulta concluída:
  - "Resumo" com fonte "Rascunho da IA" ou "Do prontuário": `M components/consultation/doctor/dossier/DossierResumeCard.tsx`.
  - Transcrição: `DossierTranscript.tsx`.
  - "Marcar reconsulta": `DossierAside.tsx:72`.
  - Web: `W components/doctor/consultation/CloseView.tsx`, `close/FollowUpSection.tsx:82` ("Retorno sem custo para o paciente").
  - O resumo é gerado da transcrição: `C ai/runtime/post_consult.py`, prompt `ai/prompts/skills/post_consult_summary.md`.
- Prompts de IA da consulta: "Revisar conduta", "Checar prescrição", "Plano de retorno", "Resumo para o paciente" (`M lib/ai-chat/ai-suggestions.ts:173-200`).
- Prompts de IA do prontuário: "Sugerir diagnóstico diferencial", "Revisar prescrição", "Analisar resultados de exames", "Sugerir plano terapêutico" (`M components/ai-chat/MedicalRecordAIEmptyState.tsx`).
- Renovação: pedido, "Como o paciente está", "Por que recusar?". Código: `M components/renewal/DoctorRenewalSheet.tsx`. S: `doctor-renewals--default`.
- Alerta à empresa (baixa, média, alta, crítica): `M app/(doctor)/company-alert.tsx`, `components/company-alert/CompanyAlertSheet.tsx`, `SeverityChip.tsx`.

**Super IA do médico**
- Assistente e chat: `M app/(doctor)/(tabs)/assistente.tsx`, `ai-chat.tsx`. Seletor de paciente: `ai-patient-picker.tsx`. Web: `W components/doctor/ai/DoctorAiChat.tsx`. S: `doctor-assistente--default`, `doctor-ai-chat--*`.
- Anexar arquivo: `AIComposer`.
- Evidências do PubMed: `C ai/toolsets/evidence.py`.
- Histórico do paciente e documentos dele: `C ai/toolsets/patient_history.py:84,103`.
- Análise de exames: lê o texto do PDF e devolve "Hemoglobina 10,2 g/dL (ref. 12–16)" (`C ai/skills/clinical/p08_exam_analysis/prompt.md`).
- Resumo longitudinal: `p07`.
- Plantão por IA, com cartão "Aprovar": `C ai/toolsets/oncall.py:116-128`, `W components/ai/ApprovalCard.tsx`.
- Memória do médico: `M app/(doctor)/perfil/ai-memory.tsx`.
- A IA não cria paciente nem consulta: `C ai/toolsets/patients.py` só tem `search_patients`.

**Pacientes e acompanhamento**
- Lista e detalhe: `M components/patients/PatientDetailScreen.tsx`. S: `doctor-patients--default`, `doctor-patient-detail--default`, `doctor-history--default`.
- Campos acompanhados: `W components/doctor/patients/TrackedFieldsCard.tsx`.

**Plantão médico**
- Lobby, fila e em atendimento: `M components/plantao/doctor-shift/ShiftLobby.tsx`, `ShiftLive.tsx`, `QueueRow.tsx`. S: `doctor-shift--*`, `doctor-shift-patient--default`, `doctor-shift-summary--default`.

**Operação**
- Faturamento e saque: `M components/billing/BalanceHero.tsx`, `WithdrawalSheet.tsx`, `HoldToConfirm.tsx`. S: `doctor-faturamento--default`.
- Biblioteca (modelos, anamneses, campos, skills): `M app/(doctor)/library/*`.
- Credenciamento: `M app/(doctor)/perfil/credentialing.tsx`.

### Empresa / RH (só web desktop, `W components/companies/`)

- Painel: `home/CompanyHomeScreen.tsx`. S: `painel-empresa--default`.
- Colaboradores, dependentes e grupos. S: `colaboradores--default`, `dependentes--default`, `grupos-assinatura--default`.
- Créditos (consumo, configuração, faturas): `credits/CreditsScreen.tsx`. S: `creditos--*`.
- Agendar consulta para alguém (pessoa, especialidade, médico, horário). Telas: "Quem vai consultar?" e "Próximas consultas agendadas pela empresa". Código: `scheduling/SchedulingScreen.tsx`, `PatientStep.tsx`, `SlotPicker.tsx`. S: `agendamentos--pessoa`, `--medicos`.
- Alertas de saúde por gravidade: `alerts/AlertsScreen.tsx`, `AlertDetailSheet.tsx`. S: `alertas-saude--default`.
- Relatórios e clima diário: `reports/ReportsScreen.tsx`, `WellbeingTab.tsx`. S: `relatorios--default`.
- Pesquisas NR-1 (montar, revisar e publicar, lembretes, resultados): `surveys/builder/BuilderScreen.tsx`, `surveys/manage/*`, `surveys/results/*`. S: `pesquisas-nr1--default`.
- Ativação da empresa: `activation/ActivationFlow.tsx`.

## 2. O que o produto não faz hoje (exemplos do usuário)

1. **Plano pós-consulta com hábitos e rotinas.** Não existe.
   - O glossário descreve o "Plano terapêutico" com hábitos lembrados, pedidos de dado e mensagens agendadas. No pin, o modelo `TherapeuticPlan` tem só `patient_guidelines` e `medical_notes`, preso à prescrição (`C consultation/models.py:3073`, `packages/sdk/src/generated/core/model/therapeuticPlan.ts`).
   - Na tela do paciente isso aparece apenas como "Orientações" (`ConductBlock.tsx:52`), ou como "Plano terapêutico" em texto (`M components/medical-record/sheets/MedicalRecordViewSheet.tsx:168`).
   - A IA não cria lembretes (nenhuma tool `reminder` em `C ai/toolsets/`). A frase do tour "com lembrete dos horários do remédio" (`M lib/tours/definitions.ts:75`) não tem código por trás.
   - Alternativas reais:
     - `orientacoes-ia`: a IA propõe a seção Orientações e o médico aplica.
     - `pos-consulta`: o paciente vê as Orientações.
     - `ia-habitos`: o paciente pede uma rotina à IA, que responde em texto.
     - `revisao-ia` com a opção `plano-retorno`: tarefas para o médico.
2. **Tirar dúvidas do paciente a partir da transcrição.** Não é assim que funciona.
   - A análise da consulta do paciente lê consulta, anamnese e prontuário, sem a transcrição (`C ai/runtime/skill_runs.py` `_scope`).
   - O paciente nunca vê a transcrição. A tela `S:consultation-record--transcript` tem meta "paciente", mas renderiza o `DossierTranscript` do médico. Não usar como tela do paciente.
   - Alternativa real: `ia-consulta` (a IA explica o que foi registrado, e o prontuário foi escrito a partir da conversa). Do lado do médico, `ia-falta-perguntar` lê a transcrição de verdade.
   - Falas seguras: "a IA explica sua consulta" e "o que ficou registrado". Evitar "a IA ouviu a consulta e responde ao paciente".
3. **Montar uma sequência de consultas.** Não existe na interface.
   - Os endpoints `consultas-recorrentes` existem só no SDK gerado (`packages/sdk/src/generated/core/endpoints/consultas-recorrentes/`), sem nenhuma tela que os chame.
   - A IA do app não marca: mostra horários e o paciente toca. No WhatsApp ela abre um formulário de agendamento.
   - Alternativas reais:
     - `reconsulta-medico`: retorno sem custo em até 90 dias.
     - `ia-agenda`: horários dentro da conversa.
     - `agenda-nova-consulta`: o médico cria a consulta.
     - `empresa-agendar`: o RH marca para o colaborador.
     - `revisao-ia` com a opção `plano-retorno`.
4. **Pedaços já recriados que não seguem o produto.** Não reaproveitar sem corrigir.
   - `R jornada/ports/SuperIaActions.tsx` tem o cartão "Cadastrar paciente" com "Aprovar" (`CREATE_PATIENT`). Não há tool que crie paciente. Os chips de arquivo e o "Lendo 4 arquivos…" valem.
   - `R ia-aplicada/chat.tsx` tem cards redesenhados "só no vídeo" (`ia-aplicada/ROTEIRO.md §3`): Resultado do exame com barras de faixa, Especialidade sugerida e Resumo em linhas.
     - A IA real responde markdown, citações (`AICitations`) e o card de horários. Desses, só o card de horários (§3.4) é fiel.
     - Para exame e resumo, usar bolha markdown com negritos.
   - `R ia-aplicada/wpp.tsx`: marcar consulta aparece como 3 botões de resposta. O real é um formulário do WhatsApp (`open_booking_flow`).
   - O beat `resumo` atual mostra os rótulos "Linguagem médica / Para o paciente / Próxima consulta". Eles são legenda, não alternância do app: o card real tem só "Resumo" com "Rascunho da IA" (`DossierResumeCard.tsx`). Tudo bem como legenda; não apresentar como recurso. O equivalente real de "para o paciente" é o prompt "Resumo para o paciente".

## 3. Catálogo de beats

Formato de cada beat:
- Título: id, nome, público e aparelho, dificuldade (S, M ou L).
- Painel: o passo a passo.
- **Deixas**: palavra provável → momento (`c.cue`).
- **Reusa**: o que importar.
- **Opts**: opções do beat.

Os exemplos do usuário estão marcados com ★.

Já existem em `app-beats/`, prontos: `chamada`, `transcricao`, `prontuario`, `receita`, `documentos`, `resumo`, `final`, mais `texto` e `tela` (genéricos).

### 3.0 Infra

**`fluxo` — fluxo de telas reais (qualquer · phone · S)**
- Painel: toca um `FlowDef` de `R flows/data.ts` (still → toque → still) dentro do `PhoneBeat`. Cada passo avança na palavra da sua deixa.
- **Deixas**: `opts.cues` = uma palavra por passo (ex.: `especialidade, filtro, amanhã`). Fallback no tempo do `planFlow`.
- **Reusa**: `R flows/Flow.tsx` (`planFlow`, `Step`), `R kit` (`Screen`, `Finger`).
- **Opts**: `flow` (id do clipe), `cues`.
- Nota: libera de uma vez os 10 clipes de `remotion/clips/`. As telas são PNG com fixtures Helena ou Ana: usar só onde nenhum nome ou dado clínico contradiz a história.

### 3.1 Paciente

**`ia-duvida` ★ — Super IA: dúvida do dia a dia (Paciente · phone · S)**
- Painel:
  1. Tela vazia da Super IA.
  2. Toque em "Dúvida sobre medicamento".
  3. Digita "Posso tomar ibuprofeno com a losartana?" e envia.
  4. Pensando.
  5. A resposta escreve em markdown. Opcional: card de ação "Plantão".
- **Deixas**: `pergunta`/`pergunte` → bolha; `responde`/`resposta` → texto escreve; `plantão` → card.
- **Reusa**: `R ia-aplicada/chat.tsx` (`ChatDevice`, `chatBlocks`, `COMPOSER`, `SEND`) sobre `shot ai-chat--empty`; texto como em `S:ai-chat-duvida--answer`.
- **Opts**: `pergunta`, `resposta`, `acao` (none|plantao).

**`ia-preparar` — O que perguntar ao médico (Paciente · phone · S)**
- Painel: o prompt da home "O que perguntar a {médico}?" vira bolha. A IA devolve uma lista do que contar e perguntar (diário da pressão, exames, dúvidas sobre a dose).
- **Deixas**: `preparar`/`antes` → bolha; `lista`/`perguntas` → lista entra.
- **Reusa**: o chat de `ia-duvida`. Texto do prompt em `M components/ai-chat/home-prompts.ts:63-75`.
- **Opts**: `medico`, `especialidade`.

**`ia-exame` ★ — A IA lê o exame (Paciente · phone · M)**
- Painel:
  1. "+" no compositor.
  2. Anexo do PDF `exames-maria-lima.pdf` como chip.
  3. Bolha "Explique meu último exame".
  4. A resposta em markdown lista valor e referência por item, destaca o que está fora e fecha com "mostre à sua médica no retorno".
- **Deixas**: `exame` → anexa; `lê`/`analisa` → pensando; `explica`/`resultado` → resposta; `colesterol` (ou o analito fora da faixa) → destaque daquela linha.
- **Reusa**: `R ia-aplicada/chat.tsx` (`PLUS`, `ATTACH_BTN`, `DOC_ROW`, anexo). Rótulos reais em `M components/ai-chat/AIComposer.tsx:474-520`.
- **Port novo**: a bolha markdown (`M components/ai-chat/AIMessageBubble.tsx`, `lib/ai-chat/markdown-blocks.ts`). Não usar o card com barras do ia-aplicada.
- **Opts**: `exame` (laboratorio|hemograma), `destaque`.

**`ia-consulta` ★(alt) — Entenda sua consulta (Paciente · phone · M)**
- Painel:
  1. Pós-consulta com o Resumo.
  2. Toque em "Perguntar à IA".
  3. Pergunta "Por que tenho que tomar de manhã?" ou "Preciso cortar o sal?".
  4. A resposta cita as Orientações do prontuário, com chips de fonte "Receita" e "Pedido de exame".
- **Deixas**: `dúvida` → toque no card; `pergunta` → bolha; `explica`/`prontuário` → resposta e chips.
- **Reusa**: o chat de `ia-duvida`. Prompt real "Analise minha última consulta" (`ai-suggestions.ts:93`).
- **Port novo**: `M components/consultation/post/AskAiCard.tsx` e o topo do pós-consulta (ver `pos-consulta`).
- Nota: responde pelo prontuário, não pela transcrição (§2.2).
- **Opts**: `pergunta`.

**`ia-agenda` ★(alt) — Agende por mensagem (Paciente · phone · M)**
- Painel:
  1. Digita "Quero marcar meu retorno com a Dra. …".
  2. Card de horários com "Próximos horários".
  3. Toque num horário.
  4. Abre o agendamento com o horário marcado.
- **Deixas**: `marcar`/`agendar` → bolha; `horários` → card; `escolhe` → toque.
- **Reusa**: `R ia-aplicada/chat.tsx` bloco `SLOTS` (fiel ao `AIAvailabilityCard`), depois `shot doctor-profile--slot` ou `R agendamento/Agendamento.tsx`.
- **Opts**: `medico`, `slot`.

**`ia-habitos` ★(alt) — Rotina para a pressão (Paciente · phone · S)**
- Painel:
  1. Toque em "Hábitos saudáveis".
  2. Bolha "Minha médica pediu menos sal e medir a pressão. Me ajuda a montar uma rotina?".
  3. Resposta em lista (manhã: losartana e medir; refeições: sal; caminhada).
- **Deixas**: `hábitos`/`rotina` → bolha; `manhã` → 1º item; `caminhada`/`sal` → itens seguintes.
- **Reusa**: o chat de `ia-duvida`. Sugestão em `ai-suggestions.ts:74-80`.
- Nota: não cria lembrete. Não falar "ela te lembra".
- **Opts**: `pergunta`.

**`ia-memoria` — A IA lembra de você (Paciente · phone · M)**
- Painel:
  1. Bolha "Lembra que eu tomo losartana de manhã".
  2. A IA confirma que guardou.
  3. Corte para Perfil › Memória da IA, com o item listado.
- **Deixas**: `lembra` → bolha; `guarda`/`memória` → tela da memória.
- **Port novo**: `M app/(client)/profile/ai-memory.tsx`. Confirmar o retorno da tool em `C ai/toolsets/memory.py:39` (`saved`).
- **Opts**: `fato`.

**`whatsapp-ia` — A IA no WhatsApp (Paciente · phone · M)**
- Painel:
  1. Notificação do WhatsApp.
  2. Conversa: "Que horas é minha consulta?" e a resposta.
  3. "Me manda minha receita" e a bolha de PDF.
  4. Opcional: "Quero marcar" e o botão do formulário.
- **Deixas**: `WhatsApp` → notificação; `horário` → 1ª troca; `receita` → PDF; `marcar` → formulário.
- **Reusa**: `R ia-aplicada/wpp.tsx` (`WhatsAppDevice`, `wppBlocks`), `R jornada/ports/PhoneLock.tsx` (`WhatsAppNotification`). Trocar os 3 botões por um botão de formulário (§2.4).
- **Opts**: `trocas` (horario|receita|marcar).

**`buscar-agendar` — Achar médico e horário (Paciente · phone · S)**
- Painel: o `fluxo` de `flow-buscar-especialista` seguido de `flow-agendar-horario`.
- **Deixas**: `especialista` → resultados; `amanhã`/`filtro` → filtros; `horário` → horário.
- **Reusa**: `fluxo`; telas `client-home-specialties--default`, `search-*`, `doctor-profile--*`, `doctor-calendar--*`.
- **Opts**: `especialidade` (cardio|clinica).

**`anamnese` — Responder antes da consulta (Paciente · phone · S)**
- Painel:
  1. Sintoma: "Dor de cabeça no fim do dia".
  2. Desde quando.
  3. Escala de dor.
  4. Saúde.
  5. Opcional: passo de compartilhar ("Só esta consulta").
  6. "Enviado".
- **Deixas**: `sintomas` → passo 1; `dor` → escala; `envia` → enviado; `compartilha` → passo de compartilhar.
- **Reusa**: `R jornada/ports/PhoneAnamnese.tsx` (DOM; retexto para Maria via `STORY_TEXT`) ou `fluxo flow-anamnese`.
- **Port novo** para o compartilhamento: `M components/anamnese/ShareStep.tsx`, `components/sharing/SharePicker.tsx`.
- **Opts**: `share` (bool).

**`plantao` — Plantão 24h (Paciente · phone · S, ou M com o jogo)**
- Painel: hub → anamnese → fila na posição 3 → "Você é o próximo" → "Médico chamou".
- **Deixas**: `agora` → hub; `fila` → fila; `chamou` → chamada.
- **Reusa**: `fluxo flow-plantao-paciente`; telas `plantao-queue--position-*`, `plantao-queue-countdown--position-2`, `plantao-called--*`.
- **Opcional**: a fila com o jogo "Pega Saúde". Port novo de `M components/plantao/game/CatchGameScreen.tsx`.
- **Opts**: `jogo`.

**`chamada-paciente` — Do lado do paciente (Paciente · phone · S)**
- Painel: a chamada pelo lado do paciente. Chat aberto, foto ou PDF do exame enviado ao médico durante a consulta.
- **Deixas**: `manda`/`envia` → PDF no chat.
- **Reusa**: telas `video-call--in-call` e `call-chat--open` / `--pdf` (copiar `call-chat--*` para `public/shots`).
- **Opts**: `anexo` (foto|pdf).

**`pos-consulta` ★(alt) — Tudo no app depois da consulta (Paciente · phone · M)**
- Painel:
  1. Push "Documento assinado disponível".
  2. Pós-consulta "Preparando…".
  3. Pronto: Resumo (I10, Losartana 50 mg, exames).
  4. "Orientações" (pouco sal, medir a pressão, retorno em 30 dias).
  5. Lista de documentos.
- **Deixas**: `celular`/`app` → push; `resumo` → bloco; `orientações` → Orientações; `receita` → documentos.
- **Reusa**: `R jornada/ports/PhoneLock.tsx` (`PushNotification`).
- **Port novo** (DOM, para poder usar a Maria): `M components/consultation/post/PostConsultationScreen.tsx`, `ConductBlock.tsx`, `DocumentList.tsx`, `PostConsultationHeader.tsx`. Os stills `post-consultation--*` são da Helena.
- **Opts**: `foco` (orientacoes|documentos).

**`receita-paciente` — Receita no celular (Paciente · phone · S)**
- Painel: toque na receita da lista → PDF da receita (Losartana 50 mg) → "mostrar na farmácia".
- **Deixas**: `receita` → abre; `farmácia` → zoom no documento.
- **Reusa**: `R jornada/ports/PhoneDoc.tsx` (`ReceitaPage`, retexto), `R agendamento/docs.tsx` (`Receita`).
- **Opts**: nenhum.

**`renovacao-paciente` — Renovar a receita sem consulta (Paciente · phone · M)**
- Painel:
  1. Banner "Renove esta receita".
  2. Itens.
  3. Checkout com o preço de renovação.
  4. Sucesso.
  5. Status "Aguardando o médico".
- **Deixas**: `renovar` → banner; `paga` → checkout; `médico aprova` → status.
- **Port novo**: `M components/consultation/post/RenewalBanner.tsx`, `components/renewal/RenewalCheckoutScreen.tsx`, `RenewalSuccessScreen.tsx`, `RenewalStatusChip.tsx`. Fluxo em `docs/flows/prescription-renewal.md` (monorepo).
- **Opts**: nenhum.

**`retorno-paciente` ★(alt) — Retorno agendado sem custo (Paciente · phone · S)**
- Painel: o pós-consulta mostra "Retorno agendado · {dia}, sem custo." Toque abre a pré-consulta do retorno.
- **Deixas**: `retorno` → banner; `sem custo` → destaque.
- **Port novo**: `M components/consultation/post/ReconsultaBanner.tsx`, textos em `lib/consultation/post/state.ts:155-176`. Encaixa no port de `pos-consulta`.
- **Opts**: `estado` (offer|scheduled).

**`colaborador-clima` — Check-in de bem-estar (Paciente/colaborador · phone · S)**
- Painel: home do colaborador → card "Como você está hoje?" → escolhe → "Quer comentar? (opcional)" → "Enviar".
- **Deixas**: `como você está` → card; `responde` → toque.
- **Reusa**: tela `client-home-company--default`.
- **Port novo**: `M components/home/WellbeingCheckinCard.tsx`.
- **Opts**: `humor`.

### 3.2 Médico

**`pre-consulta-ia` — A IA prepara a consulta (Médico · phone · S)**
- Painel:
  1. Pré-consulta com "Resumo da IA" da anamnese e pontos de atenção (alergia, PA).
  2. "Plano da consulta" com os grupos.
  3. Opcional: chip "Anamnese · Lembrar".
- **Deixas**: `antes` → tela; `resumo` → resumo escreve; `plano` → plano.
- **Reusa**: `R prontuario/ports/PreConsulta.tsx`, `PreSala.tsx` (retexto para BP). Web: `R jornada/ports/PreConsulta.tsx` (`PrePlan`).
- **Opts**: `lembrar` (bool).

**`plano-ao-vivo` — O plano se cumpre na conversa (Médico · phone · M)**
- Painel:
  1. Plano da consulta: "A IA confere a conversa a cada minuto.".
  2. Os itens ticam com trecho entre aspas "· na consulta" quando o paciente responde.
  3. Aviso "Lembrete: perguntar sobre o sal".
- **Deixas**: `confere`/`acompanha` → painel; `perguntou` → 1º item tica; `lembra` → aviso.
- **Reusa**: `R jornada/ports/SalaPlano.tsx` (`PlanSheet`, web).
- **Port novo mobile**: `M components/ai-review/plan/ConsultationPlanPanel.tsx`, `PlanItemRow.tsx`, `PlanNudges.tsx`.
- **Opts**: `itens`.

**`ia-falta-perguntar` ★(alt, lado médico) — A IA lê a conversa e diz o que falta (Médico · phone · S)**
- Painel:
  1. Sala.
  2. Toque em "O que falta perguntar?" ou digitado na barra.
  3. Pensando.
  4. Resposta com 2–3 perguntas tiradas da transcrição (visão, inchaço, uso de AINE).
- **Deixas**: `falta` → toque; `conversa`/`transcrição` → pensando; `pergunta` → resposta.
- **Reusa**: `R prontuario/ports/Room.tsx` (estado `ask` / `thread`).
- **Opts**: `starter` (falta|anamnese|revisar).

**`sugerir-cid` — CID pelo que foi conversado (Médico · phone · M)**
- Painel: toque em "Sugerir CID" → proposta para "Diagnóstico" → pré-visualização → "Aplicar" → I10 entra no prontuário.
- **Deixas**: `CID`/`diagnóstico` → toque; `aplica` → aplicado.
- **Reusa**: `R prontuario/ports/Room.tsx` e a linha de diagnóstico de `app-beats/consulta.tsx`.
- **Port novo**: `M components/ai-notebook/room/ProposalPreviewSheet.tsx`, `ProposalPaper.tsx`. Web: `R jornada/ports/SalaIa.tsx` (`SalaModals`).
- **Opts**: nenhum.

**`orientacoes-ia` ★(alt) — Orientações para o paciente, escritas pela IA (Médico · web · M)**
- Painel:
  1. Na sala, sugestão proativa "A IA sugere para Orientações": dieta com pouco sal, medir e anotar a PA, retorno com exames.
  2. Pré-visualização.
  3. "Inserir no prontuário".
  4. Opcional: corte para `pos-consulta` mostrando as mesmas Orientações no celular.
- **Deixas**: `sugere` → bloco; `orientações` → pré-visualização; `aceita`/`insere` → inserido.
- **Reusa**: `R prontuario/ports/WebSuggestion.tsx` (`SuggestionBlock`, `SuggestionPreview`), `WebSala.tsx`.
- **Opts**: `texto`.

**`ia-widgets` — Diferencial e comparação de remédios (Médico · web · M)**
- Painel: pergunta na IA da consulta → widget:
  - `diferencial`: lista com CID, a favor e contra;
  - `remedios`: tabela Losartana × Enalapril × Anlodipino, com uso atual e alergias;
  - `casos`: casos semelhantes.
- **Deixas**: `compara` → tabela; `diferencial`/`hipóteses` → lista.
- **Port novo**: `W components/doctor/consultation-room/ai/parts/DifferentialList.tsx`, `DrugComparisonTable.tsx`, `SimilarCasesList.tsx`. Contrato em `C ai/toolsets/widgets.py:221-249`. Ver também a montagem da `R jornada/scenes/SalaB.tsx` (`DIFFERENTIAL_ITEMS`).
- **Opts**: `kind` (diferencial|remedios|casos).

**`prescrever` — Receita no prontuário (Médico · phone · M)**
- Painel:
  1. Digita "losa".
  2. Linhas com classe.
  3. Escolhe Losartana 50 mg.
  4. Posologia "1 cp · 1x/dia · uso contínuo".
  5. Chips de classe.
  6. Opcional: aviso vermelho de alergia.
- **Deixas**: `receita`/`prescrevo` → busca; `losartana` → escolhe; `dose` → posologia.
- **Port novo**: `M components/medical-record/prescription/DrugSearch.tsx`, `PosologyField.tsx`, `ClassChips.tsx`, `PrescriptionMedicineCard.tsx`.
- **Opts**: `alergia` (bool).

**`revisao-ia` ★(alt) — A IA revisa antes de assinar (Médico · phone · S)**
- Painel:
  1. Finalizar → "Revisar com a IA".
  2. Achados (interação, alergia, duplicidade).
  3. Aceitar.
  4. Assinar.
- Opção `plano-retorno`: tarefas da skill Plano de retorno, como "Reavaliar pressão em 30 dias" e "Conferir potássio e creatinina no retorno".
- **Deixas**: `revisa` → gerar; `encontra`/`alerta` → achado entra; `assina` → assinar.
- **Reusa**: `R prontuario/ports/Finish.tsx` (`FINISH_REVIEW_SAMPLE`, `review`, `findingIn`), `R jornada/ports/SalaPlano.tsx` (`ReviewItems`). Formato da tarefa em `C ai/skills/clinical/p15_return_plan/prompt.md`.
- **Opts**: `review` (receita|plano-retorno|auditoria).

**`exames-ia-medico` ★ — A IA lê os exames para o médico (Médico · web ou phone · M)**
- Painel:
  1. Super IA com o paciente selecionado.
  2. Anexa PDFs (chips) → "Lendo 2 arquivos…".
  3. "Analisar resultados de exames".
  4. Achados no formato p08: analito, valor e referência, e alerta no que está fora.
- **Deixas**: `exames` → chips; `lê` → lendo; `analisa`/`resultado` → achados.
- **Reusa**: `R jornada/ports/SuperIa.tsx`; `SuperIaActions.tsx` só com chips e leitura, sem `a1`. Mobile: tela `doctor-ai-chat--answer` como moldura.
- **Opts**: `device` (web|phone), `arquivos`.

**`historico-paciente` — Histórico compartilhado (Médico · phone · M)**
- Painel: "Pedir acesso" → o paciente autoriza ("Todas as consultas") → linha do tempo (Resumo longitudinal): consultas, exames, ficha.
- **Deixas**: `histórico` → pedir; `autoriza`/`compartilha` → liberado; `tudo` → linha do tempo.
- **Port novo**: `M components/patients/AccessRequestSheet.tsx`, `components/sharing/SharePicker.tsx` (lado do paciente). Web: `W components/doctor/patient-history/PatientHistorySheet.tsx`. Tela `doctor-history--default` como fallback.
- **Opts**: nenhum.

**`super-ia-evidencias` — Resposta com fonte (Médico · web · S)**
- Painel: pergunta clínica → passos "Buscando…" → resposta com citações PubMed [1][2].
- **Deixas**: `estudo`/`evidência` → busca; `fonte` → citações.
- **Reusa**: `R jornada/ports/Sources.tsx` (`SourcesCard`, `ASK`, `REPORT_ROWS`). Retextar a pergunta para o caso de HAS.
- **Opts**: `pergunta`.

**`agenda-nova-consulta` ★(alt) — Marcar na agenda (Médico · web · S)**
- Painel: arrastar um horário livre → "Consulta" → folha "Nova consulta" → Maria → "Criar consulta" → card "Agendada".
- **Deixas**: `agenda` → grade; `arrasta`/`horário` → seleção; `cria`/`marca` → card.
- **Reusa**: `R jornada/scenes/Agenda.tsx`, `R jornada/ports/AgendaDesk.tsx`, `NovaConsultaSheet.tsx`, `NovoPacienteSheet.tsx`.
- **Opts**: `novo` (paciente novo, bool).

**`reconsulta-medico` ★(alt) — Retorno sem custo (Médico · phone · M)**
- Painel:
  1. Finalizar → bloco Paciente → "Liberar reconsulta" ("Retorno sem custo. Você escolhe o horário em seguida.").
  2. Folha de horários → escolhe +30 dias.
  3. A agenda mostra o card com a tag "Reconsulta".
- **Deixas**: `retorno` → liga; `trinta dias` → horário; `agenda` → card.
- **Port novo**: `M components/medical-record/finish/PatientBlock.tsx`, `components/consultation/doctor/ReconsultaModal.tsx`, `components/doctor-agenda/AgendaCard.tsx:170`. Web: `W components/doctor/consultation/ReconsultaSlotPicker.tsx`.
- **Opts**: `dias`.

**`renovacao-medico` — Aprovar renovação (Médico · phone · S)**
- Painel: home "Renovações de receita" → "Pedido de renovação" (Medicamentos, "Como o paciente está") → aprovar → assinar.
- **Deixas**: `pedido` → card; `aprova` → assina.
- **Reusa**: `fluxo flow-medico-renovacoes` (tela `doctor-renewals--default`).
- **Port novo** para a Maria: `M components/renewal/DoctorRenewalSheet.tsx`.
- **Opts**: nenhum.

**`plantao-medico` — Plantão pelo app ou pela IA (Médico · phone · S/M)**
- Painel:
  - `app`: lobby → online → fila → atende.
  - `ia`: Super IA "Inicia meu plantão" → cartão "Aprovar" → online.
- **Deixas**: `plantão` → lobby; `online` → online; `aprova` → cartão.
- **Reusa**: `fluxo flow-medico-plantao`; telas `doctor-shift--*`.
- **Port novo** para `ia`: `W components/ai/ApprovalCard.tsx` (texto da tool em `C ai/toolsets/oncall.py:116`).
- **Opts**: `via` (app|ia).

**`alerta-empresa` — Alerta ao RH sem expor o paciente (Médico → Empresa · phone + web · M)**
- Painel:
  1. Na consulta concluída, "Alertar a empresa" → gravidade → enviar.
  2. Corte para "Alertas de saúde" no painel da empresa.
- **Deixas**: `empresa` → folha; `gravidade`/`crítico` → chip; `RH` → painel.
- **Port novo**: `M components/company-alert/CompanyAlertSheet.tsx`, `SeverityChip.tsx`. Tela `alertas-saude--default`.
- **Opts**: `gravidade`.

**`presencial-gravador` — Consulta presencial transcrita (Médico · phone · M)**
- Painel: "Gravador" → configuração → confirmar a voz do médico → faixa do gravador → falas entrando.
- **Deixas**: `presencial`/`consultório` → configuração; `grava`/`ouve` → falas.
- **Port novo**: `M components/scribe/ScribeSetupSheet.tsx`, `ScribeBand.tsx`, `VoiceChip.tsx`.
- **Reusa**: `R prontuario/ports/LiveSheet.tsx` para as falas.
- **Opts**: nenhum.

**`acompanhamento-pa` — A pressão ao longo do tempo (Médico · phone · M)**
- Painel: paciente → campo acompanhado "Pressão" → linha de tendência 150/95 → 138/88 → 128/82 ao longo dos retornos.
- **Deixas**: `acompanho`/`evolução` → tela; `caiu`/`baixou` → a linha desenha.
- **Port novo**: `M components/tracked-values/TrackedFieldScreen.tsx`, `TrendLine.tsx`. Web: `W components/doctor/patients/TrackedFieldsCard.tsx`.
- Nota: os valores vêm das anamneses de cada consulta, não de registro diário.
- **Opts**: `campo`.

**`anotacoes-ia` — Notas privadas com a IA (Médico · web · S)**
- Painel: o painel "Anotações" ("Só você vê.") → a IA acrescenta uma linha "IA · 07:32" → o médico edita.
- **Deixas**: `anota`/`nota` → linha entra.
- **Reusa**: `R jornada/ports/Sala.tsx` / `SalaParts.tsx` (`NOTE_LINE` em `jornada/kit/story.ts:137`), já montado em `jornada/scenes/SalaA.tsx`.
- **Opts**: `texto`.

### 3.3 Empresa / RH (desktop; no painel do app use corte de um painel só, `Camera` / `PANES`)

**`empresa-agendar` ★(alt) — O RH marca a consulta do colaborador (Empresa · web · S)**
- Painel: "Quem vai consultar?" → pessoa → especialidade "Coberto" → médicos → horário → confirmado em "Próximas consultas agendadas pela empresa".
- **Deixas**: `colaborador` → pessoa; `médico` → lista; `marca` → confirmado.
- **Reusa**: telas `agendamentos--pessoa`, `agendamentos--medicos` (copiar para `public/kit/desk`, `DESK_IDS`).
- **Opts**: nenhum.

**`empresa-alertas` — Alertas de saúde (Empresa · web · M)**
- Painel: lista por gravidade → abre o detalhe.
- **Deixas**: `alerta` → lista; `crítico` → detalhe.
- **Reusa**: tela `alertas-saude--default`.
- **Port novo**: `W components/companies/alerts/AlertDetailSheet.tsx`.
- **Opts**: nenhum.

**`empresa-nr1` — Pesquisa NR-1 (Empresa · web · M/L)**
- Painel: montar a pesquisa a partir do modelo → "Revisar e publicar" → respostas e lembretes → resultados.
- **Deixas**: `NR-1` → lista; `publica` → publicar; `resultado` → resultados.
- **Reusa**: tela `pesquisas-nr1--default`.
- **Port novo**: `W components/companies/surveys/builder/BuilderScreen.tsx`, `surveys/results/*`.
- **Opts**: `etapa`.

**`empresa-clima` — Clima diário da equipe (Empresa · web · S)**
- Painel: Relatórios → aba de bem-estar → o clima por dia. Par natural de `colaborador-clima`.
- **Deixas**: `clima`/`equipe` → aba.
- **Reusa**: tela `relatorios--default`.
- **Port novo** se precisar da aba: `W components/companies/reports/WellbeingTab.tsx`, `WellbeingPanel.tsx`.
- **Opts**: nenhum.

Total: 1 de infra + 17 do paciente + 19 do médico + 4 da empresa = 41 novos, mais os 7 existentes.

## 4. Lotes de construção

Arquivos por lote: `src/talk/app-beats/<lote>.tsx` e `src/talk/app-beats/ports/<Port>.tsx`.

Antes de abrir os lotes, quem orquestra faz:
1. Adicionar as fixtures novas a `app-beats/story.ts` (§5).
2. Criar `DeskBeat` em `app-beats/kit.tsx` (moldura desktop com corte de painel).
3. Registrar os ids em `app-beats/index.ts`.

Os builders não editam `story.ts`, `kit.tsx`, `index.ts`, `beats.tsx`, nem os ports de `jornada/`, `prontuario/` e `ia-aplicada/`: importam e retextam. Ports seguem `R prontuario/PORTS.md` (verdade = `git show 36fb7fac4:<path>`, estado puro, sem verde).

1. **Lote A, chat da IA do paciente.**
   - Um port compartilhado `ports/PatientChat.tsx`: bolha do usuário, chip de anexo, bolha markdown, `AICitations`, card de horários, card de ação. Generaliza `ia-aplicada/chat.tsx` para DOM com Maria.
   - Beats: `ia-duvida`, `ia-preparar`, `ia-habitos`, `ia-exame`, `ia-consulta` (só o chat), `ia-agenda`, `ia-memoria`, `whatsapp-ia`.
   - Construir primeiro o port, depois 2 builders.
2. **Lote B, jornada do paciente no app.**
   - Ports: `PostConsulta.tsx` (ConductBlock, AskAiCard, DocumentList, ReconsultaBanner, RenewalBanner), `Renewal.tsx`, `ShareStep.tsx`, `WellbeingCheckin.tsx`.
   - Mais o beat `fluxo`.
   - Beats: `fluxo`, `pos-consulta`, `retorno-paciente`, `renovacao-paciente`, `receita-paciente`, `anamnese`, `buscar-agendar`, `plantao`, `chamada-paciente`, `colaborador-clima`.
   - `ia-consulta` liga o card do Lote B ao chat do Lote A: fazer depois dos dois.
3. **Lote C, médico no celular (sala e finalização).**
   - Ports novos: `ProposalPreview.tsx`, `PlanPanel.tsx`, `DrugSearch.tsx`, `Scribe.tsx`, `PatientBlock.tsx` e `ReconsultaSheet.tsx`.
   - Ports existentes: `Room`, `LiveSheet`, `Finish`, `PreConsulta`, `PreSala`.
   - Beats: `pre-consulta-ia`, `plano-ao-vivo`, `ia-falta-perguntar`, `sugerir-cid`, `prescrever`, `revisao-ia`, `presencial-gravador`, `reconsulta-medico`.
4. **Lote D, médico no desktop.**
   - Ports existentes: `DeskBeat` mais `jornada/ports/*`, `WebSala`, `WebSuggestion`.
   - Ports novos: `Widgets.tsx` (Differential, DrugComparison), `HistorySheet.tsx`.
   - Beats: `agenda-nova-consulta`, `orientacoes-ia`, `anotacoes-ia`, `ia-widgets`, `exames-ia-medico`, `super-ia-evidencias`, `historico-paciente`.
5. **Lote E, operação do médico e empresa.**
   - Ports: `DoctorRenewal.tsx`, `ApprovalCard.tsx`, `CompanyAlert.tsx`, `TrendLine.tsx`, `AlertDetail.tsx`, `SurveyResults.tsx`.
   - Beats: `renovacao-medico`, `plantao-medico`, `alerta-empresa`, `acompanhamento-pa`, `empresa-agendar`, `empresa-alertas`, `empresa-nr1`, `empresa-clima`.

Os lotes A, C, D e E rodam em paralelo. B depende de `fluxo`, que é dele, e de `PatientChat` (A) só no `ia-consulta`.

## 5. Consistência da história

A história atual (`app-beats/story.ts`) é o primeiro retorno da Maria Lima, 34 anos, com HAS estágio 2:
- PA domiciliar perto de 150/95, cefaleia no fim do dia;
- I10 e Losartana 50 mg pela manhã;
- dieta com pouco sal e medir a PA em casa;
- exames: creatinina, potássio, perfil lipídico e glicemia;
- retorno em 30 dias.

Os ports da jornada são retextados por `STORY_TEXT` (o caso de cefaleia tensional vira HAS). Proposta: uma linha do tempo única, com todos os beats do paciente na Maria.

| Dia | Beat | O que acontece |
| --- | --- | --- |
| −2 | `buscar-agendar`, `anamnese` | Maria marca a clínica geral e responde: dor de cabeça no fim do dia, PA em casa 15×9,5 |
| −1 | `ia-preparar` | Pergunta à IA o que levar (o diário da pressão) |
| 0 | `pre-consulta-ia` → beats existentes → `orientacoes-ia`, `revisao-ia`, `reconsulta-medico` | A consulta da história atual; o retorno é liberado para +30 dias |
| 0 | `pos-consulta`, `receita-paciente`, `retorno-paciente` | Push, Resumo, Orientações, receita, "Retorno agendado · {dia}, sem custo." |
| 0 (noite) | `ia-consulta`, `ia-duvida` | "Por que de manhã?"; "Posso tomar ibuprofeno com a losartana?" (AINE sobe a PA e interage: é a dúvida verdadeira) |
| 7 | `ia-habitos`, `ia-memoria` | Rotina com menos sal e caminhada; "lembra que tomo de manhã" |
| 25 | `ia-exame` → `exames-ia-medico` | Maria envia o PDF do laboratório; a médica vê a mesma análise antes do retorno |
| 30 | `anamnese` (retorno), `acompanhamento-pa` | A PA cai na linha de tendência |
| 60 | `renovacao-paciente` → `renovacao-medico` | Renova a losartana sem consulta |

Fixtures novas em `story.ts` (texto inventado, clinicamente sóbrio, revisar com o médico do vídeo):
- `LAB`: resultados para `ia-exame` e `exames-ia-medico`, no formato p08.
  - Creatinina 0,8 mg/dL (ref. 0,5–1,1).
  - Potássio 4,3 mEq/L (ref. 3,5–5,1).
  - Glicemia de jejum 92 mg/dL (ref. 70–99).
  - LDL 138 mg/dL (ref. < 130), o único fora; dá assunto sem alarmar.
  - Arquivo `exames-maria-lima.pdf`.
- `PA_SERIE`: `[{dia: '13/08', pa: '150/95'}, {dia: '12/09', pa: '134/86'}, {dia: '14/10', pa: '126/80'}]`.
- `PATIENT_QA`: 2 perguntas e respostas para `ia-consulta`, respondidas só a partir de `ORIENTACOES` e `DRUG`. Mais uma resposta de `ia-duvida` para ibuprofeno × losartana que manda falar com a médica ou usar o plantão.
- `HABITOS`: 4 itens da rotina, derivados de `ORIENTACOES` (nada além do que a médica orientou).
- `RETORNO`: data +30 dias, para `retorno-paciente`, `reconsulta-medico` e `ia-agenda`.
- `WHATSAPP`: 3 trocas (horário do retorno, PDF da receita de losartana, formulário para marcar).
- Alergia: manter penicilina, como no retexto do talk (`STORY_TEXT`). A jornada dizia ibuprofeno; o aviso vermelho de `prescrever` precisa de outra droga ou de `alergia: false`.
- Médico na tela: os ports da jornada usam "Dra. Júlia Andrade". Se o médico do vídeo for outro, adicionar `DOCTOR_TALK` (nome e registro) e um par de retexto, para que o nome no app bata com quem fala.

Fora da Maria:
- `alerta-empresa`, `empresa-alertas`, `colaborador-clima`: usar outro colaborador da empresa (ex.: Rafael Tavares, já em `jornada/kit/story.ts` `PEOPLE`). Um alerta clínico sobre a protagonista ao empregador soa mal no vídeo, embora seja recurso real.
- `plantao` e o lado paciente de `chamada-paciente`: os stills são Ana/Helena. Usar sem close em nome, ou criar uma fixture Maria em `screens/fixtures/` (o CI reconstrói `screens/dist`; nunca editar `dist`).
- Stills PNG (Helena: Dra. Camila Rocha, Dipirona; Ana) não aceitam retexto. Onde o nome ou o remédio aparece, preferir os ports DOM listados acima.
