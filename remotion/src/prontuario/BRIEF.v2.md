# Prontuário ad: BRIEF v2.2

Status: **approved by the user on 2026-11-26. Build from this file.**

Composition `prontuario`, 1080×1920, 30 fps, **1463 f (48.8 s)**, on-screen text plus a music bed, no VO. 9:16 only, no 4:5 crop. Doctor audience. Structure Antes / Durante / Depois da consulta, doctor mobile app and doctor web app.

Source audited: `vivamais-monorepo` `origin/main` @ `a4fb89449` (2026-11-26). The pinned `.monorepo` (`d96788a`, 2026-11-23) is 137 commits behind; none of the flows below changed in between except the pré-consulta origin panel, which is cut. Citations: `M` = `apps/mobile/src`, `W` = `apps/web/components/doctor`, `P` = `packages/medical-record/src`. Strings are verbatim from code. Anything marked **(verify)** was not confirmed and must be read in code before it is built.

v2.1 and v2.2 (2026-11-26): the §11 code check by the build came back; S1, S2, S3, S8, the B3 keyboard, the band states and a few labels now follow the code. Beats, frame ranges of beats, copy and presses did not change.

Decisions taken with v1: web holds one beat; the Ao vivo sheet is in (film grew from 45 s to 48.8 s); the ending is a closing line only, no logo and no URL; the hook is `Menos digitação na consulta`; music bed added; 9:16 only.

## 1. What shipped (audit, since 2026-09)

All prontuário work landed 2026-11-16 → 11-26.

| Feature | Commit | Where |
| --- | --- | --- |
| Mobile pré-consulta redesign, AI anamnese summary, own AI sheet | `4c8a450e4`, `a547a60d6`, `3fdd61644` | `M/components/consultation/doctor/pre-consultation/` |
| Mobile FaceTime-style call, video band on the prontuário | `54bb7655c` | `M/components/video-call/` |
| Swipe up from the call opens the prontuário, quick note | `7348c48cd` | `M/lib/video-call/stage-gestures.ts` |
| Mobile room: tabs swipe as pages, header collapses, bottom bar folds | `97667f8f6`, `e02648190`, `54a47c192` | `M/components/medical-record/sheet/` |
| Peça à IA ask bar streaming into the prontuário (mobile) | `cca7f2d14` | `M/components/medical-record/ask/` |
| Ao vivo bottom sheet (IA, Transcrição, Avisos), news-only widget | `c1ba2abf4`, `5ef0503b8` | `M/components/medical-record/room/` |
| Rich text marks in record and Anotações | `5ef0503b8` | `M/components/medical-record/rich-text/` |
| Mobile finish screen with P16 review and brand document icons | `3bbe20dcf`, `8834b01d6` | `M/components/medical-record/finish/` |
| Mobile pós-consulta dossier: aura header, AI resumo, three tabs, panel art | `3d5e8fa8f`, `90f5f87f3` | `M/components/consultation/doctor/dossier/` |
| Web editable AI suggestion block, heard-suggestion preview, drug picks | `15aa6cdd9`, `d96efc4ef`, `66ca7c8a0` | `W/ai-notebook/` |
| Web ask bar, ask thread card, finalize record review, camera and mic check | `df9aafbd0`, `d96efc4ef` | `W/consultation-room/`, `W/medical-record/FinalizeSheet.tsx` |
| Web single-page prontuário sheet, room panels, smart widget | `3ead2794c`, `51c625a24` | `W/consultation-room/` |

## 2. Scope

Seven beats, one idea each, thirteen presses in total. Everything else is in the cut list (§10).

- **Web gets one beat (8.8 s).** A 1280 px desktop window in a 1080 px portrait frame is unreadable; only narrow panes read. The web finalize sheet is 1040 px wide, so the finalize beat runs on mobile, where the same P16 review shipped.
- **One AI moment before the consultation:** the anamnese summary. The pré-consulta AI sheet and `Plano da IA` tab are out.
- **One accept per AI surface.** The finalize review shows a finding but nobody presses Aceitar/Editar/Rejeitar; the Ao vivo reminder is shown, not answered.

## 3. Frame, safe box, type

- Ground: full-frame dark violet (`--vm-grad-escuro`), like `jornada`'s `<Ground>`. No logo anywhere.
- **Reels safe box (must-read):** x 88–992, y 236–1500. Nothing must-read at x > 940 while y > 1040 (action rail). Below y 1500 is caption territory: device edges may sit there, text and press targets may not.
- **Headline lane:** y 236–372, one line, left at x 88. Space Grotesk 500, 60 px, tracking −0.035em, white, **max 27 characters**. The accent word is gradient text violet-300 → iris-400 → azure-400. Swap: old line out in 8 f (opacity + 16 px up), new line in over 12 f starting when the old is gone. Never two lines on screen.
- **Device stage:** x 88–992, y 396–1500 (904×1104).
- **Framing = `jornada` v3 grammar** (`jornada/V3.md`, `kit/pane.tsx`), with the stage rect above instead of the full frame:
  - `wide`: the whole device contain-fitted in the stage. Phone 410×864 at ×1.27 (521×1097). Web window 1280×800 at ×0.70 (904×565), centred in the stage.
  - pane: one whole `[data-pane]` element contain-fitted in the stage, matte on the pane's own radius.
  - Moves 18–24 f ease in-out, never within 10 f of a press. Hold ≥ 45 f where a line must be read.
