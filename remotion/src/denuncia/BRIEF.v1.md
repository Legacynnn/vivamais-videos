---
id: denuncia
modelo: filme
formatos: [9:16]
duração: 76.0
público: empresa
áudio: mudo (VO pt-BR depois)
status: plano
hml: 7b51a120802464beb70ecd6a112cdeae7af93f46
---

# Canal de denúncias (v1, fiel ao produto)

Composition `denuncia`, Remotion, 1080×1920, 30 fps, **2280 f (76,0 s)**, 14 cenas. Roteiro aprovado pelo usuário (15 batidas, loop completo funcionário app → empresa painel → funcionário → link público); este arquivo o reescreve no formato do template e fecha frames, telas, kit e emendas, já com as decisões do orquestrador (fim do arquivo). A coluna VO é o rascunho aprovado; o filme sai mudo, cronometrado para a VO.

## Mensagem

Quem trabalha numa empresa cliente da Viva Mais denuncia pelo app, anônimo por padrão, com protocolo, e acompanha a conversa com a empresa até o fim; o RH recebe, conversa sem saber quem é, conclui com posicionamento e PDF; e o link público aceita denúncia sem login. Para RH, compliance e gestores; roda em Reels/Stories, LP e apresentação comercial.

## O que mudou em relação ao roteiro aprovado

| # | Mudança | Por quê |
| --- | --- | --- |
| 1 | 72 s → **76,0 s** | A VO aprovada tem 178 palavras (77 s a 2,3 palavras/s) mais os toques reais; cortes (a), (b), (d) aplicados. As VOs mais longas (cenas 1 e 7) passam alguns frames da cena; o passe de VO reajusta. |
| 2 | Batida 5 (folha "Quando aconteceu") sai | Decisão (b). A data chega preenchida no salto de tempo 4 → 5; a VO da data entra na linha da cena 4 ("onde e quando"). |
| 3 | Batida 10 não troca status pelo seletor | Decisão (a). A cena 9 abre por `focusPull` já "Em andamento"; a troca pelo seletor aparece uma vez, na cena 11 (Resolvida). |
| 4 | Sem `Pop` de "Urgentes" na batida 8 | Decisão (d). O tile vermelho fica legível no Wide como contexto. |
| 5 | Virada para a empresa: `pushThrough` + `whipPan` → **um `DeviceMorph`** na cena 7 | Duas transições em 38 f cansam; o celular virando a janela do navegador diz "a mesma denúncia chega ao computador da empresa". |
| 6 | Batida 6: a descrição não é digitada e o seletor de arquivos do iOS não aparece | O contador `N/10000` mudaria a cada letra (número desenhado) e o seletor é UI do sistema. A cena 5 abre já preenchida, por `focusPull`. |
| 7 | Batida 14: "Acesso seguro" sai da descrição | Na largura de celular o texto é `hidden sm:inline` (`canal-denuncias/[publicId]/page.tsx:291`): só o cadeado aparece. |
| 8 | Batida 15: `TwoLineTitle` → **uma linha** "Canal de **denúncias**" no padrão `kit-fim-resultado` | O `TwoLineTitle` fica em y 560, em cima do celular (y 369–1531). "Anônimo, com protocolo, conversa e PDF." fica na VO. |
| 9 | Título da denúncia mais curto (fixture) | `Encarregado grita com a equipe no turno da noite` (48 caracteres, ~396 px) estoura o campo Título de uma linha (~342 px). Novo: `Encarregado grita com a equipe à noite` (38). |
| 10 | Resposta do funcionário: "Aconteceu de novo ontem, no fim do turno." | Decisão do orquestrador: "Anexei o áudio" contradizia a batida 6 (áudio anexado no envio). |

## Referências

Nenhuma ref de vídeo na biblioteca em 2026-12-10 (`pnpm run referencias video` responde "nenhum vídeo"; só há refs de carrossel e imagem). **Pedir ao usuário 2–3 refs de vídeo** (ideal: filme de produto vertical com troca celular ↔ computador e um formulário preenchido na tela) e adicionar com `pnpm run referencias add`, antes da revisão. Nenhuma ref inventada.

| Ref (id) | Momento | O que tiramos | Onde aplica |
| --- | --- | --- | --- |
| (pendente) | | | |

## Telas

Todas de `screens/dist` no `hml` acima. **As telas de denúncia estão sendo construídas agora** (`screens/mobile/denuncia-*.screen.tsx`, `screens/web/denuncias-*.screen.tsx`, `screens/web/canal-publico*.screen.tsx`, fixtures `screens/fixtures/denuncia.ts` e `denuncia-web.ts`); nenhuma está em `screens/dist` ainda. Inteiras, como o app mostra; nada cortado, simplificado ou redesenhado. Nenhuma tela é `conceito`.

Lugares fixos (o filme inteiro): `PHONE_AT = phonePlace(540, 950, 1.3)`, `DESK_AT = deskPlace(540, 950, 0.675)` (o par padrão do `DeviceMorph` em 9:16). Toda tela de celular, inclusive a página pública, está em `PHONE_AT`; toda tela web está em `DESK_AT`.

