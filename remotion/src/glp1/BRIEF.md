---
id: glp1
modelo: anúncio
formatos: [9:16]
duração: 41
público: paciente
áudio: mudo (trilha leve e calma pode entrar depois; nenhum corte na batida)
status: construindo
hml: 43d2c84dad345f3971f861e495332df5dc566718
---

# GLP-1

Composição `glp1` (1080×1920, 30 fps), **1232 f (41,07 s)**, 8 cenas, 6 emendas nomeadas mais o encerramento. Frames, emendas, textos e marcadores saem de `timeline.ts`; posições por formato de `layout.ts` (9:16 e 4:5 já descritos, só o 9:16 está no registry).

Anúncio à maneira do filme do Wellhub: motion de marca primeiro (texto grande, símbolo, cartões de plano, diagrama, esteira de pills, gente em painel), com uma única prova de interface real no meio (duas cenas com o mesmo celular). Não é passeio por telas.

**Palco emoldurado: mantido.** Margem externa fixa de 20 px (raio interno 44) por cima de tudo, palco `white` por dentro. Toda emenda, inclusive as de gradiente, acontece dentro da janela, como o quadro creme do Wellhub. No esqueleto é a `Moldura` local em `scenes/shared.tsx` (tom `violet100`); vira a peça de kit K5. Chão liso (`white`), sem fundos do Toolkit: o Wellhub é chapado.

## Mensagem

Quem quer a caneta para emagrecer não precisa fazer isso sozinho: na Viva Mais escolhe um plano GLP-1 que já vem com médico (e nutricionista, e endocrinologista), fala por vídeo com médicos de todo o Brasil, que leem o perfil dele antes de decidir o cuidado, compra a caneta com até 30% de desconto nas farmácias parceiras e segue acompanhado. Para pacientes; Reels, Stories e TikTok.

Tensão de quem assiste: "quero a caneta, mas tenho medo de usar sem médico, não sei por onde começar e ela é cara".

## Referências

Olhei as folhas de contato, os stills de cada momento e, no Wellhub, quadros extras tirados de `references/media/mxihb2u7-738d3a.mp4` (2,5 a 3 fps nos trechos 0:15–0:29, 0:29–0:39 e 1:11–1:20). Os stills `@16`, `@34` e `@73` caem um pouco antes do momento descrito; vale o que se vê no vídeo.

| Ref (id) | Momento | O que tiramos | Onde aplica |
| --- | --- | --- | --- |
| Wellhub `mxihb2u7-738d3a` | 0:05–0:11 | Quadro creme com margem mais escura e cantos internos arredondados o filme inteiro; gancho em texto enorme de 3 linhas com uma foto dentro do bloco de texto | palco emoldurado (K5) no filme todo; cena 1 (texto grande em cima, foto em painel de raio 32 embaixo, sem máscara orgânica) |
| Wellhub `mxihb2u7-738d3a` | 0:33,5–0:38 | Fileira de cartões de plano apagados que desliza; o destaque anda de cartão em cartão (o escolhido sobe ~10% e ganha cor), vizinhos cortados pela borda do quadro | cena 2: `PlanRow` (K1), Essencial → Completo → Premium, escolhido em `violet600`, vizinhos em `tile` cortados pela moldura |
| Wellhub `mxihb2u7-738d3a` | 0:15,5–0:20,5 | A cor da marca cobre o quadro e encolhe em ~10 f até virar o ícone do app no centro; aí o diagrama se desenha: nó da esquerda com pontilhado curto, 0,5 s depois o nó da direita, rótulos por fade | emenda 2→3 (`gradPlus` cobre e abre no centro) e cena 3: `HubDiagram` (K2), Médicos → Viva Mais → Paciente, tile violeta encolhendo de 2,2× em 10 f |
| Wellhub `mxihb2u7-738d3a` | 0:21–0:29,5 | Título pequeno, símbolo no meio e pills entrando rolando pelas laterais em duas fileiras, ~6 f entre elas, cada fileira para um lado | cena 6: `PillConveyor` (K4) com os logos das farmácias parceiras e duas pills de texto, sob o número |
| Wellhub `mxihb2u7-738d3a` | 1:11,5–1:20 | Símbolo aparece sozinho, o logotipo se monta a partir dele (~10 f), a frase entra embaixo com palavras na cor da marca e depois vem a URL | cena 8: `MarkClose` (o + fecha sobre a filmagem, símbolo sobe, lockup abre, frase em duas linhas com destaque em gradiente) e `vivamais.ai/glp1` digitado embaixo |
| Clippulse `mxiddpvr-ff885d` | 0:00–0:02,1 | Frase montada palavra por palavra saindo do desfoque; a frase seguinte entra pela direita e empurra a anterior para a esquerda | cena 1: frase A palavra por palavra, frase B entra pela direita e empurra A para fora (58–62 se cruzam desfocadas, uma legível por vez). Define a corrente do filme: tudo novo chega pela direita |
| Clippulse `mxiddpvr-ff885d` | 0:43–0:46 | Logo sobe de baixo, curto, e fica 2 s no fundo branco, sem CTA extra | cena 8: símbolo sobe 22 f até o lugar do lockup e o cartão fica 3 s parado |
| Oura × Counsel `mxihc5q4-c79853` | 0:25,8–0:29 | Pilha de 3 avatares cresce e abre numa fileira de médicos (~8 f, stagger 2 f), título em cima, fileira deslizando devagar com rostos novos entrando | cena 3: `AvatarRow` (K3), a pilha do nó "Médicos" abre na fileira "Médicos de todo o Brasil" e desliza para a esquerda |
| Oura × Counsel `mxihc5q4-c79853` | 0:06,5–0:10,5 | Um cartão do app por vez no chão vazio, ~1 s cada, entra subindo 10 px | cenas 4 e 5: uma tela por vez no mesmo celular, nada ao lado; na 5 um único `Pop` (o parágrafo do perfil) |

