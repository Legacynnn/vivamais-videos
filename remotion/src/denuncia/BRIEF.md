---
id: denuncia
modelo: filme
formatos: [9:16]
duração: 80.1
público: empresa
áudio: mudo (VO pt-BR depois)
status: pronto
hml: 43d2c84dad345f3971f861e495332df5dc566718
---

# Canal de denúncias v2 (sem aparelhos, bem animado)

Composition `denuncia`, Remotion, 1080×1920, 30 fps, **2404 f (80,1 s)**, 16 cenas. Mesma história e mesmo loop da v1 (funcionário → empresa → funcionário → link público). A v1 está em `BRIEF.v1.md` e o código dela em `src/denuncia/v1/` (entrada `denuncia-v1`): não mexer.

`hml`: `monorepo.lock` em `77aeba5` (2026-12-11). `pnpm run equipe telas` + `pnpm run video:telas atualizar` rodados em 2026-12-11: 118 telas em dia; nenhum still `denuncia*` mudou entre `7b51a12` e `77aeba5`.

## Mensagem

Quem trabalha numa empresa cliente da Viva Mais denuncia pelo app, anônimo por padrão, grava a prova na hora e acompanha a conversa com a empresa até o fim; o RH recebe, conversa sem saber quem é e conclui com posicionamento e PDF; e o link público aceita denúncia sem login. Para RH, compliance e gestores; Reels/Stories, LP e apresentação comercial.

## Direção de 2026-12-11 (o que muda do plano v2 anterior)

Pedido do usuário: "terminar o vídeo do canal de denúncia, bem animado, não precisa mostrar mockups, só o vídeo, elementos visuais, transições legais."

| Plano anterior | Agora |
| --- | --- |
| Modo `Celular` em 8 cenas (`Phone`, `PHONE_AT`, `release`/`catch`, `Phone url`, `DeviceToMark`) | **Nenhum aparelho no filme.** Nem celular, nem notebook, nem barra de navegador. Toda tela é `Tela solta` / `Painel solto` (`FreeScreen`), grande, com a câmera viajando por ela. |
| Logo → `MarkOpen` → celular | Logo → mergulho pelo + do símbolo → **tela solta** (K3). |
| Fecho `DeviceToMark` | Fecho **`MarkClose`** (K4): o + fecha sobre a página solta, vira o símbolo, o lockup abre no mesmo cartão da abertura, com T16. |
| Folha "Anexar" como `PhoneSheet` do aparelho | **`SheetOver`** (K7): a folha real sobe dentro do retângulo da tela solta, com o fundo escurecido do próprio app. |
| Página pública com `Phone url` | URL como **texto digitado** (`TypeLine`, K11), duas linhas, acima da página solta. Sem barra desenhada. |
| Dedo do kit viajando até o alvo | **Indicador de toque** sem mão (K9), definido uma vez em "Ponteiros". |
| Chão `mesh` único | **Chão por ato** (K10) com fundos claros de `brand/effects.json`; troca no corte, sob a transição. |
| Saltos de tempo com `focusPull` / `zoomBlur`; três `whipPan` | **`lineWipe`** (K8) nos três saltos de tempo; dois `whipPan` com título na direção do whip; **`gradWipe`** uma vez (13\|14); mergulhos que atravessam o elemento (K6). |
| Textos em rascunho | **Textos v2 aprovados** (T01–T16), já em `timeline.ts`. |
| 2394 f | 2422 f. |

Mantido: tudo real e inteiro (telas de `screens/dist`, toques reais, `TypeReveal` para digitar), um título por vez, câmera parada nos 8 f de cada toque, lei de direção, decisões já tomadas (seção "Decisões").

## Referências

Vistas em `references/frames/` (folha de contato e stills dos momentos). A biblioteca tem 28 refs de vídeo; estas quatro são as do filme.

| Ref (id) | Momento | O que tiramos | O que evitar | Onde aplica |
| --- | --- | --- | --- | --- |
| `mxiddpvq-3fb7fb` SuperMotion | 0:00–0:03.6 | Título montado palavra por palavra: cada palavra sai do desfoque com deslocamento curto vindo de cima à direita, ~8 f, ~5 f entre palavras; logo acima. | Fundo indo a quase preto; violeta cheio no cartão (aqui o cartão é claro). | Cena 1 (2ª linha de T01), cena 16 (T16). K11a. |
| `mxiddpvq-3fb7fb` | 0:10.5–0:13 | Push-in 2D longo, ease-in-out, da tela inteira até o detalhe. | O tilt 3D que vem junto (proibido). | Cena 2 (6–28: tela inteira → cartão "Empresa"), cena 6 (80–100: até a barra do gravador), cena 14 (28–50: até "Posição da empresa"). |
| `mxiddpvq-3fb7fb` | 0:38–0:43.9 | Fecho no mesmo cartão da abertura, mesma entrada palavra por palavra. | GIF, confete. | Cena 16: mesmo chão, mesmo lockup (largura 620, topo y 640), mesmo bloco de texto (y 880) da cena 1. |
| `mxiddpvr-ff885d` Clippulse | 0:01.5–0:02.1 | Palavras novas entram empurrando as antigas enquanto o chão troca no tempo. | Chão escuro; mais de uma troca por segundo; palavras rotacionadas. | Emendas 11\|12 e 12\|13: o título sai na direção do whip, o próximo entra na mesma direção (K11b) e o chão do ato troca em 6 f no meio do whip (K10). Também 8\|9 (chão troca em 8 f no corte do mergulho). |
| `mxiddpvr-ff885d` | 0:12.8–0:14 | A frase continua dentro da UI: o título termina numa peça real. | UI em perspectiva. | "Encaixe" sob o título (peça voa e pousa logo abaixo da faixa, y 392): cena 3 (T03 + orientações), cena 4 (T04 + linha "Enviar como anônima"), cena 10 (T10 + bloco "Anônimo"), cena 15 (T15 + URL real digitada). |
| `mxiddpvr-ff885d` | 0:43–0:46 | Logo sobe de baixo em ~8–10 f e fica. | CTA extra. | Cena 16 (108–118): o símbolo sobe do centro do mergulho até o lugar do cartão enquanto o lockup abre. |
| `mxiddpvt-e0a8b0` Gorhom | 0:02.3–0:04.5 | Tela recortada enorme, só a faixa que importa; entra de baixo já cortada (~15 f, ease-out). | Fundo preto, azul saturado, grade no fundo, o aparelho (aqui não há aparelho nenhum). | Todo plano `larga` (tela a 1000 px de largura, 593 px de tela à vista). Cena 15 (46–64): a página pública sobe de baixo já em `larga`. |
| `mxiddpvt-e0a8b0` | 0:03.8–0:06.7 | Indicador de toque sem mão: círculo translúcido no ponto, encolhe ao apertar, some ao soltar. | Azul. | Todos os toques em tela de celular (K9). |
| `mxiddpvt-e0a8b0` | 0:07–0:07.6 | Linha fina diagonal cruza o quadro e atrás dela já é o próximo passo. | Trocar a cor do fundo atrás da linha. | No v3 a `lineWipe` saiu do filme (ver Movimento v3): 5\|6 e 10\|11 viraram `RollSwap`, 15\|16 virou `tapIris`. A peça fica no kit. |
| `mxiddpvw-08246f` Superhuman | 0:14–0:16.7 | Zoom-through: o elemento cresce ~8–10× em ease-in até encher o quadro e pousa na coisa seguinte. | Gradientes verde-água e magenta; nuvens em movimento constante (vira wobble). | Mergulhos 8\|9 (protocolo → mesma denúncia na caixa) e 9\|10 ("Gerenciar" branco → diálogo branco), K6. Mesma ideia no mergulho pelo + da abertura (K3). |

## Modos de plano (sem aparelho)

Quadro 1080×1920. Faixa de título: y 236–372. Constantes em `scenes/shared.tsx`.

| Modo | O que é | Onde |
| --- | --- | --- |
| `Tela solta` | `FreeScreen` de um still de celular (402×874), sem moldura, cantos 40, `SOFT_SHADOW`, dentro de `FREE_WINDOW` (x 40, y 404, 1000×1476). Duas escalas-base: `full()` (k 1,689: a tela inteira, 679×1476) e `wide(topo)` (k 2,488: a largura inteira em 1000 px, 593 px de tela à vista a partir de `topo`); `mid(topo)` (k 2,1) para a folha "Anexar". A largura da tela nunca é cortada; a câmera só viaja na vertical e em escala. | 2–8, 12, 14 |
| `Página solta` | Igual, para a página web de celular (402 de largura, 1557 de altura): sempre `wide`, em `SUB_WINDOW` (x 40, y 540, 1000×1340) porque a URL digitada ocupa y 396–508. A rolagem é a viagem da câmera. | 15–16 |
| `Painel solto` | `FreeScreen` de um still de computador com `pane` = um retângulo inteiro de `PANES` (o resto é recortado até o chão, cantos `PANE_RADIUS`·k), k ≤ 2,0. Nunca a página 1440 inteira, nunca meio painel. Única viagem horizontal: a linha da denúncia na caixa (painel `caixa`, k 1,6). | 9–11, 13 |
| Cartão | Lockup de `brand/logos` (nunca redesenhado) + texto, chão `fundo-halo-claro`. | 1, 16 |
| Cartão de ato | Chão novo + URL digitada + título, antes de a página subir. | 15 (0–46) |

Como uma tela solta entra, sai e muda de escala (K1): entra por emenda já no lugar, ou `rise` (sobe de baixo, 18 f); sai por emenda ou pelo fecho; muda de escala só com push-in / pull-out 2D (`path`, 20–24 f, `EASE.inOut`, escala em log), nunca com corte seco nem tilt. Toda tela de celular aparece inteira (`full()`) em algum momento ou é percorrida de cima a baixo (página pública).