| Cena | Tela (id) | Estado | Tipo | Ação real (como o app faz) |
| --- | --- | --- | --- | --- |
| 1 | `denuncia-perfil--default` | rolado 1300, painel Empresa à vista, nome da usuária fora do quadro | still | Toque na linha "Canal de denúncias" do painel Empresa (`profile-hub.ts:171`) → `router.push('/(client)/profile/reports')` (`ClientProfileScreen.tsx:152`), push `slide_from_right`. No filme: `ContainerTransform` da linha (decisão do orquestrador). |
| 1→2 | `denuncia-canal--default` | 1 denúncia anterior (DEN-2026-0139, Resolvida) | still | Capa violeta: "Construtora Horizonte", "Canal de Ética Horizonte", intro, caixa de orientações, pill "Nova denúncia" (`WhistleblowingScreen.tsx:73-81`). |
| 2→3 | `denuncia-nova--inicio` | vazio, "Enviar como anônima" ligado | still | Toque no pill "Nova denúncia" → `router.push('/(client)/profile/reports/new')`, push da direita → `PageSwap`. |
| 3 | `denuncia-nova--titulo` | **adição**: título preenchido, sem tipo e gravidade | still | Toque no campo Título (`InsetField`, placeholder "Em uma frase") e digitação por `TypeReveal` (`inicio` → `titulo`). Sem teclado do iOS (decisão). |
| 4 | `denuncia-nova--tipo` | **adição**: + chip "Assédio" marcado, rodapé "Assédio moral ou sexual, humilhação, gritos ou constrangimento." | still | Toque no chip "Assédio" (`Chip size lg`, `ChoicePanel`) → troca de estado no frame T (o chip marca na hora). |
| 4 | `denuncia-nova--preenchida` | título + Assédio + Alta (rodapé "Situação séria, que a empresa deve tratar com urgência.") | still | Toque no chip "Alta" → troca em T. |
| 4 | `denuncia-nova--local-vazio` | **adição**: rolado 620, mesmo formulário que `preenchida`, Local vazio, Data "Escolher" | still | Rolagem real (`ScrollSwap` 0 → 620, mesma fixture). |
| 4 | `denuncia-nova--local-sem-data` | **adição**: rolado 620, Local "Canteiro · Bloco B", Data "Escolher" | still | Toque no campo Local, `TypeReveal` "Canteiro · Bloco B". |
| 5 | `denuncia-nova--provas` | rolado 1040, data 24/11, descrição preenchida, 2 anexos (`foto-bloco-b.jpg`, `audio-turno-noite.mp3`) | still | Entra por `focusPull` (salto de tempo: data, descrição, anexos). Toque "Enviar denúncia" (`Button pill fullWidth`, rodapé). |
| 5 | `denuncia-nova--provas-enviando` | **adição**: botão em loading, rótulo "Enviando" | still | Troca em T (`create.sending`). |
| 5→6 | `denuncia-detalhe--recebida` | topo: "Recebida", "Gravidade alta", título, "Protocolo DEN-2026-0152 · registrada em …" | still | Sucesso: `toast.success('Denúncia registrada com segurança.')` e depois `router.replace` para o detalhe (`useWhistleblowing.ts:164`, `NewReportScreen.tsx:125-129`). Sem tela de comprovante. `PageSwap`. |
| 5–6 | `denuncia-detalhe--recebida-toast` | **adição**: mesmo, com o toast do app "Denúncia registrada com segurança." | still | Fonte do recorte do toast (`ToastIn`). Se a biblioteca não montar o toast do app, a cena fica sem toast; nunca usar o `Toast` desenhado do kit. |
| 7 | `denuncias-inbox--default` | `/painel-empresarial/denuncias/[companyId]`, aba "Caixa de entrada": métricas Exibidas 6 / **Urgentes 1** (vermelho) / Anônimas / Com nova mensagem; linha DEN-2026-0152 no topo com ponto violeta, "Anônimo" (olho cortado), Assédio, "Alta", "Recebida", "Gerenciar"; sidebar "Saúde e conformidade › Canal de denúncias" ativa | still (desk) | Chega pelo `DeviceMorph`. |
| 8 | `denuncias-detalhe--recebida` | diálogo 960 px (`?report=`), topo | still (desk) | Clique em "Gerenciar" (a linha inteira é `<button aria-label="Gerenciar denúncia DEN-2026-0152">`, `page.tsx:771-827`) → `setSelectedReportId` → `?report=` → `CompanyReportDetailDialog` abre (`DeskDialog`). |
| 9 | `denuncias-detalhe--andamento-novo` | **adição**: IN_PROGRESS, **sem mensagens**, Histórico com 2 itens, topo, sem toast | still (desk) | Entra por `focusPull` (salto de tempo: o RH passou para "Em andamento"; transição permitida `RECEIVED → IN_PROGRESS`, `CompanyReportDetailDialog.tsx:36-44`). |
| 9 | `denuncias-detalhe--andamento-novo-conversa` | **adição**: mesmo dado, corpo do diálogo rolado ao fim: "Conversa com o denunciante" vazia ("Nenhuma mensagem ainda") | still (desk) | Rolagem real do corpo do diálogo (`ScrollSwap`, recorte = corpo rolável). |
| 9 | `denuncias-detalhe--andamento-novo-digitada` | **adição**: textarea com "Obrigado pelo relato. Já abrimos a apuração e vamos te atualizar por aqui." | still (desk) | Clique no textarea ("Escreva uma resposta ao denunciante"), `TypeReveal`. |
| 9 | `denuncias-detalhe--andamento-respondida-conversa` | **adição**: balão da empresa, textarea vazia | still (desk) | Clique no `IconButton` "Enviar mensagem" (ou Enter) → `toast.success('Resposta enviada ao denunciante.')`. |
| 9 | `denuncias-detalhe--andamento-respondida-toast` | **adição**: + toast "Resposta enviada ao denunciante." (Toaster `bottom-right`) | still (desk) | Fonte do recorte. |
| 10 | `denuncia-detalhe--resposta-topo` / `-meio` / `resposta` | **adição**: IN_PROGRESS, **só a mensagem da empresa**, compositor vazio, rolagem 0 / 450 / 900 | still | Pill "Em andamento" no topo; rolagem real até "Conversa com a empresa" (`ScrollSwap` em 3 paradas, cada salto menor que o corpo visível). |
| 10 | `denuncia-detalhe--resposta-digitada` | **adição**: rolado 900, compositor com "Aconteceu de novo ontem, no fim do turno.", "Enviar" ativo | still | Toque no compositor ("Escreva para a empresa"), `TypeReveal`. |
| 10 | `denuncia-detalhe--andamento` | rolado 900, os 2 balões, compositor vazio | still | Toque "Enviar" (`Button pill small`, `SentIcon`) → `toast.success('Mensagem enviada.')`. O balão "Você" precisa estar à vista em 900; senão as 4 paradas mudam juntas. |
| 10 | `denuncia-detalhe--andamento-toast` | **adição**: + toast "Mensagem enviada." | still | Fonte do recorte. |
| 11 | `denuncias-detalhe--andamento` | IN_PROGRESS com as 2 mensagens, topo | still (desk) | Chega por `whipPan`. |
| 11 | `denuncias-detalhe--andamento-status` | **adição**: `Selector` "Novo status" aberto: Aguardando informações, Resolvida, Encerrada, Improcedente | still (desk) | Clique no seletor ("Escolha o status"). `IN_PROGRESS → WAITING_INFORMATION / RESOLVED / CLOSED / UNFOUNDED`. |
| 11 | `denuncias-detalhe--andamento-resolvida` | **adição**: "Resolvida" escolhida; o textarea vira "Posicionamento da empresa", descrição "O colaborador vai ver este texto.", obrigatório, vazio; botão desativado | still (desk) | Status final exige posicionamento (`:386-409`). |
| 11 | `denuncias-detalhe--andamento-resolvida-digitada` | **adição**: posicionamento preenchido com `resolutionText`, botão ativo | still (desk) | `TypeReveal`. |
| 11 | `denuncias-detalhe--resolvida` | RESOLVED, topo: "Baixar relatório PDF" no topo da coluna, Histórico com 3 itens (pontos violeta) | still (desk) | Clique "Atualizar status" → `toast.success('Status atualizado.')`. |
| 11 | `denuncias-detalhe--resolvida-toast` / `-pdf-toast` | **adição**: 1 toast ("Status atualizado.") / 2 toasts empilhados (+ "Relatório PDF gerado.") como o Toaster mostra | still (desk) | Clique "Baixar relatório PDF" → `toast.success('Relatório PDF gerado.')`. |
| 12 | `denuncia-detalhe--resolvida` | topo: "Resolvida", painel "Posição da empresa" (título "Solução adotada pela empresa", texto, data) | still | Chega por `whipPan`. |
| 13 | `canal-publico-movel--form` | página pública a 402 px: cabeçalho (logo Viva Mais, "Canal de Ética Horizonte", cadeado), herói violeta→índigo "Sua voz importa", "Registrar denúncia", caixa "Denúncia anônima" | still (web, largura de celular) | Em construção como `canal-publico-movel.screen.tsx` (viewport 402×874, escala 3). O orquestrador listou `canal-publico--{form,enviada}`; o celular usa o render 402. |
| 14 | `canal-publico-movel--enviada` | "Salve seu link de acompanhamento" (âmbar), "Copiar link de acompanhamento", cartão com protocolo | still (web, celular) | Depois de "Enviar denúncia" a página troca o formulário pela área de acompanhamento (`:164-179`, `PublicReportArea`). Entra por `focusPull` (salto de tempo: preenchimento e envio). |