- Web Wide is an establishing view only (≤ 30 f); nothing is read there.
- Pointer: phone = finger dot (`<Cursor finger>`), web = arrow cursor. Arcs, dwell 6–8 f before a press, 4–6 f after. Hidden across film seams.

## 4. Music

- Track: `videos/ads/plantao-24h/assets/audio/music.wav` (HeyGen music catalog `837fa2d1`, 128 BPM, 52.42 s, audio only, no watermark; already used in `plantao-24h` and beat-mapped in `videos/ads/plantao-24h-v2/beats/assets/audio/music.wav.json`). Copy it to `remotion/public/prontuario/music.wav`.
- Start the media at 0.485 s (first downbeat), so film frame 0 is bar 0. Volume 0.12 (a bed, not a lead). Fade out over the last 36 f.
- Grid: bar = 1.875 s = 56.25 f, beat = 14.06 f. The film is 26 bars. Bar frames: 0, 56, 113, 169, 225, 281, 338, 394, 450, 506, 563, 619, 675, 731, 788, 844, 900, 956, 1013, 1069, 1125, 1181, 1238, 1294, 1350, 1406, 1463.
- Both film seams, every beat change and the key results sit on a bar; the other presses sit on a beat. The frames in §6 already follow the grid.
- If the bed feels busy under the UI, the calm option is `videos/ads/plantao-24h-v2/assets/audio/music-calm-ambient.wav` (52 s; no beat map and no recorded source, so check both before using it).

## 5. Fixtures

Reuse `jornada/kit/story.ts`; do not retype its strings.

- Doctor: Dra. Júlia Andrade, Clínica geral, certificate A1.
- Patient: Maria Lima, 34, Feminino, allergy ibuprofeno. Photo from `jornada` people; call footage `public/jornada/maria-call.mp4` (Mixkit, no watermark). Self tile: a still portrait of the doctor, no HeyGen clip.
- Consultation: qui. 13/08/2026, 14:30, Online, 30 min, R$ 180,00, paid.
- Pré-consulta `Resumo da IA`: `ANAMNESE.summary` joined, clamped to 3 lines.
- Motivo da consulta: `ANAMNESE.answer`. Dor: `6 de 10`. Alergias: `Ibuprofeno`. Medicamentos: `Anticoncepcional oral`.
- Ask typed on mobile: `Resuma a queixa na evolução`.
- AI text for `Evolução clínica`: `Cefaleia em pressão na testa há 3 dias, pior no fim da tarde depois de horas de tela. Sem febre.`
- Ao vivo sheet: plan and its items from `PLAN` in `story.ts`; the reminder is the first uncovered `Perguntar` item; `Última às 14:41`. Transcript rows from `CALL` in `story.ts`, the last one still partial.
- Web heard suggestion, section `Orientações`: quote `Você` · “Faça pausas de tela a cada 50 minutos e beba mais água.”; suggestion text `Pausas de tela a cada 50 minutos. Aumentar a ingestão de água.`; origin `ouvido às 14:42`; in the dialog the quote tile has a left column with `14:42` stacked over `Você`. Doctor appends ` Retorno em 14 dias.`
- Finalize finding (P16, `Revisão do prontuário`): `Importante · Lacuna`, text `Sinais de alarme não foram registrados nas orientações.`
- Documents to sign: `Receita Simples` (Paracetamol 750 mg) and `Prontuário completo`.
- Dossier `Resumo`: `SUMMARY` from `story.ts` (queixa, hipótese `G44.2 Cefaleia do tipo tensional`, conduta, retorno).
- Call clock: 00:07 when the call appears (f 197), real time inside a beat. Web room header timer 12:04 at f 749. Finish subtitle `Maria Lima · 18 min`.

## 6. Beats

Film frames at 30 fps. "Press" = the frame the finger or cursor lands and the UI reacts.

### B1 · Antes · mobile pré-consulta · f 0–169 (5.6 s)

Hook: the app is on at frame 0, complete, with the headline already there. No opener card.