Zona segura: alvos de toque, pico de `FlyOut` e foco da câmera ficam em y 404–1500 (`SAFE_BOTTOM`); abaixo de 1500 só a continuação da tela (Reels cobre). Os stills não têm barra de status: os ~60 px de cima da tela são do próprio app, ficam como estão.

### Ponteiros (decisão única)

- Telas de celular e página pública: **indicador de toque** (`Finger mode="touch"`, K9), sem mão e sem viagem. Com T = frame do resultado: aparece no alvo em T−14 (escala 1,25 → 1 em 6 f), aperta em T−8 (1 → 0,85 em 4 f, com a ondulação do kit), solta em T (0,85 → 1 em 4 f), some até T+6. Violeta 500 a 55 %, anel branco. `size = touchSize(k)` (1 a 1,9). Posição: `pointOn(freeViewAt(frame), x, y)` no centro do alvo real.
- Painéis de computador: `Cursor` do kit (seta), porque ali o ponteiro real é o mouse. `size = cursorSize(k)`; caminho em px de quadro, clique em T.
- Câmera, rolagem, `FlyOut` e títulos parados em [T−8, T], nos dois casos.

## Chão por ato

Fundos claros e calmos de `brand/effects.json` (`PRODUCT_GROUNDS`), congelados (`drift 0`: nada de chão se mexendo sozinho). Violeta cheio só dentro do `gradWipe` (≤ 12 f de cobertura total).

| Ato | Fundo | Cenas | Troca (frame do filme, `GROUND_STEPS`) |
| --- | --- | --- | --- |
| Cartão | `fundo-halo-claro` | 1 (até o mergulho), 16 (do fecho em diante) | 0; 2278 |
| Funcionário | `fundo-nevoa-lilas` | 2–8, 12, 14 | 105 (dentro do +); 1579 (meio do whip, 6 f); 1954 (sob o gradiente) |
| Empresa | `fundo-pauta-clara` | 9–11, 13 | 1113 (corte do mergulho, 8 f); 1761 (meio do whip, 6 f) |
| Link público | `fundo-simbolo-suave` | 15–16 | 2066 (dentro do +, pelo `fill`) |

Nas cenas 1 e 16 o que está dentro do + (os `children` de `MarkOpen` / `MarkClose`) desenha o próprio chão do ato; a raiz fica com o chão do cartão. A raiz usa `GroundTrack steps={GROUND_STEPS}`.

## Telas

Todas de `screens/dist` no `hml` acima, inteiras, sem redesenho. Ações conferidas no código do app em `.monorepo` (commit `7b51a12`). `conceito` só nas telas de Provas (pedido do usuário no retorno da v1: "mostrar gravando um áudio ou vídeo na hora e escolhendo da galeria"; no app real "Anexar prova" abre o seletor de documentos do sistema, `pickEvidence.ts`).

| Cena | Tela (id) | Tipo | Ação real (como o app faz) |
| --- | --- | --- | --- |
| 1–2 | `denuncia-perfil--default` | still | Linha "Canal de denúncias" do cartão Empresa → `router.push('/(client)/profile/reports')` (`ClientProfileScreen.tsx`); no filme `ContainerTransform` (decisão v1). |
| 2–3 | `denuncia-canal--default` | still | Capa violeta, orientações da empresa; pill "Nova denúncia" → `router.push('…/reports/new')` (`WhistleblowingScreen.tsx`); no filme `tapIris` a partir do toque. |
| 4 | `denuncia-nova--inicio` → `--titulo` | still | "Enviar como anônima" já ligado (`isAnonymous`); toque no campo Título, `TypeReveal` "Encarregado grita com a equipe à noite". |
| 5 | `--tipo`, `--preenchida`, `--local-vazio`, `--local-sem-data` | still | Chips "Assédio" e "Alta" (`StateSwap` em T); rolagem real (`ScrollSwap` 0 → 620, clip `corpo`); Local digitado "Canteiro · Bloco B". |
| 6 | `denuncia-provas-conceito--vazio` | `conceito`, **adição** | Mesma rolagem dos outros estados conceito; Provas só com "Anexar prova"; botão "Enviar denúncia". |
| 6–7 | `denuncia-provas-conceito--opcoes` | `conceito` (pronto) | Toque `anexar` → folha "Anexar" (`BrandSheet` + `AttachmentPicker`: Câmera, Vídeo, Galeria, Documento, Áudio), fundo `rgba(13,12,18,.55)` (medido do still `--opcoes`). |
| 6 | `--gravando` (pronto) + `--gravando-2`, `-3`, `-4` | `conceito`, **3 adições** | Toque `opcaoAudio` → a folha desce e a barra do `AudioRecorder` fica no lugar do botão (lixeira, ponto vermelho, cronômetro, ondas, enviar). Ao vivo = troca de estado a cada 13 f. |
| 6–7 | `--gravado` | `conceito` (pronto) | Toque `parar` (botão violeta da barra) → `audio-26-11.m4a` em Provas, botão "Enviar denúncia" de volta. |
| 7–8 | `--provas-completo` (pronto) + `--provas-completo-enviando` | `conceito`, **adição** | Depois de `opcaoGaleria` (o seletor de fotos é do sistema, não aparece): `audio-26-11.m4a`, `IMG_2041.jpg`, `VID_2042.mov`. Toque `enviar` → botão "Enviando" (`create.sending`). |
| 8 | `denuncia-detalhe--recebida`, `--recebida-toast` | still | `router.replace('…/reports/[id]')` → `StackPush`; toast "Denúncia registrada com segurança.". |
| 9 | `denuncias-inbox--default` | still (desk) | Painel `caixa`; clique em "Gerenciar" da DEN-2026-0152 (`onManage={setSelectedReportId}` abre `CompanyReportDetailDialog` sobre a caixa). |
| 10 | `denuncias-detalhe--recebida` | still (desk) | Painel `colunaEsq` do diálogo. |
| 11 | `denuncias-detalhe--andamento-novo` → `-novo-conversa` → `-novo-digitada` → `andamento-respondida-conversa` | still (desk) | Salto: o RH passou para "Em andamento". Rolagem do corpo (0 → 257), campo "Escreva uma resposta ao denunciante", `TypeReveal`, enviar. |
| 12 | `denuncia-detalhe--recebida-conversa` → `--resposta` → `--resposta-digitada` → `--andamento` (+ `--andamento-toast`) | still | A mensagem da empresa chega na "Conversa com a empresa"; campo "Escreva para a empresa", "Enviar" → toast "Mensagem enviada.". |
| 13 | `denuncias-detalhe--andamento` → `-status` → `-resolvida` → `-resolvida-digitada` → `resolvida` (+ `resolvida-pdf-toast`) | still (desk) | Painel `coluna`: seletor "Escolha o status" → "Resolvida" → "Posicionamento da empresa" → "Atualizar status" → "Baixar relatório PDF" (toast "Relatório PDF gerado."). |
| 14 | `denuncia-detalhe--resolvida` | still | Painel "Posição da empresa". |
| 15 | `canal-publico-movel--form` | still (web 402×1557) | Página pública `app.vivamais.ai/canal-denuncias/horizonte-etica`, formulário anônimo. Nada é tocado (formulário vazio não envia). |
| 16 | `canal-publico-movel--enviada` | still (web 402×1584) | Salto: preencher e enviar. Cartão "Salve seu link de acompanhamento", DEN-2026-0153. |

`denuncia-provas-conceito--galeria` e `--galeria-video` não entram (um arquivo só cada, não encadeiam depois do áudio).

### Adições à biblioteca de telas (fazer antes das cenas)

1. **Estados conceito** em `screens/mobile/denuncia-provas-conceito.screen.tsx` (mesma rolagem 1040 dos outros):
   - `vazio`: `withFiles([])` sem `concept` (formulário preenchido, Provas só com "Anexar prova").
   - `gravando-2`, `gravando-3`, `gravando-4`: como `gravando`, com o cronômetro e as ondas avançados (`gravando` e `-2` em 0:07, `-3` e `-4` em 0:08; quatro fases de onda diferentes, mexendo no `freezeTimers`).
   - `provas-completo-enviando`: como `provas-completo`, botão "Enviando".
2. **Alvos novos** em `remotion/shots.json` (depois `node scripts/crops.mjs`):
   - `denuncia-provas-conceito--opcoes`: `folha` (a folha inteira, do topo arredondado até o fim da tela, com `radius`).
   - `denuncia-provas-conceito--vazio`: `anexar`, `provas`, `enviar`, `corpo`.
   - `denuncia-provas-conceito--gravando-2/-3/-4`: `gravador`, `parar`.
   - `denuncia-provas-conceito--gravado`: `linhaAudio` (linha `audio-26-11.m4a`).
   - `denuncia-provas-conceito--provas-completo`: `linhaImagem` (`IMG_2041.jpg`), `linhaVideo` (`VID_2042.mov`).
   - `denuncia-provas-conceito--provas-completo-enviando`: `enviar`.
   - Já existem e servem: `canal`, `empresa` (perfil); `orientacoes`, `nova` (canal); `anonima`, `titulo`, `assedio`, `alta`, `local`, `corpo` (nova); `anexar`, `opcaoAudio`, `opcaoGaleria`, `parar`, `gravador`, `enviar` (conceito); `protocolo`, `toast`, `conversa`, `bolha`, `resposta` (balão "Você"), `compositor`, `enviar`, `posicao` (detalhe); `anonima`, `salve` (página pública).
