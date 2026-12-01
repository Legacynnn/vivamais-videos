# Prontuário ad: BRIEF v3

Status: **v3, written on the user's direction of 2026-11-26 after the v2 cut (Corvo 8/10). Build from this file.** The v2 brief is kept beside it as `BRIEF.v2.md`.

Composition `prontuario`, 1080×1920, 30 fps, **1520 f (50.7 s)**, on-screen text plus a very light music bed, no VO. 9:16 only. Doctor audience. Order Antes / Durante / Depois da consulta, doctor mobile app and doctor web app.

Source: `vivamais-monorepo` `origin/main` @ `a4fb89449`. Citations: `M` = `apps/mobile/src`, `W` = `apps/web/components/doctor`, `P` = `packages/medical-record/src`. Every product fact below was checked in code during v2 (`PROGRESS.md`); v3 changes how the film shows the product, not what the product does.

## 0. What changes from v2

The user liked the motion and that the film is not only phone mockups. The user did not like the purple ground or the mobile transitions, and wants a viewer to understand everything that happens without effort.

| | v2 | v3 |
| --- | --- | --- |
| Ground | Full-frame dark violet | Light, flat `tile` `#F6F5F9`. Violet only as accent: one word per headline, the lift outline and beam, the tap ripple. No full-violet frame anywhere |
| Framing | Camera dives into a pane; the device leaves the frame | **The device never leaves the frame.** A detail that must be read lifts out of the device, enlarged, tied to the spot it left, then goes back (§4) |
| Headlines | Slogans (`Menos digitação na consulta`) | Literal: who acts and what happens on screen (§8) |
| Taps | Finger dot, UI reacts on the same frame | Finger lands, ripple, **held 8 f**, then the UI reacts (§5) |
| Device change | Whip pan, blur 18 | Same vector, calmer: blur 8 (§9) |
| In-app navigation | Real direction, 10–12 f | Real direction, 12–14 f, and every new screen is held before the next tap |
| Music | 128 BPM track, cuts on bars | Calm bed the user is choosing; no beat grid, no cut-to-beat gate (§10) |
| Review | 4 axes | 5 axes: Clarity added (§13) |

Kept: the seven beats and their order, every real interaction and string, fixtures, the no-green rule, no logo, no opener card, the closing line.

**Scope push-back.** A lift costs about 26 f of travel plus a read hold, and each of the 13 taps now costs 8 f more. With everything from v2 the film runs 56.7 s. To land near 49 s, one thing is cut: the `Transcrição` tab change inside the Ao vivo sheet. The film is 50.7 s with it gone. If 49 s is a hard limit, the next cut is the pré-sala hold (−20 f) and the dossier expand tap (−20 f); say so and they go.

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

Seven beats, twelve taps and one swipe, nine lifts. Everything else is in the cut list (§11).

- **Web gets one beat.** The window stays whole on screen as context (nothing is read in it); the suggestion, the dialog body and the inserted text are read in lifts.
- **One AI moment before the consultation:** the anamnese summary.
- **One accept per AI surface.** The finalize review shows a finding and nobody answers it; the Ao vivo reminder is shown, not answered.
- **One lift at a time.** Never two lifted cards on screen.

## 3. Frame, ground, type

- **Ground:** flat `tile` `#F6F5F9`, full frame, every frame. No gradient, no violet field, no vignette. No logo.
- **Reels safe box (must-read):** x 88–992, y 236–1500. Nothing must-read at x > 940 while y > 1040 (action rail). Below y 1500: device edges may sit there, text and tap targets may not.
- **Headline lane:** y 236–372, one line, left at x 88. Space Grotesk 500, 60 px, tracking −0.035em, `ink.900`, **max 27 characters**. One accent word in solid `violet.600` (no gradient text: iris and azure fail contrast on the light ground). Swap: old line out in 8 f (opacity + 16 px up), new line in over 12 f once the old is gone. Never two lines on screen.
- **Stage:** x 88–992, y 396–1500 (904×1104).
- **Devices:**
  - Phone: 410×864 shell at ×1.27 (521×1097), centred in the stage, on every phone frame. Soft shadow `0 40px 80px rgba(34,8,74,.12)`.
  - Web: the room at the 1024×640 viewport inside its window chrome, white, 1 px `ink.200` border, same shadow. Rest position ×0.88 (904×565) centred in the stage. Lift position ×0.78 (799×499), top of the stage (y 396–895), centred in x.
- **Device moves:** only two, both part of a lift: the phone eases to ×0.96 about its centre while a card is out; the web window glides between rest and lift position. No other camera move exists in v3. No zoom into a pane, ever.

