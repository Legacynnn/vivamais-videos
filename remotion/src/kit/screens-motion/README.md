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

Portão do `ScrollSwap` (rode antes de usar; sai com código 1 se falhar):

```
node src/kit/screens-motion/scroll-gate.mjs denuncia-detalhe--resposta-topo@0 denuncia-detalhe--resposta-meio@450 denuncia-detalhe--resposta@900 --clip 0,111,402,674 --search 8
```

Compara pixel a pixel a sobreposição de cada par de paradas dentro do clip, mede o chrome fora do clip e, com `--search`, procura o deslocamento real (útil quando a rolagem do still foi limitada pelo fim da página).