Evitar, como está nas refs: abertura em fundo preto, ilustração de personagem, fotos em máscara orgânica, rosa, roxo saturado e verde-limão do Wellhub; fundo escuro e palavras rotacionadas do Clippulse; chumbo e textos minúsculos do Oura.

## Telas

`pnpm run video:telas` em 2026-12-11: 123 telas do Remotion em dia com `screens/dist` no `hml` acima. O fluxo GLP-1 do app não está na biblioteca; entra primeiro (S1), depois `pnpm run video:telas atualizar`.

| Cena | Tela (id) | Estado | Tipo | Ação real (como o app faz) |
| --- | --- | --- | --- | --- |
| 4 | `glp1-quiz--objetivo` | pergunta 1 do nível "Objetivo e você", nada marcado, "Continuar" desabilitado | still | o paciente toca o `OptionCard` "Perder peso" (`accessibilityRole="radio"`, texto do cartão). Em `Glp1QuestionBody`, escolha única chama `onPicked` |
| 4 | `glp1-quiz--objetivo-marcado` | mesma pergunta com "Perder peso" selecionado, "Continuar" ativo | still | `StateSwap` no frame do toque. No app a seleção fica 260 ms (`AUTO_ADVANCE_MS`, ~8 f) e a pergunta seguinte ("Qual é a sua idade?") entra por `FadeInRight`. O filme não mostra a pergunta seguinte: a emenda `lineWipe` (salto de tempo) começa 6 f depois do toque |
| 5 | `glp1-quiz--perfil` | fase `summary` (`Glp1ProfileSummary`): "Seu perfil", o parágrafo "Suas respostas preparam a consulta. O médico lê tudo antes e decide com você qual cuidado faz sentido para a sua saúde.", linhas Objetivo, Sobre você, Saúde, Remédios, Já tentou, O que dificulta, Como quer ajuda; botões "Ver planos GLP-1" e "Editar respostas" | still | nenhum toque. Tela inteira no celular; `Pop` do parágrafo (rect `texto`) com `Defocus`. No app "Ver planos GLP-1" faz `router.replace('/(client)/plans/choose', { categoria: 'glp1' })`; o filme não segue porque o seletor de planos mostra preços |

Nada é `conceito`. Cartões de plano, diagrama, fileira de médicos, pills e número são peças de marca soltas no palco, sem aparelho em volta, e não imitam tela do app. O seletor de planos real (`ChoosePlanScreen`, categoria `glp1`) fica fora: mostra preço e o catálogo é dinâmico.

### Adição à biblioteca de telas (antes de construir)

**S1 · `screens/mobile/glp1-quiz.screen.tsx`**

- Componente: `Glp1QuizScreen` de `~/components/glp1-quiz/Glp1QuizScreen` (rota `(client)/glp1-quiz`). `meta = { title: 'Ficha GLP-1', route: '(client)/glp1-quiz', audience: 'paciente' }`. Em `screens/journeys.json`, jornada nova "GLP-1" no público paciente.
- Dados: duas queries do SDK `@vivamais/sdk/core/ficha-glp-1`: perfil (`getPatientProfileGlp1ProfileRetrieveQueryKey`) e catálogo (`usePatientProfileGlp1ProfileOptionsRetrieve`). `pnpm run screens glp1-quiz --keys` lista as chaves. Fixture nova `screens/fixtures/glp1.ts`.
- Catálogo (`Glp1Options`): cada lista é `{ value, label }` com os rótulos reais, que estão nos comentários dos enums gerados em `.monorepo/packages/sdk/src/generated/core/model/*Enum.ts` (`objectiveEnum`: Perder peso, Cuidar melhor da saúde, Controlar meu peso, Conhecer os tratamentos; `sexEnum`, `healthProblemsEnum`, `careHistoryEnum`, `pregnancyEnum`, `takesMedicationEnum`, `weightLossAttemptsEnum`, `difficultiesEnum`, `lossOfControlEnum`, `helpPreferenceEnum`). Faixas `age`, `weight`, `height_cm`, `target_weight` como `{ min, max, step }`; `levels: 4`.
- Estados:
  - `objetivo`: perfil não iniciado (`started: false`, sem respostas). Abre na pergunta 1.
  - `objetivo-marcado`: perfil `started: false` com `objective: 'perder_peso'` (`answersFromProfile` lê o objetivo e `resumeAt` mantém o índice 0), então o cartão aparece selecionado sem o avanço automático.
  - `perfil`: perfil `is_completed: true` (abre direto em `summary`, sem o confete do próprio app, que só toca em `justCompleted`). Respostas: `objective: 'perder_peso'`, `age: 42`, `sex: 'feminino'`, `height_cm: 165`, `weight: '84.0'`, `target_weight: null` (pergunta opcional, pulada: a linha "Sobre você" fica "42 anos · 1,65 m · 84 kg", sem peso desejado), `health_problems: ['pressao_alta']`, `care_history: ['nenhuma']`, `pregnancy: ['nenhuma']`, `takes_medication: 'nao'`, `weight_loss_attempts: ['alimentacao', 'exercicios']`, `difficulties: ['fome', 'ansiedade']`, `loss_of_control: 'as_vezes'`, `help_preference: 'medico'`. Sem nota de segurança (nenhuma resposta sinalizada).