## 4. The lift

A lift is one real UI element leaving the device, enlarged for reading, visibly tied to where it came from.

- **Live, not a picture.** The card is the same component with the same state as in the device (it streams, types, resolves, shows its pressed state). On mobile it is the element at its real width. On web it is the same component rendered at a reading width of 380–400 px, so its text may reflow; the lift morphs the rect.
- **Size.** Scale so body text is ≥ 34 px on the 1080 canvas: mobile element ×2.3–2.4 of phone px, web card ×2.2 of its reading width. Card width ≤ 880, inside the safe box.
- **Slot.** The spot it left stays in the device as an empty slot: `violet.50` fill, 2 px `violet.400` outline at the element's own radius. The slot is on screen, uncovered, for the whole lift.
- **Position.** Phone: the card sits below the slot when the slot is in the upper half of the stage, above it otherwise, with a 40 px gap; it overlaps the phone and runs wider than it. Web: the card sits under the window, y 935–1500.
- **Beam.** Two 2 px `violet.300` lines from the slot's two nearest corners to the card's two nearest corners, the shape between them filled `violet.500` at 8 %. It draws with the lift and retracts with the return.
- **Card.** White, 1.5 px `violet.300` border, radius = element radius × scale (min 20), shadow `0 24px 60px rgba(34,8,74,.18)`.
- **Motion.** Slot outline in 6 f. Lift 14 f, the card travels from the slot rect to its place (position and size together, ease `cubic-bezier(.2,.8,.2,1)`); the phone eases to ×0.96 over the same frames. Return 12 f, the same path back, ease in-out; the outline leaves in the last 4 f.
- **Reading.** A card that must be read holds still ≥ 45 f after its text is complete.
- **Taps on a card.** When the control lives in the lifted element (send, `Aceitar`, `Gerar com IA`, the text field), the tap lands on the card. It is the same control, larger.
- **Never:** a card with no device behind it, a card covering its own slot, two cards at once, a lift or return moving during a tap's 8 f hold.

## 5. The tap

Twelve taps and one swipe. Each one must be seen before its result.

- **Finger** (phone, and cards lifted from the phone): dot ⌀ 64 px on the canvas, `violet.600` at 85 %, 3 px white ring, soft shadow. Arrives on an arc over 12 f from outside the device. Not parked: it leaves 6 f after the result.
- **Cursor** (web, and cards lifted from the web): the arrow cursor at 48 px, same arc and timing.
- **Down** at T−8: the dot scales to 0.82 in 4 f; the target takes its real pressed style; a ripple ring (`violet.500`, 3 px) grows ⌀ 64 → ⌀ 180 over 14 f, opacity 0.5 → 0, with a second ring 4 f behind it.
- **Hold** T−8 → T: nothing else moves. No lift, no return, no navigation, no headline swap landing inside these 8 f.
- **Result** at T: the UI reacts. "Tap T" in §7 names this frame; the finger is down at T−8.
- **Swipe** (B2): down with the ripple and the 8 f hold, then the dot travels with a 3 px `violet.400` trail 60 px long that fades behind it.

## 6. Fixtures

Reuse `jornada/kit/story.ts`; do not retype its strings.

- Doctor: Dra. Júlia Andrade, Clínica geral, certificate A1.
- Patient: Maria Lima, 34, Feminino, allergy ibuprofeno. Photo from `jornada` people; call footage `public/jornada/maria-call.mp4` (Mixkit, no watermark). Self tile: a still portrait of the doctor, no HeyGen clip.
- Consultation: qui. 13/08/2026, 14:30, Online, 30 min, R$ 180,00, paid.
- Pré-consulta `Resumo da IA`: `ANAMNESE.summary` joined, clamped to 3 lines.
- Motivo da consulta: `ANAMNESE.answer`. Dor: `6 de 10`. Alergias: `Ibuprofeno`. Medicamentos: `Anticoncepcional oral`.
- Ask typed on mobile: `Resuma a queixa na evolução`.
- AI text for `Evolução clínica`: `Cefaleia em pressão na testa há 3 dias, pior no fim da tarde depois de horas de tela. Sem febre.`
- Ao vivo sheet: plan and its items from `PLAN` in `story.ts`; the reminder is the first uncovered `Perguntar` item; `Última às 14:30`.
- Web heard suggestion, section `Orientações`: quote `Você` · “Faça pausas de tela a cada 50 minutos e beba mais água.”; suggestion text `Pausas de tela a cada 50 minutos. Aumentar a ingestão de água.`; origin `ouvido às 14:42`; in the dialog the quote tile has a left column with `14:42` stacked over `Você`. Doctor appends ` Retorno em 14 dias.`
- Finalize finding (P16, `Revisão do prontuário`): `Importante · Lacuna`, text `Sinais de alarme não foram registrados nas orientações.`
- Documents to sign: `Receita Simples` (Paracetamol 750 mg) and `Prontuário completo`.
- Dossier `Resumo`: `SUMMARY` from `story.ts` (queixa, hipótese `G44.2 Cefaleia do tipo tensional`, conduta, retorno).
- Clocks: as unified in the v2 build (`PROGRESS.md`, "Final polish"): the call starts at 14:30, one status-bar clock per device, `Última às 14:30`, web heard stamp `14:42`, finish subtitle `Maria Lima · 18 min`. Shift the call clock with the new frames, real time inside a beat.

