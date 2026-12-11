# Kit · Mockups

Aparelhos prontos para usar como base no Remotion ou exportar como arquivo (9:16, 16:9, 4:5) e encaixar em outros vídeos. Todas as entradas têm `formats: ['9:16', '16:9', '4:5']` (o layout sai de `useVideoConfig`), pasta `Kit · Mockups`, ids `kit-mock-*`, tag `candidato`, 4 a 8 s, entrada calma, conteúdo real tocando e fim limpo. Importe de `@/kit`. Tudo vem de telas reais (`screens/dist`), clipes da biblioteca e footage; nada é desenhado.

| Componente | Uso | Props | Não use |
| --- | --- | --- | --- |
| `CelularFlutuando` | Celular sobre fundo do Toolkit com clipe do app, sobe devagar | `clip` \| `screen` \| `video`, `ground` | Para telas que precisam de toque: o clipe já traz o toque |
| `Trio` | Notebook, tablet e celular juntos, cada um com uma tela real | `phone`, `tablet`, `laptop` (ids de `screens:list`), `ground` | Mais de uma tela por aparelho |
| `TabletTeleconsulta` | Videochamada real do app no tablet, médica no vídeo do app | `remote`, `self` (`VideoSpec`), `ground` | Trocar a tela por outra que não seja a chamada |
| `CelularTeleconsulta` | Videochamada real do paciente, médica em tela cheia e paciente no autovídeo | `remote`, `self`, `ground` | Vídeo com marca d'água |
| `NotebookSala` | Sala de atendimento (`doctor-web-room`) com o paciente no vídeo do app | `remote`, `self`, `ground` | Prontuário em primeiro plano: a câmera é Wide |
| `TelaDividida` | Notebook do médico e celular do paciente, cada um na sua ponta da consulta | `ground` | Mais de dois aparelhos (use `Trio`) |
| `CelularNaMao` | Tela real ou clipe projetado numa foto de celular na mão (perspectiva, dedos mascarados) | `clip` \| `screen` \| `video`, `photo`, `ground` | Fotos sem entrada em `PHOTO_SCREENS` |
| `NotebookAbrindo` | Tampa abre e a tela acende, abertura de anúncio | `screen`, `ground` | Fim com inclinação: o notebook fecha o movimento de frente |
| `TabletGirando` | Uma rotação de 90° no plano, tela real troca de retrato para paisagem | `portrait`, `landscape`, `ground` | Inclinação 3D, mais de uma rotação |
| `MockTablet`, `Laptop` | Aparelhos soltos (retrato e paisagem, tampa com `open`/`glow`), medidas em `MOCK_TABLET`, `LAPTOP`, `tabletOuter`, `laptopOuter` | `cx`, `cy`, `k`, `landscape`, `rotation`, `open`, `glow` | Conteúdo maior que a tela: use `DeviceContent` |
| `DeviceContent` | Conteúdo de um aparelho, sempre cortado no raio da tela | `source` (`screen` com `scroll`, `video`, `clip`, `call`), `w`, `h`, `radius`, `matte`, `fit` | Cortar tela do app para caber: o padrão é `contain` com faixa (`matte`) |
| `CallScreen` | Tela real de videochamada com vídeos nos encaixes do app e a interface por cima | `id` (`video-call--in-call`, `doctor-web-room--prontuario`), `remote`, `self` | Outras telas: gere os encaixes em `overlays.mjs` |
| `ScreenOnFootage` | Tela do app em perspectiva (`matrix3d`) sobre foto ou vídeo, com quadrilátero fixo ou por quadro | `size`, `footage`, `quad` (`Quad` \| `QuadTrack`), `content`, `radius`, `mask`, `fit`, `focus` | Quadriláteros sem máscara quando há dedos sobre a tela |
| `useQuadTrack` | Carrega `{width,height,fps,frames:[[[x,y]x4]...]}` (ex.: `<slug>.screen.json` em `public/footage/gerado/`) | `src` (caminho em `public/` ou URL) | Fora de uma composição (usa `delayRender`) |

## Notas

- Conteúdo de celular dentro do tablet: não há layout de tablet no app. A tela de celular (402x874) aparece inteira, em tamanho real, centralizada, com faixa dos lados (`matte`); telas web (1440x900) entram em paisagem com faixa fina em cima e embaixo.
- Teleconsulta: a base é a tela real renderizada com as imagens de vídeo escondidas (`public/kit/mockups/screens/<id>.png`), o vídeo vai no encaixe do app (retângulo e raio medidos do DOM em `slots.json`) e a interface do app (selos, botões, borda do autovídeo) volta por cima em `<id>--overlay.png`. Rode `node src/kit/mockups/overlays.mjs` depois de `pnpm run equipe telas` quando essas telas mudarem.
- Footage usado: `doutora-call.mp4` e `paciente-pip.mp4` (sem marca d'água). `paciente.mp4` e `doutora.mp4` têm marca HeyGen e ficaram de fora. Vídeos de IA em `public/footage/gerado/` entram por `video`/`remote`/`self` com `src` e, para tela em mão, `<slug>.screen.json` via `useQuadTrack`.
- Arquivos estáticos: `public/kit/mockups/{footage,clips,photos,screens}/`.
