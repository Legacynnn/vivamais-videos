# Re-cut v2.1 (user, 2026-11-26)

User notes: a bit faster; show the AI creating the patient inside the Nova consulta sheet instead of the Novo paciente form; drop the patient answering the anamnese on the phone. Target ~170 s (5100 frames). This file overrides ROTEIRO, ROOM-FINDINGS and KIT timings where they disagree.

## New chapter table (seconds; frames = s × 30)

| id | at | dur | note |
|---|---|---|---|
| opener | 0 | 4 | Início already on |
| inicio | 4 | 5 | |
| agenda | 9 | 5 | |
| nova-consulta | 14 | 7 | drag → popover `Consulta` → sheet `Nova consulta` → picker, type |
| paciente | 21 | 7 | AI creates Maria inside the sheet (staged, see below) → `Criar consulta` → toast → card |
| anamnese-envio | 28 | 5 | Pré-consulta pending → `Lembrar` → `Anamnese · enviado` |
| anamnese-recebida | 33 | 6 | same screen after a time skip (patient answered off-screen) → `Resumo da IA` |
| analise | 39 | 7 | Super IA @mention |
| plano | 46 | 6 | |
| pre-consulta | 52 | 5 | ScreenshotTour |
| entrar | 57 | 7 | |
| transcricao | 64 | 7 | |
| sugestoes | 71 | 7 | |
| ficha | 78 | 7 | |
| prontuario | 85 | 8 | |
| chat-ia | 93 | 9 | |
| perguntas | 102 | 9 | |
| pesquisa | 111 | 12 | |
| documentos | 123 | 12 | |
| historico | 135 | 6 | |
| transcricao-pos | 141 | 6 | |
| documentos-pos | 147 | 6 | phone receita half stays |
| follow-up | 153 | 6 | |
| evolucao | 159 | 7 | |
| closing | 166 | 4 | Início end state, film ends at 170 s (frame 5100) |