3. **`PANES` novos** em `src/kit/shots.ts`:
   - Sem medir (união de retângulos que já existem): inbox `caixa` = { x 288, y 168, w 1120, h 700 }; diálogo `colunaEsq` = { x 264, y 27, w 598, h 846 } em `denuncias-detalhe--recebida`, `--andamento-novo` e `--andamento-novo-conversa` (cabeçalho + coluna esquerda, corte no vão entre as colunas). Os dois já estão em `scenes/shared.tsx` (`PANE`) para o esqueleto.
   - Medidos do DOM a 1440×900: inbox `protocoloLinha` (texto "DEN-2026-0152" da 1ª linha); `denuncias-detalhe--recebida` `tituloDialogo` (título "DEN-2026-0152" do cabeçalho); `denuncias-detalhe--andamento-novo` `badge` (pill "Em andamento"); `denuncias-detalhe--andamento-respondida-conversa` `bolhaEmpresa` (balão violeta enviado).
   - Já existem e servem: `urgentes`, `gerenciar`, `linhaTopo` (inbox); `denunciante`, `dados`, `corpo`, `conversa`, `mensagem`, `enviarMsg`, `coluna`, `seletor`, `opcaoResolvida`, `texto`, `atualizar`, `historico`, `pdf`, `toast` (diálogo).
4. **Continuidade das provas (recomendado, ver Perguntas 1):** o funcionário anexa `audio-26-11.m4a`, `IMG_2041.jpg`, `VID_2042.mov`; o diálogo da empresa mostra `foto-bloco-b.jpg` e `audio-turno-noite.mp3` (`screens/fixtures/denuncia.ts`). Alinhar o fixture (três anexos com os nomes do conceito) muda a altura de "Provas anexadas" em todos os estados `denuncias-detalhe--*` e pede remedir `PANES`. Enquanto não for feito, a cena 10 não destaca as provas da empresa.

Não usados: `denuncia-canal--nova/vazio`, `denuncia-nova--local`, `--provas`, `--provas-enviando`, `denuncia-data--*`, `denuncia-detalhe--resposta-topo/-meio`, `--andamento-topo`, `--resolvida-conversa`, `denuncias-detalhe--status-aberto`, `--andamento-conversa`, `--andamento-respondida-toast`, `--resolvida-toast`, `--resolvida-conversa`, `canal-publico--*` (desktop).

## Peças do kit

| Papel | Entrada | Status |
| --- | --- | --- |
| Abertura | **K3 `LogoOpen`** (sobre `MarkOpen`, `kit-abre-simbolo`) | a criar; `MarkOpen` candidato |
| Transições | `whipPan` com `direction`/`blur`; `tapIris`, `plusMask` (+ **K5**), `diveIn` (+ **K6**), `gradWipe` (`kit-grad-wipe`), **K8 `lineWipe`** | `whipPan` aprovado; os outros candidatos; K8 a criar |
| Dentro da cena | **K1 `FreeScreen`**, **K7 `SheetOver`**, `ContainerTransform`, `StackPush`, `ScrollSwap`, `StateSwap`, `TypeReveal`, `ToastIn` | K1, K7 a criar; `ContainerTransform` do kit base; resto candidato |
| Peças voando | **K2 `FlyOut`** (com `MotionBlur`) | a criar |
| Ponteiros | **K9 `Finger mode="touch"`**, `Cursor` | K9 a criar; `Cursor` do kit base |
| Texto cinético | `Headline`, `WordRise`, `LineMask` + **K11** (`dx/dy`, `late`, `enter/exit`, `TypeLine`) | base aprovada; K11 a criar |
| Chão | `EffectGround` (`kit-fx-fundo`) + **K10 `GroundTrack`** | candidato; K10 a criar |
| Encerramento | **K4 `MarkClose`** | a criar |

Conferido antes de pedir peça nova: `house-transitions/` (`gradientSweep` é faixa larga reta de 22 f, uma vez por filme: não é a linha fina diagonal; `sheetRise`, `cardHandoff` e `nudgeSlide` desenham sombra ou fundo de quadro inteiro e não servem com cenas transparentes), `gradientes/` (10 `grad*`; `gradPlus` não entra porque o filme já usa `plusMask`), `openers/` e `closers/` (todos terminam ou começam num `Phone`), `screens-motion/` (`PhoneSheet` é rota de folha do iOS com recuo 0,94 e preto atrás, não a folha modal do app; `Phone url` e `DeskDialog` dependem de aparelho/página inteira), `textos-prontos/` (`TituloDestaque` monta palavra por palavra mas só de 84 a 124 px e em posições fixas; `CalloutSeta`, `EyebrowTitulo` ferem as regras deste filme), `motion/` (`Typewriter` é cartão de prompt da IA, não uma linha), `components/remocn/` (nada além das quatro transições aprovadas e das experimentais).

**Não usar:** `Phone`, `Desktop`, `Tablet`, `Phone url`, `PhoneSheet`, `DeskDialog`, `DeviceMorph`, `DeviceToMark`, `ResultHold`, `SettleWide`, `Pop`, `Defocus`, `GlassSheen`, `Confetti`, `Camera` (o `FreeScreen` faz o papel dela).

### Peças novas (entram no kit como `candidato`, com demo e registro, antes das cenas; nesta ordem)

**K1 `FreeScreen`** · Kit · Telas em movimento · `src/kit/screens-motion/free-screen.tsx` · id `kit-tela-solta`
- Tipos: `FreeView = Place & { pane?: Rect }`; `FreeKey = { at: number; dur?: number; view: FreeView }`.
- Props: `id?` (still) ou `children` (em px de tela, para `StateSwap`, `TypeReveal`, `ScrollSwap`, `StackPush`, `ContainerTransform`, `SheetOver`, `ToastIn`); `size?` (padrão `shotSize(id)`; a página pública tem 402×1557); `path: readonly FreeKey[]`; `window?: Rect` (padrão x 40, y 404, 1000×1476); `radius?` (40 px de quadro); `enter?: { kind: 'rise' | 'settle'; at; dur? }`; `exit?: { kind: 'drop' | 'left' | 'right'; at; dur? }`; `overlay?: (place: Place) => ReactNode`.
- Exporta `freeViewAt(frame, path): FreeView` (dedo, cursor, `FlyOut` e `pointOn` usam esse `Place`).
- Desenho: o conteúdo em `translate(ox, oy) scale(k)`; à vista só (retângulo da tela, ou `pane`) ∩ `window`, recortado com cantos `radius` (para `pane`: `PANE_RADIUS`·k); a sombra `SOFT_SHADOW` acompanha esse retângulo visível. Sem moldura, sem borda, sem véu.
- Entre chaves: `EASE.inOut` em `dur` (padrão 22); k interpolado em log; o ponto da tela sob o centro da janela e o `pane` interpolados linearmente. A primeira chave vale desde o f0.
- `enter rise`: sobe de (1920 − window.y) px abaixo, 18 f `EASE.out`, com `MotionBlur` na janela; `settle`: 1,04 + desfoque 6 → 1 em 14 f. `exit drop`: o inverso em 12 f `EASE.in`; `left`/`right`: sai na horizontal em 12 f com desfoque 10.
- Regras: parado nos 8 f de um toque; nunca corta a largura de uma tela de celular; painel de computador sempre um `PANES` inteiro; último frame de um `path` = a vista exata (emenda contínua sem diff).
- Prova na demo: num frame em `full()`, diff 0 contra `<Screen id>` na mesma escala.

**K9 `Finger mode="touch"`** · Kit · Movimento · `src/kit/pointer.tsx` · demo `kit-mov-toque`
- `mode?: 'travel' | 'touch'` (padrão `travel`, nada muda para os outros filmes). Em `touch`: tempos e aparência da seção "Ponteiros"; sem arco de chegada, sem saída deslizando.

**K2 `FlyOut`** · Kit · Movimento · `src/kit/fly-out.tsx` · id `kit-mov-voo`
- Recorta `rect` (px de tela) do still `src` exatamente onde ele está no quadro (`place` = `freeViewAt` no frame de partida) e o faz voar em primeiro plano. É o `Crop` do still real, nada desenhado. O original fica no lugar (é uma cópia): sem contorno, sem feixe, sem desfoque do fundo.
- Props: `src`, `rect`, `place`, `from`, `out?` (16), `peak: { x, y, scale, rotate? }` (centro em px de quadro; `scale` relativo ao tamanho na tela; texto da peça ≥ 34 px no pico; `rotate` ≤ 3°, padrão 0), `hold`, `land: 'back' | 'stay' | { exit: 'left' | 'right' | 'up' | 'down' } | { into: Rect; place: Place }`, `arrive?: { from: Pt; scale: number }` (peça que vem de fora do quadro, sem origem na tela), `creep?: { scale: number; origin?: Pt }` (avanço lento e contínuo enquanto segura, nunca oscila), `radius` (o do elemento).
- Movimento: sai em 16 f (`EASE.out`, 4 % de passagem); volta em 12 f (`EASE.inOut`); sai do quadro em 10 f acelerando; `into`/`arrive` em 24 f `EASE.out`. Sombra cresce com a escala (`0 8px 20px` → `0 40px 80px rgba(34,8,74,.22)`). Desfoque de movimento na direção da velocidade (`MotionBlur`, máx. 10 px).
- "Encaixe": pico com o topo da peça em y 392 + 16 (logo abaixo da faixa de título), centrado em x 540.
- `into`: no frame do pouso a cena troca o still (`StateSwap`) para o estado que já tem a peça: nunca duas cópias à vista.
- Regras: uma peça (ou um par lançado junto) por vez; nunca nos 8 f de um toque; peça que sai do quadro no fim da cena sai na direção da emenda seguinte (lei de direção).

