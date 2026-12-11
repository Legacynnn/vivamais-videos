---
id: painel-medico
modelo: anúncio
formatos: [9:16, 16:9]
duração: 30
público: medico
áudio: trilha (leve, calma, ~0,15; funciona mudo)
status: pronto
hml: 7b51a120802464beb70ecd6a112cdeae7af93f46
---

# Painel do médico

Composições `painel-medico` (1080×1920, master) e `painel-medico--16x9` (1920×1080), mesmas cenas, 30 fps, **900 f (30,0 s)**, 8 cenas. Sem F2 o filme fecha em 860 f (28,7 s); sem F1 continua em 900 f. Tudo o que muda com a filmagem está em `timeline.ts` (`FOOTAGE.f1.mode`, `FOOTAGE.f2.use`); frames, emendas, títulos e marcadores saem de lá.

Anúncio, não fluxo: gancho nos primeiros 2 s, depois 5 batidas rápidas, cada uma um recurso com uma ação real. Nada de jornada ponta a ponta.

## Mensagem

O médico abre o painel web da Viva Mais e tem o dia inteiro ali: agenda, plantão, financeiro e modelos no menu, o paciente que agenda sozinho pela Super IA, a página do paciente com ficha e histórico, e o prontuário com a IA ao lado. Para médicos; roda em Reels/Stories (9:16) e LP/YouTube (16:9).

## Referências

Olhei a folha de contato e os stills de cada uma (`references/frames/<id>.jpg`, `<id>@<t>.jpg`).

| Ref (id) | Momento | O que tiramos | Onde aplica |
| --- | --- | --- | --- |
| Notion · Meet Notion Calendar `mxiddpvx-3b9200` | 0:20–0:22,4 | Plano de detalhe do aparelho visto por trás (a tela não aparece), mãos chegando, e corte direto para a tela, onde a janela cresce de um ponto em ~15 f. Ação física → resultado na tela. No nosso: a médica toca o tablet em F1 e a emenda `diveIn` (22 f) mergulha no ponto do tablet até o painel real | cena 1 → 2 |
| Notion · Meet Notion Calendar `mxiddpvx-3b9200` | 0:27,7–0:33,5 | Aparelho inteiro para situar, depois um recorte para ler. No nosso: tablet inteiro no Wide e um painel inteiro lido por `Pop` (ou `Camera` num painel inteiro), nunca recorte livre | cenas 4, 5, 6 |
| Clínica Experts · Anna Transcrição `mxih4u3b-399478` (concorrente, a régua) | 0:06–0:09 | Fluxo real em cliques de ~1 s, um clique por batida, sem narrar que é rápido. No nosso: 4 cliques no menu real a cada 24 f, a página troca em 16 f | cena 2 |
| Clínica Experts · Anna Transcrição `mxih4u3b-399478` | 0:13–0:19 | Estado intermediário real da IA segurado antes do resultado. No nosso: o prontuário já escrito segura 20 f antes do clique em "Falar com a IA", e a resposta da IA segura 44 f. O estado "respondendo" não existe na biblioteca: ver Telas que faltam (opcional) | cena 6 |
| Headspace · Ebb `mxiddpvv-20dad6` | 0:22–0:33,5 | A conversa com a IA vira balões grandes ao lado do celular, um por vez, em vez de texto miúdo na tela. No nosso: os balões são o `Pop` do balão real do paciente (violeta) e do cartão real de horários (claro), um de cada vez; em 16:9 saem para a direita do celular como na ref. Sem verde, sem laranja | cena 3 |
| Glass Health · Glass 6.0 `mxih884u-ee40f6` (4ª, opcional) | 0:22–0:27 | Título de uma linha no topo e um cartão de UI real embaixo, fundo claro parado. É a nossa composição 9:16: faixa de título, tablet, cartão real ampliado na zona de baixo | cenas 4, 5 |
| Clínica Experts · CliniChat `mxih50yn-fb6ef5` (apoio da peça nova) | 0:18–0:21 | O recurso é apresentado pelo item real do menu lateral entrando em foco. No nosso: cursor no item real do menu e lista de nomes com destaque que anda (`FeatureList`) | cena 2, peça K4 |

Não copiar: foco raso que borra a UI e legenda de duas linhas sobre vídeo (Anna), papel de parede colorido e cursor miúdo (Notion), paleta laranja/rosa (Headspace), aquarela azul (Glass).

## Telas

Todas de `screens/dist` no `hml` acima; `pnpm run video:telas` limpo em 2026-12-11. Inteiras, como o app mostra. Nenhuma é `conceito`. Citações: `W` = `.monorepo/apps/web`, `M` = `.monorepo/apps/mobile/src`, `P` = `.monorepo/packages`.

