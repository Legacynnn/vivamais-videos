# Encerramentos (`Kit · Encerramentos`)

Últimos 2 a 4 segundos. `filme` = filme de produto, sem logo da Viva Mais. `anúncio` = lockup de `brand/logos` mais `vivamais.ai`. Todos funcionam em 9:16, 16:9 e 4:5. Já existem `EndCard` e `CtaMark`; estes vão além deles.

| Componente | Família | Usar | Não usar | Quadros |
| --- | --- | --- | --- | --- |
| `SettleWide` | filme | Último plano: câmera sai de um painel, volta ao Wide, resultado real segura e assenta em 0,98 | Anúncio; quando o plano já está no Wide | 130 (volta em 26, assenta em 40) |
| `ResultHold` | filme | Estado de sucesso da tela real sobe, pausa de 12 quadros, headline literal pousa, segura | Abrir cena; headline que a tela não prova | 110 |
| `DeviceToMark` | anúncio | Tela vira superfície branca, símbolo assenta, aparelho sai, símbolo abre o lockup, endereço | Filme de produto | 120 |
| `MarkClose` | cartão | Sem aparelho: o + do símbolo fecha sobre os `children`, o símbolo sobe, o lockup abre e a frase final entra em duas linhas, palavra por palavra; mesmo cartão do `LogoOpen` | Filme de produto sem pedido de logo; junto de outro encerramento | fecha 0 a 26, parado até 32, sobe e abre 32 a 54, texto de 46 a ~78 (demo 150) |
| `CtaPress` | anúncio | Botão violeta sólido, dedo toca com ondulação, lockup sobe no mesmo quadro do toque | Anúncio sem ação pedida | 120 |
| `LoopSeam` | anúncio | Reels e feed em loop: últimos quadros saem pelo fundo e voltam ao primeiro quadro exato | Vídeo com narração ou música que não repete | duração + `seam` (24) |
| `QrOutro` | anúncio | TV de consultório e telão: QR monta do centro para fora, lockup, chamada, endereço | Onde ninguém pode apontar o celular | 100 |
| `StatClose` | anúncio | Um número real contando, rótulo, lockup e endereço (usa `BigStat`) | Número inventado ou dois números | 130 |

## Recomendados como padrão

- Filme: `ResultHold` (jornada que termina em confirmação) e `SettleWide` (fecho de plano com painel).
- Anúncio vertical: `DeviceToMark` como assinatura; `CtaPress` quando o anúncio pede ação.
- Reels: embrulhe em `LoopSeam`, com o primeiro quadro composto (headline com `from` negativo).
- TV: `QrOutro`.

## Notas

- `Lockup` (em `lockup.tsx`) mostra só o símbolo ou o lockup inteiro com `reveal`, sempre o SVG original.
- `LoopSeam`: o `ground` do `Scene` interno precisa ser igual ao da prop. O último quadro é idêntico ao quadro 0 (conferido por hash).
- `QrOutro` usa o pacote `qrcode` (declarado em `remotion/package.json`, tipos em `qrcode.d.ts`).
- `ResultHold` usa `plantao-success--default`, cuja interface real tem selo verde do próprio app.