**K7 `SheetOver`** · Kit · Telas em movimento · `src/kit/screens-motion/sheet-over.tsx` · id `kit-tela-folha-app`
- A folha modal do app sobre um still, em px de tela (fica recortada pelo `FreeScreen`). Props: `under: string | ReactNode`, `sheet: string` (still com a folha aberta), `rect: Rect` (`shotRect(sheet, 'folha')`), `from`, `to?`, `after?` (still de baixo a partir de `to`), `scrim?: { color; opacity }` (padrão `rgba(13,12,18)` a 0,55, o fundo real do still `--opcoes`).
- Abre em 18 f `EASE.out`: fundo do app escurece de 0 a 0,55 sobre `under`; o recorte `rect` de `sheet` sobe de fora da tela até o lugar real. Fecha em 14 f `EASE.inOut`.
- Prova: no fim da abertura, diff 0 contra `<Screen id={sheet} />`.

**K11 Textos cinéticos** · Kit · Textos · `src/kit/motion/`
- a) `WordRise`: `dx?` (0), `dy?` (44), `blur?` (8), `per?` (16 f por palavra), `late?: { word: string; at: number }` (uma palavra entra depois, no frame `at`). Cartões usam `dx 14, dy −14, per 8, stagger 5`.
- b) `Headline`, `WordRise`, `LineMask`: `enter?: 'left' | 'right'` e `exit?: 'left' | 'right'` = direção de viagem. Entrada: desloca 120 px no sentido contrário → 0, desfoque 10 → 0, 12 f `EASE.out`. Saída: 0 → 160 px no sentido, desfoque 0 → 10, opacidade → 0, 8 f `EASE.in`. Sem as props, igual a hoje.
- c) `TypeLine` (`type-line.tsx`, id `kit-txt-linha-digitada`): texto digitado sem cartão. Props: `parts: { text; color?; size?; br? }[]`, `from`, `cpf` (1,5), `to?`, `y`, `align` (`center`); DM Sans 500, −0,01em; cursor 3 px `violet500` enquanto digita e mais 6 f.

**K3 `LogoOpen`** · Kit · Aberturas · `src/kit/openers/logo-open.tsx` · id `kit-abre-logo`
- `MarkOpen` ganha `children?: ReactNode` (o que aparece dentro do +, no lugar do `Phone`) sem mudar o padrão.
- `LogoOpen`: props `lines` (2), `accent`, `hold` (56), `children`. f0 composto: `Lockup` (`logos/lockup-violeta.svg`, largura 620, centrado, topo y 640) e a 1ª linha do texto (Space Grotesk 500, 60 px, centrada, y 880). 2ª linha palavra por palavra a partir do f3 (K11a). Texto sai em `hold` (8 f). De `hold`+2 a `hold`+22 o lockup recolhe para o símbolo (`reveal` 1 → 0) e o símbolo vai ao centro (540, 950) crescendo até o retângulo inicial do `MarkOpen` (largura 0,42·1080). `MarkOpen from = hold + 20`, `push 26`: atravessa o + e termina com os `children` no quadro inteiro.
- O símbolo do recolhimento e o do `MarkOpen` são o mesmo arquivo no mesmo retângulo no frame da passagem. O anel do símbolo cobre o quadro por ~10 f (nota do README de Aberturas): aceito, é a marca passando.

**K4 `MarkClose`** · Kit · Encerramentos · `src/kit/closers/mark-close.tsx` · id `kit-fim-marca-fecha`
- O `MarkOpen` ao contrário, sem aparelho. Props: `children`, `from`, `pull?` (26), `lines` (2), `accent`, `lockupW` (620), `lockupTop` (640), `textTop` (880).
- t = frame − from. 0–26: o + fecha sobre os `children` (escala do símbolo do tamanho que cobre o quadro até 1, `EASE.inOut`; os `children` só dentro do +). 26–32: símbolo parado no centro (540, 950). 32–54: símbolo sobe e encolhe até o lugar do lockup (`EASE.morph`; a maior parte da subida nos primeiros 10 f) e o lockup abre (`reveal` 0 → 1 a partir de 38). Texto em duas linhas palavra por palavra a partir de 46 (K11a, stagger 3). Segura.
- Uso em filme de produto só com pedido do usuário (este filme).

**K5 `fill` em `tapIris` e `plusMask`** · Kit · Transições
- As cenas são transparentes (o chão é da raiz); num reveal por máscara a cena antiga apareceria dentro do círculo / do + atrás da nova. `fill?: string` (id de `Ground`, id de fundo salvo `fundo-*` com `drift 0`, ou CSS) desenha esse chão dentro da máscara, sem escala, sob a cena que entra.

**K6 `diveIn`: `depth`, `pointIn`, `through`** · Kit · Transições
- `depth?` (0,5): a cena que sai cresce até 1 + depth; aqui 7 (8×).
- `pointIn?: Pt2`: origem da cena que entra, quando o elemento correspondente não pode ficar no mesmo ponto (padrão = `point`).
- `through?: boolean`: a cena que sai fica opaca até 80 % do trecho e chega a 0,6 no corte; a que entra vai de 0,6 a 1 no primeiro quarto. O elemento enche o quadro e pousa no seguinte, sem passar pelo chão. `cut` (já existe) em 0,5.

**K8 `lineWipe`** · Kit · Transições · `src/kit/house-transitions/line-wipe.tsx` · `TRANSITIONS.lineWipe`, 14 f · id `kit-trans-line-wipe`
- Linha fina (4 px, `violet600` → `iris500`) inclinada 20° cruza o quadro; atrás dela já é a próxima cena. Props: `direction?: 'right' | 'left'` (padrão `right`), `angle?` (20), `ground?`.
- Progresso com `E.sweep`. A cena que sai é recortada (`clip-path` polígono) do lado à frente da linha e a que entra do lado de trás: nunca as duas no mesmo pixel (cenas transparentes). Sem escala, sem desfoque, sem fade.
- Uso: salto de tempo na mesma tela, mesma janela e mesma escala dos dois lados. Sempre da esquerda para a direita neste filme.

**K10 `GroundTrack`** · Kit · Efeitos · `src/kit/effects/ground-track.tsx` · id `kit-fx-fundo-por-ato`
- Props: `steps: { at: number; id: string; fade: number }[]` (`GROUND_STEPS`), `drift?` (0). Desenha o `EffectGround` (ou `Ground`) do passo atual; com `fade` > 0, crossfade linear de `fade` frames centrado em `at`.

Esqueleto sem provisórios (2026-12-11): K1–K11 construídas; emendas 5\|6, 10\|11, 15\|16 em `lineWipe`; `fill`, `depth`, `through`, `pointIn` ativos; raiz em `GroundTrack`. Total 2422 f.

## API das peças (como foram construídas, 2026-12-11)

Tudo exportado de `@/kit`. As cenas codam contra isto; onde difere do texto de "Peças novas", vale isto.

```ts
type FreeSize = { w: number; h: number };
type FreeView = Place & { pane?: Rect };
type FreeKey = { at: number; dur?: number; view: FreeView };
type FreeEnter = { kind: 'rise' | 'settle'; at: number; dur?: number };
type FreeExit = { kind: 'drop' | 'left' | 'right'; at: number; dur?: number };
FreeScreen: { id?: string; children?: ReactNode; size?: FreeSize; path: readonly FreeKey[]; window?: Rect; radius?: number; enter?: FreeEnter; exit?: FreeExit; overlay?: (place: Place) => ReactNode }
freeViewAt(frame, path, window = FREE_WINDOW, size?): FreeView
freeMoving(frame, path): boolean
freeFull(size?, window?): Place; freeWide(top, size?, window?): Place; freePane(pane: Rect, k: number, to: Pt): FreeView

Finger: { T: number; at: Pt; from?: Pt; size?: number; mode?: 'travel' | 'touch' }

type FlyPeak = { x: number; y: number; scale: number; rotate?: number };
type FlyLand = 'back' | 'stay' | { exit: 'left' | 'right' | 'up' | 'down' } | { into: Rect; place: Place };
FlyOut: { src: string; rect: Rect; place: Place; from: number; out?: number; peak?: FlyPeak; hold?: number; land: FlyLand; arrive?: { from: Pt; scale: number }; creep?: { scale: number; origin?: Pt }; radius?: number }
flyOutTimes({ from, out, peak, hold, land, arrive }): { top: number; leave: number; end: number }
flyDock(rect: Rect, place: Place, scale: number, top = 408, x = 540): FlyPeak

SheetOver: { under: string | ReactNode; sheet: string; rect: Rect; from: number; to?: number; after?: string | ReactNode; scrim?: { color: string; opacity: number }; radius?: number }

Headline: { text; accent?; from?; to?; size?; y?; enter?: 'left' | 'right'; exit?: 'left' | 'right'; style? }
WordRise: Headline props + { stagger?; dx?; dy?; blur?; per?; late?: { word: string; at: number } }
LineMask: { lines: readonly string[]; accent?; from?; to?; size?; y?; stagger?; enter?; exit?; style? }
TypeLine: { parts: readonly { text: string; color?: string; size?: number; br?: boolean }[]; from?: number; cpf?: number; to?: number; y: number; align?: 'left' | 'center' | 'right'; size?: number; color?: string }
typeLineEnd(parts, from = 0, cpf = 1.5): number
CardLines: { lines: readonly string[]; accent?; top?; size?; from?; composed?; stagger?; to? }
MARK_CARD = { lockupW: 620, lockupTop: 640, textTop: 880, textSize: 60, leading: 1.2, padX: 56 }

LogoOpen: { lines: readonly [string, string]; accent?: string; hold?: number; push?: number; reach?: number; lockupW?; lockupTop?; textTop?; children: ReactNode }
logoOpenEnd(hold = 56, push = 26): number
MarkClose: { children: ReactNode; from?: number; pull?: number; reach?: number; lines: readonly [string, string]; accent?: string; lockupW?; lockupTop?; textTop?; stagger?: number }
markCloseText(from = 0, pull = 26): number
TrackGround: { id: string; drift?: number }
GroundTrack: { steps: readonly { at: number; id: string; fade: number }[]; drift?: number }
```