## 7. Beats

Film frames at 30 fps. "Tap T" = result frame; finger down at T−8. Lifts are L1–L9.

### B1 · Antes · mobile pré-consulta · f 0–178

The app is on at frame 0, with the headline already there. No opener card.

| f | What happens |
| --- | --- |
| 0 | Phone. Screen `Pré-consulta`: hero (`Maria Lima`, `Feminino · 34 anos`), facts `Hoje, 14:30` · `Online · 30 min` · `Pago` `R$ 180,00`, tabs `Anamnese` (selected) · `Plano da IA` · `Paciente` · `Consulta`, panel `Respostas` with the AI card loading (orb, `Resumindo a anamnese…`, three skeleton bars), the well below (`Motivo da consulta`, `Dor` `6 de 10` amber, `Alergias` red, `Medicamentos`), footer button `Iniciar atendimento`. Headline H1. |
| 10–28 | **L1** lifts: the AI card (slot outline f 10, lift f 14–28), still loading. Card below the slot. |
| 46 | The card resolves, in the lift: skeleton out 5 f, then `Resumo da IA` and the 3-line summary in over 10 f. |
| 56–104 | Hold (read the summary). |
| 104–116 | L1 returns. The summary is now in the device. |
| 132 | **Tap** `Iniciar atendimento`. Seam S1 f 132–146. |
| 126–146 | Headline H1 → H2. |
| 146–170 | Screen `Antes de entrar` (pré-sala), held: identity, `Pontos de atenção`, anamnese, `Câmera e som`, footer button `Entrar na chamada`. |
| 178 | **Tap** `Entrar na chamada`. The button shows its spinner. |

Code: route chain `M/app/(doctor)/consultation/active.tsx:8` → `M/components/consultation/doctor/PreConsultationDetails.tsx:168`. Tabs `PreConsultationDetails.tsx:63-66`, tap only (`pre-consultation/UnderlineTabs.tsx:59-61`). Hero `pre-consultation/PreConsultationHeader.tsx:58-119`. AI card `pre-consultation/AnamneseSummaryBlock.tsx:25-63` (`Resumindo a anamnese…` / `Resumo da IA` at `:47`, skeleton `:51-55`, 3-line clamp `:57-59`); it sits first in `Respostas` (`pre-consultation/AnamnesePanel.tsx:197`). Well rows `AnamnesePanel.tsx:107-170`. CTA label `M/lib/consultation/doctor-details.ts:341-344`, gating and navigation `M/hooks/consultation/useConsultationStart.ts:138-166` (online pushes `/(doctor)/video-call`). Pré-sala `M/components/video-call/DoctorPreCall.tsx:79-91` (`Antes de entrar`, `Entrar na chamada`, `loading={starting}`); it is a state of the `video-call` route (`M/components/video-call/DoctorVideoCallScreen.tsx:240-262`), which presents with `roleStackOptions` = `slide_from_bottom` (`M/lib/navigation/stack-presets.ts:10-14`, `M/lib/navigation/role-stacks.ts:117`, `M/app/(doctor)/_layout.tsx:28,53`).

### B2 · Durante · mobile call, swipe up to the prontuário · f 178–350