| Cena | Tela (id) | Estado | Painel lido | Tipo | Ação real e arquivo conferido |
| --- | --- | --- | --- | --- | --- |
| 1, 2 | `doctor-web-home--default` | "Seu dia no consultório", Dra. Camila Rocha, 26/11 10:00 | nenhum (Wide) | still | Menu lateral recolhido: cada item é um `RailLink` (`W/components/shell/RailLink.tsx`) montado em `W/components/doctor/shell/DoctorNav.tsx:27-48` (rótulos reais: Agenda, Plantão, Financeiro, Modelos) |
| 2 | `doctor-web-agenda--semana` | semana 23–29 nov | nenhum (Wide) | still | Clique no item Agenda → `/doctor/agenda` (`W/lib/doctor-sections.ts:49-50`) |
| 2 | `doctor-web-oncall--lobby` | fora do plantão | nenhum | still | Clique em Plantão → `/doctor/home/<id>?tab=…` (`doctor-sections.ts:57-58`) |
| 2 | `doctor-web-finance--remuneracoes` | remunerações | nenhum | still | Clique em Financeiro → `/doctor/home/<id>?tab=…` (idem) |
| 2 | `doctor-web-models--default` | modelos | nenhum | still | Clique em Modelos → `/doctor/library` (`doctor-sections.ts:54`) |
| 3 | `ai-chat--agendar` | **adição** (ver abaixo): pergunta da Helena, resposta com cartão de horários da Dra. Camila Rocha | `pergunta`, `cartao` (`Pop`) | still | A Super IA responde com `AIAvailabilityCards` (`M/components/ai-chat/VivaAIChatScreen.tsx:459`); cada horário é um `Button pill` "Amanhã · 09:00" (`M/components/ai-chat/AIAvailabilityCard.tsx:163-177`, rótulo em `M/lib/format/date.ts:247-252`). Toque → `router.push(nextSlotHref)` = `/(client)/doctor/[id]` com `specialty`, `date`, `time` (`M/hooks/ai-chat/availability-cards.ts:36-42`, `M/types/routes.ts:138-145`) |
| 3, 4 | `doctor-profile--camila-slot` | **adição**: perfil da Dra. Camila, Clínica geral, amanhã, 09:00 já escolhido, barra "Agendar" | nenhum | still | Entra da direita: rota `doctor/[id]` é `containedPushScreen`, `animation: 'ios_from_right'` (`M/lib/navigation/role-stacks.ts:83`, `stack-presets.ts:38-43`) → `StackPush`. O horário chega marcado por `timeParam` (`M/components/doctor/DoctorPublicProfileScreen.tsx:233-234`). Toque em "Agendar" (`M/components/doctor/BookingBar.tsx:49`) → `handleBook` → `router.push('/(client)/checkout')` (`DoctorPublicProfileScreen.tsx:289`); o checkout não entra no filme |
| 4, 5 | `doctor-web-patient--resumo` | Helena Souza, "Próxima consulta · Amanhã, 09:00" | `proxima` (`Pop`) | still | Página `W/components/doctor/patients/PatientScreen.tsx`; número "Próxima consulta" em `:185`, cartão "Próximas consultas" (`patient.upcoming`) em `:198-199`. Nenhum clique na cena 4 |
| 5 | `doctor-web-patient--historico` | mesma página rolada até "Histórico com você" | `ficha` (`Pop`) | still | Rolagem real da página (mesma fixture, `scrollTo: 'patient.history'` em `screens/web/doctor-web-patient.screen.tsx`) → `ScrollSwap` com o portão `scroll-gate.mjs`. Âncoras `patient.history`, `patient.health` (`PatientScreen.tsx:249`, `:351`) |
| 6 | `doctor-web-room--prontuario` | sala da consulta, prontuário escrito, IA fechada | `prontuario` (`Camera`, só 9:16) | still | Botão `aria-label="Falar com a IA"`, `data-ai-anchor="room.ai"` (`W/components/doctor/medical-record/MedicalRecord.tsx:582-600`) → `openAi()` abre a IA ao lado (`W/components/doctor/consultation-room/ConsultationRoom.tsx:490-499`, `isAiBeside` em `:489`) |
| 6 | `doctor-web-room--ia` | mesma sala com "IA da consulta" aberta ao lado | `ia` (`Camera` em 9:16, `Pop` em 16:9) | still | É o estado `press: ['Falar com a IA']` da própria biblioteca (`screens/web/doctor-web-room.screen.tsx`) |

Tela descartada de propósito: `doctor-web-patients--lista`. A linha da Helena tem 1275×57 px; em 9:16 nem `Pop` (1,15×) nem `Camera` (1,27×) a deixam legível. O aparelho pousa direto na página da paciente.

### O agendamento é o mesmo dos dois lados? (conferido nas fixtures)

- Médica: os dois lados usam a Dra. Camila Rocha, CRM-SP 123456, mesma foto (`screens/fixtures/helena.ts` `camila`/`partner`; `screens/fixtures/doctor-web.ts` `doctorMe`).
- Paciente: Helena Souza dos dois lados (`helena.ts` `helena`; `doctor-web-patients.ts` `patient-helena`).
- Horário: do lado da médica a página da Helena já mostra "Próxima consulta · Amanhã, 09:00" e "Amanhã, 09:00 · Reconsulta · Online". Do lado da paciente **nenhum estado de `ai-chat` mostra agendamento hoje** (`empty`, `answer`, `summary`, `cardio` são perguntas sobre receita e consulta). O estado novo nasce com `next_slots[0] = { date: tomorrow, time: '09:00' }`, que o app rotula "Amanhã · 09:00". Com isso médica, paciente e horário batem, e o título "A consulta chega ao painel" é honesto.
- Onde **não** bate, e por isso fica fora: a agenda (`doctor-web-agenda.ts`: 27/11 09:00 é Ana Souza, a Helena está em 26/11 08:30 e 28/11 09:30) e o início (`Próxima consulta · em 25 min · Helena Souza · 10:25`). A agenda aparece só no passeio da cena 2, sem título que a ligue ao agendamento; o início aparece no Wide, sem leitura.
- O que o filme pula: o checkout e o pagamento depois de "Agendar". O `DeviceMorph` cobre o salto. O painel da IA do médico não agenda e não aparece agendando.

### Telas que faltam (adicionar à biblioteca antes das cenas 3 e 4)

