---
id: <registry id, kebab-case>
modelo: anúncio | filme | tutorial
formatos: [9:16]
duração: <s>
público: paciente | medico | empresa
áudio: mudo | trilha | locução + trilha
status: plano | construindo | revisão | pronto
hml: <sha do monorepo.lock no momento do plano>
---

# <Título>

## Mensagem

Uma frase: o que quem assiste entende ao final. Para quem, onde vai rodar.

## Referências

2–3 refs de `pnpm run referencias video <termos>`. Cada linha diz o momento exato e a cena que aplica; o revisor confere.

| Ref (id) | Momento | O que tiramos | Onde aplica |
| --- | --- | --- | --- |
| `<id>` | 0:04–0:05 | card tocado cresce até virar a tela, barra parada, ~14 f | cena 3 |

## Telas

Todas de `screens/dist` no `hml` acima, depois de `pnpm run equipe telas` e `pnpm run video:telas`. Inteiras, como o app mostra; sem cortar, simplificar ou redesenhar.

| Cena | Tela (id) | Estado | Tipo | Ação real (como o app faz) |
| --- | --- | --- | --- | --- |
| 1 | `client-home--default` | default | still | toca em "Especialidades" (chip, `aria-label`) |

Tipo: `still` (Screen), `live` (componente real), `port` (cópia verbatim do código, commit anotado), `conceito` (só se o pedido for algo que o app ainda não tem; diga qual pedido). Telas ou estados que faltam: listar aqui como adição à biblioteca de telas antes de construir.

## Peças do kit

| Papel | Entrada do kit | Status |
| --- | --- | --- |
| Abertura | `kit-abre-…` | aprovado / candidato |
| Transições | `zoomBlur`, `…` | |
| Efeitos | `kit-fx-…` | |
| Encerramento | `kit-fim-…` | |

Peça nova que não existe no kit: descreva aqui; ela entra no kit (`candidato`) antes de entrar no vídeo.

## Cenas

| # | Frames | Título na tela (pt-BR, final) | O que acontece | Saída |
| --- | --- | --- | --- | --- |
| 1 | 0–150 | | | `zoomBlur` |

## Imagens para o usuário gerar

Cena, enquadramento, onde fica o logo, proporção. Nunca gerar por conta própria.