Não usados mais (podem ficar na biblioteca): `denuncia-data--*`, `denuncia-nova--local`, `denuncias-detalhe--recebida-status`, `--recebida-escolhido`, `--andamento-novo-toast`.

### Adições à biblioteca de telas (antes de construir)

Fazer em `screens/` (fixture + estado), seguindo `screens/README.md`. Os ids e estados existentes ficam como estão.

1. Estados marcados **adição** acima. Mobile: `denuncia-nova--titulo`, `--tipo`, `--local-vazio`, `--local-sem-data`, `--provas-enviando`; `denuncia-detalhe--recebida-toast`, `--resposta-topo`, `--resposta-meio`, `--resposta`, `--resposta-digitada`, `--andamento-toast`. Desktop: `denuncias-detalhe--andamento-novo`, `--andamento-novo-conversa`, `--andamento-novo-digitada`, `--andamento-respondida-conversa`, `--andamento-respondida-toast`, `--andamento-status`, `--andamento-resolvida`, `--andamento-resolvida-digitada`, `--resolvida-toast`, `--resolvida-pdf-toast`. Seletores abertos e campos digitados por `press` / `form` / rascunho; rolagem por `scroll`.
2. Fixture `denuncia.ts`: `reportTitle` → `Encarregado grita com a equipe à noite` (cabe numa linha do campo Título sem corte); `reportMessages.reporter` → `Aconteceu de novo ontem, no fim do turno.` (vale para mobile e web).
3. Fixture `denuncia-web.ts`: `reported_person_job_title: ''` no detalhe (o formulário do celular nunca preenche Cargo).
4. Fixture `denuncia-web.ts`: `publicTracking` é outra denúncia, de outra pessoa: protocolo `DEN-2026-0153`, título `Desvio de material no almoxarifado`, Conduta inadequada, Média, `source: 'PUBLIC_LINK'`.
5. Toasts: montar o host de toast do app (mobile `~/lib/platform/toast`, web `Toaster` `bottom-right`) nos estados `*-toast`. Se não der, essas cenas ficam sem toast.
6. `screens/web/painel-empresa.screen.tsx`: códigos `IN_REVIEW` / `OPEN` não existem (badges cinza); os reais são `IN_PROGRESS` / `RECEIVED`. (Do roteiro; o painel não entra no filme.)
7. Remotion: ids mobile e alvos em `remotion/shots.json`; ids web em `DESK_IDS` e retângulos em `PANES` (`src/kit/shots.ts`, medidos do DOM real a 1440×900); depois `pnpm run equipe telas` e `pnpm run video:telas atualizar`. **`canal-publico-movel--*` é web a 402 px**: o `crops.mjs` usa `screens.css` (mobile) e renderizaria errado; copiar o PNG de `screens/dist/shots` para `public/shots/` e tratar como tela de celular (fora de `DESK_IDS`), ou ensinar o `crops.mjs` a carregar `web.css` para esses ids.

