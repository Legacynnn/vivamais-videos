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
| `DeviceMorph` | celular vira janela de navegador, tela troca por dentro | entre dois celulares; entre cenas | 38 (prop) |

Opções: `point: [x, y]` normalizado (plusMask, tapIris, diveIn); `direction: 'left' | 'right' | 'up' | 'down'` (cardHandoff, nudgeSlide, gradientSweep); `ground` cor de fundo atrás da cena que sai.

Padrões recomendados: `nudgeSlide` como troca padrão na corrente (esquerda), `sheetRise` para abrir detalhe, `tapIris` quando há toque, `plusMask` como assinatura de virada de ato, `DeviceMorph` para celular para web.

`whipPan` (aprovada, em `transitions.tsx`) também aceita `options`: `direction` (padrão `left`) e `blur` (padrão 24); sem options fica igual. Demo `kit-trans-whip-pan-opcoes` (`right`, blur 10), candidato.
