# Textos prontos (`Kit · Textos`, ids `kit-txt-*`)

Peças de texto prontas para usar como base em Remotion ou exportar sobre transparência e soltar em cima de qualquer vídeo no CapCut ou Premiere. Todas existem em 9:16, 16:9 e 4:5 (composições `kit-txt-<nome>`, `kit-txt-<nome>--16x9`, `kit-txt-<nome>--4x5`), têm 3 a 4,5 s com entrada, leitura e saída marcadas e leem o formato de `useVideoConfig` com margens seguras próprias (9:16 deixa livre o topo do app e a base acima de y 1500).

Cada peça é uma camada (`from`, `to`, posição, textos) e a composição de demonstração (`demos.tsx`) a coloca num `TextStage`. Prop `transparent` da composição: `false` mostra o fundo de prévia (tile, mesh ou foto desfocada), `true` renderiza só o texto sobre transparência. Props de texto podem ser trocadas no Studio ou com `--props`. Peças sem cartão aceitam `tone`: `ink` (padrão, para imagem clara) ou `white` (para imagem escura, com sombra suave).

## Exportar com transparência

```
pnpm exec remotion render src/index.ts kit-txt-titulo-destaque out/txt/titulo-9x16.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --props='{"transparent":true}'
```

Troque o id para `kit-txt-<nome>--16x9` ou `--4x5` para os outros formatos. Still com alfa: `remotion still ... --image-format=png --props='{"transparent":true}'`.

## Peças

| Componente | Uso | Props | Não use |
| --- | --- | --- | --- |
| `TituloDestaque` | Título que entra palavra por palavra, palavra de destaque em gradiente, até duas linhas | `text`, `accent`, `tone`, `position`, `align`, `size` | Onde já há título de cabeçalho; frase com mais de uns 40 caracteres |
| `AberturaDuasLinhas` | Contexto + promessa grande em gradiente, filete embaixo; abre ou fecha anúncio | `first`, `second`, `tone`, `position`, `align` | Meio de filme de produto (uma linha só); linhas muito longas |
| `PerguntaGancho` | Pergunta enorme de até quatro linhas, trecho de dor em gradiente | `text`, `accent`, `tone`, `position`, `align` | Afirmações longas; tutoriais |
| `EyebrowTitulo` | Pill em caixa alta + título com destaque | `eyebrow`, `text`, `accent`, `tone`, `position`, `align` | Pill com mais de uns 20 caracteres |
| `LowerThirdMedico` | Cartão de vidro claro: retrato, nome, especialidade, CRM | `name`, `role`, `crm`, `photo` (ou `null`) | Médico sem autorização; dados de exemplo em peça final |
| `LegendaPalavras` | Legenda em páginas, palavra ativa violeta; `estilo` `pill` (CaptionWords) ou `sombra` | `text`, `estilo`, `position`, `perWord` | Fala real sincronizada (tempo fixo); palavras longas no estilo pill |
| `CalloutSeta` | Anel com pulsação, linha com seta e pílula apontando um ponto do quadro | `label`, `x`, `y` (em %) | Dois no mesmo ponto; rótulo com mais de uns 30 caracteres |
| `NumeroRotulo` | Número em gradiente que conta, filete, rótulo e apoio | `value`, `prefix`, `suffix`, `decimals`, `label`, `detail`, `tone` | Número sem dado real (24h de plantão é o único da demo) |
| `ListaBeneficios` | Cartão branco com itens marcados um a um | `items`, `position` | Mais de quatro itens; itens de mais de uma linha |
| `CtaApp` | Título, apoio e botão violeta com símbolo e endereço | `text`, `accent`, `sub`, `url`, `tone`, `align` | Filme de produto; URL longa (lockup completo é o `EndCard`) |
| `CitacaoPaciente` | Cartão com aspas, frase, retrato, nome | `quote`, `name`, `role`, `photo` | Depoimento sem autorização; frase longa |
| `PrecoPromo` | Preço antigo riscado e novo preço subindo da máscara | `label`, `de`, `por`, `nota` | Sem valor aprovado: os da demo são ILUSTRATIVOS e a nota "Valores ilustrativos" aparece por padrão |
| `SeloPlantao` | Pílula com ponto ao vivo, uma pulsação na entrada, sem loop | `text`, `sub`, `position`, `align` | Texto longo; repetir em cenas seguidas |
| `EmXMinutos` | Relógio simples e contagem "em X minutos" | `value`, `prefix`, `unit`, `unitOne`, `tone` | Prazo não confirmado pelo produto; valor acima de 59 |

Cartões (`LowerThirdMedico`, `ListaBeneficios`, `CitacaoPaciente`, `PrecoPromo`, `SeloPlantao`, `CalloutSeta`) são brancos e legíveis sobre qualquer vídeo. Texto solto (`TituloDestaque`, `AberturaDuasLinhas`, `PerguntaGancho`, `EyebrowTitulo`, `NumeroRotulo`, `CtaApp`, `EmXMinutos`, `LegendaPalavras sombra`) usa sombra suave: teste o tom sobre a imagem real.

Reaproveita `CaptionWords` (legenda pill) e os utilitários de `motion/shared`. Lower third, lista, citação e preço são próprios porque os componentes de `motion/` têm largura fixa em `maxW` e ficam largos demais em 16:9.