| f | What happens |
| --- | --- |
| 0 | Phone `wide`. Screen `Pré-consulta`: nav title, hero (avatar 56, `Maria Lima`, `Feminino · 34 anos`), facts `Quando` `Hoje, 14:30` · `Canal` `Online · 30 min` · `Pago` `R$ 180,00`. Tabs `Anamnese` (selected) · `Plano da IA` · `Paciente` · `Consulta`. Panel `Respostas` with the AI card loading: orb thinking, `Resumindo a anamnese…`, three skeleton bars (96 %, 88 %, 54 %). Sticky footer button `Iniciar atendimento`. Headline H0. |
| 20–40 | Camera `wide` → pane `respostas` (AI card + the well below it). |
| 56 | Card resolves: skeleton out 5 f, then label `Resumo da IA` and the 3-line summary in over 10 f. The well below shows `Motivo da consulta` + quote, rows `Dor`, `Alergias` (red, `AnamnesePanel.tsx:139-141,265`), `Medicamentos`, `Ver anamnese completa`. |
| 56–76 | Headline H0 → H1. |
| 76–104 | Hold (read the summary). |
| 104–124 | Camera → `wide`. |
| 141 | **Press** `Iniciar atendimento`. Seam S1 (in-app, the call route rises from the bottom) f 141–153. |
| 153 | Screen `Antes de entrar` (pré-sala): identity, `Pontos de atenção`, anamnese, `Câmera e som`, footer button `Entrar na chamada` (enabled). |
| 169 | **Press** `Entrar na chamada`. The button shows its spinner. |

Code: route chain `M/app/(doctor)/consultation/active.tsx:8` → `M/components/consultation/doctor/PreConsultationDetails.tsx:168`. Tabs `PreConsultationDetails.tsx:63-66`, tap only (`pre-consultation/UnderlineTabs.tsx:59-61`). Hero `pre-consultation/PreConsultationHeader.tsx:58-119`. AI card `pre-consultation/AnamneseSummaryBlock.tsx:25-63` (`Resumindo a anamnese…` / `Resumo da IA` at `:47`, skeleton `:51-55`, 3-line clamp `:57-59`); it sits first in `Respostas` (`pre-consultation/AnamnesePanel.tsx:197`). Well rows `AnamnesePanel.tsx:107-170`. CTA label `M/lib/consultation/doctor-details.ts:341-344`, gating and navigation `M/hooks/consultation/useConsultationStart.ts:138-166` (online pushes `/(doctor)/video-call`). Pré-sala `M/components/video-call/DoctorPreCall.tsx:79-91` (`Antes de entrar`, `Entrar na chamada`, `loading={starting}`); it is a state of the `video-call` route (`M/components/video-call/DoctorVideoCallScreen.tsx:240-262`), which presents with `roleStackOptions` = `slide_from_bottom` (`M/lib/navigation/stack-presets.ts:10-14`, `M/lib/navigation/role-stacks.ts:117`, `M/app/(doctor)/_layout.tsx:28,53`).

### B2 · Durante · mobile call, swipe up to the prontuário · f 169–338 (5.6 s)

| f | What happens |
| --- | --- |
| 169–197 | Seam S2 (in-app, same route, through the white loading card): button spinner (f 169–175), pré-sala content out, white card with a centred spinner and `Entrando na chamada` (f 175–187), then the call window appears as a small tile bottom-right (100×140 at x 274, y 624, radius 16) and grows to full screen over the card (f 187–196, 280 ms ease-out), Maria's video inside it. Status bar turns light when the stage is on. |
| 177–197 | Headline H1 → H2. |
| 197–253 | Full-screen call: Maria full-bleed, self tile 96×128 radius 16 top-right, header `Maria Lima` + clock `00:07` ticking, `⋯`. Grabber, then four 64 px circles with captions `Microfone` · `Câmera` · `Prontuário` · `Desligar` (red). |
| 253 | Finger **down** on the grabber. |
| 253–279 | Drag up 110 px (phone px). Only the video inside the call window lifts (drag × 0.55) and scales to 0.94; the window stays full screen, so its dark ink-950 ground shows around the lifted video; hint `Solte para abrir o prontuário` with a chevron fades in with the drag. Armed at 96 px. |
| 281 | Finger **up**: commit. Seam S3 f 281–293: the call window becomes the band docked under the record header (morph f 281–291) while the prontuário page slides in from the right beneath it (f 281–293). |
| 293–338 | Room on the prontuário, top to bottom. Header: back, `Maria Lima`, red dot + timer + ` · 34 anos · alergia a ibuprofeno` (the allergy note is amber), orb button, `⋯`, black pill `Finalizar`. Under the header (4 px gap) the band, full: 16:9, screen width − 24, radius 24, self tile 54×72. Tabs `Anamnese` · `Prontuário` (selected) · `Anotações`. Paper with `Evolução clínica` empty. Ask bar `Peça à IA`. Bottom bar `Seções` · `Ao vivo` · `Falar com a IA`. |