| f | What happens |
| --- | --- |
| 178–205 | Seam S2: button spinner (f 178–184), pré-sala content out (f 184–189), white card with spinner and `Entrando na chamada` (to f 196), the call window grows from its 100×140 tile at the bottom-right to full screen (f 196–205). Status bar turns light. |
| 205–262 | Full-screen call, held: Maria full-bleed, self tile top-right, `Maria Lima` + call clock, `⋯`, grabber, four circles `Microfone` · `Câmera` · `Prontuário` · `Desligar` (red). |
| 232–252 | Headline H2 → H3. |
| 262 | Finger **down** on the grabber, ripple, held to f 270. |
| 270–294 | Drag up 110 px (phone px), with the trail. Only the video lifts (drag × 0.55) and scales to 0.94 inside the dark call window; hint `Solte para abrir o prontuário` fades in with the drag. Armed at 96 px. |
| 296 | Finger **up**: commit. Seam S3 f 296–308: the call window becomes the band under the record header while the prontuário page slides in from the right beneath it. |
| 308–350 | Room, held. Header (back, `Maria Lima`, red dot + timer + ` · 34 anos · alergia a ibuprofeno` amber, orb, `⋯`, black pill `Finalizar`), band full under it, tabs `Anamnese` · `Prontuário` (selected) · `Anotações`, paper with `Evolução clínica` `vazio`, ask bar `Peça à IA`, bottom bar `Seções` · wave icon · `Falar com a IA`. |

Code: full-bleed video and self tile `M/components/video-call/stream/StreamStage.tsx:35-59,234,299`. Header and status line `M/components/video-call/FloatingVideoCall.tsx:459-465,612`. Controls and captions `M/components/video-call/CallStageChrome.tsx:203-235`, grabber `:195-202`, hint `:246-262`. Gesture `M/components/video-call/useStageGestures.ts:51-105`; thresholds `M/lib/video-call/stage-gestures.ts:1-13` (`SWIPE_ACTIVATE 14`, `SWIPE_COMMIT 96`, `LIFT_RESIST 0.55`, `MAX_LIFT 140`, `LIFT_SCALE 0.06`), commit rule `:30-36`. Commit sets pip and pushes `/(doctor)/medical-record` (`FloatingVideoCall.tsx:367-379`); band morph 280 ms ease-out (`M/hooks/video-call/usePipWindow.ts:76,339-346`); band geometry `M/lib/video-call/call-band.ts:32-35,60-68`. Loading card `M/components/video-call/VideoCallNotice.tsx:9-16` (`bg-card`, spinner, message), shown while `stage.kind === 'in_call'` (`DoctorVideoCallScreen.tsx:224-226`); the call itself is the `FloatingVideoCall` overlay mounted above the stack (`M/app/(doctor)/_layout.tsx:60-66`). `medical-record` pushes with `pushScreen` = `slide_from_right` (`role-stacks.ts:119`). Band slot sits after `RecordHeader` in the tree (`MedicalRecordHubScreen.tsx:470-489`). Room header `M/components/medical-record/sheet/RecordHeader.tsx:54-72,152-227` (allergy note `text-warning-strong` `:160`), `Finalizar` pill `M/components/medical-record/MedicalRecordHubScreen.tsx:291-302`. Tabs `MedicalRecordHubScreen.tsx:307`, default tab `record` (`:90`), `sheet/SheetTabs.tsx:15-19`. Bottom bar `sheet/RecordBottomBar.tsx:74,117-161`. `Evolução clínica` title `P/record-modules.ts:70`.

### B3 · Durante · mobile Peça à IA · f 350–598

| f | What happens |
| --- | --- |
| 334–354 | Headline H3 → H4. |
| 364 | **Tap** the ask bar `Peça à IA`. Keyboard rises (f 364–376); the band goes compact; the tab row hides. |
| 378–392 | **L2** lifts: the ask bar (field and its send button). Card above the slot. |
| 394–426 | Typed in the card: `Resuma a queixa na evolução`. The black ↑ button pops in beside the text. |
| 442 | **Tap** ↑ (on the card). The field clears; L2 returns (f 442–454) while the keyboard goes down (f 442–452); the band returns to full, the tab row comes back. In the device the thread card `IA do prontuário` opens above the bar: `Pensando…`, then `Escrevendo em Evolução clínica…`. |
| 458 | In the device, the writing block appears inside `Evolução clínica`: azure-50 wash, label `Escrevendo Evolução clínica…`. |
| 462–476 | **L3** lifts: that AI block. Card below the slot. Card height fixed at its final size, so it does not grow while the text streams. |
| 476–534 | The AI text streams in the card, with the caret bar. |
| 540 | The block becomes the suggestion: label `Sugestão da IA · do seu pedido`, buttons `Descartar` and `Aceitar`. |
| 564 | **Tap** `Aceitar` (on the card). The text turns into normal record text; in the device the toast `Sugestão da IA no prontuário` with `Desfazer` shows. |
| 564–578 | Hold. |
| 578–590 | L3 returns: the accepted text sits in `Evolução clínica`. Device held to f 598. |