Alvos (nome → elemento real):

- `denuncia-perfil--default`: `canal` (linha "Canal de denúncias").
- `denuncia-canal--default`: `orientacoes` (caixa `guidance`), `nova` (pill "Nova denúncia").
- `denuncia-nova--*`: `anonima` (linha do switch inteira), `titulo` (área do valor do campo Título), `assedio`, `alta` (chips), `local` (valor do campo Local), `provas` (WellList de Provas), `enviar` (botão do rodapé), `corpo` (área rolável entre cabeçalho e rodapé).
- `denuncia-detalhe--*`: `protocolo` (linha "Protocolo …"), `bolha` (balão da empresa), `compositor` (valor do `TextInput`), `enviar`, `posicao` (painel "Posição da empresa"), `toast`, `corpo`.
- `canal-publico-movel--*`: `anonima` (caixa "Denúncia anônima"), `salve` (cartão âmbar inteiro), `toast`.
- Desk `denuncias-inbox--default`: `linha` (células Denúncia + Denunciante da 0152), `gerenciar` (pill da 0152).
- Desk `denuncias-detalhe--*`: `dialogo`, `corpo` (div rolável do diálogo), `denunciante` (seção do denunciante), `provas` (seção "Provas anexadas"), `coluna` (coluna da direita, do topo até a borda de baixo do corpo do diálogo: mesmo retângulo em todos os estados), `seletor`, `opcaoResolvida`, `texto` (valor do textarea de posicionamento), `atualizar`, `pdf`, `conversa` (seção "Conversa com o denunciante"), `mensagem` (valor do textarea do chat), `enviarMsg`, `toast`.

## Peças do kit

| Papel | Entrada do kit | Status |
| --- | --- | --- |
| Abertura | `kit-abre-app-on` (`AppOn`, `src/kit/openers/app-on.tsx`): o mesmo assentamento (escala 1,04 → 1, blur 5 → 0, 20 f) montado com `Mover` + `useSpots` de `openers/shared.tsx`, porque a cena troca a tela por `ContainerTransform` e usa `WordRise` em vez do `LaneHeadline` | candidato |
| Emenda contínua | sem transição (`splice`): duas cenas encostadas cujo último e primeiro frame são idênticos | regra deste filme (abaixo) |
| Salto de tempo, mesma tela | `focusPull` (20 f), 3 vezes | aprovado |
| Celular ↔ computador | `DeviceMorph` (cena 7, 38 f), depois `whipPan` (14 f) com lei de direção | morph candidato; whip aprovado |
| Virada para o link público | `pushThrough` (24 f) | aprovado |
| Dentro do app | `ContainerTransform`, `PageSwap` (Kit · Telas) | aprovado |
| Dentro do app (novas) | `ScrollSwap`, `TypeReveal`, `DeskDialog`, `ToastIn`, `StateSwap`, `Phone url` | **a criar**, candidato |
| Efeitos | `Pop` (kit-pop), `Finger` (kit-dedo), `Cursor` (kit-cursor), `Camera` (kit-camera); chão `mesh` (Kit · Estilo) | aprovado |
| Efeitos | `kit-fx-desfoque` (`Defocus`) atrás de cada `Pop`, mesmas `from`/`to` do `Pop`, `origin` no centro do retângulo de origem (px do quadro) para o contorno tracejado ficar em cima do lugar certo; padrão blur 7, escala 0,97. Não usados: grão, brilho no vidro, borrão de movimento (o `whipPan` já borra), confete, sublinhado, paralaxe | candidato |
| Textos | `WordRise` (cenas 1 e 13), `LineMask` (abertura do ato empresa, cena 7), `Headline` (resto) | aprovado |
| Encerramento | `kit-fim-resultado` (`ResultHold`): resultado real em quadro, pausa, uma headline, quadro calmo, sem logo. Composto à mão porque o celular da cena tem a barra de endereço (`ResultHold` desenha o próprio `Phone`) | candidato |

