# Kit · Cenas

Cenas prontas de pessoas e produto para soltar em qualquer vídeo ou usar como base. Todas as entradas têm `formats: ['9:16', '16:9', '4:5']` (o recorte sai de `useVideoConfig`), pasta `Kit · Cenas`, ids `kit-cena-*`, tags `candidato` e `gerado`, 5 a 7 s. Importe de `@/kit`. As pessoas são fictícias, geradas por IA (`public/footage/gerado/`, ilustrativas): não use como depoimento nem como médico real. A interface do app é sempre real e inteira (`screens/dist`, clipes da biblioteca); nada é desenhado. Regra de paciente: onde uma tela real mostra nome ou foto da paciente (`doctor-web-room` diz "Helena Souza"), o vídeo da paciente tem de ser uma mulher: `TeleconsultaDupla` e `MedicoSala` usam `paciente-pip.mp4` (cópia em `public/kit/cenas/`) no vídeo do app e, na dupla, também no autovídeo do celular, para as duas pontas serem a mesma chamada. `paciente-webcam` (homem) só entra onde nenhuma tela mostra nome de paciente (`TeleconsultaCelular`). Troque o vídeo e a tela juntos.

Os clipes de IA têm 4 a 5 s e nunca repetem em laço: quando a cena é mais longa, o vídeo toca a 0,8x a 0,85x e o último quadro fica parado.

| Componente | Uso | Props | Não use |
| --- | --- | --- | --- |
| `PacienteCelular` | Paciente sorri com o celular; tela real (clipe `flow-agendar-horario` por padrão) projetada quadro a quadro na tela, com o notch redesenhado por cima | `screen` \| `clip` \| `video`, `foco`, `texto`, `destaque`, `textoPosicao`, `textoTom` | Telas que precisam de toque visível além do clipe; tela que não seja de celular |
| `PacienteTablet` | Paciente com tablet e a médica falando na tela. O app não tem layout de tablet: só vídeo, sem interface | `video` (`VideoSpec` parcial), `foco`, `texto`, `destaque`, `textoPosicao`, `textoTom` | Mostrar tela do app no tablet; desenhar uma interface de tablet |
| `TeleconsultaCelular` | Videochamada real do paciente num celular: médica no vídeo do app, paciente no autovídeo | `remote`, `self`, `ground`, `texto`, `destaque`, `textoPosicao`, `textoTom` | Vídeo com marca d'água |
| `TeleconsultaDupla` | Dois lados da mesma consulta: notebook do médico (`doctor-web-room`) e celular do paciente. 16:9 lado a lado; 9:16 e 4:5 em sequência com grad-wipe | `medica`, `paciente`, `ground`, `texto`, `destaque`, `textoPosicao`, `textoTom` | Mais de dois aparelhos (use `Trio` em Mockups) |
| `MedicoSala` | Médico no notebook, câmera avança e a imagem mergulha na sala real do doctor-web no notebook | `paciente`, `medica`, `ground`, `texto`, `destaque`, `textoPosicao`, `textoTom` | Prontuário em primeiro plano: depois do mergulho a câmera fica em Wide |
| `MedicaFala` | Rosto falando em tela cheia com lower third e legenda opcional palavra por palavra | `nome`, `especialidade`, `crm`, `legenda` (`''` desliga), `mostrarNome`, `foco` | Nome e CRM de exemplo em peça final; falas sincronizadas (a legenda tem tempo fixo) |
| `AberturaPessoas` | Três planos de pessoas ligados por grad-wipe, terminando no celular com tela real do app | `tela` (id de `screens:list`), `texto`, `destaque`, `textoTom` (entra no último plano) | Mais de uma abertura por filme |

## Notas

- `texto` usa `TituloDestaque` de `Kit · Textos` (desligado por padrão). `textoPosicao` aceita `topo`, `centro` e `base`; em 9:16 o topo cobre a cabeça nas cenas de pessoa, ajuste a posição ou o tom.
- `foco` (0 a 1) escolhe o ponto do vídeo que fica no quadro nos recortes; rosto e aparelho são mantidos por padrão.
- Telas na mão e no tablet usam `ScreenOnFootage` com o quadrilátero por quadro de `public/footage/gerado/<slug>.screen.json`; o quadrilátero cresce 1 a 3 px para não deixar vazar o branco do aparelho gerado. Em 16:9 o vídeo vertical entra inteiro sobre o próprio fundo desfocado.
- Para trocar o vídeo de uma pessoa, passe `video`, `remote`, `self`, `medica` ou `paciente` com `src` e `focus` (`VideoSpec`); `frames` define onde o último quadro fica parado.