| # | Adição | Onde | Detalhe |
| --- | --- | --- | --- |
| L1a | `ai-chat--agendar` | `screens/mobile/ai-chat.screen.tsx` + `screens/fixtures/helena.ts` | Mensagem do usuário `Quero uma consulta com clínico geral amanhã` e resposta `Encontrei horários com a Dra. Camila Rocha:` com um cartão `doctor_availability`: `doctor` = `partner` (id `doctor-camila`, `medical_register: 'CRM-SP 123456'`, `register_label: 'CRM'`, nota 4,9, 212 avaliações, foto), `specialty: 'Clínica geral'`, `next_slots` amanhã 09:00, 10:30 e 14:00, `options` com o slot de 09:00 (esquema em `P/ai-client/src/availability.ts:30-50`). Texto das duas falas é proposta minha: confirmar |
| L1b | Mock do chat aceitar cartões | `screens/mocks/hooks/ai-chat/useVivaChat.ts` | Hoje o mock passa por `legacyMessagesToUIMessages`, que só gera partes de texto (`P/ai-client/src/messages.ts:37-43`); os cartões vêm de partes `data-viva-cards` (`availability.ts:189-201`). Aceitar `vivaUIMessages` na fixture e usá-las quando existirem |
| L1c | `doctor-profile--camila-slot` | `screens/mobile/doctor-profile.screen.tsx` | `user: helena`, `props: { id: camila.id, specialtyParam: 'Clínica geral', dateParam: tomorrow, timeParam: '09:00' }` (`camila.id` = `doctor-camila` em `helena.ts`; `tomorrow` em `agendamento.ts:13`), consultas do perfil e dos horários da Camila (o `partner` de `helena.ts` mais dias de horários no molde de `rafaelSlots` em `agendamento.ts`), com 09:00 de amanhã na lista |
| L1d | Rects dos dois estados | `remotion/shots.json` → `node scripts/crops.mjs` | `ai-chat--agendar`: `pergunta` (rótulo da fala), `cartao` (painel inteiro do cartão), `horario` (`Agendar com Dra. Camila Rocha, Amanhã às 09:00`). `doctor-profile--camila-slot`: `agendar` (`Agendar`). Depois `pnpm run video:telas atualizar` |
| L2 | Rects medidos das telas web | `screens/kit/doctor-web-rects.ts` (novo, no molde de `denuncia-rects.ts`), `export { … as rects }` nos 5 arquivos `screens/web/doctor-web-{home,patient,room}.screen.tsx`; depois `DESK_IDS` + `PANES` em `remotion/src/kit/shots.ts` e PNGs em `remotion/public/kit/desk/` | Lista abaixo. `PANES` é medido do DOM, nunca estimado; os números desta tabela são só para planejar |
| L3 (opcional) | `doctor-web-room--ia-respondendo` | `screens/web/doctor-web-room.screen.tsx` | `press: ['Falar com a IA']` com `vivaStatus` de resposta em andamento e a última resposta pela metade. Se existir, a cena 6 segura 20 f nele entre o clique e a resposta. O filme funciona sem |
| L4 (opcional) | Agenda coerente com a paciente | `screens/fixtures/doctor-web-agenda.ts` | Trocar `ag-29` (27/11 09:00) de `P.ana` para `P.helena`. Só então a agenda poderia receber o agendamento; não está no plano |

Ids web a entrar em `DESK_IDS`: `doctor-web-agenda--semana`, `doctor-web-oncall--lobby`, `doctor-web-finance--remuneracoes`, `doctor-web-models--default`, `doctor-web-patient--resumo`, `doctor-web-patient--historico`, `doctor-web-room--prontuario`, `doctor-web-room--ia` (`doctor-web-home--default` já está).

Rects a medir (px de tela 1440×900; valores aproximados lidos do still, só para planejar):

| Tela | Nome | O que é (seletor) | Aprox. x, y, w, h |
| --- | --- | --- | --- |
| `doctor-web-home--default` | `trilho` | `nav[aria-label="Menu do médico"]` mais logo, coluna inteira | 0, 0, 92, 900 |
| | `logo` | símbolo no topo do menu | 30, 25, 36, 36 |
| | `navAgenda`, `navPlantao`, `navFinanceiro`, `navModelos` | `[data-ai-anchor="nav.agenda"]`, `nav.oncall`, `nav.finance`, `nav.library` | 26, 162 / 254 / 379 / 471, 44, 44 |
| | `conteudo` | cartão branco da página | 92, 60, 1340, 832 |
| `doctor-web-patient--resumo` | `proxima` | 5º cartão de números, "Próxima consulta" | 1159, 252, 248, 99 |
| | `rolagem` | área que rola (clip do `ScrollSwap`) | 92, 60, 1340, 840 |
| `doctor-web-patient--historico` | `ficha` | `[data-ai-anchor="patient.health"]` na posição rolada | 934, 60, 473, 815 |
| `doctor-web-room--prontuario` | `topo` | faixa do nome, cronômetro e "Finalizar" | 0, 0, 1440, 60 |
| | `prontuario` | painel da folha | 12, 72, 904, 816 |
| | `falarIa` | `[data-ai-anchor="room.ai"]` | 750, 84, 155, 32 |
| `doctor-web-room--ia` | `ia` | painel "IA da consulta" | 661, 72, 403, 816 |
| | `prontuario` | painel da folha, mais estreito | 12, 72, 641, 816 |

`LOGO_AT` em `layout.ts` (48, 43) é o centro aproximado de `logo`; trocar pelo centro medido.

## Quadro e lugares

`layout.ts` (`LAYOUT[formato]`, lido nas cenas por `useFilm()` de `scenes/shared.tsx`). Uma regra por formato: aparelho mais uma **zona** para o que se lê.

| | 9:16 (1080×1920) | 16:9 (1920×1080) |
| --- | --- | --- |
| Tablet (tela 1440×900) | `webPlace(540, 770, 0.66)`: corpo 969×612, y 464–1076 | `webPlace(603, 598, 0.74)`: corpo 1086×687, x 60–1146, y 254–942 |
| Celular | `phonePlace(540, 950, 1.3)` | `phonePlace(603, 612, 0.9)` |
| Zona de leitura (`Pop`, `FeatureList`) | embaixo do tablet: x 88–992, y 1116–1500 | à direita: x 1196–1840, y 254–942 |
| Título | faixa y 236–372, até 26 caracteres a 64 px | faixa y 64–174 |
| Filmagem | quadro inteiro | cartão 660×825 de raio 32 em (273, 186), janela 4:5 da fonte (y 285–1635), sem ampliar |
| Cursor / dedo | 1,7 / 1 | 1,4 / 0,8 |

- Fundo: `Scene ground` próprio e opaco em cada cena (as máscaras das transições da casa precisam disso): `tile` nas cenas da médica, `mesh` na cena da paciente (3), `white` nas cenas 7 e 8. Violeta só de acento. Nada de verde nosso, nada de véu escuro. `Backing` das emendas fica no padrão `COLOR.tile`.
- Em 9:16 o tablet é contexto (texto de ~9 px); quem lê é o `Pop` na zona, com `Defocus` no aparelho, ou `Camera` num painel inteiro (cena 6). Em 16:9 vale o mesmo com a zona à direita; `Camera` só onde a cena diz.
- Opção para julgar no corte, fora do plano base: `EffectGround id="fundo-esfera-clara"` (`AD_GROUNDS`, candidato) nas cenas 3 e 8. Exige o mesmo fundo dos dois lados de cada emenda.