- Riscos: `FlowBar` vem de `~/components/patient-onboarding/FlowBar`; `useProgramIntentStore` e `useActiveProfile` podem pedir mock em `screens/mocks/`. A pergunta de faixa (`WaveSlider`, gesture-handler) não é usada no filme.
- Depois: `pnpm run video:telas atualizar`; em `remotion/shots.json` alvos `glp1-quiz--objetivo.perderPeso` (label "Perder peso") e `glp1-quiz--perfil.texto` (o parágrafo), e `node scripts/crops.mjs`.

## Peças do kit

| Papel | Entrada do kit | Status |
| --- | --- | --- |
| Abertura | nenhuma de `Kit · Aberturas` (todas terminam no celular; aqui o gancho é só texto e foto). Texto: `PerguntaGancho` (`kit-txt-pergunta-gancho`) para a frase A e `TituloDestaque` (`kit-txt-titulo-destaque`) para a B, com o empurrão feito na cena por `travelStyle` (`text.tsx`) | candidato |
| Títulos | `Headline` (uma linha, palavra em gradiente) | aprovado |
| Transição 1→2 | `cardHandoff` (`kit-trans-card-handoff`) | candidato |
| Transição 2→3 | `gradPlus` (`kit-grad-plus`; gradiente, cobertura total 1 de 2; `plusMask` não entra no filme) | candidato |
| Transição 3→4 | `nudgeSlide` (`kit-trans-nudge-slide`) | candidato |
| Transição 4→5 | `lineWipe` (`kit-trans-line-wipe`) | candidato |
| Transição 5→6 | `whipPan` (`kit-trans-whip-pan`) com `options` (`direction: 'left'`, `blur: 14`) | aprovado (as options são candidato) |
| Transição 6→7 | `gradLight` (`kit-grad-light`; gradiente, cobertura total 2 de 2, 20 s depois da primeira) | candidato |
| Cena 3 | `Avatar` (`components/ui`), `Chip` | existente |
| Cenas 4 e 5 | `Phone`, `Screen`, `Finger`, `StateSwap`, `Pop`, `Defocus`, `MotionBlur` (entrada do celular), `GlassSheen` (uma vez, cena 4) | aprovado / candidato |
| Cena 6 | `NumeroRotulo` (`kit-txt-numero-rotulo`), `Caption` | candidato |
| Cena 7 | `FootageShot`, `Chip` | existente |
| Encerramento | `MarkClose` (`kit-fim-marca-fecha`, cartão do lockup) + `TypeLine` para o endereço | candidato |
| Efeitos | `Grain` 0,03 no palco branco (opcional, filme todo) | candidato |

Fora: `Confetti` (não há conquista para comemorar sem prometer resultado), `PlanCard` (tem preço grande e botão), `CtaMark`, `LogoOpen`/`MarkOpen` (o pedido é gancho primeiro), `gradientSweep`, `tapIris`, `sheetRise`, `diveIn`, `plusMask`.

### Adições ao kit (antes das cenas; cada uma um arquivo + demo + entrada `candidato`, formatos 9:16, 16:9, 4:5)

**K1 · `PlanRow`** — `src/kit/components/plan-row.tsx`, demo `DemoPlanRow`, id `comp-fileira-planos`. Ref Wellhub 0:33,5–0:38.

- Props: `plans: readonly { name: string; team: string; base?: string | null; tag?: string | null; features: readonly string[] }[]`, `steps: readonly number[]` (frame em que o destaque pousa em cada plano), `from = 0`, `to?`, `cy?` (centro vertical; padrão 900 / 700 / 560), `card?: { w, h }` (padrão 560×720 em 9:16), `checkAt?` (selo de check no último destacado, fora do filme).
- Cartão apagado: `tile`, raio 32, sem borda, escala 0,86, só o nome (Space Grotesk 500, 56 px, `ink500`) no pé. Cartão destacado: `violet600` sólido, escala 1, sobe 24 px, nome branco no topo, `tag` em `Chip` branco, `team` (DM Sans 500, 40 px), `base` (34 px, 70%), `features` com check (36 px).
- Frames: `from`..+14 os cartões entram da direita (60 px, stagger 3 f) já na trilha com o primeiro no centro. Em cada `steps[i]`: a trilha desliza para a esquerda em 16 f (`EASE.morph`) até o cartão i ficar no centro; ele cresce e ganha cor em 8 f; `team` +6, `base` +10, cada feature +12 + 6·n (sobe 14 px em 12 f); o anterior perde o texto em 6 f e apaga em 8 f. `to`: apagados somem em 8 f, o destacado fica.
- 9:16 e 4:5: destacado no centro, vizinhos aparecendo ~230 px de cada lado, cortados pela borda. 16:9: todos visíveis, sem deslizar.