Code: full-bleed video and self tile `M/components/video-call/stream/StreamStage.tsx:35-59,234,299`. Header and status line `M/components/video-call/FloatingVideoCall.tsx:459-465,612`. Controls and captions `M/components/video-call/CallStageChrome.tsx:203-235`, grabber `:195-202`, hint `:246-262`. Gesture `M/components/video-call/useStageGestures.ts:51-105`; thresholds `M/lib/video-call/stage-gestures.ts:1-13` (`SWIPE_ACTIVATE 14`, `SWIPE_COMMIT 96`, `LIFT_RESIST 0.55`, `MAX_LIFT 140`, `LIFT_SCALE 0.06`), commit rule `:30-36`. Commit sets pip and pushes `/(doctor)/medical-record` (`FloatingVideoCall.tsx:367-379`); band morph 280 ms ease-out (`M/hooks/video-call/usePipWindow.ts:76,339-346`); band geometry `M/lib/video-call/call-band.ts:32-35,60-68`. Loading card `M/components/video-call/VideoCallNotice.tsx:9-16` (`bg-card`, spinner, message), shown while `stage.kind === 'in_call'` (`DoctorVideoCallScreen.tsx:224-226`); the call itself is the `FloatingVideoCall` overlay mounted above the stack (`M/app/(doctor)/_layout.tsx:60-66`). `medical-record` pushes with `pushScreen` = `slide_from_right` (`role-stacks.ts:119`). Band slot sits after `RecordHeader` in the tree (`MedicalRecordHubScreen.tsx:470-489`). Room header `M/components/medical-record/sheet/RecordHeader.tsx:54-72,152-227` (allergy note `text-warning-strong` `:160`), `Finalizar` pill `M/components/medical-record/MedicalRecordHubScreen.tsx:291-302`. Tabs `MedicalRecordHubScreen.tsx:307`, default tab `record` (`:90`), `sheet/SheetTabs.tsx:15-19`. Bottom bar `sheet/RecordBottomBar.tsx:74,117-161`. `Evolução clínica` title `P/record-modules.ts:70`.

### B3 · Durante · mobile Peça à IA · f 338–563 (7.5 s)

| f | What happens |
| --- | --- |
| 352 | **Press** the ask bar `Peça à IA`. Keyboard rises (12 f); the band goes compact (96 px tall: thumbnail, name, mic, hang up); the tab row hides while the keyboard is up. |
| 352–372 | Headline H2 → H3. |
| 366–400 | Typed: `Resuma a queixa na evolução`. A black ↑ button pops in beside the text. |
| 408 | **Press** ↑. The field clears and the keyboard goes down (10 f, done by f 418); the band returns to full and the tab row comes back. Thread card `IA do prontuário` opens above the bar: `Pensando…`, then `Escrevendo em Evolução clínica…`. |
| 420–440 | Camera → pane `evolucao` (the `Evolução clínica` section). |
| 440–506 | Inside the section, the writing block: azure-50 wash, label `Escrevendo Evolução clínica…`, the AI text streaming with a violet caret bar. |
| 506 | The block becomes the suggestion: label `Sugestão da IA · do seu pedido`, buttons `Descartar` and `Aceitar`. |
| 534 | **Press** `Aceitar`. The text turns into normal record text. Toast `Sugestão da IA no prontuário` with `Desfazer`. |
| 544–563 | Camera → `wide` (toast visible, band full, no keyboard). |

Code: bar placeholder `M/components/medical-record/ask/RoomAskBar.tsx:51`, send button `:208-226`; shown only during a live consultation (`MedicalRecordHubScreen.tsx:359`). Thread card `ask/AskThreadView.tsx:103-108,203-229`. Writing block `ask/SectionAiBlocks.tsx:110-133`, `ask/AiBlock.tsx:24-91`. Suggestion label `SectionAiBlocks.tsx:20`, buttons `:59-78`. Toast and undo `M/hooks/ai-notebook/useProactiveSuggestions.ts:100-106`, `M/lib/platform/toast.ts:52-53`. Send dismisses the keyboard (`RoomAskBar.tsx:86-93`). Band compact only while `(keyboard open or section editing or header collapsed)` (`MedicalRecordHubScreen.tsx:304,489`), tab row hidden while editing (`:507`), `M/components/video-call/CallBandChrome.tsx:65-113`.

### B4 · Durante · mobile Ao vivo sheet · f 563–731 (5.6 s)

| f | What happens |
| --- | --- |
| 577 | **Press** the wave button in the bottom bar (icon only; `Ao vivo` is its accessibility label, the words first appear as the sheet title). The band goes compact and the sheet rises (12 f) to its single detent just under it: sheet top at y ≈ 206 of 844 (detent 0.80). The band stays lit, not dimmed. |
| 571–591 | Headline H3 → H3b. |
| 589 | Sheet: title `Ao vivo`, switch `Ouvindo` (on), tabs `IA` (selected) · `Transcrição` · `Avisos`. IA tab: card `Plano da consulta` with `Acompanhar ao vivo` and `A IA confere a conversa a cada minuto. Última às 14:41.`; below it `Sugestões da IA` with count badge 1 and one nudge titled `Lembrete do plano` with buttons `Ok` and `Dispensar`. |
| 594–614 | Camera → pane `ao-vivo` (the whole sheet). Hold. |
| 647 | **Press** tab `Transcrição`. Content swaps in place (old out 5 f, new in 10 f): search field `Buscar na transcrição`, the call's lines, each a caption (`Você · 00:42`, `Maria Lima · 01:10`; 12 px, muted) over the 15 px text; the last line in italic grey (not final yet). |
| 675 | A new line lands at the bottom and the italic line turns final. |
| 690–710 | Camera → `wide`. The sheet stays open into the seam. |