Notas de uso:
- **Títulos:** `<Titles id="<cena>" />` de `scenes/shared.tsx` desenha os títulos `WordRise` / `LineMask` / `Headline` da cena a partir de `HEADLINES` (com `late`, `enter`, `exit`). T01 (`Card`) vai nas `lines` do `LogoOpen`; T16 (`EndLine`) nas `lines` do `MarkClose`.
- **`FreeScreen` com `children` e sem `id`:** tamanho padrão 402×874. Painel de computador: `size={{ w: 1440, h: 900 }}` (ou `id` junto, usado só para o tamanho). Página pública: `size` do still (402×1557 / 402×1584).
- **`freeViewAt` em `SUB_WINDOW`:** passar a janela no 3º argumento (a interpolação ancora no centro da janela).
- **`FREE_WINDOW`:** importar de `./shared` (reexporta o do kit).
- **`FlyOut`:** `hold` é duração em frames no pico (com `land: 'stay'`, a duração do avanço); `peak`, `arrive.from`, `creep.origin` em px de quadro; `radius` em px de tela; `creep.scale` é a escala final absoluta; sem `peak`, `arrive` + `into` voa direto em 24 f. Encaixe sob o título: `flyDock(rect, place, scale)`. Nos frames de repouso a cópia não é desenhada (emenda diff 0).
- **`SheetOver`:** `rect={shotRect(sheet, 'folha')}` (o raio vem do alvo); fundo padrão 0,55 (o do still).
- **Toque:** `<Finger mode="touch" T={T} at={pointOn(freeViewAt(T, path), x, y)} size={touchSize(k)} />`.
- **`MarkClose`:** o anel só aparece ~6 f depois de `from`; se o trecho ficar parado, adiantar `from` em ~4 f. **`LogoOpen`:** `children` aparecem dentro do + com fade de `hold`+10 a `hold`+20; o quadro final (f105 com os padrões) são os `children` em quadro inteiro.
- **Chão dentro do +** (cenas 1 e 16): `<TrackGround id={GROUNDS.x} />` como primeiro filho dos `children`.
- **Stills alinhados em 2026-12-11:** rolagem do corpo do diálogo 0 → 257; `conversa`, `bolha`, `resposta` do detalhe do funcionário 58,5 px mais abaixo (as `VIEW` já seguem); `dados` só aparece inteiro nos estados sem rolagem; `badge` só nos estados sem rolagem; `bolhaEmpresa` só nos estados rolados. Centros medidos: DEN-2026-0152 da linha (142,4; 1019,2) e título do diálogo (182,6; 470,9) contra `POINTS` (142; 1018) e (182; 469): a cena ajusta a vista para o centro cair exatamente no ponto fixo.
- **Stills da cena isolada:** `node scripts/stills.mjs <dir> <frames do filme> --comp=denuncia --props='{"only":"<id>"}' --scale=0.5` (uma renderização por vez, o script enfileira).

## Ajustes da revisão (2026-12-11)

Dois revisores (cenas 1–8 e 9–16) conferiram o corte contra este plano, o `STYLE.md` e as refs. O que mudou em relação às tabelas abaixo (onde divergir, vale isto e o `timeline.ts`):

- **Duração 2404 f (80,1 s).** Cena 1: 120 f (`hold` 64, T01 inteiro por mais tempo; `MARK.openFrom/openEnd` 84/113). Cena 2: 76 f. Cena 6: 178 f (estados do gravador em 100/108/116, parar em T=136, voo da linha de áudio 140–170). Cena 16: 220 f (+24 f de cartão final). Os frames de filme das cenas 7 em diante ficam 18 f antes dos das tabelas; `MARKERS` no Studio estão certos.
- **`FlyOut` levanta no lugar.** Peça voada que para longe do original deixa um gêmeo ou uma linha repetida à vista. Regra nova: a cópia sobe no próprio lugar (pico no centro do próprio retângulo, escala 1,04–1,1, avanço lento durante a espera) e cobre o original inteiro. Encaixe sob o título só ficou nas cenas 4 (linha "Enviar como anônima") e 10 (cartão "Anônimo" na largura do painel, escala ≈ 2,49). Cena 5: voa a linha inteira de Gravidade, não só o chip. Cena 8: a peça do protocolo tem corpo (retângulo com respiro, raio 14). Cena 13: o histórico fica no alto (`land: 'stay'`) até o fim e o toast do PDF pousa logo abaixo. Cena 14: o painel "Posição da empresa" levanta no lugar e o `plusMask` nasce dele (`POINTS.posicao`).
- **Vistas:** `VIEW.conversa` `wide(180)`, `VIEW.compositor` `mid(312)` (toques acima de y 1500), `VIEW.publicoAnonima` e `VIEW.enviadaSalve` `wide(392, SUB_WINDOW)`; painel `PANE.conversa` { 264, 471, 598, 402 } com `K_CONV` = `K_DLG` (o título "Conversa com o denunciante" não é mais cortado).
- **Cursor:** `tipAt(p, size)` em `scenes/shared.tsx` põe a ponta da seta no alvo; chega ≥ 4 f antes do clique; some 6 f depois do clique que abre um mergulho.
- **Kit:** `TypeReveal` ganhou `counter` (contador de caracteres ao vivo, cena 13); `LogoOpen` só mostra os `children` dentro do + quando o mergulho começa; `crops.mjs` renderiza no idioma do `meta.locale` da tela (página pública com controles nativos em pt-BR).
- **Segunda revisão (2026-12-11):** todo `FlyOut` das cenas 8, 9, 11, 12 e 13 passou a levantar no lugar (×1,08–1,3) cobrindo o original; `POINTS.protocolo` [0,3807, 0,4123] (o número no lugar); cena 13 fecha com o painel em k 1,71 e topo y 404 (PDF + Histórico inteiros), aviso do PDF em y 857 (a nota "histórico fica no alto" não vale mais); `VIEW.provas` `mid(341)` no fim da cena 7 e começo da 8 (o topo da janela cai entre duas linhas); título que termina no corte seco precisa de `to ≤ frames − 9` (T02 `to` 66). Ficaram para julgar: cena 12, restos do estado vazio ao lado do balão que chega (6 f) e campo crescendo na 1ª tecla (faltam stills intermediários).
- **Para julgar no corte** (não bloqueiam): o número do protocolo na caixa é pequeno no pouso do mergulho 8\|9; texto de painel de computador em 22–27 px; chão pautado atrás de tabelas; anel do símbolo cobrindo o quadro ~6–10 f na abertura e no fecho.

## Movimento v3 (pedido do usuário, 2026-12-11)

O usuário viu o primeiro corte: algumas transições boas, alguns zooms e transições fracos. Auditoria quadro a quadro do render apontou três causas. Onde divergir do resto deste arquivo, vale esta seção e o `timeline.ts`.

**O que estava fraco**
1. `lineWipe` (5\|6, 10\|11, 15\|16): um fio cruzando duas telas quase iguais; lê como piscada.
2. Zoom que afasta até a tela inteira (`full()`, tela com ~620 px de largura e texto ilegível) e volta: cenas 5→6, 8, 12, 14; coluna de status da cena 13 com 500–560 px de largura; caixa de entrada inteira com texto de 11 px.
3. Peça levantada que desliza sozinha para fora nos whips (11\|12, 12\|13) e deixa o original embaixo (gêmeo).

**Regras v3**
- **Tamanho:** tela de celular parada só em `wide` (k 2,49, 1000 px) ou `mid` (k 2,1). `full()` só de passagem (≤ 12 f, sem parar); única exceção, o pouso da abertura da marca (1→2), que já sai empurrando no f0.
- **A câmera viaja, não afasta:** de um ponto a outro da mesma tela, pan vertical em `wide`/`mid` (`EASE.inOut`, 18–24 f). Nunca "afasta até a tela inteira e volta".
- **Computador enche a largura:** borda do painel na borda da janela (1000 px) sempre que a peça em foco couber. Coluna de status (cena 13): k ≥ 2,6 com a câmera seguindo o cursor de campo em campo. Caixa de entrada (cena 9): k ≥ 2,0 na linha; caixa inteira só de passagem (≤ 20 f).
- **Texto de UI em foco ≥ 26 px no canvas** (meta 30+).
- **Gramática das emendas** (uma por tipo de passagem):
  - toque abre a tela seguinte → `tapIris` do ponto tocado (3\|4 e, novo, 15\|16 no botão "Enviar denúncia" da página pública, `POINTS.enviarPublico`);
  - mesma tela, o tempo passa → corte seco idêntico + **`RollSwap`** dentro da tela (5\|6 e 10\|11): o conteúdo rolável sai para cima acelerando e desfocando, corta no meio, o estado seguinte chega de baixo desacelerando; cabeçalho e rodapé do app parados; a janela não se mexe;
  - o objeto leva → `diveIn` (8\|9, 9\|10);
  - troca de lado (colaborador ↔ empresa) → `whipPan` (11\|12, 12\|13);
  - desfecho → `gradWipe` (13\|14); marca → `plusMask` (14\|15), `MarkOpen`/`MarkClose`.
  - `lineWipe` saiu do filme (a peça fica no kit como candidata).
- **Peça levantada antes de emenda:** `FlyOut` volta ao lugar (`land: 'back'`) antes de a emenda começar, ou não levanta. Nunca desliza sozinha.
- Continuam valendo: levantar no lugar cobrindo o original, câmera parada 8 f em volta de cada toque, nenhum quadro parado > 24 f, título que acaba em corte seco com `to ≤ frames − 9`, nada de texto cortado na borda da janela em quadro parado.