**K2 · `HubDiagram`** — `src/kit/components/hub-diagram.tsx`, demo `DemoHub`, id `comp-diagrama-hub`. Ref Wellhub 0:15,5–0:20,5.

- Props: `centre: Pt`, `reach` (distância do centro a cada nó), `tile = 260`, `node = 168`, `tileAt` (frame em que o tile aparece), `intro = 10`, `introScale = 2.2`, `left: { label, at, slot?: boolean }`, `right: { label, at, photo }`, `to?`, `exit?: 'right'`.
- Tile central: quadrado `violet600`, raio 60, com `logos/simbolo-branco.svg` (132 px, arquivo original). De `tileAt` a `tileAt + intro` encolhe de `introScale` para 1 (`EASE.out`).
- Nó: círculo de 168 px (foto ou `slot` vazio para outra peça ocupar), entra de 0,8 para 1 em 10 f; pontilhado (bolinhas de 8 px, vão 20, `violet300`) nasce bolinha a bolinha, 2 f cada, sempre no sentido esquerda → direita (do nó esquerdo ao tile, do tile ao nó direito); rótulo DM Sans 500 34 px sob o nó, fade 8 f subindo 10 px.
- `to`: pontilhados recolhem em 8 f; com `exit: 'right'` o tile e o nó direito saem pela direita em 14 f (`EASE.in`), o nó esquerdo fica.
- Sem ícone em tile nos nós (regra da casa): nó é foto.

**K3 · `AvatarRow`** — `src/kit/components/avatar-row.tsx`, demo `DemoAvatarRow`, id `comp-fileira-medicos`. Ref Oura 0:25,8–0:29.

- Props: `people: readonly { photo: string; label?: string }[]` (6 ou mais), `stackAt: Pt`, `from` (pilha aparece), `openAt`, `y` (centro da fileira), `card = { w: 300, h: 380 }`, `drift = 2.2` (px por frame, para a esquerda), `to?`.
- Pilha: 3 avatares de 96 px sobrepostos 36 px, anel branco de 4 px, entram com stagger 4 f.
- `openAt`..+20 (`EASE.morph`, stagger 2 f): cada avatar cresce até virar cartão branco (raio 32, sombra `CARD`), foto 300×300 de raio 24 e `label` em `Chip` suave embaixo; os três abrem para a direita a partir de `stackAt` até a fileira centrada em `y`; os demais entram pela borda direita.
- De `openAt + 20` em diante a fileira deriva para a esquerda a `drift` px/f, repetindo `people`; cartões cortados pela borda. `to`..+10: a deriva acelera até 6× (entrega para uma emenda para a esquerda).
- Só especialidade no rótulo. Sem nome e sem CRM: as pessoas são fictícias.

**K4 · `PillConveyor`** — `src/kit/components/pill-conveyor.tsx`, demo `DemoPillConveyor`, id `comp-esteira-pills`. Ref Wellhub 0:21–0:29,5.

- Props: `rows: readonly { y: number; dir: 'left' | 'right'; items: readonly ({ text: string; tone?: 'soft' | 'solid' } | { logo: string; ratio: number })[] }[]`, `h = 112`, `from`, `stagger = 6`, `speed = 0.6`, `to?`.
- Pill de texto: `violet100`/`violet700` ou `violet600`/branco, DM Sans 500 40 px. Pill de logo: `tile`, logo com 48 px de altura nas cores originais (nunca recolorir marca de terceiros).
- Frames: cada pill entra rolando do lado da sua fileira (de fora do palco, 14 f `EASE.out`, giro de −4° a 0), 6 f entre elas; depois a fileira segue em deriva lenta (`speed`) no sentido `dir`. `to`..+10: as fileiras aceleram e saem cada uma pelo seu lado.

**K5 · `StageFrame`** — `src/kit/effects/stage-frame.tsx`, demo em `effects/demos.tsx`, id `kit-fx-moldura-palco`.

- Props: `inset?` (20 em 9:16, 18 em 4:5, 24 em 16:9), `radius = 44`, `tone: 'tile' | 'violet50' | 'violet100' = 'tile'`. Camada estática por cima do filme: anel na cor `tone` com janela de cantos arredondados. Substitui a `Moldura` de `glp1/scenes/shared.tsx`.

**K6 · ajuste em peça existente** — `NumeroRotulo` ganha `prefixScale` (padrão 1): "até" a 0,3 do tamanho do número, na linha de base. Sem isso "até 30%" a 300 px não cabe em 904 px.

## Cenas

Frames globais; as cenas se sobrepõem na janela da emenda. Soma por `seriesLength`: 156 + 240 + 250 + 112 + 160 + 180 + 128 + 158 = 1384, menos 30 + 28 + 34 + 14 + 14 + 32 = 152, total **1232**. Os frames dentro de "O que acontece" são locais da cena.