Code: bar placeholder `M/components/medical-record/ask/RoomAskBar.tsx:51`, send button `:208-226`; shown only during a live consultation (`MedicalRecordHubScreen.tsx:359`). Thread card `ask/AskThreadView.tsx:103-108,203-229`. Writing block `ask/SectionAiBlocks.tsx:110-133`, `ask/AiBlock.tsx:24-91`. Suggestion label `SectionAiBlocks.tsx:20`, buttons `:59-78`. Toast and undo `M/hooks/ai-notebook/useProactiveSuggestions.ts:100-106`, `M/lib/platform/toast.ts:52-53`. Send dismisses the keyboard (`RoomAskBar.tsx:86-93`). Band compact only while `(keyboard open or section editing or header collapsed)` (`MedicalRecordHubScreen.tsx:304,489`), tab row hidden while editing (`:507`), `M/components/video-call/CallBandChrome.tsx:65-113`.

### B4 · Durante · mobile Ao vivo sheet · f 598–730

| f | What happens |
| --- | --- |
| 586–606 | Headline H4 → H5. |
| 612 | **Tap** the wave button in the bottom bar (icon only). The band goes compact and the sheet rises (f 612–624) to its single detent just under it (sheet top y ≈ 206 of 844). The band stays lit. |
| 624–632 | Sheet held: title `Ao vivo`, switch `Ouvindo` (on, violet), tabs `IA` (selected) · `Transcrição` · `Avisos`; card `Plano da consulta` with `Acompanhar ao vivo` and `A IA confere a conversa a cada minuto. Última às 14:30.`; `Sugestões da IA` with count badge 1 and the nudge. |
| 632–646 | **L4** lifts: the nudge `Lembrete do plano` (title, its text, buttons `Ok` and `Dispensar`). Card below the slot. |
| 646–700 | Hold (read the reminder). Nobody taps it. |
| 700–712 | L4 returns. The sheet stays open into the seam; device held to f 730. |

Code: wave button and what it opens `M/components/medical-record/sheet/RecordBottomBar.tsx:60-93` (label `Ao vivo` `:74`; opens on the plan tab unless there is a critical notice). Sheet presentation `M/app/(doctor)/medical-record/_layout.tsx:10-23`, `M/lib/navigation/stack-presets.ts:90-101`, detent under the band `M/lib/video-call/call-band.ts:96-106`. Title, switch and tabs `M/components/medical-record/room/RoomLiveSheet.tsx:23-69` (`Ouvindo` / `Pausada` `:53`, tabs `:63-65`). Plan card `M/components/ai-review/plan/ConsultationPlanPanel.tsx:74-89`. Nudges `M/components/ai-review/plan/PlanNudges.tsx:35-41`, titles and button pairs `P/plan-nudges.ts:37-57` (reminder = `Ok` / `Dispensar` `:37-47`). Transcript `M/components/medical-record/room/RoomTranscript.tsx:44,64,86-101,112`. Band compact under a room sheet `M/components/video-call/CallBandSlot.tsx:56`.

### B5 · Durante · web: the AI heard it, the doctor edits it · f 748–1046

Enters through seam S4 (f 730–748).

| f | What happens |
| --- | --- |
| 748–772 | Web window at rest: prontuário left, Maria's video and Anotações right, header with the black `Finalizar`. The `Evolução clínica` text accepted on the phone is on the paper. Record scrolled so `Orientações` is mid-window. |
| 736–756 | Headline H5 → H6. |
| 772 | A suggestion block arrives in `Orientações` (10 f): tint, orb, `Sugestão da IA`, origin `ouvido às 14:42`, the text, `Descartar` and `Aceitar`. |
| 786–802 | The window glides to its lift position and **L5** lifts: the suggestion block. Card under the window. |
| 802–846 | Hold (read). |
| 854 | **Tap** `Aceitar` (on the card, arrow cursor). In the window the dialog opens (f 854–864). L5 returns (f 856–868). |
| 870–884 | **L6** lifts: the dialog body (quote tile with `14:42` over `Você` and the quote; the desk tile with heading `Orientações`; footer `Descartar` and `Inserir no prontuário` with its `⌘↵` key cap). The dialog's title bar stays in the window. |
| 884–906 | In the card: label `IA escrevendo…` while the text types. |
| 910 | Label becomes `Entra assim · clique para editar`. |
| 896–916 | Headline H6 → H7. |
| 928 | **Tap** in the text (caret at the end). |
| 932–958 | Typed: ` Retorno em 14 dias.` |
| 976 | **Tap** `Inserir no prontuário`. The dialog closes in the window and L6 returns into it (f 976–988). |
| 990–1004 | **L7** lifts: the `Orientações` section, now carrying the inserted text as normal record text. |
| 1004–1034 | Hold. |
| 1034–1046 | L7 returns; the window glides back to rest over the same frames. |