## Peças do kit

| Papel | Entrada do kit | Status |
| --- | --- | --- |
| Abertura | `kit-abre-filmagem` (`FootageShot` / `FootageDive`, **nova**, K2); sem filmagem: assentar do `kit-abre-desktop` (`DeskWide`) no tablet | candidato |
| Emenda 1→2 | `diveIn` (22 f), `point` = tablet na filmagem | candidato |
| Emenda 2→3 | `plusMask` (26 f), `point` = símbolo real no topo do menu | candidato |
| Dentro da cena 4 | `kit-trans-device-morph` (`DeviceMorph`, 36 f) com `to="tablet"` (K1) | candidato |
| Emenda 5→6 | `nudgeSlide` (34 f), `direction: 'left'` | candidato |
| Emenda 6→7 | `gradientSweep` (22 f), `direction: 'left'`, única vez no filme | candidato |
| Emenda 7→8 | `focusPull` (20 f) | aprovado |
| Emendas contínuas | 3→4 e 4→5 (mesmo aparelho, mesma tela, sem transição); 1→2 quando `FOOTAGE.f1.mode = 'none'` | |
| Telas em movimento | `StackPush` (cena 3), `ScrollSwap` + `scroll-gate.mjs` (cena 5), `DeskSwap` (**nova**, K3; cenas 2 e 6) | candidato |
| Texto | `Headline` (aprovado), `FeatureList` (**nova**, K4) | candidato a nova |
| Leitura | `Pop` + `Defocus` (`kit-fx-desfoque`, candidato), `Camera` | |
| Toques | `Cursor` no tablet, `Finger` no celular e no encerramento | |
| Efeitos | `GlassSheen` (`kit-fx-brilho-vidro`) uma vez, na cena 2 | candidato |
| Encerramento | `kit-fim-toque-cta` (`CtaPress`) | candidato |

Quatro transições da casa diferentes como emenda (`diveIn`, `plusMask`, `nudgeSlide`, `gradientSweep`) mais o `DeviceMorph`. São todas `candidato`: o usuário julga cada uma no corte. Ficaram de fora por causa do "não usar": `tapIris` (nenhuma emenda em que o toque abre de verdade a tela seguinte), `sheetRise` (a lista de pacientes saiu), `cardHandoff` (celular e tablet são aparelhos diferentes).

### Peças novas (entram no kit como `candidato` antes das cenas)

Cada uma: componente, demo e entrada de registry com a tag `candidato`, um dono só. Ligar a ref que inspirou: `pnpm run referencias kit <ref> <kit-id>`.

| # | Peça | Dono | Arquivos | API |
| --- | --- | --- | --- | --- |
| K1 | `Tablet` (moldura para as telas web 1440×900) e `DeviceMorph` com destino tablet | builder K1 | `src/kit/devices.tsx`, `src/kit/house-transitions/device-morph.tsx`, demo em `src/kit/screens-motion/demos.tsx`, entrada `kit-tela-tablet` em `src/kit/screens-motion/registry.ts`, linha em `STYLE.md` › Catalog | `TABLET = { w: 1440, h: 900, bezel: 14, radius: 22 }`; `tabletPlace(cx, cy, k): Place` (igual a `webPlace` de `layout.ts`, que passa a reexportá-la); `<Tablet place>{children}</Tablet>`: corpo `ink900` de cantos `radius + bezel`, tela recortada, mesma sombra do `Phone`, sem barra de navegador. `DeviceMorph` ganha `to?: 'desktop' \| 'tablet'` (padrão `desktop`): no tablet a moldura escura continua e só raio e proporção interpolam. `GlassSheen device="desk"` já serve à tela |
| K2 | `FootageShot` e `FootageDive` (abertura com filmagem, irmã do `PhotoDive`) | builder K2 | `src/kit/openers/footage-dive.tsx`, export em `openers/index.ts`, demo em `openers/demos.tsx`, entrada `kit-abre-filmagem` em `openers/registry.ts`, linha no `openers/README.md` | `<FootageShot src? poster? startFrom={0} frame={Rect} window={Rect} source={[1080, 1920]} radius={0} push={{ to: 1.05, point }} />`: `OffthreadVideo` mudo recortado na `window` da fonte dentro de `frame`; aproximação lenta até `point`; sem `src` usa `poster` (still); sem os dois não desenha nada. `<FootageDive {...shot} tapAt point screen device="tablet" \| "phone" place text accent />`: o mesmo plano e, no `tapAt`, o mergulho com a curva do `diveIn` (22 f, corte em 0,42, desfoque 18) até o aparelho no lugar, título na faixa: estado final do contrato das aberturas. Helper `footagePoint(frame, window, source, point)` devolve o ponto normalizado no quadro. A demo usa um still da biblioteca até F1 existir. Nunca escurece a filmagem |
| K3 | `DeskSwap` (troca de página no web com a casca parada) | builder K3 | `src/kit/screens-motion/desk-swap.tsx`, export em `screens-motion/index.ts`, demo, entrada `kit-tela-troca-web`, linha no `screens-motion/README.md` | `<DeskSwap from to at left={0} top={0} bg={COLOR.white} />` em px de tela 1440×900: a faixa `left` (menu) e a faixa `top` ficam paradas; no frame `at` a casca passa a ser a do still `to` (o item ativo do menu muda na hora, como no app); o conteúdo antigo sai em 6 f, no máximo 2 f de superfície, o novo entra em 8 f (regra do `PageSwap`). Também `<DeskSwapSeries a steps={[{ at, id }]} left top />` para vários cliques seguidos |
| K4 | `FeatureList` (lista com destaque que anda) | builder K4 | `src/kit/motion/feature-list.tsx`, export em `src/kit/index.ts`, demo em `motion/text-demos.tsx`, entrada `kit-texto-lista` em `src/kit/registry-motion.ts`, linha em `STYLE.md` › Text treatments | `<FeatureList items={[{ label, at }]} from to rect={Rect} size? align? />`: rótulos em Space Grotesk 500, uma linha cada, empilhados dentro de `rect`; todos entram a 35 % de opacidade; em cada `at` o item ativo sobe para 100 % com o gradiente de acento e o anterior volta a 35 % em 8 f. Sem ícones, sem marcadores, sem verde. Vale como o texto da cena: nenhum `Headline` junto |