Code: wave button and what it opens `M/components/medical-record/sheet/RecordBottomBar.tsx:60-93` (label `Ao vivo` `:74`; opens on the plan tab unless there is a critical notice). Sheet presentation `M/app/(doctor)/medical-record/_layout.tsx:10-23`, `M/lib/navigation/stack-presets.ts:90-101`, detent under the band `M/lib/video-call/call-band.ts:96-106`. Title, switch and tabs `M/components/medical-record/room/RoomLiveSheet.tsx:23-69` (`Ouvindo` / `Pausada` `:53`, tabs `:63-65`). Plan card `M/components/ai-review/plan/ConsultationPlanPanel.tsx:74-89`. Nudges `M/components/ai-review/plan/PlanNudges.tsx:35-41`, titles and button pairs `P/plan-nudges.ts:37-57` (reminder = `Ok` / `Dispensar` `:37-47`). Transcript `M/components/medical-record/room/RoomTranscript.tsx:44,64,86-101,112`. Band compact under a room sheet `M/components/video-call/CallBandSlot.tsx:56`.

### B5 · Durante · web: the AI heard it, the doctor edits it · f 749–1013 (8.8 s)

Enters through seam S4 (f 731–749).

| f | What happens |
| --- | --- |
| 749–775 | Web room `wide`: prontuário left, Maria's video over the widget and Anotações on the right, header with the black `Finalizar`. The `Evolução clínica` text accepted on the phone is on the paper. |
| 761–781 | Headline H3b → H4a. |
| 775–797 | Camera → pane `orientacoes` (the `Orientações` section). |
| 802 | A suggestion block arrives in the section: violet/azure tint, orb, `Sugestão da IA`, origin `ouvido às 14:42` (dotted underline), the text, buttons `Descartar` and `Aceitar`. |
| 844 | **Press** `Aceitar`. Because it was heard, a dialog opens first (620 px wide). |
| 858–878 | Camera → pane `suggest-dialog`. Title `A IA sugere para Orientações`, subtitle `Ouviu na consulta. Revise e edite antes de inserir.`, quote tile (left column `14:42` over `Você`, then “Faça pausas de tela a cada 50 minutos e beba mais água.”), then a desk tile holding the article with heading `Orientações` and the label `IA escrevendo…` while the text types. Footer: `Descartar` and `Inserir no prontuário` with a `⌘↵` key cap inside the button. |
| 900 | Label becomes `Entra assim · clique para editar`. |
| 890–910 | Headline H4a → H4b. |
| 914 | **Press** in the text (caret at the end). |
| 920–948 | Typed: ` Retorno em 14 dias.` |
| 956 | **Press** `Inserir no prontuário` (the button carries the `⌘↵` key cap). Dialog closes (10 f). |
| 968–988 | Camera → pane `orientacoes`: the text is now normal record text. Hold to 1013. |

Code: suggestion block `W/ai-notebook/SuggestionCard.tsx:77-110` (`Sugestão da IA` `:92`, `Descartar` / `Aceitar` `:94-107`, editable textarea `:203-229`). Origin text `W/ai-notebook/proactive/ProactiveSuggestions.tsx:158-168`. A heard suggestion's accept opens the preview (`ProactiveSuggestions.tsx:198`: `isHeard ? setIsPreviewOpen(true) : proactive.accept(head)`). Dialog `W/ai-notebook/proactive/SuggestionPreview.tsx:103-135,209-219` (width 620 `:103`). Keys `P/proactive-suggestion.ts:142-146` (Esc, ⌘↵; no Tab). Landing toast text `P/inline-suggestion.ts:264-273` (not framed here). Room layout `apps/web/lib/room-panels.ts:24-36`, header `W/consultation-room/RoomParts.tsx:79-129`. Port: `jornada/ports/Sala.tsx` (section titles in `ports/salaState.ts:241-277`).

### B6 · Depois · mobile finish: the AI reviews, the doctor signs · f 1031–1266 (7.8 s)

Enters through seam S5 (f 1013–1031). Maria has already confirmed the end in her app, so the finish screen opens on step 2 (`M/lib/medical-record/finish-step.ts:14-27`: no handshake when `patientReady`).