| # | Frames | Texto na tela (pt-BR, final, aprovado 2026-12-11) | O que acontece | Saída |
| --- | --- | --- | --- | --- |
| 1 gancho | 0–156 | A: "Caneta para emagrecer **sem médico do lado?**" (−10 a 50). B: "Na Viva Mais, **o médico vem junto.**" (58 a 118) | Palco branco. f0 já legível: primeira linha de A composta e a foto `paciente-sofa` no painel de baixo (raio 32, aproximação 1,00 → 1,04 na cena toda; com F3 vira vídeo). A termina palavra por palavra até f16. 50–62: B entra pela direita com desfoque e empurra A para a esquerda. 118–126: B sai pela esquerda. Fica só o painel da foto | `cardHandoff` esquerda |
| 2 planos | 126–366 | "Todo plano tem **médico.**" (30 a 204). Nos cartões, texto literal de `tiers.ts` | `PlanRow` chega com a cena, cartões apagados. Destaque: Essencial em 34 (Clínico; Receita digital, se indicada; Ajuste de dose pelo app; Cupom nas farmácias parceiras), Completo em 96 (selo "Mais escolhido"; Clínico + Nutricionista; Tudo do Essencial, mais; Plano alimentar para a caneta), Premium em 150 (Clínico + Nutricionista + Endocrinologista; Tudo do Completo, mais; Pedido e leitura de exames). A trilha desliza para a esquerda a cada passo. 204–212 título e vizinhos somem; Premium fica no centro | `gradPlus` no centro |
| 3 medicos | 338–588 | "O médico atende **por vídeo.**" (30 a 108), depois "Médicos de **todo o Brasil.**" (126 a 208). Rótulos "Médicos" e "Paciente". Chip "+2.000 profissionais credenciados" (140 a 208) | 14–24: o tile violeta com o símbolo encolhe de 2,2× para o tamanho de ícone sob a abertura do +. 36: pilha de 3 médicos à esquerda, pontilhado até o tile, rótulo. 52: pontilhado do tile até a foto da paciente, rótulo. 108–118: pontilhados recolhem, tile e paciente saem pela direita. 112–132: a pilha abre na fileira de médicos (cartões com especialidade). 132 em diante a fileira deriva para a esquerda. 208–218 a deriva acelera | `nudgeSlide` esquerda |
| 4 perguntas | 554–666 | "O paciente conta **o que busca.**" (34 a 90) | Celular em `phonePlace` chega da direita com `MotionBlur`, `GlassSheen` em 36. Tela `glp1-quiz--objetivo` inteira. Dedo parte em 74, toca "Perder peso" em 92 (ondulação); no mesmo frame a tela vira `objetivo-marcado`. Câmera parada | `lineWipe` esquerda |
| 5 perfil | 652–812 | "O médico **lê tudo antes.**" (14 a 138) | Mesmo celular, mesmo lugar, `glp1-quiz--perfil` inteira. 46–118: `Pop` do parágrafo "Suas respostas preparam a consulta…" a 1,5× abaixo do título, `Defocus` no aparelho; volta ao lugar em 118–130. 138–146 título sai | `whipPan` esquerda |
| 6 farmacia | 798–978 | "até **30%**" / "de desconto na caneta" / "20.000 farmácias parceiras" (14 a 140). Pills: logos Drogasil, Pague Menos, Panvel, Drogaria São Paulo; "Cupom nas farmácias parceiras", "Receita digital, se indicada". Nota: "A compra é na farmácia, com a receita do médico." (70 a 140) | `NumeroRotulo` no topo conta 0 → 30 de 20 a 60, filete, rótulo. 44: `PillConveyor`, fileira 1 entra pela direita e fileira 2 pela esquerda, 6 f entre pills, depois deriva lenta. 70: nota em `Caption`. 140–150: pills aceleram para fora, número e nota somem; palco vazio | `gradLight` |
| 7 cuidado | 946–1074 | "O médico **segue junto.**" (32 a 116). Pills presas ao painel: "Ajuste de dose pelo app" (54), "Nutricionista no plano" (64) | Painel da filmagem `glp1-passeio` (raio 32, 904×1080) com a paciente caminhando e sorrindo, a 0,8×, aproximação 1,00 → 1,05. Rosto no terço de cima, onde estava o número. Duas pills entram nos cantos do painel. 116–124 título e pills saem | emenda contínua |
| 8 fim | 1074–1232 | "Caneta para emagrecer," / "**com médico do lado.**" (de 50), `vivamais.ai/glp1` (de 92) | `MarkClose`: 4–30 o + do símbolo fecha sobre o painel da filmagem (que segue tocando), 30–36 parado, 36–58 o símbolo sobe e o lockup abre, 50–79 a frase entra palavra por palavra, 92 o endereço é digitado embaixo. Parado até 158 | fim |

### Tensão e fato por cena (para a skill `textos-video`)