Cola do filme, sem virar peça: `layout.ts` e `useFilm()`.

## Cenas

> Depois de F1 gerado: o toque cai no f 38 (não 48), a cena 1 tem 60 f e o filme fecha em 890 f. F2 é o fim do mesmo clipe (`startFrom` 54, 0,75×). Os frames abaixo são os do plano; valem os de `timeline.ts`.

> Mudanças na construção (revisão de 11/12/2026), que valem sobre as tabelas abaixo:
> - **Títulos**: os da tela são os de `timeline.ts` (propostos pela revisão de textos, aguardando ok): "Agenda aqui, prontuário ali?", "A paciente marca sozinha.", "Já aparece no seu painel.", "Você já sabe da alergia.", "A IA sugere o CID.", "Uma aba. O dia inteiro.".
> - **Cena 3 e 4**: o perfil `doctor-profile--camila-slot` entra como o app chega (sem rolagem, cabeçalho e foto inteiros, barra "Sáb · 09:00 / Agendar" fixa); still em 874 de altura. `StackPush` e `DeviceMorph` do kit, sem cópia local. A cena 4 abre no fundo `mesh` da 3 e passa para `tile` durante o morph.
> - **Cena 5**: o `Pop` é do bloco "Histórico de saúde" (`PANES[...].historico`, medido do DOM), não da ficha inteira cortada pela rolagem.
> - **Cena 6**: "Falar com a IA" é estado da mesma página, então `StateSwap` (corte) no lugar de `DeskSwap`; a `Camera` vai para o painel `ia` no mesmo frame do clique, nos dois formatos (16:9 sem `Pop`). Título entra no f 56.
> - **16:9**: cartão da filmagem centrado (x 630).

Frames do filme com F1 e F2 (`STARTS` em `timeline.ts`). Dentro de cada cena os frames são locais. T = frame do resultado; o toque desce em T − 8 e nada mais se move nesses 8 f.

| # | Arquivo | Frames | Título na tela (pt-BR, final) | O que acontece | Saída |
| --- | --- | --- | --- | --- | --- |
| 1 | `scenes/01-gancho.tsx` | 0–70 (70) | **Seu dia abre em um toque** (acento "um toque"), fica até o f 88 do filme | F1: a médica toca o tablet visto por trás; toque no f 48 | `diveIn` 48–70 |
| 2 | `scenes/02-painel.tsx` | 48–230 (182) | Lista: **Agenda · Plantão · Financeiro · Modelos** | Painel real no tablet; 4 cliques no menu real, a página troca a cada clique | `plusMask` 204–230 |
| 3 | `scenes/03-ia-agenda.tsx` | 204–374 (170) | **Paciente agenda pela IA** (acento "pela IA") | Celular da paciente na Super IA: pergunta e cartão de horários saem como balões; toque em "Amanhã · 09:00"; abre o perfil com o horário marcado | emenda contínua |
| 4 | `scenes/04-chega.tsx` | 374–486 (112) | **A consulta chega ao painel** (acento "ao painel") | Toque em "Agendar"; o celular vira o tablet na página da Helena; "Próxima consulta · Amanhã, 09:00" sai ampliado | emenda contínua |
| 5 | `scenes/05-paciente.tsx` | 486–626 (140) | **Ficha e histórico juntos** (acento "juntos") | A página rola até o histórico; a ficha da paciente sai ampliada | `nudgeSlide` 592–626 |
| 6 | `scenes/06-prontuario.tsx` | 592–762 (170) | **Prontuário com IA ao lado** (acento "IA ao lado") | Sala da consulta; clique em "Falar com a IA"; a IA abre ao lado do prontuário | `gradientSweep` 740–762 |
| 7 | `scenes/07-respiro.tsx` | 740–824 (84) | **Tudo isso em um só painel** (acento "um só painel") | F2: a médica baixa o tablet e olha para a frente | `focusPull` 804–824 |
| 8 | `scenes/08-fim.tsx` | 804–900 (96) | Botão **Conhecer o painel**, lockup, `vivamais.ai/medicos` | `CtaPress`: o dedo toca o botão, o lockup sobe | fim |

Soma: 70 + 182 + 170 + 112 + 140 + 170 + 84 + 96 = 1024; menos 22 + 26 + 34 + 22 + 20 = 124 de sobreposição; **900**.

Títulos: um por vez, uma linha, até 26 caracteres, literais. O da cena 1 é desenhado na composição (`PainelMedico.tsx`, `HOOK`), acima da série, para atravessar o mergulho parado; some no f 88 e a lista da cena 2 entra no f 92. A cena 1 e a cena 2 não desenham título próprio.

### 1 · Gancho (`01-gancho.tsx`, K2)

| f | O que acontece |
| --- | --- |
| 0 | `FootageShot` já em movimento (a mão a caminho), título do gancho legível desde o f 0. 9:16: quadro inteiro, o título cai sobre a parede clara do topo. 16:9: cartão 660×825 no lugar onde o tablet vai aparecer |
| 0–48 | Aproximação lenta 1 → 1,05 em direção ao tablet. Nada de UI sobre a filmagem, nem ondulação desenhada: o toque é o dedo de verdade |
| 48 | O dedo encosta. Começa a emenda `diveIn` no ponto do tablet (`footagePoint`) |
| 48–70 | Mergulho; corte no pico do desfoque (f ~57) |