| f | What happens |
| --- | --- |
| 1031 | Phone `wide`, room on the prontuário (band full, under the header), `Orientações` carrying the text inserted on the web. |
| 1041–1061 | Headline H4b → H5. |
| 1055 | **Press** `Finalizar` (header pill). Seam S6 (in-app push) f 1055–1067. |
| 1067 | Screen `Finalizar consulta`, subtitle `Maria Lima · 18 min`. The call band is on this screen too, compact. Step dots with all three labels, `Revisar e assinar` current. Sections `Antes de assinar`, `Revisão da IA` · `opcional`, `Saem como PDF assinado`, `Paciente`. The certificate line `Certificado A1, válido até 31/03/2027: a assinatura sai direto daqui.` sits in the scroll body; the footer is the button `Assinar e finalizar` alone. |
| 1069–1081 | Page scrolls (steady camera) until the `Revisão do prontuário` block is on screen. |
| 1083–1103 | Camera → pane `revisao` (that one review block). |
| 1125 | **Press** `Gerar com IA`. Orb thinking, `A IA está revisando o prontuário. Leva até 30 segundos.` |
| 1153 | The finding lands: amber dot, `Importante · Lacuna`, serif text `Sinais de alarme não foram registrados nas orientações.`, buttons `Aceitar` · `Editar` · `Rejeitar`. Hold. |
| 1175–1195 | Camera → `wide`. |
| 1209 | **Press** `Assinar e finalizar`. Button: spinner `Assinando…`, then `Finalizando…`. |
| 1238–1253 | Seam S7 (in place): step 3. The compact band is gone (the call has ended). Title `Consulta finalizada`, check mark, `Documentos assinados e enviados para o app de Maria.`, `Documentos` · `toque para abrir`, footer button `Concluir`. |
| 1266 | **Press** `Concluir`. |

Code: `Finalizar` action and push `MedicalRecordHubScreen.tsx:223-228,251-273`. Titles and subtitle `M/components/medical-record/finish/FinishFlow.tsx:365-377`. Steps `M/lib/medical-record/finish-step.ts:5`, dots `finish/FinishSteps.tsx:15-71`. Review section `FinishFlow.tsx:518`; blocks, `Gerar com IA` and the running line `M/components/ai-review/FinishReviews.tsx:11-44`; P16 label `M/lib/ai-review/review.ts:71`, levels `:28-32`, kinds `:40-56`; finding row and actions `M/components/ai-review/SuggestionItem.tsx:106-152,199-239`. Sign label `FinishFlow.tsx:378-381`, progress labels and certificate line `M/lib/medical-record/record-signing.ts:74-75,93-103`. Done step `finish/DoneStep.tsx`, body `FinishFlow.tsx:450`, `Concluir` `:386`, which goes to the completed consultation (`FinishFlow.tsx:204-213`, `toTabsThen`). Band on the finish screen: compact while the call is active and the step is not done (`FinishFlow.tsx:178-181,428`). Finish push `slide_from_right` (`M/app/(doctor)/medical-record/_layout.tsx`, `pushScreen`). Document rows and icons `finish/DocumentRows.tsx:15-89`, `M/components/medical-record/ui/DocumentIcon.tsx:5-15`.

### B7 · Depois · mobile pós-consulta dossier · f 1266–1400 (4.5 s)

| f | What happens |
| --- | --- |
| 1266–1278 | Seam S8 (in-app stack push): the dossier slides in from the right over the finish screen. |
| 1272–1292 | Headline H5 → H6. |
| 1278 | Dossier `wide`: aura header (violet, iris, azure wash), nav `Consulta finalizada`, avatar, `Maria Lima`, stats (`14:30` · `Hoje · Online`, `18 min` · `Clínica geral`, `R$ 180,00` · `Pago`). Head card `Resumo` · `Rascunho da IA` with orb, 2 lines. Tabs `Consulta` · `Paciente` · `Arquivos`. Panel `Documentos` with the tiles. |
| 1294–1314 | Camera → pane `resumo-card`. |
| 1336 | **Press** the card: it expands to the full summary (12 f). Hold. |
| 1366–1386 | Camera → `wide`. |

Code: frame and tabs `M/components/consultation/doctor/dossier/DossierFrame.tsx:35-39,98-116,176-195`. Aura `dossier/DossierAura.tsx:7-47`. Header and stats `dossier/DossierHeader.tsx:40-113`. Head card `dossier/DossierResumeCard.tsx` (`Rascunho da IA` `:11`), text built in `M/lib/consultation-dossier/summary.ts:73-102`. Panels in order `dossier/DoctorDossier.tsx:85-205`. Document tiles `dossier/DossierDocuments.tsx:30-91`. Nav title `M/components/consultation/doctor/CompletedConsultationScreen.tsx:44,111-115`. Arrival: `toTabsThen` = `popToTop` then `router.push` in the same tick (`M/hooks/platform/useDoctorStack.ts:12-30`), the completed route on the default `pushScreen` (`M/app/(doctor)/_layout.tsx:26`).