`notificacoes` (patient's phone + anamnese) is removed: no phone shot 4, no seams C/D around it. Pré-consulta pending → answered is one continuous Pré-consulta shot with a kit `TimeSkip` at the 33 s chapter frame (timer/clock jumps, chip state changes), not a seam.

## Staged AI patient creation (paciente)

Not a real product feature (no AI tool creates patients; flag it in ROTEIRO §8 Honesty). Keep the real sheet `Nova consulta` and the real picker; replace the `Novo paciente` form with: the doctor types `Maria Lima` → the picker's last row `Cadastrar “Maria Lima”` → pressing it does NOT open the form; instead the violet AI orb/shimmer (same look as `Resumo da IA`) runs inside the picker card for ~1 s and the selected-patient card fills in (avatar, `Maria Lima`, `maria.lima@… · 34 anos · celular`, `Trocar`), with a small AI mark on the card. Callout: `A IA cadastra a paciente`. Then `Criar consulta` → toast `Consulta criada com sucesso!` → card in the agenda. No green.

## Pace

Every chapter is shorter: tighten holds and camera moves rather than dropping real steps, keep at most two callouts, and keep every chapter starting exactly on `at × 30`.

## v2.2 (user, 2026-11-26): AI creates AND books, no modal

Replaces the "Staged AI patient creation" section above. Chapters swap: `paciente` at 14 s (`Peça, e a IA cadastra a paciente`), `nova-consulta` at 21 s (`A IA marca a consulta na agenda`). Shot `agenda` 270–840 keeps its window and seams (A in, B out on the press of Maria's card at 818).

- 270–420 agenda: real week view; the doctor sees Thursday's free 14:30 (ghost `+ 14:30`), then presses rail `Super IA` (~404).
- 420–630 paciente: Super IA page (`ports/SuperIa.tsx`). The doctor types `Cadastra a Maria Lima, 34 anos, maria.lima@email.com, (11) 99999-0134 e marca quinta às 14:30.`; the answer streams and shows an approval card in the real `ApprovalCard` pattern (`apps/web/components/ai/ApprovalCard.tsx`: `Aprovar` / `Recusar`) titled for the new patient; `Aprovar` → patient card `Paciente cadastrada · Maria Lima` (avatar, e-mail, 34 anos, celular).
- 630–818 nova-consulta: a second approval card for the consultation (`qui., 13/08 · 14:30 · Online · Clínica geral`) → `Aprovar` → `Consulta marcada`; then back to the agenda (rail `Agenda` or a link in the card), card `14:30 Maria Lima` lands in Thursday; press it at 818.
- No `Nova consulta` sheet, no drag, no `Novo paciente` form. Both AI actions are staged (no AI tool creates patients or consultations); ROTEIRO §8.2 says so.

## v2.3 (user, 2026-11-26): photos, AI creates only, doctor books, Maria with rich data

Overrides v2.2 where they disagree.

**Photos.** Every patient gets a photo, from `remotion/public/jornada/people/` (`staticFile('jornada/people/<file>')`): `maria-lima.jpg` (cropped from her call clip, so it's the same woman), `carla-mendes.png`, `joao-pereira.png`, `helena-prado.png`, `rafael-tavares.png`, `lucia-ramos.jpg`, `pedro-alves.png`, `gustavo-ramos.png`, `ricardo-nunes.png` (the `.png` ones are round crops on black corners: render with `object-fit: cover` and a slight scale so no black shows). Use them wherever the app shows a patient avatar (home hero, Pacientes principais, Próximas consultas, picker rows, Super IA pill/cards, Pré-consulta header, room patient line and video label, Pós header). Initials only where the real app has no photo slot.

**Flow 270–840.**
- 270–420 agenda: week view, Thursday 14:30 free; press rail `Super IA` (~404).
- 420–630 `paciente`: Super IA. The doctor attaches Maria's files (composer `Anexar arquivo` → chips `exames-marco-2026.pdf`, `vitamina-d-junho.pdf`, `refracao-nov-2025.pdf`, `neuro-maio-2026.pdf`) and types `Cadastra a Maria Lima com esses exames.` → `Lendo 4 arquivos…` → streamed answer → approval card `Cadastrar paciente` with her photo, name, `34 anos · Feminino`, e-mail, celular and `4 documentos · 6 exames analisados` → `Aprovar` → `Paciente cadastrada · Maria Lima`. No booking by the AI. Callout `A IA cadastra a paciente`.
- 630–840 `nova-consulta`: back to the agenda (rail `Agenda`). Real flow: drag Thursday 14:30–15:00 → popover `Consulta` → sheet `Nova consulta` (date/time prefilled) → press the `Paciente` picker → Maria is in the list with her photo (type `Ma` to filter) → pick her → selected card with photo → `Criar consulta` → toast `Consulta criada com sucesso!` → card `14:30 Maria Lima` → press it at 818 (seam B). Callout e.g. `A paciente recém-criada já aparece`.
- Headlines: `paciente` `Peça, e a IA cadastra a paciente`; `nova-consulta` `Escolha o horário e a paciente` (accent `horário`).

**Maria's data (film-written, consistent everywhere).** Maria Lima, 34 (09/03/1992), feminino, designer gráfica, ~9 h/dia de tela. Alergia: ibuprofeno (urticária, 2019). Remédios em uso: anticoncepcional oral; colecalciferol 7.000 UI/semana (desde mar/2026). Condições: rinite alérgica; astigmatismo leve (óculos para tela). Hábitos: sono ~6 h, 3 cafés/dia, atividade física 1×/semana. Medidas: 1,65 m · 62 kg · IMC 22,8 · PA 118/76.

Histórico do paciente (shared from her Viva Mais history; 5 consultas):
1. 18/05/2026 · Neurologia · Dra. Paula Reis · `G44.2` Cefaleia tensional episódica · higiene do sono, pausas; sem sinais de alarme.
2. 03/03/2026 · Clínica geral · Dr. Ricardo Nunes · `E55.9` Vitamina D baixa (18 ng/mL) · iniciada reposição.
3. 21/11/2025 · Oftalmologia · Dr. André Lima · `H52.2` Astigmatismo leve · óculos para tela.
4. 12/07/2025 · Clínica geral · Dr. Ricardo Nunes · `M54.5` Dor lombar baixa.
5. 03/02/2025 · Ginecologia · Dra. Camila Rocha · Rotina · mantém anticoncepcional.

Exames (sent by the patient / attached at creation; each with an AI analysis line):
- 25-OH vitamina D · 10/06/2026 · 31 ng/mL · `Normalizou após reposição (era 18 em mar.)`
- 25-OH vitamina D · 03/03/2026 · 18 ng/mL · `Baixo`
- Hemograma completo · 03/03/2026 · Hb 13,4 g/dL · `Sem alterações`
- Ferritina · 03/03/2026 · 22 ng/mL · `Limítrofe baixa`
- TSH · 03/03/2026 · 2,1 mUI/L · `Normal`
- Exame de refração · 21/11/2025 · astigmatismo 0,75 D · `Óculos para tela prescritos`

Resumo da IA (Pré-consulta), descriptive: `Maria, 34, designer, relata cefaleia em aperto há 3 dias, na testa e na nuca, 6/10, pior no fim da tarde após horas de tela; nega febre, vômitos ou alteração visual. Neurologia em maio: cefaleia tensional episódica, sem sinais de alarme. Vitamina D baixa em março, normalizada em junho com reposição; ferritina limítrofe. Usa óculos para tela desde nov/2025. Dorme ~6 h e toma 3 cafés por dia. Alergia a ibuprofeno.`

Super IA `analise` (39–46): question `O que mudou desde a última consulta dela?`; answer (streamed, with bold labels): vitamina D 18 → 31 ng/mL após reposição; ferritina 22 ng/mL, limítrofe; neuro em maio: tensional episódica, sem sinais de alarme; óculos para tela desde nov/2025; agora crises mais longas (3 dias) e ligadas à tela; sugestão: perguntar sono, cafeína e pausas.

`Histórico com você` (Pós): `Primeira consulta com este paciente.` (she is new to Dra. Júlia; her rich history is the shared `Histórico do paciente`). Pré-consulta chip `Histórico 5`; ficha `Exames` tab lists the 6 exams with their analysis; `Histórico do paciente` dialog lists the 5 consultations.