Formatos: uma só geração 9:16. A cena lê `film.footage` (`frame`, `window`, `radius`).
Sem filmagem (`FOOTAGE.f1.mode`): `'still'` usa `f1.jpg` com a mesma aproximação e o mesmo `diveIn`; `'none'` (valor de hoje) vira 48 f com o tablet já no lugar assentando de 1,04 com desfoque leve em 20 f (como o `DeskWide`), título do gancho na faixa, emenda contínua. O total continua 900.
Entrega: o último frame é a filmagem; em `'none'`, tablet em `film.tablet` com `doctor-web-home--default`.

### 2 · Painel (`02-painel.tsx`, K1, K3, K4, L2)

Tablet em `film.tablet` com `doctor-web-home--default`, fundo `tile`. Câmera no Wide a cena inteira.

| f | O que acontece |
| --- | --- |
| 0–22 | Chegada do `diveIn` (a cena cresce de 0,86 no ponto). Tablet assentado no f 22 |
| 24–50 | `GlassSheen` uma vez na tela |
| 34–44 | `Cursor` entra pela zona e chega ao item Agenda do menu |
| 44 | `FeatureList` entra na zona, 4 itens a 35 % |
| 52 | **Clique** Agenda (desce no 44). `DeskSwap` para `doctor-web-agenda--semana` (52–68), `left` = largura de `trilho`. "Agenda" acende |
| 76 | **Clique** Plantão (desce no 68) → `doctor-web-oncall--lobby`. "Plantão" acende |
| 100 | **Clique** Financeiro → `doctor-web-finance--remuneracoes`. "Financeiro" acende |
| 124 | **Clique** Modelos → `doctor-web-models--default` (124–140). "Modelos" acende |
| 148–156 | `FeatureList` sai. Cursor sai |
| 156–182 | `plusMask` a partir do símbolo real no topo do menu (`normOn(film, film.tablet, LOGO_AT)`) |

O cursor desce o menu sempre para baixo (Agenda, Plantão, Financeiro, Modelos é a ordem real). Entre um clique e o próximo ele viaja em 16 f e desce nos 8 f finais; a câmera não se move.
Formatos: igual nos dois; a lista ocupa `film.zone` (embaixo em 9:16, à direita em 16:9).
Entrega: tablet em `film.tablet` com `doctor-web-models--default`.

### 3 · Paciente agenda pela IA (`03-ia-agenda.tsx`, L1)

Celular em `film.phone` com `ai-chat--agendar`, fundo `mesh`.

| f | O que acontece |
| --- | --- |
| 0–26 | Chegada do `plusMask` |
| 26 | Título |
| 30–58 | `Pop` de `pergunta` (balão violeta real da paciente), volta 58–70. `Defocus` no celular |
| 72–116 | `Pop` de `cartao` (cartão real: Dra. Camila Rocha, Clínica geral, nota, "Próximos horários"), volta 116–128 |
| 124–136 | `Finger` chega ao horário "Amanhã · 09:00" no celular |
| 144 | **Toque** (desce no 136). `StackPush` 144–162 para `doctor-profile--camila-slot` |
| 154–162 | Título sai |
| 162–170 | Perfil parado: 09:00 marcado, barra "Agendar" |

Formatos: 9:16, `Pop` abaixo ou acima da origem, sobre o celular (padrão do `Pop`). 16:9, os dois `Pop` vão para `film.zone`, à direita do celular, como os balões da ref; `dx` e `y` explícitos.
Um balão por vez. Nada de `ChatExchange` desenhado: os balões são a UI real ampliada.
Entrega: celular em `film.phone` com `doctor-profile--camila-slot`, sem dedo.

### 4 · A consulta chega ao painel (`04-chega.tsx`, K1, L1, L2)

| f | O que acontece |
| --- | --- |
| 0–6 | Celular com o perfil; `Finger` chega a "Agendar" |
| 14 | **Toque** "Agendar" (desce no 6) |
| 16–52 | `DeviceMorph to="tablet"`: de `film.phone` para `film.tablet`, `phoneScreen="doctor-profile--camila-slot"`, `deskScreen="doctor-web-patient--resumo"`. O resultado do toque (checkout) fica dentro do morph |
| 44 | Título |
| 58–92 | `Pop` de `proxima` ("Próxima consulta · Amanhã, 09:00") na zona, volta 92–104, com `Defocus` |
| 96–104 | Título sai |
| 104–112 | Tablet parado no Wide |

Formatos: iguais; mudam os lugares e a zona.
Entrega: tablet em `film.tablet` com `doctor-web-patient--resumo`, nada ampliado.

### 5 · Página do paciente (`05-paciente.tsx`, K1, L2)

Tablet com `doctor-web-patient--resumo`, Wide.

| f | O que acontece |
| --- | --- |
| 4 | Título |
| 6–16 | `Cursor` entra e para sobre a coluna do histórico |
| 16–40 | Rolagem real: `ScrollSwap` de `doctor-web-patient--resumo` para `doctor-web-patient--historico`, `clip` = `rolagem`, cabeçalho da página parado. Rodar `scroll-gate.mjs --search` antes: ele dá o deslocamento real entre os dois stills |
| 46–88 | `Pop` de `ficha` (histórico de saúde, problemas de saúde, exames enviados) na zona, volta 88–100 |
| 98–106 | Título sai |
| 106–140 | `nudgeSlide` para a esquerda |

Formatos: `ficha` é alta (cerca de 473×815), não cabe legível nos 384 px da zona de baixo. Em 9:16 o `Pop` abre sobre o tablet, centrado em x 540, de y 420 a y 1500 (altura até 1080, escala ~1,3 da origem), com `Defocus` no aparelho; o título continua livre na faixa de cima. Em 16:9 vai inteiro na zona à direita (altura 688).
Se o portão do `ScrollSwap` falhar (os stills não se sobrepõem o bastante), plano B: sem rolagem, `Pop` de `ficha` medido em `--resumo`.
Entrega: tablet com `doctor-web-patient--historico`.

### 6 · Prontuário com IA ao lado (`06-prontuario.tsx`, K1, K3, L2)

Tablet com `doctor-web-room--prontuario`. A sala não tem menu lateral.

