# Kit · Telas em movimento

Peças que animam telas reais (`Screen` stills de `public/shots` e `public/kit/desk`) sem desenhar UI. Trabalham em px de tela (402×874 celular, 1440×900 desktop) dentro de `Phone` / `Desktop`; para dedo e cursor use `pointOn(place, x, y)` (com barra de endereço, `urlPlace(place)`). Importe de `@/kit`. Registry em `registry.ts`, todas `candidato`.

| Componente | Uso | Não use | Frames |
| --- | --- | --- | --- |
| `TypeReveal` | campo digitado: still vazio até `from`, depois o still preenchido revelado glifo a glifo (measureText na fonte do campo), cursor 2 px `primary`, último frame = still preenchido. `rect` = caixa do valor (topo da 1ª linha); várias linhas com `lineHeight` (quebra automática ou `lines`) | `TypeField` desenhado; still preenchido de outro estado | `typeRevealFrames(text, cpf)` + 4 do cursor |
| `ScrollSwap` | rolagem real costurando stills do mesmo estado em rolagens diferentes dentro de `clip` (área rolável); chrome parado | salto entre paradas ≥ altura do clip; stills de estados diferentes | `dur`, `EASE.inOut` |
| `PhoneSheet` | rota de folha do iOS: fundo recua 0,94 preso no topo, cantos 12, preto atrás, sem véu; folha sobe 18 f e desce 14 f; `after` troca o fundo no início da descida; `footer` prende os botões do still no fundo da folha (`sheetY` mapeia alvos) | folha de sistema que não está na biblioteca | 18 / 14 |
| `DeskDialog` | página → mesma página com diálogo: fundo real entra por opacidade, painel (`PANES.<id>.dialogo`) 0,97 → 1; `to` fecha | dois stills de páginas diferentes | 12 |
| `ToastIn` | recorte do toast real de um still `*-toast` sobre o mesmo estado sem toast; celular desce do topo, web sobe no canto de baixo à direita; dois web empilham (anterior recua 0,95, passe `rect` da frente e `stackTop`) | `Toast` desenhado; toast sobre outra tela | 10 entra / 8 sai |
| `StackPush` | push da pilha do iOS (`slide_from_right`, também `router.replace`): nova entra da direita em 18 f `EASE.out` com sombra fina na borda, antiga anda −30%; `back` volta; `top` só se os dois stills tiverem a mesma faixa | `PageSwap` saindo de capa colorida (mostra frames vazios); véu ou fade | 18 |
| `DeskSwap` / `DeskSwapSeries` | troca de página no computador: menu `left` e barra `top` ficam parados e viram os do still `to` em `at`; conteúdo antigo sai em 6 f, 2 f de superfície, novo entra em 8 f; `Series` encadeia cliques | páginas de outro usuário (casca diferente de verdade); diálogo (`DeskDialog`) | 16 |
| `StateSwap` | troca instantânea no frame T do toque (`a`/`b`/`at` ou `steps`) | mudanças que o app anima | 0 |
| `Phone url` | barra de endereço de 44 px (chrome do `Desktop`), página desce 44 px | apps nativos | 0 |
| `FreeScreen` | tela solta sem aparelho: still (`id`) ou `children` em px de tela dentro de uma janela do quadro (padrão x 40, y 404, 1000×1476), cantos 40, sombra suave; `path` é a câmera 2D (escala em log, último frame = vista exata), `pane` mostra um `PANES` inteiro de um still de computador; `freeViewAt(frame, path, window)` dá o `Place` para dedo, cursor e `FlyOut`; `freeFull()`, `freeWide(topo)`, `freePane()` montam vistas; `enter` `rise`/`settle`, `exit` `drop`/`left`/`right` | cortar a largura de uma tela de celular; meio painel; câmera andando nos 8 f de um toque | 22 por chave; 18 sobe, 12 sai |
| `SheetOver` | folha modal do app (`BrandSheet`) em px de tela, dentro do `FreeScreen`: véu `ink.950` a 0,55 sobre `under`, recorte `rect` (`shotRect(sheet, 'folha')`) sobe de fora da tela; aberta = still `sheet` inteiro; `to` fecha, `after` troca a tela de baixo | rota de folha do iOS (`PhoneSheet`); `under` de outro estado que o fundo do still `sheet` | 18 / 14 |
| `RollSwap` | salto de tempo dentro da tela: o conteúdo rolável de `a` (dentro de `clip`, `shotRect(id, 'corpo')`) sai para cima acelerando e desfocando, corte seco no meio, `b` chega de baixo desacelerando; chrome fora do `clip` parado; `surface` = cor de fundo da área rolável, `dir` `up`/`down` | stills do mesmo estado em rolagens diferentes (use `ScrollSwap`) | 14 |
| `Finger mode="touch"` (`pointer.tsx`) | indicador de toque sem mão: círculo violeta 500 a 55% com anel branco no alvo, T−14 aparece, T−8 aperta com ondulação, T solta, some até T+6 | viagem até o alvo (use o `Finger` padrão); painéis de computador (`Cursor`) | 20 |
| `FlyOut` (`fly-out.tsx`) | recorte real de um still que sai do lugar exato no quadro e voa em primeiro plano (cópia; o original fica): `peak`, `hold`, `land` `back` / `stay` / `{ exit }` / `{ into, place }`, `arrive` para peça que vem de fora, `creep` avanço lento, sombra que cresce, rastro ≤ 10 px; `flyDock` encaixa sob o título; `flyOutTimes` dá os frames | contorno, feixe ou desfoque do fundo (`Pop`); duas peças soltas ao mesmo tempo; durante um toque | 16 sai, 12 volta, 10 deixa o quadro, 24 pousa |

Portão do `ScrollSwap` (rode antes de usar; sai com código 1 se falhar):

```
node src/kit/screens-motion/scroll-gate.mjs denuncia-detalhe--resposta-topo@0 denuncia-detalhe--resposta-meio@450 denuncia-detalhe--resposta@900 --clip 0,111,402,674 --search 8
```

Compara pixel a pixel a sobreposição de cada par de paradas dentro do clip, mede o chrome fora do clip e, com `--search`, procura o deslocamento real (útil quando a rolagem do still foi limitada pelo fim da página).