### End · f 1400–1463 (2.1 s)

The dossier stays on, `wide`; nothing else moves. Headline H6 → closing line at f 1392–1412, then it holds. No logo, no URL, no second line. Music fades out over f 1427–1463. Frame 1462 = app + closing line.

## 7. On-screen copy

| Id | On screen (f) | Line | Accent |
| --- | --- | --- | --- |
| H0 | 0–56 | `Menos digitação na consulta` | `Menos digitação` |
| H1 | 76–177 | `Antes: anamnese resumida` | `Antes` |
| H2 | 197–352 | `Durante: deslize e escreva` | `Durante` |
| H3 | 372–571 | `Peça, e a IA escreve` | `IA` |
| H3b | 591–761 | `A IA acompanha ao vivo` | `ao vivo` |
| H4a | 781–890 | `A IA ouve e sugere` | `ouve` |
| H4b | 910–1041 | `Você revisa e insere` | `Você` |
| H5 | 1061–1272 | `Depois: revise e assine` | `Depois` |
| H6 | 1292–1392 | `A consulta, já resumida` | `resumida` |
| End | 1412–1463 | `Prontuário com IA` | `com IA` |

## 8. Seams

In-app navigation is in-app motion, with the direction the app's navigator uses; only S4 and S5 are film seams. No hard cut, no crossfade of two UIs.

| Id | f | From → to | Technique | Vector (exit → entry) |
| --- | --- | --- | --- | --- |
| S1 | 141–153 | Pré-consulta → `Antes de entrar` | In-app `slide_from_bottom`, phone shell still | old page stays put and dims slightly → new page rises from the bottom edge and covers it |
| S2 | 169–197 | Pré-sala → full-screen call | In-app, same route, through the white loading card: button spinner (6 f), pré-sala content out (5 f), spinner + `Entrando na chamada` on the white card (held to f 187), then the call window grows from its 100×140 tile at the bottom-right corner to full screen over the card (f 187–196, 280 ms ease-out) | settles in place → call window grows from the bottom-right corner |
| S3 | 281–293 | Call → prontuário with band | Real gesture + shared element: the call window is the element, morphing to the band slot under the record header (280 ms ease-out, f 281–291) while the record page does its `slide_from_right` push beneath it (f 281–293) | call shrinks up into the slot under the header → record enters from the right, under the band |
| S4 | 731–749 | Phone → web | remocn `whipPan({ direction: 'left', blur: 18 })`, blur ramps in and out, pointer hidden | phone (sheet open) exits left → web window enters from the right, lands on `wide` |
| S5 | 1013–1031 | Web → phone | remocn `whipPan({ direction: 'left', blur: 18 })` | `orientacoes` pane exits left → phone enters from the right, lands on `wide` |
| S6 | 1055–1067 | Room → `Finalizar consulta` | In-app stack push | old slides left 30 % → new enters from the right |
| S7 | 1238–1253 | Step 2 → step 3 | In-place content swap: old out 5 f, new in 10 f after it is gone; header and step dots stay | settles → rises 12 px |
| S8 | 1266–1278 | Finish → dossier | In-app stack push, `slide_from_right` | finish slides left 30 % → dossier enters from the right |

In-sheet and in-place changes (not seams): the Ao vivo sheet rising (f 577–589, from the bottom edge up to its detent) and its tab swap (f 647); the web dialog opening and closing (f 844, f 956).

S8 note: the code pops to the tabs root and pushes the completed consultation in one tick. Build it as one push (the doctor home is never framed). S2 and S3 note: the call window is an overlay with its own ink-950 ground; the `video-call` route under it is the white loading card. So in S2 the window grows over white, and in S3, as the window shrinks to the band, the area it uncovers is the white card being covered by the record page arriving from the right. Window opacity stays 1 during the stage lift.

Carriers across the two film seams: the `Evolução clínica` text accepted on the phone is on the web paper at f 749; the `Orientações` text inserted on the web is on the phone paper at f 1031. Same record, two devices.

Time compression without a seam: the summary skeleton (B1) and the review run (B6) are shortened loading states; no skip effect.

## 9. Colour and house rules

- **No green.** Recolour to violet: `success` `#22C55E` / `successStrong` `#15803D` / `successSoft` `#DCFCE7` (paid dot and `Pago`, done step dots, checklist ticks, the done check, `Assinado`, `Prontuário finalizado` dot, success toast accent, the `Ouvindo` switch `M/components/medical-record/room/RoomLiveSheet.tsx:39-50`), every spark `#12FFD7` / `#9CFFEC` use (AiOrb blob and ring `M/components/ui/AiOrb.tsx:193,308,329,356`, web signal bars `W/consultation-room/VideoSlot.tsx:228`, web widget wave `W/consultation-room/SmartWidget.tsx:81`). Red (`Desligar`, live dot, the pré-consulta `Alergias` row) and amber (`Importante`, the room header allergy note) stay.
- Open on the app screen, no opener card. No logo overlay. No callouts or annotation layer.
- Camera only `wide` or a whole pane; never moves within 10 f of a press.
- Line icons only. Document icons and dossier panel art come from the app's own assets (`apps/mobile/assets/illustrations/{documents,dossier}/`); they were not in the audited snapshot, so check them for green before use.
- Every label on screen comes from the cited file. Section titles in the default model are server-defined: use the titles already in `jornada/ports/salaState.ts`.