Code: suggestion block `W/ai-notebook/SuggestionCard.tsx:77-110` (`Sugestão da IA` `:92`, `Descartar` / `Aceitar` `:94-107`, editable textarea `:203-229`). Origin text `W/ai-notebook/proactive/ProactiveSuggestions.tsx:158-168`. A heard suggestion's accept opens the preview (`ProactiveSuggestions.tsx:198`: `isHeard ? setIsPreviewOpen(true) : proactive.accept(head)`). Dialog `W/ai-notebook/proactive/SuggestionPreview.tsx:103-135,209-219` (width 620 `:103`). Keys `P/proactive-suggestion.ts:142-146` (Esc, ⌘↵; no Tab). Landing toast text `P/inline-suggestion.ts:264-273` (not framed here). Room layout `apps/web/lib/room-panels.ts:24-36`, header `W/consultation-room/RoomParts.tsx:79-129`. Port: `jornada/ports/Sala.tsx` (section titles in `ports/salaState.ts:241-277`).

### B6 · Depois · mobile finish: the AI reviews, the doctor signs · f 1064–1334

Enters through seam S5 (f 1046–1064). Maria has already confirmed the end in her app, so the finish screen opens on step 2 (`M/lib/medical-record/finish-step.ts:14-27`).

| f | What happens |
| --- | --- |
| 1064–1078 | Phone, room on the prontuário (band full), `Orientações` carrying the text inserted on the web. |
| 1052–1072 | Headline H7 → H8. |
| 1086 | **Tap** `Finalizar` (header pill). Seam S6 f 1086–1100. |
| 1100–1110 | Screen `Finalizar consulta`, held: `Maria Lima · 18 min`, compact call band, step dots (three labels, `Revisar e assinar` current), sections `Antes de assinar`, `Revisão da IA` · `opcional`, `Saem como PDF assinado`, `Paciente`, footer button `Assinar e finalizar`. |
| 1110–1124 | The page scrolls until the `Revisão do prontuário` block is in the upper half of the screen. |
| 1128–1142 | **L8** lifts: the review block. Card below the slot, height fixed at its final size. |
| 1158 | **Tap** `Gerar com IA` (on the card). Orb thinking, `A IA está revisando o prontuário. Leva até 30 segundos.` |
| 1184 | The finding lands in the card: amber dot, `Importante · Lacuna`, serif text `Sinais de alarme não foram registrados nas orientações.`, buttons `Aceitar` · `Editar` · `Rejeitar`. |
| 1184–1232 | Hold (read). Nobody taps it. |
| 1232–1244 | L8 returns. |
| 1236–1256 | Headline H8 → H9. |
| 1264 | **Tap** `Assinar e finalizar`. Button: spinner `Assinando…`, then `Finalizando…` (f 1279). |
| 1292–1307 | Seam S7 (in place): step 3. The band is gone. Title `Consulta finalizada`, check mark, `Documentos assinados e enviados para o app de Maria.`, `Documentos` · `toque para abrir`, footer button `Concluir`. Held to f 1326. |
| 1334 | **Tap** `Concluir`. |

Code: `Finalizar` action and push `MedicalRecordHubScreen.tsx:223-228,251-273`. Titles and subtitle `M/components/medical-record/finish/FinishFlow.tsx:365-377`. Steps `M/lib/medical-record/finish-step.ts:5`, dots `finish/FinishSteps.tsx:15-71`. Review section `FinishFlow.tsx:518`; blocks, `Gerar com IA` and the running line `M/components/ai-review/FinishReviews.tsx:11-44`; P16 label `M/lib/ai-review/review.ts:71`, levels `:28-32`, kinds `:40-56`; finding row and actions `M/components/ai-review/SuggestionItem.tsx:106-152,199-239`. Sign label `FinishFlow.tsx:378-381`, progress labels and certificate line `M/lib/medical-record/record-signing.ts:74-75,93-103`. Done step `finish/DoneStep.tsx`, body `FinishFlow.tsx:450`, `Concluir` `:386`, which goes to the completed consultation (`FinishFlow.tsx:204-213`, `toTabsThen`). Band on the finish screen: compact while the call is active and the step is not done (`FinishFlow.tsx:178-181,428`). Finish push `slide_from_right` (`M/app/(doctor)/medical-record/_layout.tsx`, `pushScreen`). Document rows and icons `finish/DocumentRows.tsx:15-89`, `M/components/medical-record/ui/DocumentIcon.tsx:5-15`.

### B7 · Depois · mobile pós-consulta dossier · f 1334–1470