**`RollSwap`** · Kit · Telas em movimento · `src/kit/screens-motion/roll-swap.tsx` · `candidato`
- Filho do `FreeScreen` (px de tela). Props: `a`, `b` (stills), `at`, `dur` (14), `travel` (300 px de tela), `blur` (14), `dir` (`up` = rolar para baixo), `clip` (área rolável; fora dela o still fica parado), `surface` (cor de fundo da área rolável do app). Até `at` = still `a` exato; de `at + dur` em diante = still `b` exato.

**Contratos dos cortes secos novos**
- 5\|6: último frame da cena 5 = still `denuncia-nova--local-sem-data` na vista `VIEW.formFim` (em `shared.tsx`; o construtor da 5 ajusta o valor), sem toque nem peça voando nem título. A cena 6 começa nesse mesmo quadro e faz o `RollSwap` para `denuncia-provas-conceito--vazio`.
- 10\|11: último frame da cena 10 = still `denuncias-detalhe--recebida` no lugar em que a cena já termina, sem cursor, peça ou título. A cena 11 começa nesse mesmo quadro e faz o `RollSwap` (clip = corpo do diálogo) direto para o estado em andamento já rolado na conversa; o levantar do selo "Em andamento" sai.

**Depois da 3ª revisão:** 2402 f (80,1 s). `tapIris` ganhou `flat` (sem escala dos dois lados; usado em 15\|16 para a URL não pular) e `edge` (fio violeta na borda do círculo; nas duas íris). Cena 7: o espaço abre antes e as linhas da galeria entram pela direita. Cena 11: balão levanta a ×1,4 (33 px) com 14 f de pausa. Cena 12: chega do whip já com a mensagem da empresa no lugar. Cena 13: coluna em k 3,45 seguindo o cursor, aviso do PDF parado 24 f, 246 f. `crops.mjs` lê o idioma do `meta` da tela (o manifesto do CI não traz `locale`). Ficam para julgar no corte: encaixes sob o título das cenas 4 e 10 (cópia grande com o original à vista, da ref Clippulse), texto do diálogo da cena 10 em 18–23 px, campo digitado da cena 11 em 23 px, bordas da janela cortando colunas na caixa (cena 9).

**Por cena:** 2 empurra desde o f0 · 5 termina em `VIEW.formFim` (sem `full()`) · 6 começa pelo `RollSwap`, folha "Anexar" em `mid`/`wide` · 8 detalhe em `wide(0…)` depois do envio (aviso + protocolo legíveis), `POINTS.protocolo` novo · 9 linha em k ≥ 2,0 · 10 fim limpo · 11 começa pelo `RollSwap`, balão volta ao lugar antes do whip · 12 sem `full()`, balão volta ao lugar antes do whip · 13 coluna k ≥ 2,6 seguindo o cursor · 14 começa em `wide`, não em `full()` · 15 toque em "Enviar denúncia" e `tapIris` · 16 abre sob o `tapIris`.

## Textos v2 (revisão do usuário, 2026-12-11)

Revisados pelo usuário após o primeiro corte: sem "você" (terceira pessoa, colaborador) e sem "RH" (é o painel da empresa). Estão em `timeline.ts` (`HEADLINES`). Uma linha cada (T01 e T16 em duas). Frames locais da cena.

| Slot | Cena | Tratamento | Frames | Título | Locução |
| --- | --- | --- | --- | --- | --- |
| T01 | 1 | cartão sob o logo; 1ª linha composta no f0, 2ª palavra por palavra | 0–56 | Denunciar é difícil / quando **o nome** vai junto. | Contar o que viu no trabalho já é difícil. Fica pior quando o colaborador tem medo de ser identificado. |
| T02 | 2 | `WordRise` | 4–66 | Sem precisar **se expor**. | Na Viva Mais, o canal de denúncias fica no app que o colaborador já usa. |
| T03 | 3 | `Headline` + encaixe das orientações | 6–92 | As regras são **da empresa**. | Ele abre com as orientações que a empresa escreveu. |
| T04 | 4 | `Headline` + encaixe da linha "Enviar como anônima" | 22–134 | Ninguém sabe **quem foi**. | A denúncia já começa anônima: a empresa não recebe o nome de quem enviou. |
| T05 | 5 | `Headline` + chip "Alta" voando | 4–172 | Quem viu define a **gravidade**. | Quem, onde e quando são opcionais. O colaborador conta só o que quiser. |
| T06 | 6 | `WordRise`, "Gravou." entra no f92, quando a gravação começa (`late`) | 14–182 | Aconteceu de novo? **Gravou.** | Dá pra gravar um áudio ali mesmo… |
| T07 | 7 | `Headline` | 4–132 | Ou anexou o que **já tinha**. | …ou anexar a foto e o vídeo que já estão na galeria. |
| T08 | 8 | `Headline` | 50–126 | Um protocolo. **Nenhum nome**. | Ao enviar, sai um protocolo. É com ele que o colaborador acompanha o caso. |
| T09a | 9 | `LineMask` (ato empresa) | 22–62 | Agora, no **painel da empresa**. | — |
| T09b | 9 | `Headline` + contador "Urgentes" voando | 74–136 | O **urgente** aparece primeiro. | No painel da empresa, cada denúncia chega com tipo e gravidade, e as urgentes ficam em destaque. |
| T10 | 10 | `Headline` + encaixe do bloco "Anônimo" | 22–114 | Chega o relato, **não o nome**. | O relato e as provas chegam inteiros. Quem enviou, não. |
| T11 | 11 | `Headline`, sai para a direita (`exit`) | 14–186 | A empresa pergunta **às cegas**. | Se faltar alguma coisa, a empresa pergunta ali mesmo. |
| T12 | 12 | `Headline`, entra viajando para a direita, sai para a esquerda | 14–172 | A resposta chega **no app**. | O colaborador recebe a resposta no app, e a conversa continua de onde parou. |
| T13 | 13 | `Headline`, entra viajando para a esquerda | 14–178 | Cada decisão, **por escrito**. | Ao concluir, a empresa registra o que foi feito, e o caso vira um relatório em PDF. |
| T14 | 14 | `Headline` | 24–88 | O colaborador vê **o desfecho**. | E quem denunciou vê como terminou. |
| T15 | 15 | `LineMask` (ato link público) + URL digitada | 26–150 | Sem login, **só com o link**. | Quem não tem o app usa o link público do canal, sempre anônimo. |
| T16 | 16 | frase final sob o lockup, palavra por palavra | 122–fim | Pra que falar não custe / **nada** a quem fala. | Canal de denúncias Viva Mais. Pra que falar não custe nada a quem fala. |

Em 64 px a faixa comporta ~26 caracteres; T09b e T10 (27) caem para ~62 px pelo ajuste do `Headline`.

## Regras deste filme

- **Sem aparelho, nunca.** Nenhuma moldura de celular, notebook, navegador ou barra de endereço, em nenhum frame.
- **Cenas transparentes:** `BrandFonts` e o chão uma vez na raiz; as cenas usam `Stage`. Transições da casa com `ground: 'transparent'`; `tapIris` e `plusMask` com `fill` (K5).
- **Emenda contínua (`splice`):** último frame da cena N = primeiro da N+1 (diff 0): mesmo still, mesma vista, sem ponteiro, sem `FlyOut` no ar, sem toast em movimento, faixa de título vazia.
- **`lineWipe` (salto de tempo):** mesma tela, mesma janela, mesma escala dos dois lados; só o estado muda (em 5\|6 também a rolagem do formulário). Sempre da esquerda para a direita.
- **Mergulho (`diveIn`):** `point` é o centro do elemento em que se mergulha (lado A); `pointIn` o do elemento correspondente no lado B. As cenas se ajustam aos pontos fixos, não o contrário.
- **Pontos fixos** (`POINTS` em `timeline.ts`, normalizados; em px de quadro): `tap` (288, 1101) = centro do pill "Nova denúncia" em `wide(105)`; `protocolo` (357, 1018) = número DEN-2026-0152 na peça voada (peça de 948 px de largura centrada em (540, 1050)); `linha` (142, 1018) = texto DEN-2026-0152 da 1ª linha em `DESK.linhaEsq`; `gerenciar` (936, 1002) = centro do botão em `DESK.linhaDir`; `dialogo` (182, 469) = título DEN-2026-0152 em `DESK.dialogo`; `centro` (540, 960).
- **Lei de direção:** funcionário à esquerda, empresa à direita. Indo para a empresa o conteúdo sai pela esquerda (`whipPan` `left`); voltando ao funcionário, pela direita (`right`, e o `gradWipe` de 13\|14 também `right`). `blur 10`. `FlyOut` que sai do quadro e título com `exit` vão para o mesmo lado da emenda. Avanço no tempo (`lineWipe`): esquerda → direita.
- **Toques:** T = frame do resultado; indicador em T−14, aperta em T−8, some até T+6; cursor chega ≥ 4 f antes de T. Câmera, rolagem, `FlyOut` e títulos parados em [T−8, T].
- **Títulos:** um por vez. `splice`: `to ≤ frames − 8`, `from ≥ 4`; com transição de T frames: `to ≤ frames − T − 8`, `from ≥ T`. Nos whips o título sai antes da janela, na direção do whip, e o seguinte entra depois dela, na mesma direção (K11b): nunca dois no quadro.
- **Movimento que trabalha:** em nenhum trecho de mais de 24 f a cena fica sem câmera, toque, digitação, rolagem, peça voando ou texto entrando. Nada oscila, nada pulsa, nada gira sozinho; o chão é congelado.
- **Sem `Pop`, sem `Defocus`, sem contorno tracejado, sem seta.** Destaque é `FlyOut` ou câmera.
- **Cores:** nenhum verde nosso; o verde que existe é o do app dentro dos stills (pill "Resolvida", toasts) e fica. Violeta cheio só nos ≤ 12 f do `gradWipe`.

## Cenas