### Peças novas (entram no kit como `candidato`, com demo e entrada no registro, antes das cenas que as usam)

| Id | Categoria | Comportamento | Frames | Cenas |
| --- | --- | --- | --- | --- |
| K1 `whipPan` com opções | Transições (`src/kit/transitions.tsx`) | `make: (o) => cast(whipPan({ direction: 'left', blur: 24, ...o }))`, como já fazem `lensZoom`, `plusMask` etc. Hoje `make` ignora `options`, então `direction: 'right'` não funciona. | 14 | 9→10, 10→11, 11→12 |
| K2 `TypeReveal` | Telas | Digita num campo real sem desenhar texto: até `from` mostra o still vazio (placeholder); de `from` em diante o still preenchido com o retângulo do valor coberto pela cor do campo, revelando os pixels reais glifo a glifo (larguras por `measureText` na fonte do campo: DM Sans 16,5 no `InsetField`, 16 no compositor mobile, 14 nos textarea web; várias linhas = linha a linha). Cursor de 2 px na cor `primary` do app na borda. Último frame = still preenchido, pixel a pixel. Nunca meio glifo. | `chars / cpf` | 3, 4, 9, 10, 11 |
| K3 `ScrollSwap` | Telas | Rolagem real entre stills do mesmo estado em rolagens diferentes: `stops: [{ id, y }]`, `clip` (retângulo rolável em px da tela), `from`, `dur`, `EASE.inOut`. Fora do `clip` a tela fica parada (cabeçalho, rodapé, chrome do diálogo). Dentro, o conteúdo anda como faixa contínua montada dos stills (salto entre paradas < altura do `clip`). Portão: a sobreposição entre dois stills tem de ser idêntica (diff); se não for, o estado está errado. Serve a celular e ao corpo do diálogo web. | `dur` | 4, 9, 10 |
| K4 `DeskDialog` | Telas | Diálogo web abrindo sobre a página: entre o still da página e o still com diálogo, o fundo escuro do próprio still entra por opacidade e o painel (`dialogo`) vem de 0,97 → 1 com opacidade, 12 f. Os dois stills são a mesma página, nunca duas UIs diferentes. | 12 | 8 |
| K5 `ToastIn` | Telas | Recorte real do toast (`toast` de um estado `*-toast`) sobre a tela atual: mobile desce do topo, web sobe no canto de baixo à direita; entra 10 f, segura, sai 8 f; com dois toasts o segundo empilha como no Toaster. | 10 / 8 | 5–6, 9, 10, 11 |
| K6 `StateSwap` | Telas | A tela troca de estado no frame T de um toque (chip, seletor): `frame < T ? a : b`. Só para mudanças que o app faz na hora. | 0 | 4, 5, 9, 10, 11 |
| K7 `Phone url` | Telas (aparelhos) | O `Phone` ganha uma barra de endereço mínima no topo, no desenho do chrome do `Desktop` (pílula branca, cadeado, URL `app.vivamais.ai/canal-denuncias/horizonte-etica` em DM Sans), 44 px de tela; a página desce 44 px e o fim dela sai por baixo, como num navegador. | 0 | 13, 14 |

## Regras deste filme (valem para todo construtor)

- **Chão parado.** O `Denuncia.tsx` desenha `Ground id="mesh"` e `BrandFonts` uma vez, embaixo de tudo. As cenas são transparentes (`Stage` de `scenes/shared.tsx`, nunca `<Scene ground>`), então em toda transição só aparelho e texto se movem.
- **Emenda contínua (`splice`).** Último frame da cena N = primeiro frame da cena N+1, pixel a pixel: mesma tela (`HANDOFF` em `scenes/shared.tsx`), mesmo lugar, câmera em Wide, sem dedo, cursor, `Pop` ou toast em movimento, faixa de título vazia. O revisor confere com diff dos dois frames. Movimento dentro do app (toque, `PageSwap`, `ContainerTransform`) fica inteiro dentro de uma cena e assenta ≥ 6 f antes do fim.
- **`focusPull`** só entre estados da mesma tela no mesmo lugar, câmera em Wide dos dois lados, sem dedo, cursor ou `Pop`: é salto de tempo. `zoomBlur` não é usado.
- **Toda troca de aparelho acontece em Wide**, com o aparelho em `PHONE_AT` / `DESK_AT` dos dois lados.
- **Lei de direção do whip:** o funcionário está à esquerda, a empresa à direita. Indo para a empresa o conteúdo sai pela **esquerda** e o próximo entra pela direita (`direction: 'left'`); voltando ao funcionário sai pela **direita** (`'right'`). `blur: 10` (o usuário pediu whip mais calmo no Prontuário v3).
- **Toques:** `Finger` (tamanho 1) no celular, `Cursor` (tamanho 1,7, `overlay` da `Camera`) no computador. T = frame do resultado; dedo chega em T−20, aperta em T−8, sai em T+6. Câmera, `Pop`, rolagem e títulos não se movem em [T−8, T].
- **Câmera:** Wide ou um painel inteiro de `PANES` (teto 2,5). Celular sempre em Wide. No computador a câmera foca o painel da ação e volta ao Wide antes de cada `Pop`, emenda e troca de aparelho.
- **`Pop`:** sempre com `Defocus` no aparelho atrás (o `Pop` fica fora do `Defocus`); um por vez, só em Wide, nunca com toast entrando ou saindo, ligado à origem; cartão dentro de x 40–1040 e y 380–1500. Computador (aparelho em y 634–1266): acima (380–634) ou abaixo (1306–1500).
- **Títulos:** um por vez. `splice`: o que sai tem `to ≤ frames − 8`, o que entra `from ≥ 4`. Com transição de T frames: `to ≤ frames − T − 8`, `from ≥ T`. Os frames da tabela já seguem isso.
- **Digitação:** `TypeReveal` sempre (nunca `TypeField` do kit). Velocidade em caracteres por frame (cpf).