| f | What happens |
| --- | --- |
| 1334–1348 | Seam S8: the dossier slides in from the right over the finish screen. |
| 1338–1358 | Headline H9 → H10. |
| 1348–1364 | Dossier, held: aura header, nav `Consulta finalizada`, avatar, `Maria Lima`, stats, head card `Resumo` · `Rascunho da IA` with orb (2 lines), tabs `Consulta` · `Paciente` · `Arquivos`, panels `Documentos`, `Prontuário`, `Envio ao paciente`. |
| 1364–1378 | **L9** lifts: the `Resumo` card. Card below the slot, height fixed at its expanded size. |
| 1394 | **Tap** the card: it expands to the full summary (12 f). |
| 1406–1452 | Hold (read). |
| 1452–1464 | L9 returns. |

Code: frame and tabs `M/components/consultation/doctor/dossier/DossierFrame.tsx:35-39,98-116,176-195`. Aura `dossier/DossierAura.tsx:7-47`. Header and stats `dossier/DossierHeader.tsx:40-113`. Head card `dossier/DossierResumeCard.tsx` (`Rascunho da IA` `:11`), text built in `M/lib/consultation-dossier/summary.ts:73-102`. Panels in order `dossier/DoctorDossier.tsx:85-205`. Document tiles `dossier/DossierDocuments.tsx:30-91`. Nav title `M/components/consultation/doctor/CompletedConsultationScreen.tsx:44,111-115`. Arrival: `toTabsThen` = `popToTop` then `router.push` in the same tick (`M/hooks/platform/useDoctorStack.ts:12-30`), the completed route on the default `pushScreen` (`M/app/(doctor)/_layout.tsx:26`).

### End · f 1470–1520

The dossier stays on; nothing else moves. Headline H10 → closing line at f 1456–1476, then it holds. No logo, no URL, no second line. Music fades out over the last 36 f. Frame 1519 = app + closing line.

## 8. On-screen copy

Each line says who acts and what happens on screen while it is up. The accent word is the actor.

| Id | On screen (f) | Line | Chars | Accent |
| --- | --- | --- | --- | --- |
| H1 | 0–126 | `A IA resume a anamnese` | 22 | `IA` |
| H2 | 146–232 | `Você entra na chamada` | 21 | `Você` |
| H3 | 252–334 | `Deslize: o prontuário abre` | 26 | `Deslize` |
| H4 | 354–586 | `Você pede, a IA escreve` | 23 | `IA` |
| H5 | 606–736 | `A IA lembra do seu plano` | 24 | `IA` |
| H6 | 756–896 | `No computador, a IA sugere` | 26 | `IA` |
| H7 | 916–1052 | `Você edita e insere` | 19 | `Você` |
| H8 | 1072–1236 | `A IA revisa o prontuário` | 24 | `IA` |
| H9 | 1256–1338 | `Você assina e finaliza` | 22 | `Você` |
| H10 | 1358–1456 | `A consulta já sai resumida` | 26 | `resumida` |
| End | 1476–1520 | `Prontuário com IA` | 17 | `com IA` |

## 9. Seams

In-app navigation is in-app motion with the direction the app's navigator uses; only S4 and S5 are film seams. No hard cut, no crossfade of two UIs. No lift is out during any seam.

| Id | f | From → to | Technique | Vector (exit → entry) |
| --- | --- | --- | --- | --- |
| S1 | 132–146 | Pré-consulta → `Antes de entrar` | In-app `slide_from_bottom`, phone shell still | old page stays put and dims slightly → new page rises from the bottom edge and covers it |
| S2 | 178–205 | Pré-sala → full-screen call | In-app, same route, through the white loading card; then the call window grows from its 100×140 tile (280 ms ease-out) | settles in place → call window grows from the bottom-right corner |
| S3 | 296–308 | Call → prontuário with band | Real gesture + shared element: the call window morphs to the band slot under the record header (280 ms ease-out) while the record page does its `slide_from_right` push beneath it | call shrinks up into the slot → record enters from the right, under the band |
| S4 | 730–748 | Phone → web | Device push on the shared light ground: remocn `whipPan({ direction: 'left', blur: 8 })`, pointer hidden | phone (sheet open) exits left → web window enters from the right, lands at rest |
| S5 | 1046–1064 | Web → phone | remocn `whipPan({ direction: 'left', blur: 8 })` | web window exits left → phone enters from the right |
| S6 | 1086–1100 | Room → `Finalizar consulta` | In-app stack push | old slides left 30 % → new enters from the right |
| S7 | 1292–1307 | Step 2 → step 3 | In-place swap, sequential: old body out, then new body in; header and footer button stay opaque, labels switch at the handover (as built in v2 round 4) | settles → rises 12 px |
| S8 | 1334–1348 | Finish → dossier | In-app stack push, `slide_from_right`, built as one push | finish slides left 30 % → dossier enters from the right |