Frames locais; entre parênteses, frames do filme. Soma das cenas 2608 − transições 186 = **2422** (cena 16 com +24 f de cartão final, pedido da revisão). Um arquivo por cena em `scenes/`; constantes de vista em `scenes/shared.tsx` (`full()`, `wide(topo)`, `mid(topo)`, `VIEW`, `DESK`, `PANE`). VO = locução da tabela de textos.

| # | arquivo (reuso da v1) | Modo · chão | Frames | Texto | O que acontece | Saída |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `01-abertura` (novo) | Cartão → mergulho · halo-claro | 0–112 (0–112) | T01 0–56 | `LogoOpen` (K3). f0: lockup + "Denunciar é difícil"; "quando o seu nome vai junto." palavra por palavra 3–36. Texto sai 56–64. Lockup recolhe ao símbolo e vai ao centro 58–78. `MarkOpen` 76 (rampa 79–105) atravessa o +; dentro dele: chão `fundo-nevoa-lilas` + `FreeScreen` `denuncia-perfil--default` em `full()`. Parado 105–112. | `splice` |
| 2 | `02-perfil` (lógica de `v1/01-perfil`) | Tela solta · névoa | 0–84 (112–196) | T02 4–68 | `full()` 0–6. Push-in 2D 6–28 até `VIEW.perfil` (`wide(40)`, cartão "Empresa"). Toque T=44 em "Canal de denúncias" (alvo `canal`). `ContainerTransform` 44–66 → `denuncia-canal--default` (a linha cresce até a tela, câmera parada). Parado 66–84 na capa violeta. | `splice` |
| 3 | `03-canal` (novo) | Tela solta · névoa | 0–130 (196–326) | T03 6–92 | `denuncia-canal--default` em `wide(40)`; câmera 4–24 até `VIEW.canal` (`wide(105)`: título, orientações, pill). `FlyOut` `orientacoes` 30–46, encaixe sob o título (escala 1,06), segura 46–66, volta 66–78. Toque T=108 em "Nova denúncia" (alvo `nova`, indicador desde 94). | `tapIris` 22 em `POINTS.tap` (304–326) |
| 4 | `04-anonima` (lógica de `v1/03-anonima`) | Tela solta · névoa | 0–144 (304–448) | T04 22–134 | `denuncia-nova--inicio` em `VIEW.nova` (`wide(60)`). `FlyOut` da linha `anonima` 28–44, encaixe sob o título (escala 1,08), segura 44–66, volta 66–78. Toque T=94 no Título; `TypeReveal` "Encarregado grita com a equipe à noite" 98–134 (1,05 cpf) → `--titulo`. | `splice` |
| 5 | `05-tipo-local` (lógica de `v1/04-tipo-local`) | Tela solta · névoa | 0–194 (448–642) | T05 4–172 | `--titulo` em `wide(60)`; câmera 6–26 até `VIEW.chips` (`wide(426)`). Toque T=42 "Assédio" → `--tipo`. Toque T=62 "Alta" → `--preenchida`; `FlyOut` do chip `alta` 62–78, encaixe (escala 2,6), segura 78–94, volta 94–106. Pull-out 108–128 até `full()` com `ScrollSwap` 0 → 620 em 112–136 (`--preenchida` → `--local-vazio`, clip `corpo`). Toque T=152 em Local; `TypeReveal` "Canteiro · Bloco B" 156–178 → `--local-sem-data`. | `lineWipe` 14 (628–642) |
| 6 | `06-gravar` (novo, `conceito`) | Tela solta · névoa | 0–196 (628–824) | T06 14–182 ("Grave." em 92) | `denuncia-provas-conceito--vazio` em `full()`. Toque T=36 em `anexar`; `SheetOver` abre 36–54 (`opcoes`); câmera 38–58 até `VIEW.folha` (`mid(335)`). Toque T=78 em `opcaoAudio`; folha desce 78–92 sobre `--gravando`; push-in 80–100 até `VIEW.gravador` (`wide(440)`, barra do gravador). Ao vivo: `--gravando` até 105, `-2` 105, `-3` 118, `-4` 131. Toque T=154 em `parar` → `--gravado`. `FlyOut` `linhaAudio` 158–172, encaixe (1,06), segura 172–180, volta 180–190. | `splice` |
| 7 | `07-galeria` (novo, `conceito`) | Tela solta · névoa | 0–144 (824–968) | T07 4–132 | `--gravado` em `wide(440)`. Toque T=20 em `anexar`; `SheetOver` 20–38; câmera 22–42 até `mid(335)`. Toque T=60 em `opcaoGaleria`; folha desce 60–74; câmera 62–82 de volta a `wide(440)`. Par `linhaImagem` + `linhaVideo` (recortes de `--provas-completo`) chega de baixo do quadro em escala 1,5 (`FlyOut arrive` + `into`) 84–108; no pouso (108) `StateSwap` → `--provas-completo`. Câmera 114–134 até `mid(335)` (Provas + botão). | `splice` |
| 8 | `08-enviar` (de `v1/05-provas` + `06-protocolo`) | Tela solta · névoa | 0–156 (968–1124) | T08 50–126 | `--provas-completo` em `mid(335)`. Toque T=20 "Enviar denúncia" → `--provas-completo-enviando`. `StackPush` 30–48 → `denuncia-detalhe--recebida`, com pull-out 30–50 até `full()`. `ToastIn` (`--recebida-toast`) 44–54, sai 96–104. `FlyOut` da linha `protocolo` 70–86 até o centro (540, 1050), escala 1,55, `land: 'stay'`, avanço lento até 1,62 com origem em `POINTS.protocolo`. | `diveIn` 22 em `POINTS.protocolo`, 8× (1102–1124) |
| 9 | `09-caixa` (novo) | Painel solto · pauta | 0–170 (1102–1272) | T09a 22–62; T09b 74–136 | `denuncias-inbox--default`, `pane` `caixa`, `DESK.linhaEsq` (k 1,6; DEN-2026-0152 em `POINTS.linha`). Câmera 26–50 pela linha até `DESK.linhaMeio` ("Anônimo", "Assédio", "Alta", "Recebida" e o contador "Urgentes" à vista). `FlyOut` `urgentes` 76–92 até (540, 520), escala 1,6, segura 92–106, volta 106–118. Câmera 120–140 até `DESK.linhaDir`. Cursor aparece 124, clique T=148 em `gerenciar`. | `diveIn` 22 em `POINTS.gerenciar`, 8× (1250–1272) |
| 10 | `10-identidade` (novo) | Painel solto · pauta | 0–140 (1250–1390) | T10 22–114 | `denuncias-detalhe--recebida`, `pane` `colunaEsq`, `DESK.dialogo` (k 1,672; título em `POINTS.dialogo`). `FlyOut` `dados` (o relato) 30–44 até (540, 1010), escala 1,04, segura 44–56, volta 56–68. `FlyOut` `denunciante` ("Anônimo · Identidade protegida pelo canal") 70–86, encaixe sob o título, segura 86–112, volta 112–124. | `lineWipe` 14 (1376–1390) |
| 11 | `11-conversa` (de `v1/09-conversa`) | Painel solto · pauta | 0–210 (1376–1586) | T11 14–186, sai à direita | `--andamento-novo`, mesma vista. `FlyOut` `badge` ("Em andamento") 18–32, encaixe (escala 3), segura 32–46, volta 46–58. `ScrollSwap` do corpo 0 → 257 em 60–84 (→ `--andamento-novo-conversa`). Câmera 86–106 até o `pane` `conversa` (k 1,742, centro em (540, 900)). Cursor aparece 96; clique T=118 em `mensagem`; `TypeReveal` 122–158 (2,1 cpf, texto e retângulo de `v1/09`) → `--andamento-novo-digitada`. Clique T=170 em `enviarMsg` → `--andamento-respondida-conversa`. `FlyOut` `bolhaEmpresa` 172–186 até (540, 760), escala 1,15, sai pela direita 188–196. | `whipPan` `right` (1572–1586) |
| 12 | `12-resposta` (de `v1/10-resposta`) | Tela solta · névoa | 0–196 (1572–1768) | T12 14–172, entra para a direita, sai à esquerda | `denuncia-detalhe--recebida-conversa` em `VIEW.conversa` (`wide(208.5)`). O balão da empresa (recorte `bolha` de `--resposta`) entra pela esquerda no f6 em escala 1,2 e pousa no lugar no f30 (`FlyOut arrive` + `into`); no pouso `StateSwap` → `--resposta`. Câmera 50–72 até `VIEW.compositor` (`wide(281)`: balão da empresa inteiro + compositor). Toque T=88 no campo; `TypeReveal` "Aconteceu de novo ontem, no fim do turno." 92–114 → `--resposta-digitada`. Toque T=132 "Enviar" → `--andamento`. Pull-out 134–154 até `full()`; `ToastIn` "Mensagem enviada." 138–148, sai 166–174. `FlyOut` do balão "Você" (alvo `resposta`) 156–170 até (540, 820), escala 1,5, sai pela esquerda 174–182. | `whipPan` `left` (1754–1768) |
| 13 | `13-posicionamento` (de `v1/11-posicionamento`) | Painel solto · pauta | 0–212 (1754–1966) | T13 14–178, entra para a esquerda | `denuncias-detalhe--andamento`, `pane` `coluna` inteira (k 1,94, centrada na janela, sem viagem). Cursor aparece 16. Cliques: T=30 `seletor` → `--andamento-status`; T=48 `opcaoResolvida` → `--andamento-resolvida`; T=62 `texto`; `TypeReveal` do posicionamento 66–114 (2,8 cpf, texto e linhas de `v1/11`) → `--andamento-resolvida-digitada`; T=128 `atualizar` → `--resolvida`. `FlyOut` `historico` 132–146 até (540, 1000), escala 1,3, segura 146–152, volta 152–162. Clique T=172 em `pdf`. O toast "Relatório PDF gerado." (recorte `toast` de `--resolvida-pdf-toast`) chega de baixo à direita 174–186 até (540, 1380), escala 1,1, e fica. | `gradWipe` `right` 24 (1942–1966) |
| 14 | `14-resolvida` (de `v1/12-resolvida`) | Tela solta · névoa | 0–124 (1942–2066) | T14 24–88 | `denuncia-detalhe--resolvida` em `full()`. Push-in 28–50 até `VIEW.posicao` (`wide(110)`: pills, título, protocolo, "Posição da empresa" inteira). `FlyOut` `posicao` 54–70 no próprio lugar (centro (540, 1123), cobre o original inteiro), escala 1,05, `land: 'stay'`, avanço lento até 1,1. | `plusMask` 26 em `POINTS.posicao`, `fill` símbolo-suave (2040–2066) |
| 15 | `15-link-publico` (de `v1/13-link-publico`) | Cartão de ato → página solta · símbolo-suave | 0–176 (2040–2216) | T15 26–150 | O + abre sobre o chão novo. `TypeLine` 20–52 em y 396: `app.vivamais.ai/` (40 px, `ink600`), quebra, `canal-denuncias/horizonte-etica` (56 px, `violet600`); fica até a cena 16. `FreeScreen` `canal-publico-movel--form` em `SUB_WINDOW`, `enter rise` 46–64, `VIEW.publicoTopo`. Câmera 70–94 até `VIEW.publicoAnonima`. `FlyOut` `anonima` ("Denúncia anônima") 98–112 até (540, 940), escala 1,06, segura 112–126, volta 126–138. Câmera 140–160 pelo formulário até `VIEW.publicoFim` (botão "Enviar denúncia"). | `lineWipe` 14 (2202–2216) |
| 16 | `16-fim` (parte de `v1/14-fim`) | Página solta → cartão · símbolo-suave → halo-claro | 0–220 (2202–2422) | T16 122–fim | `canal-publico-movel--enviada` em `VIEW.enviadaTopo`, URL no mesmo lugar. Câmera 14–34 até `VIEW.enviadaSalve`. `FlyOut` `salve` ("Salve seu link de acompanhamento") 36–50 até (540, 900), escala 1,04, segura 50–60, volta 60–70. URL sai 68–76. `MarkClose` (K4) em 76: + fecha sobre a página 76–102, símbolo parado 102–108, sobe e o lockup abre 108–130, T16 palavra por palavra 122–154, segura até 220. | fim |