## Cenas

Frames locais de cada cena; entre parênteses, o frame do filme. "T" = frame do resultado do toque/clique. Total `seriesLength`: soma das cenas 2406 − transições 126 (focusPull 20 ×3, whipPan 14 ×3, pushThrough 24) = **2280**.

| # | Batida | Frames | Título na tela (pt-BR, final) | O que acontece | Saída | VO (rascunho aprovado) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 `01-perfil` | 1 | 0–180 (0–180) | `WordRise` "Um canal **seguro** no app", 8–150 | f0 celular `denuncia-perfil--default` assentando (escala 1,04 → 1, blur 5 → 0, f0–20). Dedo T=146 na linha `canal`. `ContainerTransform` linha → `denuncia-canal--default` f146–168. Segura até 180. | `splice` | "Todo colaborador da sua empresa tem um canal de denúncias direto no app da Viva Mais." |
| 2 `02-canal` | 2 | 0–140 (180–320) | "Orientações da **sua empresa**", 6–126 | `denuncia-canal--default`. `Pop` `orientacoes` f18–70 (volta até 82), abaixo, escala ~1,5. Dedo T=110 no pill `nova`. `PageSwap` → `denuncia-nova--inicio` em 110 (`top` 64 se a faixa da barra de status for da mesma cor nos dois stills, senão 0), assenta 126. | `splice` | "Com o nome, as regras e as orientações que vocês definirem." |
| 3 `03-anonima` | 3 | 0–160 (320–480) | "Anônima **por padrão**", 6–150 | `inicio`. `Pop` `anonima` (switch ligado, "A empresa não vê quem enviou.") f14–60 (volta 72), abaixo, escala ~1,5. Dedo T=96 no campo `titulo`. `TypeReveal` "Encarregado grita com a equipe à noite" f100–146 (0,83 cpf) → `titulo`. | `splice` | "A denúncia já começa anônima: a empresa nunca sabe quem enviou." |
| 4 `04-tipo-local` | 4 + 5 | 0–172 (480–652) | "Tipo e **gravidade**", 4–144 | `titulo`. Dedo T=24 em `assedio` → `StateSwap` `tipo`. Dedo T=52 em `alta` → `preenchida`. `ScrollSwap` `preenchida`(0) → `local-vazio`(620) f62–92. Dedo T=110 em `local`. `TypeReveal` "Canteiro · Bloco B" f114–138 (0,75 cpf) → `local-sem-data`. Calmo 138–152. (Se `alta` estiver sob o rodapé em `tipo`, a biblioteca rola `tipo`/`preenchida` até os dois grupos de chips aparecerem e o `ScrollSwap` parte dessa rolagem.) | `focusPull` (632–652) | "Quem relata escolhe o tipo e a gravidade, e conta onde e quando aconteceu." (absorve a linha da data) |
| 5 `05-provas` | 6 | 0–140 (632–772) | "Fotos, áudios e **vídeos**", 20–132 | Entra em `denuncia-nova--provas` (data, descrição e 2 anexos prontos). `Pop` `provas` f28–80 (volta 92), acima, escala ~1,3. Dedo T=114 em `enviar` → `StateSwap` `provas-enviando`. `ToastIn` (mobile, recorte de `recebida-toast`) entra f120–130 e segura. `PageSwap` `provas-enviando` → `denuncia-detalhe--recebida` em 122, assenta 138. | `splice` | "Dá pra anexar provas: fotos, PDFs, áudios e vídeos." |
| 6 `06-protocolo` | 7 | 0–140 (772–912) | "Com **protocolo**", 4–132 | `recebida`, toast parado até 44, sai 44–52. `Pop` `protocolo` f62–110 (volta 122), abaixo, escala ~2. Calmo 122–140. | `splice` | "Ela sai com protocolo, e dá pra acompanhar tudo por aqui." |
| 7 `07-caixa` | 8 | 0–164 (912–1076) | `LineMask` "Do outro lado, a **empresa**", 6–62; depois "Tudo numa **caixa de entrada**", 78–156 | f0–6 celular `recebida` parado (= fim da 6). `DeviceMorph` `denuncia-detalhe--recebida` → `denuncias-inbox--default` f6–44 (38 f). Wide (métricas com "Urgentes 1" em vermelho à vista). `Pop` `linha` (ponto violeta, título, DEN-2026-0152, olho cortado "Anônimo") f100–146 (volta 158), abaixo, escala ~2,4. | `splice` | "No painel, o RH vê cada denúncia, o que é urgente e o que tem mensagem nova." |
| 8 `08-identidade` | 9 | 0–200 (1076–1276) | "Identidade **protegida**", 4–172 | Inbox Wide. Cursor entra f0 pela direita, para em `gerenciar` f20, clique T=28. `DeskDialog` → `denuncias-detalhe--recebida` f28–40. Cursor some até ~60. `Pop` `denunciante` (olho cortado, "Anônimo", "Identidade protegida pelo canal") f52–100 (volta 112), acima, escala ~2,4. `Pop` `provas` (Provas anexadas) f122–164 (volta 176), abaixo. Calmo 176–180. | `focusPull` (1256–1276) | "Quem denunciou continua protegido. O que importa é o relato e as provas." |
| 9 `09-conversa` | 10 | 0–200 (1256–1456) | "Converse **sem expor ninguém**", 20–178 | Entra em `denuncias-detalhe--andamento-novo` (badge "Em andamento", Histórico com 2 itens), Wide. Leitura 20–34. `ScrollSwap` corpo do diálogo `andamento-novo` → `andamento-novo-conversa` f34–58. Câmera → painel `conversa` f62–82. Clique T=96 em `mensagem`. `TypeReveal` mensagem da empresa f100–136 (2,1 cpf) → `andamento-novo-digitada`. Clique T=150 em `enviarMsg` → `andamento-respondida-conversa` (balão da empresa). `ToastIn` "Resposta enviada ao denunciante." f154 (fora do painel; aparece quando a câmera abre). Câmera → Wide f154–174. Calmo 174–186. | `whipPan` `right` (1442–1456) | "A empresa atualiza o status e conversa com quem denunciou, sem saber quem é." |
| 10 `10-resposta` | 11 | 0–240 (1442–1682) | "A resposta chega **no app**", 14–218 | Celular `denuncia-detalhe--resposta-topo` ("Em andamento"). `ScrollSwap` 0 → 450 → 900 f36–76. `Pop` `bolha` (empresa) f82–124 (volta 136), acima, escala ~1,6. Dedo T=160 em `compositor`. `TypeReveal` "Aconteceu de novo ontem, no fim do turno." (41 caracteres) f164–186 (1,86 cpf) → `resposta-digitada`. Dedo T=198 em `enviar` → `StateSwap` `andamento` (balão "Você" violeta). `ToastIn` "Mensagem enviada." f200–210, segura. Calmo 210–226. | `whipPan` `left` (1668–1682) | "Do lado do colaborador, a resposta chega no app, e a conversa continua." |
| 11 `11-posicionamento` | 12 | 0–250 (1668–1918) | "Histórico e **relatório PDF**", 14–228 | `denuncias-detalhe--andamento` Wide. Câmera → `coluna` f18–38. Cliques T=52 `seletor` (→ `andamento-status`), T=74 `opcaoResolvida` (→ `andamento-resolvida`: "Posicionamento da empresa", "O colaborador vai ver este texto."), T=92 `texto`. `TypeReveal` `resolutionText` f96–146 (2,7 cpf, 4 linhas) → `andamento-resolvida-digitada`. Clique T=164 `atualizar` → `resolvida` (botão PDF entra no topo da coluna, Histórico ganha o 3º ponto). `ToastIn` "Status atualizado." f168. Clique T=192 `pdf`. `ToastIn` "Relatório PDF gerado." f200 (empilha). Câmera → Wide f202–222. Calmo 222–236. | `whipPan` `right` (1904–1918) | "Ao concluir, a empresa registra o posicionamento, e tudo fica no histórico, com relatório em PDF." |
| 12 `12-resolvida` | 13 | 0–120 (1904–2024) | "Até o **fim**", 14–88 | Celular `denuncia-detalhe--resolvida`. `Pop` `posicao` ("Posição da empresa · Solução adotada pela empresa") f24–80 (volta 92), abaixo, escala ~1,4. Calmo 92–96. | `pushThrough` (2000–2024) | "E quem denunciou vê como terminou." |
| 13 `13-link-publico` | 14 | 0–150 (2000–2150) | `WordRise` "Também **sem login**", 24–122 | `Phone url` com `canal-publico-movel--form`: cabeçalho com logo e cadeado, herói "Sua voz importa", "Registrar denúncia". `Pop` `anonima` ("Denúncia anônima · A empresa não receberá nome, e-mail ou vínculo de funcionário.") f40–96 (volta 108), abaixo, escala ~1,5. Calmo 108–130. | `focusPull` (2130–2150) | "E com o link público, qualquer pessoa denuncia sem login, sempre anônima." |
| 14 `14-fim` | 15 | 0–150 (2130–2280) | "Canal de **denúncias**", 104–fim | Encerramento `kit-fim-resultado`: `Phone url` com `canal-publico-movel--enviada` já assentado (entra pelo `focusPull`). (`ToastIn` web "Denúncia registrada com segurança." f22 se a biblioteca renderizar o toast a 402 px.) `Pop` `salve` (cartão âmbar) f28–84 (volta 96). Pausa 96–104, título pousa 104–116, quadro calmo até 150. Sem logo. | fim | "Canal de denúncias Viva Mais. Anônimo, com protocolo, conversa e PDF." |

