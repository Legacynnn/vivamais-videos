# Transições de gradiente

Dez transições em que um gradiente da marca (violeta fundo, violeta, iris, azure, lilás, com grão) cobre o quadro só em volta do corte: no máximo 12 frames de cobertura total, o corte acontece sob o gradiente. É uma exceção deliberada à regra "violeta nunca preenche a tela"; peça só quando o pedido for gradiente. Sem verde, sem spark, sem neon.

Cada uma existe em duas formas.

1. Apresentação para `SceneSeries`: `<SceneSeries transition="gradWipe" options={{ direction: 'left' }} scenes={...} />`. Os frames da casa estão em `TRANSITIONS` (ids `grad...`). A cena que sai fica até o pico e a que entra aparece no pico, sempre sob o gradiente.
2. Arquivo para soltar sobre qualquer edição: entrada `kit-grad-<nome>` (`alpha: true`, 9:16, 16:9 e 4:5). Com `transparent` falso mostra a demonstração (duas telas reais sobre o fundo tile, corte sob o gradiente); com `transparent: true` só o gradiente sobre transparência, com o corte no pico (marcador "Pico").

```
pnpm exec remotion render src/index.ts kit-grad-wipe out/kit-grad-wipe.mov \
  --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png \
  --props='{"transparent":true}' --frames=30-54
```

Outros formatos: `kit-grad-wipe--16x9`, `kit-grad-wipe--4x5`. O intervalo `--frames=30-<30+frames>` recorta só a transição; o ponto de corte fica no meio (frame 30 + frames/2). Para PNG com transparência de um frame: `remotion still ... --props='{"transparent":true}' --image-format=png`.

| Componente | Uso | Não use | Frames | Arquivo exportável |
| --- | --- | --- | --- | --- |
| `gradWipe` | painel diagonal de borda suave varre o quadro (`direction`, `angle`) | passos comuns; duas vezes seguidas | 24 | `kit-grad-wipe` |
| `gradBloom` | gradiente floresce de um ponto (`point`) e abre do mesmo ponto; o toque causa a troca | sem causa visível no ponto | 26 | `kit-grad-bloom` |
| `gradLiquid` | gotas crescem, fundem e cobrem; abrem em outros pontos; virada de ato orgânica | filmes de ritmo seco | 30 | `kit-grad-liquid` |
| `gradMesh` | malha viva do Toolkit (Paper MeshGradient por frame) sobe, inunda e sai por cima (`direction`) | passos comuns; render é mais lento (WebGL) | 30 | `kit-grad-mesh` |
| `gradShutter` | persiana de 7 faixas do mesmo gradiente, fecha e abre em cascata (`bands`) | em sequência | 36 | `kit-grad-shutter` |
| `gradPlus` | + da marca preenchido cresce, cobre e abre em + (`point`) | junto de `plusMask` no mesmo filme | 28 | `kit-grad-plus` |
| `gradRibbon` | fita curva em quatro camadas com desfoque de movimento (`angle`, `flip`) | passos comuns; mais de uma vez por filme | 24 | `kit-grad-ribbon` |
| `gradGrain` | dissolução granulada do gradiente na diagonal (`direction`) | cenas calmas de produto | 28 | `kit-grad-grain` |
| `gradSplit` | dois painéis se encontram no centro e abrem no eixo cruzado (`axis`) | em sequência | 26 | `kit-grad-split` |
| `gradLight` | véu de luz lilás e branco, bordas muito suaves (`angle`) | cenas escuras; quando precisar de impacto | 32 | `kit-grad-light` |

Todas leem o tamanho de `useVideoConfig`, são determinísticas e guiadas por frame, e entram como `candidato` até o usuário aprovar. `shared.tsx` guarda a paleta (tokens de `brand/tokens.json`), o `Fill` de gradiente com grão, a fábrica `gradPresentation` e o `Blurred` (desfoque de movimento por amostragem de tempo); `timing.ts` o recorte do arquivo (30 frames antes e depois); `demos.tsx` as demonstrações.