Arquivos da v1 sem reuso: `v1/02-canal`, `v1/07-caixa`, `v1/08-identidade`.

## Emendas

| Emenda | Filme | Tipo | Ponto / direção | Lado A | Lado B | Checagem |
| --- | --- | --- | --- | --- | --- | --- |
| 1 \| 2 | 112 | `splice` | — | perfil em `full()` (fim do mergulho pelo +) | idem | diff 0 |
| 2 \| 3 | 196 | `splice` | — | canal em `wide(40)` | idem | diff 0 |
| 3 \| 4 | 304–326 | `tapIris` 22 | `POINTS.tap` (288, 1101), `fill` névoa | canal, indicador no pill no frame do toque | nova denúncia em `wide(60)` | o círculo nasce no pill tocado; nada da cena antiga dentro do círculo |
| 4 \| 5 | 448 | `splice` | — | `--titulo` em `wide(60)` | idem | diff 0 |
| 5 \| 6 | 628–642 | `lineWipe` 14 (provisório `focusPull` 14) | esquerda → direita, 20° | `--local-sem-data` em `full()` | `--vazio` em `full()` | mesma tela, janela e escala; atrás da linha o formulário já está rolado até Provas (620 → 1040) |
| 6 \| 7 | 824 | `splice` | — | `--gravado` em `wide(440)` | idem | diff 0 |
| 7 \| 8 | 968 | `splice` | — | `--provas-completo` em `mid(335)` | idem | diff 0 |
| 8 \| 9 | 1102–1124 | `diveIn` 22, `depth` 7, `through` | `point` `POINTS.protocolo` (357, 1018); `pointIn` `POINTS.linha` (142, 1018) | peça do protocolo no alto, tela atrás | caixa com a linha da DEN-2026-0152 na mesma altura | mergulha no número e sai no mesmo número; chão névoa → pauta em 8 f no corte (1113) |
| 9 \| 10 | 1250–1272 | `diveIn` 22, `depth` 7, `through` | `point` `POINTS.gerenciar` (936, 1002); `pointIn` `POINTS.dialogo` (182, 469) | caixa, cursor clicou em "Gerenciar" | diálogo, título DEN-2026-0152 | o botão branco enche o quadro e pousa no diálogo branco |
| 10 \| 11 | 1376–1390 | `lineWipe` 14 (provisório `focusPull` 14) | esquerda → direita | `--recebida`, `colunaEsq` | `--andamento-novo`, mesma vista | só o pill de status muda atrás da linha |
| 11 \| 12 | 1572–1586 | `whipPan` 14 | `right`, `blur 10` | conversa da empresa; balão já saiu pela direita, título saiu pela direita | conversa do funcionário vazia; balão entra pela esquerda no f6 | empresa → funcionário; chão pauta → névoa em 6 f no meio (1579); nenhum título dentro da janela |
| 12 \| 13 | 1754–1768 | `whipPan` 14 | `left`, `blur 10` | tela inteira; balão "Você" e título já saíram pela esquerda | coluna de status | funcionário → empresa; chão névoa → pauta (1761) |
| 13 \| 14 | 1942–1966 | `gradWipe` 24 (única vez) | `right` | coluna com o PDF e o toast | denúncia resolvida em `full()` | empresa → funcionário; corte e troca de chão (1954) sob o gradiente; cobertura total ≤ 12 f |
| 14 \| 15 | 2040–2066 | `plusMask` 26 (assinatura, única) | `POINTS.posicao` (540, 1123), `fill` símbolo-suave | painel "Posição da empresa" no alto, no centro | chão novo, URL começando a digitar | o + nasce do painel voado; app → link público |
| 15 \| 16 | 2202–2216 | `lineWipe` 14 (provisório `focusPull` 14) | esquerda → direita | formulário em `SUB_WINDOW`, URL parada | `--enviada` no topo, mesma janela, URL no mesmo pixel | salto: preencher e enviar; URL idêntica dos dois lados |

## Decisões (valem desde a v1 e o plano v2)

- Resposta do funcionário: "Aconteceu de novo ontem, no fim do turno.".
- URL pública: `app.vivamais.ai/canal-denuncias/horizonte-etica` (real; agora como texto digitado).
- Protocolos: DEN-2026-0152 (app e painel) e DEN-2026-0153 (página pública).
- O verde do app fica dentro dos stills; nenhum verde nosso.
- Sem teclado do iOS (digitação por `TypeReveal`).
- Lei de direção: funcionário à esquerda, empresa à direita.
- Provas `conceito` (gravar áudio ao vivo, galeria pelo resultado; o seletor de fotos e a câmera do sistema não aparecem).
- Abre e fecha com cartão e logo (pedido do usuário; vale sobre "filme de produto sem logo" só neste vídeo).
- Sem `Pop` / `Defocus`.
- 2026-12-11: nenhum aparelho; textos T01–T16 aprovados; duração no teto de 80 s.

## Perguntas em aberto e riscos

1. **Nomes das provas:** decidido alinhar (orquestrador, 2026-12-11). Os fixtures passam a ter os três anexos do conceito (`audio-26-11.m4a`, `IMG_2041.jpg`, `VID_2042.mov`) no detalhe do funcionário e no diálogo da empresa; `PANES` e alvos remedidos (adição 4).
2. **11 peças de kit novas ou estendidas** (K1–K11), todas `candidato`: o corte depende de K1, K2, K7 e K9 antes de qualquer cena; K3/K4 só travam as cenas 1 e 16; K5, K6, K8, K10 e K11 têm provisório.
3. **`hml` novo a caminho:** recarimbar os stills antes de construir; se algum estado `denuncia*` mudar de layout, as vistas (`VIEW`) e os pontos fixos precisam de conferência.
4. **Zona segura de Reels:** a tela solta vai até y 1880; alvos e picos ficam acima de 1500, mas a parte de baixo da tela pode ser coberta pela interface do Reels.
5. **Chãos por ato** (quatro fundos claros) e **`gradWipe`** (violeta cheio por ≤ 12 f) são escolhas novas: julgar no corte.
6. **`MarkOpen` / `MarkClose`:** o anel do símbolo cobre o quadro por ~10 f na abertura e no fecho.
7. **Cena 12** troca a rolagem 0 → 900 da v1 pelo balão chegando na conversa (continuidade com a cena 11); a tela inteira aparece no pull-out de 134–154.
8. **Duração 79,9 s**, no teto. Para descer ~5 s: cena 10 sem o voo do relato (−30 f), cena 9 sem o contador "Urgentes" (−40 f), cena 7 sem a volta da câmera (−20 f), cena 16 segurando menos (−30 f), cena 13 sem o voo do histórico (−30 f).

## Imagens para o usuário gerar

Nenhuma. Logo sempre de `brand/logos`; chãos de `brand/effects.json`.

## Fora da v1 (ideias para depois)

1. Tela de comprovante depois do envio: protocolo grande, "salve seu protocolo", próximos passos.
2. "Acompanhar com protocolo" na página pública (a API existe, a UI não).
3. QR code e cartaz para imprimir com o link público (canteiro, refeitório).
4. Painel do canal de verdade: tendência por categoria, SLA/prazo por denúncia, tempo médio de resposta.
5. Triagem por IA: categoria e gravidade sugeridas, nomes ocultados antes de o RH ler.
6. Responsável pela apuração e notas internas.
7. Página pública refeita na UI nova.