## Emendas (checagem por emenda)

| Emenda | Frames do filme | Tipo | Lado A (último frame) | Lado B (primeiro frame) | Continuidade |
| --- | --- | --- | --- | --- | --- |
| 1 \| 2 | 180 | `splice` | `denuncia-canal--default`, celular `PHONE_AT`, Wide, sem dedo, título fora desde 158 | idem | diff = 0 |
| 2 \| 3 | 320 | `splice` | `denuncia-nova--inicio` assentado desde 126 | idem | diff = 0 |
| 3 \| 4 | 480 | `splice` | `denuncia-nova--titulo` | idem | diff = 0 |
| 4 \| 5 | 632–652 | `focusPull` 20 | `denuncia-nova--local-sem-data` (rolado 620) | `denuncia-nova--provas` (rolado 1040) | mesma tela, mesmo lugar, Wide; o salto é escolher a data, escrever e anexar |
| 5 \| 6 | 772 | `splice` | `denuncia-detalhe--recebida` + toast parado | idem | diff = 0 (o toast está segurando, não entrando) |
| 6 \| 7 | 912 | `splice` | `denuncia-detalhe--recebida`, sem toast | idem; o `DeviceMorph` só começa no f6 | diff = 0 |
| 7 \| 8 | 1076 | `splice` | `denuncias-inbox--default` Wide em `DESK_AT` | idem | diff = 0 |
| 8 \| 9 | 1256–1276 | `focusPull` 20 | `denuncias-detalhe--recebida` Wide, cursor fora | `denuncias-detalhe--andamento-novo` Wide | mesmo diálogo, mesmo lugar, novo estado; o salto é o RH passar para "Em andamento" |
| 9 \| 10 | 1442–1456 | `whipPan` `right`, blur 10 | computador Wide, toast "Resposta enviada" parado | celular `resposta-topo` em `PHONE_AT` | empresa → funcionário: sai pela direita, entra pela esquerda |
| 10 \| 11 | 1668–1682 | `whipPan` `left`, blur 10 | celular `andamento` + toast parado | computador `andamento` Wide em `DESK_AT` | funcionário → empresa: sai pela esquerda, entra pela direita |
| 11 \| 12 | 1904–1918 | `whipPan` `right`, blur 10 | computador `resolvida` Wide, 2 toasts parados | celular `resolvida` | empresa → funcionário |
| 12 \| 13 | 2000–2024 | `pushThrough` 24 | celular `resolvida` | celular com barra `canal-publico-movel--form` | mesmo aparelho, mesmo lugar; virada de assunto (app → link público) |
| 13 \| 14 | 2130–2150 | `focusPull` 20 | `canal-publico-movel--form` | `canal-publico-movel--enviada` | mesma página, novo estado; o salto é preencher e enviar |

