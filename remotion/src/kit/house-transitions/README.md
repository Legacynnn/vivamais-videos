# Transições da casa

Apresentações próprias para `SceneSeries transition="<id>"` (opções via `options`) mais o componente `DeviceMorph`. Todas funcionam em 9:16, 16:9 e 4:5, usam `ground` (padrão `COLOR.tile`) atrás da cena que sai e não escurecem o quadro.

| Componente | Uso | Não usar | Frames |
| --- | --- | --- | --- |
| `plusMask` | assinatura: o + da marca cresce de `point` e revela a próxima cena, fio violeta fino | em todo passo; sem causa visível para o ponto | 26 |
| `tapIris` | um toque abre a próxima tela, círculo a partir de `point` | sem toque antes | 22 |
| `sheetRise` | próxima cena sobe como folha (raio 32), anterior recua a 0,94 | troca de assunto ou de dispositivo | 28 |
| `cardHandoff` | cena vira cartão e sai pelo vetor, a próxima chega no mesmo vetor | cenas com aparelhos em posições diferentes | 30 |
| `nudgeSlide` | empurrão 10/65/25 com desfoque de movimento, na corrente do filme | virada de ato; direções alternadas | 34 |
| `diveIn` | mergulho por um ponto, corte no pico do desfoque (Z crescendo nos dois lados) | voltar; mudar de assunto | 22 |
| `gradientSweep` | faixa fina violeta, iris e azure varre e o corte fica sob ela | passos comuns; mais de uma vez por filme | 22 |
| `lineWipe` | salto de tempo na mesma tela: linha fina de 4 px (violeta 600 a iris 500) a 20° cruza o quadro, cena antiga só à frente da linha e nova só atrás | trocar de assunto, de tela ou de chão; escalas diferentes dos dois lados | 14 |
| `DeviceMorph` | celular vira janela de navegador, tela troca por dentro | entre dois celulares; entre cenas | 38 (prop) |

Opções: `point: [x, y]` normalizado (plusMask, tapIris, diveIn); `direction: 'left' | 'right' | 'up' | 'down'` (cardHandoff, nudgeSlide, gradientSweep); `ground` cor de fundo atrás da cena que sai.

Cenas transparentes (chão só na raiz): passe `ground: 'transparent'`. `tapIris` e `plusMask` levam `fill` (id de `Ground`, fundo salvo `fundo-*` congelado, ou CSS): o chão desenhado dentro da máscara, sem escala, sob a cena que entra; some no último frame, quando a raiz já mostra o mesmo chão. `diveIn` leva `depth` (padrão 0,5; 7 = 8×), `pointIn` (origem da cena que entra, padrão `point`) e `through` (a que sai opaca até 80 % e 0,6 no corte, a que entra 0,6 → 1 no primeiro quarto; use `cut: 0.5`). `lineWipe` leva `direction: 'right' | 'left'` e `angle` (20). Demos `kit-trans-tap-iris-fill`, `kit-trans-plus-mask-fill`, `kit-trans-dive-in-through`, `kit-trans-line-wipe`, candidatos.

Padrões recomendados: `nudgeSlide` como troca padrão na corrente (esquerda), `sheetRise` para abrir detalhe, `tapIris` quando há toque, `plusMask` como assinatura de virada de ato, `DeviceMorph` para celular para web.

`whipPan` (aprovada, em `transitions.tsx`) também aceita `options`: `direction` (padrão `left`) e `blur` (padrão 24); sem options fica igual. Demo `kit-trans-whip-pan-opcoes` (`right`, blur 10), candidato.