Lifts are not seams. Their vector is always slot → card → slot.

Carriers across the two film seams: the `Evolução clínica` text accepted on the phone is on the web paper at f 748; the `Orientações` text inserted on the web is on the phone paper at f 1064. Same record, two devices.

Under the call overlay the `video-call` route is the white loading card; the call window has its own ink-950 ground. Build what the code draws.

## 10. Music

- A very light, calm bed, low in the mix. The user is choosing among `bgm_004`, `music-calm-piano` and `music-calm-ambient` (previews in `remotion/out/musica/`). When chosen, it replaces `remotion/public/prontuario/music.wav`.
- No beat grid: frames in §7 do not follow bars, and there is no cut-to-beat gate. Start the track at its first sound at frame 0; fade out over the last 36 f.
- Level: bed only, around −26 LUFS as in the previews.

## 10b. Colour and house rules

- **No green.** As in v2: every `success` and every spark use recoloured to violet (paid dot and `Pago`, done step dots, checklist ticks, the done check, `Assinado`, success toast accent, the `Ouvindo` switch, the AiOrb, web signal bars, web widget wave). Red (`Desligar`, live dot, the pré-consulta `Alergias` row) and amber (`Importante`, `Dor`, the room header allergy note) stay.
- **Violet is an accent.** Allowed outside the app UI: the headline accent word, slot outline and fill, beam, card border, tap ripple, finger dot. Nothing else. The app's own violet (buttons, orb, washes) stays as the app has it.
- Open on the app screen, no opener card. No logo overlay.
- Line icons only. Every label on screen comes from the cited file.

## 11. Cut list (shipped, left out)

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
| Ao vivo `Transcrição` tab (was in v2, f 647–675) | v3 gives every must-read detail a lift and every tap a held beat; the sheet beat holds one lift, and the plan reminder is the AI moment |

## 12. For the build

- The ports and scene state from v2 stay (`ports/`, `scenes/`); v3 rebuilds framing, ground, headlines, pointer and the timeline on top of them.
- Timeline: new frames in §7 and §8, total 1520. Shots: phone-a 0–748, web 748–1064, phone-b 1064–1520; seams at 730 and 1046.
- Replace every `Shot` pane key with the fixed device framing plus a `Lift` layer: given a `data-pane` (or a new `data-lift`) id, it measures the slot rect in the device, hides the element there, draws the slot, the beam and the card, and renders the live element in the card. Lift ids: `l1-resumo-ia`, `l2-ask`, `l3-evolucao-ai`, `l4-nudge`, `l5-suggestion`, `l6-dialog-body`, `l7-orientacoes`, `l8-revisao`, `l9-resumo`.
- Pointer: new finger and cursor per §5 with the ripple; every tap in the scene files moves to down = T−8.
- `Ground` for this film: flat `tile`. `Headline.tsx`: `ink.900`, accent solid `violet.600`.
- LiveSheet: the `Transcrição` tab state is no longer used.
- Gates: a still at start, middle and end of every lift (L1–L9) and every seam (S1–S8); on every held lift frame the device, the slot and the beam are visible and the card does not cover its slot; body text in a card ≥ 34 px on the canvas; a `--phone` still for every held frame, read at phone size; the 8 f hold visible before each of the 12 taps and the swipe; no full-violet frame (ground sample = `#F6F5F9` on frames 0, 760, 1519); no-green grep plus a visual pass; frames 0 and 1519 show the app with no logo.

## 13. Review axes (Corvo)

Five axes, each scored out of 10: Transitions, Animation, Legibility, Product truth, **Clarity**. Shippable = Overall ≥ 8 and Clarity ≥ 8.

Clarity is scored by watching once, muted, at phone size, without the brief:

1. After each beat, can a viewer say who acted (the AI or the doctor) and what changed? One sentence per beat; a beat that needs a second viewing fails.
2. Does the headline on screen describe the action on screen at that moment, and is it up for ≥ 45 f?
3. For every lift: is it obvious which spot in the device it came from (slot and beam visible on every held frame), and is the device still there?
4. For every tap: is the finger or cursor seen landing, with the ripple, before the UI reacts? Is the target identifiable?
5. Is there any stretch longer than 1 s where the thing that matters is not readable at phone size?
6. Is anything moving that does not help understanding (two things moving at once, motion during a hold)?