A virada funcionário → empresa (batida 7 → 8) não é emenda: é o `DeviceMorph` dentro da cena 7 (filme 918–956), com o `LineMask` do ato por cima. Um aparelho só em quadro durante o morph.

## Perguntas em aberto

1. **Referências de vídeo:** a biblioteca não tem nenhuma; pedir 2–3 ao usuário.
2. **Toasts:** se a biblioteca não montar o host de toast, as cenas 5, 6, 9, 10, 11 e 14 ficam sem toast (o roteiro cita dois deles).

## Decisões do orquestrador (2026-12-10, aplicadas acima)

1. Duração: cortes (a), (b) e (d) aplicados, (c) não. Cena da data sai (a data chega preenchida no `focusPull` 4→5, emenda `local-sem-data` → `provas`). A cena da conversa abre por `focusPull` já em `denuncias-detalhe--andamento-novo` (a troca pelo seletor fica só na cena 11). Sem `Pop` de `urgentes` na cena 7. Alvo ≈ 2302 f; plano em 2280 f (76,0 s).
2. Cena 1 → 2: mantém `ContainerTransform`.
3. Resposta do funcionário: "Aconteceu de novo ontem, no fim do turno." (fixtures mobile e web).
4. Verde do app (chip Resolvida, toast de sucesso, cadeado) fica: é UI real. "Sem verde" vale para a nossa camada.
5. Sem teclado do iOS.
6. URL da barra: `app.vivamais.ai/canal-denuncias/horizonte-etica` (o link é `${origin}/canal-denuncias/${public_id}`, `CompanyCatalogSettings.tsx:155`; web = app.vivamais.ai).
7. Fecho em uma linha.

## Imagens para o usuário gerar

Nenhuma. Filme de produto só com telas reais; sem foto, sem rosto (o denunciante nunca aparece nem é nomeado).

## Fora da v1 (ideias para a v2)

1. Tela de comprovante depois do envio: protocolo grande, "salve seu protocolo", próximos passos.
2. "Acompanhar com protocolo" na página pública (a API existe, a UI não).
3. QR code e cartaz para imprimir com o link público (canteiro, refeitório).
4. Painel do canal de verdade: tendência por categoria, SLA/prazo por denúncia, tempo médio de resposta.
5. Triagem por IA: categoria e gravidade sugeridas, nomes ocultados antes de o RH ler.
6. Responsável pela apuração e notas internas.
7. Página pública refeita na UI nova.
