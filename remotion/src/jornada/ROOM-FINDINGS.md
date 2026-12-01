# Room findings (override ROTEIRO for chapters 11–20)

The real room contradicts parts of ROTEIRO §3/§4 for chapters 11–19. Where this file and ROTEIRO disagree, this file wins. Ports: `ports/salaState.ts`, `Sala.tsx`, `SalaIa.tsx`, `SalaPlano.tsx`, `SalaFicha.tsx`, `Finalizar.tsx`, `SalaParts.tsx`; 16 reference states in composition `SalaPreview` (1280×800, `ports/SalaPreview.tsx`). Scenes compute a `SalaState` per frame (start from `baseSala(frame)`) and render `<Sala state>`; targets via `data-press` / `data-part` or real strings (`text:Plano 1/8`).

## Real layout (V9, V10)
- IA panel closed by default; `Falar com a IA ⌘J` opens it and then disappears. Columns: record 54 / IA 34 / video+context 30 (video 64, context 36). Widget and Anotações sit in the context cell under the video.
- Widget nav: `Plano N/8 · Chat · Transcrição · bell`. No `IA` tab. Header also has `Organizar`. Notes panel has no title, only `Só você vê.`
- Opening Transcrição hides the widget and Anotações. Rows: time in its own column, name on its own line; pending row `Maria transcrevendo…`, partial lines grey italic; footer adds `Ir para o agora`.

## Decisions per chapter
- **ch12 transcricao:** real Transcrição panel as above; close it (`transcript-close`) before ch13 so the widget is back.
- **ch13 sugestoes:** no "Sinais de alarme" anywhere (the skill is `testing`, filtered out). Beat: widget lead `{texto} — Lembrete do plano` + `Feito`; bell dot → popover `Notificações` · `1 pendente`, row `Lembrete do plano · agora` with `Ver no plano`. Callouts: `Lembrete do plano`, `A IA avisa no canto`.
- **ch14 ficha:** open from the patient line inside the record (or the record ⋯ menu), not the room header. Dialog tabs `Resumo` (measures, Alergias, Remédios em uso), `Condições`, `Hábitos`, `Exames` (rows `12/03/2026 · PDF`).
- **ch15 prontuario:** starters exist only in the empty panel (V12), so ch15 does NOT use the panel. Beat: AI line in Anotações stamped `IA · 01:20`; unprompted suggestion row in the record section (`Abrir ›`) → dialog `A IA sugere para Evolução / sessão` → `⌘↵` inserts it. Toast if any: `1 alteração no prontuário`.
- **ch16 chat-ia:** `mod+j` on `Falar com a IA ⌘J` → empty state `O que fazemos no prontuário de Maria?` with 5 starters → press `Sugerir CID pelo que foi conversado` → proposal `Proposta para Diagnóstico`; `Como fica no prontuário` opens by itself → `Aplicar ao prontuário` → toast `1 alteração no prontuário` + `Desfazer`. Then the doctor types the differential question; answer with likelihood + `A favor:` / `Contra:`.
- **ch17 perguntas:** plan sheet is 520 px with backdrop and covers the video column; only the dimmed record shows beside it. Quotes under covered items show only after the chevron is pressed open. `Gerar` on `Perguntas que faltam` stays.
- **ch18 pesquisa:** no tool rows; the panel shows the orb + `Lendo 3 artigos do PubMed…`. Comparison table uses the real rows (Indicação, Posologia usual, Contraindicações, Interações com uso atual, Genérico · preço) + `Para este paciente:`. The proactive Conduta beat moves to ch15 (drop it here). `Evolução assistida` output is a `Rascunho` review row under its skill in the plan sheet (`Copiar`, `Aceitar / Editar / Rejeitar`), reached by scrolling the skill list; it never enters the record. No `Aplicar ao prontuário` for it.
- **ch19 documentos:** typing `ibu` then Enter shows `Alergia registrada. Adicionar mesmo assim? ↵`; then `par` → Paracetamol 750 mg → posologia. `Finalizar` opens a centred 1040 px sheet. Step 1 footer `Pedir ao paciente para encerrar` → `Aguardando Maria confirmar o encerramento.` → Maria confirms (call ends) → `Revisar e assinar`. `Revisão da IA` is a collapsed `opcional` block; press it open, `Gerar com IA` on `Revisão da receita`, finding `Importante · Alerta` → `Aceitar` → row shows `Aceita`. Footer `A1 · válido até 31/03/2027`, `Assinar 1 documento` → `Assinando…` → `Consulta finalizada` / `Documentos assinados e enviados para o app de Maria.` Header timer becomes `Encerrada`. The done footer button is `Voltar para a agenda`; seam J starts on its press.
- **ch20 historico (Pos):** `Voltar para a agenda` lands on the agenda, so Pós opens on the agenda with Maria's card done, and a press on it opens the closed consultation (verify the card → closed view path in `apps/web`).
- **ch22:** `Aceitar` doesn't edit the record, so the receita has no `Máximo de 4 por dia.`

## Colour
Real AiOrb and call signal bars use spark; the ports redraw them violet. Success greens are violet. The no-green grep must use word boundaries (`SparklesIcon`, `LOGO.sparkle` are false positives).

## Known port deviations
Comparison table wraps instead of scrolling (keeps `Alergia: ibuprofeno` visible). Columns are resized with the room's real dividers so the widget reads at 1280: closed 50/34, IA open 30/34/54 (the k 1.9 IA view then crops exactly at the record/IA edge). Plan sheet closes on a backdrop press (real Sheet behaviour) so the camera never leaves the sheet's content. Plex Serif loads via `@remotion/google-fonts`. The PDF preview in Finalizar is simplified.