| Cena | Parte da tensão que resolve | Fato que sustenta | Alternativas |
| --- | --- | --- | --- |
| 1 A | o medo dito como a pessoa diria: caneta sem médico | Hero do /glp1: "Emagreça com a caneta certa", "médico ao seu lado" | "A caneta emagrece. Quem acompanha?" · "Caneta por conta própria?" |
| 1 B | a virada: aqui tem médico | todo plano de `tiers.ts` tem Clínico; `CARE_TEAM` | "Aqui, o médico vem junto." · "Na Viva Mais, tem médico do lado." |
| 2 | "não sei qual plano nem o que vem nele" | `tiers.ts`: `team`, `base`, `features`, `featured` ("Mais escolhido" em `Plans.tsx`) | "Cada plano tem a sua equipe." · "Três planos, três equipes." |
| 3 a | "vou ter de ir a um consultório?" | Hero: "Consulta por vídeo hoje, 24/7"; `MARQUEE`: "Consulta por vídeo ou chat" | "A consulta é por vídeo." · "O paciente fala por vídeo." |
| 3 b | "tem médico para mim, onde eu moro?" | linha do pedido ("de todo o Brasil", a consulta é online); "+2.000 profissionais credenciados na Viva Mais" em `FinalCta.astro` e `QuizStart.astro` | "Tem médico em todo o Brasil." |
| 4 | "por onde começo?" | pergunta 1 da ficha: "O que você busca neste momento?" (`GLP1_QUESTIONS`) | "Começa por uma ficha no app." · "Primeiro, o app pergunta." |
| 5 | "vão me passar a mesma coisa que para todo mundo?" (plano personalizado) | `Glp1ProfileSummary`: "O médico lê tudo antes e decide com você qual cuidado faz sentido para a sua saúde." | "O médico decide com o paciente." · "O cuidado sai do perfil." |
| 6 | "a caneta é cara" | `DISCOUNT_UP_TO = 0.3`, `PARTNER_PHARMACIES = 20_000`, `PHARMACIES`; `PharmacySection`: "Você compra na farmácia, com desconto." | rótulo "na caneta, com o cupom do plano" |
| 7 | "e depois da receita, fico sozinho?" | `HowItWorks`: "Dose, peso e retornos ficam no app. Quando precisa, o médico ajusta a dose."; `MARQUEE` | "O médico segue junto." · "A dose muda com o médico." |
| 8 | eco da abertura: da pergunta para a afirmação | o mesmo da cena 1 | "A caneta certa," / "com médico do lado." |

Testes da skill já aplicados no provisório: terceira pessoa pelo papel (o paciente, o médico), sem "você" e sem imperativo, uma linha de até 27 caracteres nos `Headline` (o maior tem 27), sem número fora de fonte. O usuário aprova a tabela antes de qualquer construção; depois os textos finais entram aqui e em `timeline.ts`.

## Emendas

Corrente do filme: tudo novo chega pela direita e sai pela esquerda (definido na cena 1 pelo empurrão das frases). As duas viradas de ato usam gradiente e não têm direção. Em toda emenda o título da cena que sai já saiu antes da janela e o da que entra começa em `T` ou depois.

| Emenda | Transição e opções | Janela (global) | Causa visível | O que leva o olho (vetor de saída = vetor de entrada) | Onde ficam as peças dos dois lados |
| --- | --- | --- | --- | --- | --- |
| 1 → 2 | `cardHandoff` `{ direction: 'left' }`, 30 f | 126–156 | a frase B acabou de sair pela esquerda (118–126); o palco inteiro segue o mesmo caminho | o painel da foto vira cartão (0,84) e sai pela esquerda; a cena dos planos chega como cartão pela direita e, dentro dela, os cartões de plano continuam entrando da direita | sai: painel da foto em (88, 900, 904×590), sem texto. Entra: `PlanRow` com Essencial no centro (540, 900), ainda apagado; título só em f30 |
| 2 → 3 | `gradPlus` `{ point: [0.5, 0.469] }`, 28 f, corte no f14 (352 global) | 338–366 | virada de ato (oferta → como funciona): o cartão escolhido, violeta, floresce no + da marca | o + de gradiente cresce do centro do cartão Premium e abre no mesmo ponto, onde está o tile violeta com o símbolo (que é um +), encolhendo de 2,2× para 1 nos 10 f depois do corte | sai: cartão Premium 560×720 centrado em (540, 900). Entra: tile 260 centrado em (540, 900), nada mais no palco até f36 |
| 3 → 4 | `nudgeSlide` `{ direction: 'left' }`, 34 f | 554–588 | a fileira de médicos já desliza para a esquerda e acelera 10 f antes (208–218 local) | a deriva da fileira vira o empurrão lento, rápido, lento; o celular chega da direita no mesmo sentido, com `MotionBlur`, e assenta | sai: cartões de médico 300×380 na linha y 900, correndo para a esquerda. Entra: celular em `phonePlace(540, 950, 1.3)`, título em f34 |
| 4 → 5 | `lineWipe` `{ direction: 'left' }`, 14 f | 652–666 | o toque em "Perder peso" (f92 local, 646 global); 6 f depois a linha passa: salto de tempo da primeira resposta para a ficha pronta | a linha fina violeta/iris a 20° cruza da direita para a esquerda; atrás dela a mesma tela já está em "Seu perfil" | os dois lados idênticos: mesmo celular, mesmo `phonePlace`, mesma escala, mesmo chão, `FlowBar` no mesmo lugar. Só o conteúdo da tela muda |
| 5 → 6 | `whipPan` `{ direction: 'left', blur: 14 }`, 14 f | 798–812 | mudança de assunto e de suporte (do app para a farmácia), o caso de uso do whip; o `Pop` já voltou ao aparelho em f130 | o celular sai pela esquerda; o número chega da direita e pousa no topo | sai: celular em `phonePlace`, sem título. Entra: `NumeroRotulo` no topo (y 230 a ~760), esteira ainda vazia (entra em f44) |
| 6 → 7 | `gradLight` `{ angle: 115 }`, 32 f, corte no f16 (962 global) | 946–978 | virada de ato (o que o plano dá → como a pessoa fica): véu de luz lilás e branco que vira a luz da manhã da filmagem | as pills saem cada uma pelo seu lado (140–150 local) e esvaziam o palco; o véu passa; o rosto da paciente aparece no terço de cima, onde o olho estava no número | sai: palco branco vazio. Entra: painel da filmagem em (88, 420, 904×1080), título em f32 |
| 7 → 8 | emenda contínua (0 f) + `MarkClose` `from: 4, pull: 26` | corte em 1074; + fecha 1078–1104 | o + do símbolo fecha sobre a filmagem: a história termina dentro da marca | o + encolhe até o símbolo no centro do aparelho-padrão (540, 950), o símbolo sobe para o lockup em (230, 640, largura 620) | os dois lados idênticos no corte: mesmo painel, mesma filmagem no frame seguinte (`FOOTAGE.cuidado`, deslocamento de 128 f), título e pills já fora. A cena 8 desenha o painel como `children` do `MarkClose` |

