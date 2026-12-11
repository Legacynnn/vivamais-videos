# Kit · Efeitos

Camadas de acabamento e fundo. Tudo guiado pelo frame (30 fps), determinístico, sem relógio real e sem loops infinitos. Importe de `@/kit`. Registry em `registry.ts`, ids `kit-fx-*`, todos com a tag `candidato`.

| Componente | Uso | Não use | Frames |
| --- | --- | --- | --- |
| `EffectGround` | Chão da cena vindo de um fundo salvo no Toolkit (`brand/effects.json`) | Fundos escuros em filme de produto; trocar de fundo no meio da cena | 12 de fade opcional, deriva lenta contínua |
| `GroundTrack`, `TrackGround` | Um chão por ato na raiz do filme: `steps` com o frame de cada troca, corte seco (`fade` 0, sob uma transição que cobre o quadro) ou crossfade linear centrado em `at`; `drift` 0 por padrão (congelado) | Trocar sem transição por cima; mais de uma troca por segundo; fundos escuros ou fortes em filme de produto | `fade` frames por troca |
| `Grain` | Grão de filme semeado, opacidade máx. 0,06, muda a cada 2 frames | Sobre fundos do Toolkit que já têm grão | cena toda |
| `GlassSheen` | Uma faixa de luz cruza o vidro do aparelho uma vez | Repetir; durante toque ou troca de tela | 28 |
| `Defocus` | Afasta (desfoque + escala) a camada enquanto um `Pop` está à frente | Sobre o `Pop` ou títulos; para esconder tela | 14 entra, 12 sai |
| `MotionBlur` | Rastro em entradas e saídas rápidas do aparelho, flicks | Movimento lento, texto, várias telas ao mesmo tempo | janela `from`/`to` (14 amostras, obturador 0,5) |
| `Confetti` | Sucesso (pagamento aprovado), só cores da marca, sem spark | Telas sem conquista; mais de uma vez por vídeo | 78 de vida |
| `UnderlineDraw`, `UnderlinedHeadline` | Traço em gradiente sob ou ao redor de uma palavra do título | Sobre UI do app; mais de uma palavra por título | 18 |
| `StageFrame` | Palco emoldurado: anel `tile`, `violet50` ou `violet100` por cima do filme, janela de cantos arredondados (`inset` 20/18/24 por formato, `radius` 44); emendas acontecem dentro da janela | Sobre cenas que precisam de tela cheia; animar o anel | estático, cena toda |
| `Parallax` | Camadas de fundo que seguem uma fração da `Camera` | Fundo liso (não se vê); profundidade acima de 0,3 | acompanha a câmera |

## Fundos do Toolkit

- `PRODUCT_GROUNDS` (claro + calmo): halo-claro, nevoa-lilas, areia-lilas, pontilhado-claro, pauta-clara, simbolo-suave, ondas-claras, dither-lavanda, luz-da-manha. Únicos liberados em filme de produto.
- `AD_GROUNDS` (claro + forte): lavanda-viva, esfera-clara, gema, dither-lilas, listras-fluidas. Só em anúncios.
- Os escuros (violet.950) não entram em filme de produto; em anúncio só com aprovação.
- `effectGrounds(tom, uso)` filtra por tags. Salvar um fundo novo no Studio basta, o kit lê `brand/effects.json`.
- `catalog.gen.json` guarda os padrões de cada efeito (`brand` de `studio/src/toolkit/effects.ts`); se o Studio ganhar um efeito novo, regenere com esbuild (ver commit) ou o efeito novo não renderiza.
- Shaders: `speed` fica 0 e o `frame` (ms) vem do frame do vídeo vezes `drift` (padrão 0,4, 0 congela). O efeito `ascii` não é suportado (só aparece em fundos escuros e fortes).
- WebGL funciona no `remotion still/render` com o `--gl=angle` que o `remotion.config.ts` já define; nenhuma mudança de config foi necessária.

## Padrões recomendados

- Fundo de produto: `EffectGround id="fundo-nevoa-lilas"` (ou `fundo-halo-claro`) com `fade={12}`.
- Entrada do aparelho: `MotionBlur` na janela da entrada e `GlassSheen` logo que assenta.
- `Defocus` sempre que houver `Pop`.
- `Confetti` só na tela de sucesso do pagamento.
- `UnderlinedHeadline` no título de uma abertura ou de um fechamento.
- `Parallax` com `fundo-pontilhado-claro` (drift 0) em zoom de painel no desktop.
- `Grain` 0,03 a 0,04 só sobre `tile`, `white` e `mesh`.