## 10. Cut list (shipped, left out)

| Feature | Why |
| --- | --- |
| Ao vivo `Avisos` tab, the news banner under the band, answering a plan nudge | The sheet beat holds one tab change; alerts need their own setup |
| Pré-consulta AI sheet, starter chips, `Plano da IA` tab | One AI moment before the consultation is enough; the summary reads faster |
| Pré-consulta origin panel and company note | B2B detail, not a prontuário feature |
| Band detach to floating tile, edge pill, re-dock | Gesture detail; the swipe up already sells the call |
| Quick note (`Nota rápida`), `Anotações` tab | Third way to write in one film; cut for the ask bar |
| Rich text marks, section menu, model switcher, `Seções` | Editor polish, no AI story |
| Web ask bar, ask thread, proposal dialog (`Como fica no prontuário`) | Same idea as the mobile ask; shown once |
| Web smart widget, transcript panel, `Organizar` layouts, IA chat panel | Each needs a wide desktop view, unreadable in 9:16 |
| Drug picks, allergy warning on medication lines, receita editing | Needs its own beat; covered in `jornada` |
| Finalize handshake (`Pedir ao paciente para encerrar`), A3 signing, SNCR numbering | Waiting states; the story has the patient already confirmed and an A1 certificate |
| Review `Aceitar` / `Editar` / `Rejeitar`, other review kinds | One more press per finding; the finding alone shows the review |
| Web finalize sheet, web pós-consulta (CloseView), web pré-consulta and camera check | 1040 px and wider surfaces; the mobile versions read better |
| Dossier tabs `Paciente` and `Arquivos`, recording, transcript, `Enviar ao paciente`, `Marcar reconsulta`, `Analisar com IA` chips | 4.5 s for the dossier holds one press |
| Patient history with printed sections | Belongs to another film |

## 11. For the build

- New mobile ports (390×844 screen in `jornada/ports/PhoneShell.tsx`): pré-consulta, pré-sala, call stage, room record with band and ask bar, Ao vivo sheet, finish, dossier. Web: reuse `jornada/ports/Sala.tsx`, adding the suggestion block and the preview dialog. `data-pane`: `respostas`, `evolucao`, `ao-vivo`, `orientacoes`, `suggest-dialog`, `revisao`, `resumo-card`, phone `screen`.
- Reuse from `jornada/kit`: `Shot` (with a stage rect), `Cursor`, `typed`, `streamed`, `whipPan` seam, `story.ts`.
- Code check of v2 (build, 2026-11-26, detail in `PROGRESS.md`) is folded into this file: default room tab `Prontuário`; ask send drops the keyboard; S1 from the bottom; S2 through the white loading card; S3 record from the right with the band under the header; S8 a push from the right; finish band compact then gone; quote tile `14:42` over `Você`; nudge `Ok` / `Dispensar`; sheet top y ≈ 206.
- Second check (2026-11-26), also folded in: the call window mounts as a 100×140 tile at the bottom-right and morphs to full screen in 280 ms ease-out (`M/hooks/video-call/usePipWindow.ts:76,282-290,356-362`); the stage lift moves only the video view (`M/components/video-call/useStageGestures.ts:120-123`, `FloatingVideoCall.tsx:565`) inside a full-screen ink-950 window (`FloatingVideoCall.tsx:697-700`); the `Alergias` row is red (`AnamnesePanel.tsx:139-141,265`). Nothing is left marked **(verify)**.
- Port pass (2026-11-26, detail in `PROGRESS.md`), the code wins where it differs from §6: bottom bar shows `Seções` · wave icon · `Falar com a IA`; the model row `Consulta clínica · Tudo salvo` stays visible during the ask; the header allergy note ellipsizes at 390 px (one line); empty sections read `vazio`; the thread card also carries `Continuar no chat` and a close X (not pressed); the finish subtitle scrolls with the body; pré-consulta `Dor` `6 de 10` is amber and a `Pergunte sobre a anamnese` callout sits under `Respostas` (not pressed, and kept out of the `respostas` pane if it does not fit).
- Gates: stills at start, middle and end of S1–S8; a `--phone` still for every held framing, read at phone size; no-green grep plus a visual pass; frames 0 and 1462 show the app with no logo; music starts on the downbeat at frame 0 and the two whips start on bars 13 and 18.