Regras dos READMEs conferidas: `plusMask` e `gradPlus` não convivem (só `gradPlus`); `nudgeSlide` uma direção só; `cardHandoff` sem aparelhos dos dois lados; `lineWipe` na mesma tela, mesma escala e mesmo chão; `gradLight` longe de cena escura; duas coberturas totais de gradiente em 41 s (11,7 s e 32,1 s), cada uma com no máximo 12 f de cobertura. Todas as da casa e de gradiente são `candidato`: o usuário julga neste corte.

## Assets a gerar (AIML)

Teto do vídeo: US$ 5. Plano abaixo: **US$ 0,58** (US$ 0,84 com uma refação da filmagem final). Quem gera é o orquestrador. Custos de imagem `nb` são estimativa (~US$ 0,06 cada); `veo` 4 s = US$ 0,20.

Sem custo, antes: copiar `assets/posts/glp1/people/intro.webp` para `remotion/public/people/glp1/paciente-sofa.jpg` (cena 1) e recortar o rosto dela (quadrado de ~360 px em torno de x 590–950, y 100–460 do original 1500×1000) para `remotion/public/people/glp1/paciente.jpg` (nó "Paciente" da cena 3).

| # | Cena | Para quê | Still de origem | Movimento (`gerar:video`) | Formato | Custo |
| --- | --- | --- | --- | --- | --- | --- |
| F1 | 3 | 6 retratos de profissionais fictícios para a pilha e a fileira (`remotion/public/people/glp1/medico-01…06.jpg`) | novo, uma imagem só: `pnpm run imagine "Contact sheet, 3 columns by 2 rows, six separate head-and-shoulders portraits of six different Brazilian health professionals, three women and three men, ages 30 to 55, varied skin tones and features from different regions of Brazil, each on a plain soft lilac or off-white background, white coat or neat casual shirt, friendly calm expression, natural window light, photographic, equal cells with thin white gutters, no text, no logos, no name tags, no green clothing" -m nb -a 3:4 --raw`; cortar em 6 quadrados | nenhum | still | ~US$ 0,06 |
| F2 | 7 e 8 | a paciente bem, caminhando; é o "resultado feliz" sem número | novo, com referência: `pnpm run imagine "Same woman as the reference, early 40s, dark wavy shoulder-length hair, lilac knit sweater and jeans, walking toward the camera on a quiet tree-lined Brazilian street in soft morning light, relaxed genuine smile, hands free, no phone, medium shot with her face in the upper third, shallow depth of field, photographic, no text, no logos, nothing green in clothing" -m nb -r assets/posts/glp1/people/intro.webp -a 9:16 --raw` → `remotion/public/people/glp1/paciente-passeio.jpg` | `pnpm run gerar:video "She walks slowly toward the camera with a relaxed, genuine smile, hair moving lightly in the breeze, soft morning light through the trees. Steady camera moving back at her pace, no zoom, no cuts, no text." --imagem remotion/public/people/glp1/paciente-passeio.jpg --modelo veo --duracao 4 --formato 9:16 --nome glp1-passeio` | 9:16 | ~US$ 0,06 + US$ 0,20 |
| F3 (opcional) | 1 | dar vida à foto do gancho; sem ele a foto fica com aproximação lenta | existente: `intro.webp` recortado em 16:9 (1500×844, centro) | `pnpm run gerar:video "Locked-off shot, static camera, no zoom. The woman on the sofa smiles and talks to her phone as in a video call, nods lightly, natural blinking. The phone stays in her hand with its back to the camera." --imagem <recorte 16:9> --modelo veo --duracao 4 --formato 16:9 --nome glp1-gancho` | 16:9, mostrado em painel 3:2 | US$ 0,20 |
| reserva | 7 | uma refação de F2 se rosto ou mãos saírem errados | o mesmo still | o mesmo prompt | 9:16 | US$ 0,26 |

Depois de gerar: `FOOTAGE.cuidado.mode = 'video'` (e `FOOTAGE.gancho.mode` com F3) em `timeline.ts`. Plano B sem gasto para F2: `assets/posts/glp1/people/final-walk.webp` (homem caminhando, já está no /glp1) como still com aproximação lenta; para F1: `people/camila-rocha.jpg`, `people/rafael-hd.jpg` e o still de `footage/gerado/medica-webcam` (só três, a fileira repete).