| f | 9:16 | 16:9 |
| --- | --- | --- |
| 0–34 | Chegada do `nudgeSlide` | igual |
| 34 | Título | igual |
| 38–58 | `Camera` do Wide para o painel `prontuario` (raio `PANE_RADIUS`) | Wide o tempo todo |
| 58–72 | `Cursor` (como `overlay` da `Camera`) até `falarIa`; o prontuário escrito fica à vista 20 f | `Cursor` até `falarIa` |
| 80 | **Clique** "Falar com a IA" (desce no 72) | igual |
| 80–96 | `DeskSwap` para `doctor-web-room--ia`, `top` = altura de `topo` | igual |
| 84–104 | `Camera` do painel `prontuario` para o painel `ia` | 100–140 `Pop` de `ia` na zona, volta 140–148 |
| 104–148 | Resposta da IA parada para ler (44 f) | |
| 140–148 | Título sai | igual |
| 148–170 | `gradientSweep` | igual |

A câmera não se move entre 72 e 80. Com L3 pronto: `StateSwap` para `doctor-web-room--ia-respondendo` de 96 a 116 e a resposta fica de 116 a 148.
Entrega: sala com a IA aberta.

### 7 · Respiro (`07-respiro.tsx`, K2)

`FootageShot` com F2, mesmo enquadramento por formato da cena 1, aproximação 1 → 1,03. Chegada do `gradientSweep` 0–22, título 22–56 (sai até 64), `focusPull` 64–84. Fundo `white` atrás do cartão em 16:9.
Sem F2 (`FOOTAGE.f2.use = false`): a cena some da série, o `gradientSweep` da cena 6 cai direto no encerramento e o filme fecha em 860 f.

### 8 · Encerramento (`08-fim.tsx`)

Fundo `white`. `CtaPress label="Conhecer o painel" url="vivamais.ai/medicos" from={8} tapAt={44}`: botão violeta sólido, dedo toca com ondulação, lockup de `brand/logos` sobe, endereço entra. Segura até o f 96.
Sem F2 a cena tem 120 f e carrega o título de fecho: `headline="Tudo isso em um só painel"` de 22 a 60, `tapAt={70}`.
O logo só aparece aqui.

## Emendas

| Emenda | Peça | Frames do filme | Opções | O que as duas cenas garantem |
| --- | --- | --- | --- | --- |
| 1 → 2 | `diveIn` | 48–70 | `point` = `footagePoint(film, FOOTAGE.f1.point)` | A cena 1 termina na filmagem com o dedo no tablet; a 2 abre com o tablet no lugar |
| 2 → 3 | `plusMask` | 204–230 | `point` = `normOn(film, film.tablet, LOGO_AT)` | O símbolo real do menu está visível e parado no f 204; nenhum texto na tela desde o f 204 |
| 3 → 4 | contínua | 374 | | Celular em `film.phone`, `doctor-profile--camila-slot`, sem dedo, sem título |
| dentro da 4 | `DeviceMorph` | 390–426 | `to="tablet"`, 36 f | Um aparelho só em cena; sem crossfade entre duas UIs |
| 4 → 5 | contínua | 486 | | Tablet em `film.tablet`, `doctor-web-patient--resumo`, Wide, nada ampliado, sem título |
| 5 → 6 | `nudgeSlide` | 592–626 | `direction: 'left'` | Wide dos dois lados; título da 5 fora desde o f 592 |
| 6 → 7 | `gradientSweep` | 740–762 | `direction: 'left'` | Título da 6 fora desde o f 740 |
| 7 → 8 | `focusPull` | 804–824 | | Título da 7 fora desde o f 804 |

As opções por formato saem de `seamOptions(seam, formato)` em `timeline.ts`.

## Filmagem (gerada por `pnpm run gerar:video`, AIML; teto de US$ 2 no total, um teste antes do segundo clipe)

Regra dura: a filmagem nunca mostra UI do app. O tablet aparece por trás, a tela não se vê. A UI real vem sempre do Remotion, logo depois, pelo mergulho.

| Slot | Arquivo | Usado | Enquadramento 9:16 (master, 1080×1920) | Corte 16:9 | Sem geração |
| --- | --- | --- | --- | --- | --- |
| F1 | `remotion/public/footage/painel-medico/f1.mp4` (+ `f1.jpg`, o frame inicial) | ~58 f (1,9 s): do `startFrom` até o corte do mergulho. **O toque cai no f 48 do filme** | Câmera parada, na altura dos olhos, de frente para a médica. Tablet num suporte entre a câmera e ela, de costas para a câmera. Parede clara e lisa em y 0–420 (o título vive em y 236–372). Rosto em y 520–800. Costas do tablet centradas em (540, 1170), cerca de 520×360. Mesa branca em y 1500–1920, sem nada importante. Ela olha para o tablet, ergue a mão direita e toca uma vez | A mesma geração: janela 4:5 da fonte (y 285–1635) num cartão 660×825. Por isso tudo o que importa fica dentro dessa janela | `'still'`: `f1.jpg` com aproximação lenta e o mesmo `diveIn`. `'none'`: abertura só de UI (tablet assentando), já implementável hoje |
| F2 | `remotion/public/footage/painel-medico/f2.mp4` (+ `f2.jpg`) | 84 f (2,8 s com as emendas; ~1,4 s limpos) | Mesmo cenário e mesma médica. Ela baixa o tablet ou se recosta, olha para a frente e sorri de leve. Mesmas faixas livres no topo e embaixo | Mesma janela 4:5 em cartão | `FOOTAGE.f2.use = false`: a cena sai, 860 f |

Depois de gerar F1, medir no clipe e gravar em `timeline.ts`: `startFrom` = frame do toque no clipe (a 30 fps) − 48, e `point` = centro do tablet na fonte, normalizado (plano: `[0.5, 0.61]`). O clipe precisa de pelo menos 1,6 s antes do toque e 0,4 s depois. Saída mínima 1080×1920; se o modelo entregar 720p o 9:16 amplia 1,5× (avisar).

## Trilha

Uma faixa só, leve e calma, baixa na mistura, sem grade de batidas e sem corte no tempo. Nunca animada. O usuário escolhe sobre o corte:

| Opção | Arquivo | Duração |
| --- | --- | --- |
| A | `videos/ads/plantao-24h-v2/assets/audio/bgm_004.wav` | 48 s |
| B | `videos/ads/plantao-24h-v2/assets/audio/music-calm-piano.wav` | 97 s |
| C | `videos/ads/plantao-24h-v2/assets/audio/music-calm-ambient.wav` | 52 s |

A escolhida é copiada para `remotion/public/audio/painel-medico/<nome>.wav` (commitada) e ligada em `MUSIC.pick`; volume 0,15, entrada em 10 f, saída nos últimos 30 f. Sem locução; o filme se entende mudo pelos títulos.

## Frames iniciais e clipes

Frame inicial com `pnpm run imagine` (Nano Banana 2.1, nunca o Pro), clipe com `pnpm run gerar:video` (F1 saiu do Veo 3.1 Lite, 4 s, 1080P, sem áudio, US$ 0,20). No máximo 2 clipes. A médica da filmagem é fictícia, descrita por texto: nenhuma foto de pessoa real entra como referência de identidade.

| Slot | Cena | Frame inicial | Movimento | Logo | Proporção |
| --- | --- | --- | --- | --- | --- |
| F1 | 1 | Consultório claro, luz de dia suave. Médica jovem de cabelo escuro, liso e comprido, jaleco branco sobre blusa rosa clara, aparência próxima do avatar do painel, mas pessoa fictícia (sem foto de referência). Sentada à mesa branca, de frente para a câmera. Tablet num suporte baixo, de costas para a câmera, costas lisas em cinza claro. Parede lisa off-white ou lilás muito claro no terço de cima, sem quadros nem texto. Enquadramento como na tabela acima | Câmera no tripé, sem movimento. Ela olha para o tablet, ergue a mão direita e toca a tela uma vez por volta de 2,0 s, sorriso leve. Nada mais se mexe | Nenhum logo na filmagem: sem marca no tablet, sem Viva Mais, sem crachá legível. O lockup só entra no encerramento | 9:16, 1080×1920 |
| F2 | 7 | Mesmo cenário, mesma médica, mesma luz. Tablet já mais baixo ou na mão, ainda sem mostrar a tela | Câmera parada. Ela baixa o tablet, olha para a frente e sorri de leve | Nenhum | 9:16, 1080×1920 |

Nos dois: nada de verde (sem plantas, sem pijama cirúrgico verde, sem placas), sem cores saturadas, sem tela de aparelho legível, sem texto em cena, sem escurecer. Um detalhe violeta pequeno (caderno, caneta) pode.

## Ordem de construção

1. Em paralelo, antes das cenas: L1 (telas mobile), L2 (rects web, `DESK_IDS`, `PANES`), K1, K2, K3, K4.
2. Cenas em paralelo, uma por builder, um arquivo cada: 01 (K2), 02 (K1, K3, K4, L2), 03 (L1), 04 (K1, L1, L2), 05 (K1, L2), 06 (K1, K3, L2), 07 (K2), 08 (nada novo).
3. Ninguém mexe em `timeline.ts`, `layout.ts` ou `PainelMedico.tsx` sem avisar: são o contrato entre as cenas. Mudança de frame de uma cena passa pelo `timeline.ts`.
4. `cd remotion && pnpm exec tsc --noEmit` a cada entrega; `pnpm run video:capas` no fim.

## Riscos e perguntas em aberto

1. **Verde do próprio app.** As telas reais trazem o verde de status do app: cartões "Concluída" na agenda da semana (a maior parte da grade), pílulas "Ficha / Exames / Consultas passadas" e pontos "Concluída" na página do paciente, anel do avatar. Não dá para recolorir (UI fiel). O plano reduz a exposição (agenda ~1 s no Wide; a página do paciente é lida pelo cartão `proxima` e pela `ficha`, que não têm verde). Decidir: aceitar, trocar a parada da agenda por `doctor-web-agenda--dia` (duas faixas verdes), ou tirar a Agenda do passeio.
2. **Salto no agendamento.** Entre "Agendar" e o painel da médica existem checkout e pagamento, que o filme não mostra. Se isso incomodar, o título da cena 4 vira "A paciente entra no seu painel" (sem afirmar a consulta) ou a cena ganha o checkout (mais uma tela a adicionar, ~60 f).
3. **Relógio do celular.** A biblioteca fixa o relógio só no web (26/11/2026); no mobile "amanhã" é relativo ao dia do build. Os rótulos "Amanhã · 09:00" e "Amanhã, 09:00" batem; o perfil da Camila mostra uma data absoluta do dia do build por ~1 s, enquanto o painel vive em novembro. Correção possível: fixar o relógio do mobile em `screens/build.mjs` (afeta todas as telas mobile; decisão do dev).
4. **Texto da conversa com a IA** (L1a) é proposta: confirmar as duas falas.
5. **Fecho.** Botão "Conhecer o painel" e endereço `vivamais.ai/medicos`: confirmar os dois. Título de fecho literal "Tudo isso em um só painel"; alternativa de benefício "Mais tempo para o paciente" (o usuário não gosta de slogan, por isso ficou a literal).
6. **Título sobre a filmagem** (cena 1 e 7, 9:16) depende da parede lisa e clara no topo. Se a geração vier com parede movimentada, o título vai numa placa branca (estilo `CaptionWords`), nunca com véu escuro.
7. **16:9 com filmagem vertical**: cartão 4:5 em vez de quadro inteiro. Se o 16:9 for para um lugar nobre, vale uma segunda geração horizontal; não está no orçamento.
8. **Estado "IA respondendo"** não existe (L3 opcional): sem ele a ref da Anna entra só pelos tempos de espera.
9. **Tablet em vez de janela de navegador**: escolha para casar com F1. Se o usuário preferir a janela (`Desktop`), K1 cai, o `DeviceMorph` fica como está e só `layout.ts` muda.
10. **Peças candidatas**: as 4 emendas da casa, `DeviceMorph`, `GlassSheen`, `Defocus`, `StackPush`, `ScrollSwap`, `CtaPress` e as 4 peças novas. Aprovar ou trocar depois do primeiro corte; a troca de uma emenda é uma linha em `timeline.ts`.
