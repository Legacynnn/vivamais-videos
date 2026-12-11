# Aberturas (`Kit · Aberturas`)

Primeiros 1 a 3 s de um vídeo. O frame 0 já é um still legível e na marca (miniatura) e o movimento começa até o frame 3. Todas recebem `from` e leem o formato de `useVideoConfig`; o estado final é sempre o mesmo ponto de partida para a cena seguinte: celular em `phonePlace` do formato (9:16 k 1.3 em (540, 950), 4:5 k 1.1 em (540, 790), 16:9 k 0.9 em (960, 640)), desktop em `deskPlace`, título na faixa `FORMATS[f].headline.y`.

| Componente | Uso | Não use | Frames |
| --- | --- | --- | --- |
| `AppOn` | Tela real já no quadro, celular assenta de 1.04 + desfoque leve, título legível desde o 0, dedo prestes a tocar. A abertura padrão de tutoriais e anúncios de fluxo | Quando a ideia precisa de pergunta antes do app | 20 de assentar, toque no 46 (demo 90) |
| `HookLine` | Anúncio: frase gancho grande no meio, sobe para a faixa de título enquanto o celular sobe | Tutoriais; frases que não cabem em uma linha | gancho 0 a 34, sobe 34 a 58, celular 42 a 68 (demo 96) |
| `MidTap` | Começa com o dedo a caminho, toque pressiona no 6, tela troca depois | Quando é preciso ler a tela antes | toque 6 a 14, troca 18 a 34 (demo 72) |
| `PhotoDive` | Foto de mãos com o celular, mergulho até a tela real, foto dissolve no fundo | Foto sem celular; mais de uma vez por filme; 16:9 (mergulho curto) | 34 de mergulho (demo 84) |
| `FootageDive` | Filmagem real (vídeo mudo ou still) numa janela da fonte, aproximação lenta e, no toque, mergulho `diveIn` até o tablet ou celular com a tela real | Filmagem com UI do app; mais de uma vez por filme | toque em `tapAt`, mergulho 22 (demo 90) |
| `ScreenStack` | Captura real entra em faixas que deslizam; termina com a imagem inteira, idêntica | Tela já estabelecida; telas quase vazias | 30 (demo 90) |
| `WordWindow` | Palavra grande com a tela real nas letras, janela abre até o celular completo | Palavras com mais de 9 letras; telas claras sem topo violeta | segura 14, abre 14 a 46 (demo 96) |
| `DeskWide` | 16:9: janela web com push-in leve e cursor já em movimento, clique no 28 | Abertura principal em 9:16; quando o texto vem primeiro | 22 de assentar (demo 96) |
| `SplitPair` | Plataforma de duas pontas: celular do paciente e desktop do médico | Fluxos de um só usuário | 24 + 4 de atraso (demo 90) |
| `MarkOpen` | Só anúncios: símbolo intacto, zoom por dentro dele até o app | Filmes de produto e tutoriais; fundo escuro exigido | 26 de zoom, título aos 27 (demo 96) |
| `LogoOpen` | Cartão sem aparelho: lockup (620, topo y 640) e 1ª linha já compostos no f0, 2ª linha palavra por palavra, lockup recolhe ao símbolo e a câmera mergulha pelo + até os `children` no quadro inteiro | Filme de produto sem pedido de logo; aparelho dentro do + | texto 0 a `hold` (56), recolhe `hold`+2 a +22, mergulho `hold`+23 a +49 (demo 120) |

Defaults da casa: `AppOn` (tutorial, fluxo, produto), `HookLine` (anúncio com pergunta ou promessa), `DeskWide` (web 16:9). `PhotoDive`, `FootageDive`, `WordWindow` e `MarkOpen` são de efeito: uma vez por filme, em anúncios.

`MarkOpen` aceita `children` (o que aparece dentro do +, no lugar do `Phone`): com eles o recorte é vetorial e o + cresce até cobrir o quadro (`markReach`), então os `children` precisam ser de quadro inteiro e desenhar o próprio chão; fora do + fica o chão da raiz. `LogoOpen` e `MarkClose` (Encerramentos) usam o mesmo `MarkWindow` e o mesmo cartão (`MARK_CARD`, `CardLines`), por isso o filme fecha no cartão em que abriu.

Notas: `MarkOpen` usa `logos/simbolo-violeta.svg` sem alteração e, enquanto o anel atravessa o quadro (cerca de 10 frames), ele cobre boa parte da imagem em violeta escuro; é a marca passando, mas dobra a regra de "sem camada escura". Em 16:9 o símbolo fica abaixo do centro porque o celular tem de cair em `phonePlace`.