Não usados de propósito: `farmacia-receita.webp` (a cena 6 ficou só número e logos), `milestone.webp` e `portrait-man.webp` (roupa verde), `medica-webcam.mp4`, os retratos `d0…d5` de `assets/people/doctors` (parecem selfies de pessoas reais), canetas de `assets/posts/glp1/pens` e `cut` (todas de marca).

## Fatos e limites

- Planos: Essencial (Clínico), Completo (Clínico + Nutricionista, "Mais escolhido"), Premium (Clínico + Nutricionista + Endocrinologista). Recursos com o texto exato de `tiers.ts`. **Nenhum preço** em lugar nenhum.
- Farmácia: "até 30%" sempre com o "até"; "de desconto na caneta"; "20.000 farmácias parceiras". Logos no filme: Drogasil, Pague Menos, Panvel, Drogaria São Paulo, nas cores originais. Os cinco SVGs estão em `remotion/public/logos/pharmacies/`; **RD Saúde fica de fora porque o logo é verde** e a marca de terceiros não se recolore.
- Médicos: "+2.000 profissionais credenciados" (texto da página; são profissionais, não só médicos). "De todo o Brasil" é a linha do pedido. Nenhum outro número.
- Sem promessa de resultado: sem kg perdidos, sem antes e depois, sem estudo. O final é acompanhamento (médico ajusta a dose, nutricionista), não emagrecimento.
- Receita só se o médico indicar ("Receita digital, se indicada" aparece duas vezes); o remédio não está no plano e se compra na farmácia (nota da cena 6).
- Diz-se "caneta". Nenhuma caneta de marca aparece nem é citada.
- Pessoas são geradas e fictícias: sem nome, sem CRM, sem depoimento, sem aspas. Na fileira, só a especialidade (`CARE_TEAM`: Clínica geral, Nutrição, Endocrinologia).
- Sem verde e sem spark. `logos/icone-app.png` tem menta e não entra: o "ícone" do diagrama é o tile `violet600` com `simbolo-branco.svg`.
- A tela do perfil mostra o peso atual da paciente fictícia ("84 kg") porque o app mostra; o peso desejado foi pulado na fixture para não parecer meta de resultado.

## Arquivos e ordem de construção

1. Em paralelo: S1 (tela `glp1-quiz`), K1, K2, K3, K4, K5, K6, e os assets F1 e F2.
2. Textos: skill `textos-video` sobre a tabela provisória, aprovação do usuário, gravar aqui e em `timeline.ts`.
3. Cenas em paralelo, um construtor por arquivo:

| Arquivo | Precisa de |
| --- | --- |
| `scenes/01-gancho.tsx` | `paciente-sofa.jpg` (F3 opcional) |
| `scenes/02-planos.tsx` | K1 |
| `scenes/03-medicos.tsx` | K2, K3, F1, `paciente.jpg` |
| `scenes/04-perguntas.tsx` | S1 |
| `scenes/05-perfil.tsx` | S1 |
| `scenes/06-farmacia.tsx` | K4, K6 |
| `scenes/07-cuidado.tsx` | F2; exporta a camada do painel para a cena 8 (via `scenes/shared.tsx`) |
| `scenes/08-fim.tsx` | F2, camada do painel da cena 7 |
| `Glp1.tsx`, `scenes/shared.tsx` | K5 no lugar da `Moldura` local |

Cada cena termina no estado descrito em `HANDOFF` (`scenes/shared.tsx`) e começa no estado da coluna "Entra" da tabela de emendas.

## Decisões (2026-12-11, usuário mandou construir com os padrões propostos)

Moldura `violet100`; sem logo fixo; destaque dos planos termina no Premium; "84 kg" fica na ficha; nota da cena 6 fica; 4:5 depois do 9:16. Cena 6: a esteira tem três fileiras (logos Drogasil, Pague Menos, Panvel / Drogaria São Paulo + "Receita digital, se indicada" / "Cupom nas farmácias parceiras"), `LAYOUT.pharmacy.rows` com três y, deriva lenta (0,25) para nada sair do palco.

## Perguntas abertas (respondidas acima)

1. Moldura: anel em `violet100` (visível, como o creme escuro do Wellhub) ou em `tile` (quase invisível sobre o palco branco, mais dentro da regra de chão)? O esqueleto está em `violet100`.
2. Regra 14 do STYLE na emenda 1→2: o plano segue a regra (a frase B sai antes da janela e o cartão leva só a foto). No Wellhub o cartão do gancho sai com o texto dentro. Quer a frase B saindo junto com o cartão?
3. Logo fixo no canto superior esquerdo (`videos/STYLE.md`, "Every video")? Os anúncios Remotion recentes não usam e o plano também não: a marca aparece no tile da cena 3 e no fecho.
4. Destaque dos planos termina em Premium (ordem pedida). Alternativa: voltar ao Completo, o "Mais escolhido", com o check do Wellhub (+24 f).
5. "84 kg" na tela real do perfil: aceitável como dado da ficha ou prefere outra tela de prova (por exemplo só a pergunta 1 e depois `video-call--in-call`)?
6. Nota da cena 6 ("A compra é na farmácia, com a receita do médico."): manter como texto pequeno ou tirar e confiar nas pills "Receita digital, se indicada"?
7. Corte 4:5: `layout.ts` já tem as posições; entra como `glp1--4x5` depois de aprovado o 9:16?
