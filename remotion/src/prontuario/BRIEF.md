# Prontuário ad: BRIEF v4

Status: **v4 draft, written on the user's direction of 2026-11-27 after the v3 cut (Corvo 8, Clarity 8). Not approved. Do not build.** Two things come first: the user approves the VO script (§3), and a voice is chosen. Frames lock only after the VO audio exists. The v3 brief is kept as `BRIEF.v3.md`, v2 as `BRIEF.v2.md`.

Composition `prontuario`, 1080×1920, 30 fps, **VO-driven, about 50 s (target 45–55 s)**. Voiceover, no music. 9:16 only. Doctor audience. Order Antes / Durante / Depois da consulta, doctor mobile app and doctor web app.

Source: `vivamais-monorepo` `origin/main` @ `a4fb89449`. Citations: `M` = `apps/mobile/src`, `W` = `apps/web/components/doctor`, `P` = `packages/medical-record/src`. Product facts were checked in code during v2 and v3 (`PROGRESS.md`); v4 changes how the film is told and shot, not what the product does.

## 0. What changes from v3

The user's words: drop the music; a beautiful, velvety pt-BR voice that tells more about each screen than the text on it; highlights more discreet and on screen for less time; and "I don't want just the phone mockup with text on top; things more in motion and prettier."

| | v3 | v4 |
| --- | --- | --- |
| Sound | Calm music bed | **Voiceover only.** No music |
| Who explains | 11 literal headlines | The voice explains (what the doctor gains, why it matters). On-screen text is a short label that names the thing; it never repeats the voice |
| Timing | Fixed frames | **VO-driven.** Each beat lasts as long as its line plus a short pad; events land on the line's anchor words |
| Picture | Phone flat and centred, headline on top, 9 lifts | **A light studio shot with one continuous camera**: the device is an object in 3D space, the camera orbits, pushes to macro, racks focus, shows phone and web together (§5) |
| Lifts | ×1.85 of the device, slot + beam, held 1.5–2 s | **2 small lifts**: ×1.3, soft shadow, no beam, no outline, held ≤ 30 f (§6). Reading is done by the camera going close |
| Phone ↔ web | Whip pan | Both devices in one frame; a truck and a rack focus change which one is read |
| Chapter | None | `Antes`, `Durante`, `Depois` as three kinetic type moments in depth behind the device |

Kept: seven beats and their order, every real interaction and string, fixtures, light `tile` ground, violet as accent, no green, no logo, no opener card, never a crossfade of two UIs, taps seen before their result, the `Transcrição` tab cut.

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

Seven beats and a close, eight VO lines, twelve taps and one swipe.

- The voice carries the argument, so each beat now shows one clear action, at the pace of its line. Web still gets one beat.
- Shorter than v3 per beat in three places because the lifts are gone: B3 (ask), B5 (web), B6 (finish).
- **Risk to name now:** with no music, any gap between lines is plain silence. Gaps stay ≤ 0.7 s. If the picture needs longer than the line in some beat, the fix is a longer line, not a longer silence.

## 3. VO script (for approval)

pt-BR, about 2.3 words per second, 106 words, about 46 s of speech plus pauses. One line per beat. The voice speaks to the doctor as `você` and calls the AI `ela` after the first mention.

| Id | Beat | Line | Words | Est. | Anchor word → what happens on screen |
| --- | --- | --- | --- | --- | --- |
| V1 | B1 Antes | Antes da consulta, a IA já resumiu a anamnese. Você entra sabendo o que importa. | 15 | 6.5 s | `resumiu` → the summary resolves · `entra` → tap `Iniciar atendimento` |
| V2 | B2 Durante | Na chamada, o prontuário abre com um gesto, sem perder a paciente de vista. | 14 | 6.1 s | `chamada` → the call fills the screen · `gesto` → the swipe commits · `de vista` → the video docks as the band |
| V3 | B3 Durante | Precisa registrar? É só pedir. A IA escreve, e só entra o que você aceitar. | 15 | 6.5 s | `pedir` → the ask is typed and sent · `escreve` → text streams into `Evolução clínica` · `aceitar` → tap `Aceitar` |
| V4 | B4 Durante | Enquanto vocês conversam, ela acompanha seu plano e lembra o que falta perguntar. | 13 | 5.7 s | `acompanha` → the Ao vivo sheet is up · `lembra` → the reminder comes forward |
| V5 | B5 Durante | No computador, ela ouve sua orientação e sugere o texto. Você ajusta e insere. | 14 | 6.1 s | `computador` → focus racks to the web window · `sugere` → the suggestion block arrives · `ajusta` → typing in the dialog · `insere` → tap `Inserir no prontuário` |
| V6 | B6 Depois | No fim, a IA revisa o prontuário e aponta lacunas. Você assina ali mesmo. | 13 | 5.7 s | `revisa` → tap `Gerar com IA` · `lacunas` → the finding lands · `assina` → tap `Assinar e finalizar` |
| V7 | B7 Depois | A consulta já sai resumida, e os documentos vão para a paciente. | 12 | 5.2 s | `resumida` → the `Resumo` card expands · `documentos` → the camera settles on the document tiles |
| V8 | Close | Prontuário com IA, da Viva Mais. Menos digitação, mais atenção. | 10 | 4.3 s | `Prontuário com IA` → the closing line lands |

Every claim is something the film shows and the code does: the summary (B1), the swipe and band (B2), ask → stream → accept (B3), the plan reminder (B4), the heard suggestion edited then inserted (B5), the P16 review and signing in the app (B6), the AI summary and `Documentos assinados e enviados para o app de Maria` (B7).

**Voice direction.** Warm, low-mid, close, unhurried; a colleague explaining, not an announcer. Smooth onsets, no smile-voice, no upward sales lift at the end of a line. Neutral Brazilian accent. `IA` is said "i-á". Short breath between the two sentences of a line.

**Delivery and mix.** One audio file per line (V1–V8), so each can be placed and re-timed alone. Around −18 LUFS integrated, true peak ≤ −3 dB: present but soft. No music, no bed. Optional and off by default: quiet UI sounds on taps (ask the user before adding any).

**The voice is not chosen yet** (the pt-BR library voices are blocked on the current API tier; the Maestro is handling it with the user). No HeyGen voice, per house rules.

## 4. Timing is VO-driven

- Beat length = its line's measured duration + pad. Pad: 0.4–0.7 s after the line (never more), and B1 opens with 0.5 s of picture before V1 starts.
- Inside a beat, the anchor words in §3 set the event frames. Order of work: generate the VO → transcribe with word timings → place the anchors → then fix every other frame in the beat around them.
- A tap's result lands on its anchor word; the finger is down 8 f before it.
- Frames in §9 are **estimates** from word counts (2.3 words/s), given as offsets from the start of each beat. Estimated total: 1515 f (50.5 s). They are replaced by measured frames once the audio exists; the brief gets a v4.1 with the locked table.

| Beat | Line | Est. length |
| --- | --- | --- |
| B1 | V1 | 225 f (0.5 s lead + 6.5 s + pad) |
| B2 | V2 | 200 f |
| B3 | V3 | 212 f |
| B4 | V4 | 188 f |
| B5 | V5 | 204 f |
| B6 | V6 | 190 f |
| B7 | V7 | 172 f |
| Close | V8 | 124 f (line + 1 s hold) |

## 5. Picture: one studio, one camera

The film is a single continuous shot in a light studio. Devices are objects with thickness and a soft contact shadow; the camera moves between framings and never cuts.

**Ground.** Flat `tile` `#F6F5F9`, full frame, every frame. A soft contact shadow under each device. No gradient field, no violet frame, no logo.

**Safe box.** Must-read: x 88–992, y 236–1500. Nothing must-read at x > 940 while y > 1040. Device edges, type in depth and soft-focus objects may run past the box; text to be read and tap targets may not.

**Depth.** Three planes: back (chapter word), middle (devices), front (a lifted element, the finger). Planes shift against each other when the camera moves (parallax). Out-of-focus planes are blurred 6–10 px.

**Camera grammar.** Seven framings; every move between them is one eased move (18–28 f, ease in-out), and it is always caused by something: a tap, a gesture, a new screen, the voice naming a place.

| Framing | What it is | Limits |
| --- | --- | --- |
| `hero` | Whole phone, 3/4 view: rotateY ±10–14°, rotateX 4–6°, about ×1.15 | Establishing and exits. Nothing is read here |
| `front` | Whole phone, flat to camera (≤ 3°), ×1.27 | Taps on full screens, in-app navigation |
| `macro` | Camera close on one region: device ×2.2–2.4, tilt ≤ 6°, at least one bezel edge or the notch still in frame; the rest of the screen falls out of focus | All reading. Body text ≥ 34 px on the canvas. Always reached by a move from a wider framing, never by a cut |
| `orbit` | 20–30° arc around the device while a screen changes | In transit only; nothing is read during an orbit |
| `layers` | The phone at about 30° with its real layers separated in depth (§9 B4) | One use |
| `two-up` | Phone and web window in one frame, one sharp and one soft | B5 entry and exit |
| `drift` | A constant push-in of 3–4 % under any hold (remocn `drift`) | So no frame is static |

**Rules of motion** (motion-doctrine): the way a move ends is the way the next begins (same direction, matched speed); a camera move never shares a frame with a tap's 8 f hold; one thing leads at a time (camera or UI, not both changing direction together); stillness is allowed only on a drift, right before a result.

**Never:** a region floating with no device around it, a cut, a crossfade of two UIs, a spin for its own sake, a tilt over 6° while text is being read.

**remocn parts** (read each page on remocn.dev before use; do not guess props):

| Use | Component |
| --- | --- |
| Perspective plane and camera keys for a device | `stage` (already in `components/remocn/stage`), or the same math in our own `Shot3D` if `stage` cannot hold two devices |
| Ambient push-in on holds | `drift` |
| Planes sliding at different speeds | `parallax-depth` with our own layers, or its `1 / depth` rule applied in `Shot3D` |
| B4 separated layers | Idea of `exploded-view` (slabs spring apart, hold, click back); built with the real UI layers, no leader lines, no number labels |
| Rack focus | Per-plane blur swap over 14 f (in scene). `focus-pull` is a scene-to-scene transition and is **not** used: the film has no scene cuts |
| Cursor on web | `simulated-cursor` click ripple, or the v3 `Tap` |
| Not used | `whip-pan` (replaced by `two-up`), `turntable` (a full spin reads as a gimmick), captions (see open questions) |

## 6. Lifts, small

Two only: the web suggestion block (B5) and the review finding (B6). Elsewhere the camera goes to the detail.

- Scale ×1.3 of its size in the device; it rises toward the camera along its own normal, it does not travel across the frame.
- Shadow `0 12px 32px rgba(34,8,74,.10)`. No beam, no outline, no card border. The spot it left keeps a `violet.50` fill.
- Out 10 f, held ≤ 30 f, back 8 f. Live component, same state.
- The camera is already in `macro` on that region, so the lift reads as the element coming forward into focus.

## 7. On-screen text

Three kinds, all Space Grotesk, `ink.900`, accent `violet.600`.

**Chapter word** (kinetic, three times): `Antes`, `Durante`, `Depois`. 240 px, weight 500, on the back plane, partly hidden by the device. It rises out of a mask letter by letter (stagger 2 f, 16 f total) as the chapter starts, holds about 1 s with parallax, then shrinks and travels to the label lane to become the eyebrow. `Durante` stays as eyebrow through B2–B5.

**Label** (one per beat): lane y 236–372, left at x 88. Eyebrow 28 px `violet.600` (the chapter) over a 52 px label, max 22 characters. Swap: old out 8 f, new in 12 f once the old is gone. It names the thing; the voice says what it does for the doctor.

| Beat | Eyebrow | Label |
| --- | --- | --- |
| B1 | `Antes` | `Anamnese resumida` |
| B2 | `Durante` | `Chamada e prontuário` |
| B3 | `Durante` | `Peça à IA` |
| B4 | `Durante` | `Plano ao vivo` |
| B5 | `Durante` | `Sugestão ouvida` |
| B6 | `Depois` | `Revisão e assinatura` |
| B7 | `Depois` | `Resumo da consulta` |

**Closing line** (kinetic): `Prontuário com IA`, 96 px, two lines (`Prontuário` / `com IA`, the second in `violet.600`), words rise from a mask as V8 says them. It replaces the label. No logo, no URL.

## 7b. Taps

As v3 §5, on the tilted device: finger dot ⌀ 64 px (`violet.600`, white ring; white dot on dark targets), arc in over 12 f, down 8 f before the result with the double ripple, nothing else moving during those 8 f, leaves 6 f after. Web: arrow cursor 48 px. Taps happen in `front` or `macro`, never in `hero`, `orbit` or `layers`. Aim off the label so the dot never covers the text.

## 8. Fixtures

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

## 9. Beats

Offsets are frames from the start of the beat, estimated (§4). "Tap" = result frame; finger down 8 f earlier.

### B1 · Antes · mobile pré-consulta · V1 · est. 225 f

| f | Camera | What happens |
| --- | --- | --- |
| 0 | `macro` on the AI card, tilt 6°, the rest of the screen soft | The app is on at frame 0: the AI card loading in `Respostas` (orb, `Resumindo a anamnese…`, skeleton bars), hero `Maria Lima` soft above it. Chapter word `Antes` rising behind the phone's edge. |
| 15 | drift | V1 starts. |
| ~50 | drift | On `resumiu`: skeleton out 5 f, `Resumo da IA` and the 3-line summary in over 10 f. |
| 60–100 | drift | Read. Label `Anamnese resumida` in as the chapter word shrinks into the eyebrow. |
| 100–126 | `macro` → `front`, pulling back and untilting; the whole screen comes into focus | Pré-consulta whole: facts, tabs, well (`Dor` amber, `Alergias` red), footer `Iniciar atendimento`. |
| ~150 | `front` | On `entra`: **tap** `Iniciar atendimento`. Seam S1 (14 f): `Antes de entrar` rises from the bottom. |
| 164–200 | `front`, drift | Pré-sala held: identity, `Pontos de atenção`, `Câmera e som`, `Entrar na chamada`. |
| ~210 | `front` | **Tap** `Entrar na chamada`: button spinner. |

Code: route chain `M/app/(doctor)/consultation/active.tsx:8` → `M/components/consultation/doctor/PreConsultationDetails.tsx:168`. Tabs `PreConsultationDetails.tsx:63-66`, tap only (`pre-consultation/UnderlineTabs.tsx:59-61`). Hero `pre-consultation/PreConsultationHeader.tsx:58-119`. AI card `pre-consultation/AnamneseSummaryBlock.tsx:25-63` (`Resumindo a anamnese…` / `Resumo da IA` at `:47`, skeleton `:51-55`, 3-line clamp `:57-59`); it sits first in `Respostas` (`pre-consultation/AnamnesePanel.tsx:197`). Well rows `AnamnesePanel.tsx:107-170`. CTA label `M/lib/consultation/doctor-details.ts:341-344`, gating and navigation `M/hooks/consultation/useConsultationStart.ts:138-166` (online pushes `/(doctor)/video-call`). Pré-sala `M/components/video-call/DoctorPreCall.tsx:79-91` (`Antes de entrar`, `Entrar na chamada`, `loading={starting}`); it is a state of the `video-call` route (`M/components/video-call/DoctorVideoCallScreen.tsx:240-262`), which presents with `roleStackOptions` = `slide_from_bottom` (`M/lib/navigation/stack-presets.ts:10-14`, `M/lib/navigation/role-stacks.ts:117`, `M/app/(doctor)/_layout.tsx:28,53`).

### B2 · Durante · mobile call, swipe up to the prontuário · V2 · est. 200 f

| f | Camera | What happens |
| --- | --- | --- |
| 0–27 | `front` → `orbit` 24° to the right, starting when the call window starts to grow | Seam S2: spinner, white card `Entrando na chamada`, the call window grows from its tile to full screen. Chapter word `Durante` rises behind the phone during the orbit. |
| 27–80 | `hero` (right 3/4), drift | V2 from f 10. On `chamada` the call is full: Maria full-bleed, self tile, call clock, the four circles. Label `Chamada e prontuário`. |
| 80–98 | `hero` → `front` | Camera squares up for the gesture. |
| ~106 | `front` | Finger **down** on the grabber, ripple, 8 f hold. |
| 114–138 | `front`; the camera tilts up 3° with the drag (the gesture pulls the view) | Drag up 110 px: only the video lifts and scales to 0.94 in the dark window; hint `Solte para abrir o prontuário`. |
| ~140 | `front` | On `gesto`: finger **up**, commit. Seam S3 (12 f): the call window becomes the band under the record header; the prontuário slides in from the right beneath it. |
| 152–200 | `front`, drift | On `de vista`: the room, band full with Maria live, tabs, `Evolução clínica` `vazio`, ask bar `Peça à IA`. |

Code: full-bleed video and self tile `M/components/video-call/stream/StreamStage.tsx:35-59,234,299`. Header and status line `M/components/video-call/FloatingVideoCall.tsx:459-465,612`. Controls and captions `M/components/video-call/CallStageChrome.tsx:203-235`, grabber `:195-202`, hint `:246-262`. Gesture `M/components/video-call/useStageGestures.ts:51-105`; thresholds `M/lib/video-call/stage-gestures.ts:1-13` (`SWIPE_ACTIVATE 14`, `SWIPE_COMMIT 96`, `LIFT_RESIST 0.55`, `MAX_LIFT 140`, `LIFT_SCALE 0.06`), commit rule `:30-36`. Commit sets pip and pushes `/(doctor)/medical-record` (`FloatingVideoCall.tsx:367-379`); band morph 280 ms ease-out (`M/hooks/video-call/usePipWindow.ts:76,339-346`); band geometry `M/lib/video-call/call-band.ts:32-35,60-68`. Loading card `M/components/video-call/VideoCallNotice.tsx:9-16` (`bg-card`, spinner, message), shown while `stage.kind === 'in_call'` (`DoctorVideoCallScreen.tsx:224-226`); the call itself is the `FloatingVideoCall` overlay mounted above the stack (`M/app/(doctor)/_layout.tsx:60-66`). `medical-record` pushes with `pushScreen` = `slide_from_right` (`role-stacks.ts:119`). Band slot sits after `RecordHeader` in the tree (`MedicalRecordHubScreen.tsx:470-489`). Room header `M/components/medical-record/sheet/RecordHeader.tsx:54-72,152-227` (allergy note `text-warning-strong` `:160`), `Finalizar` pill `M/components/medical-record/MedicalRecordHubScreen.tsx:291-302`. Tabs `MedicalRecordHubScreen.tsx:307`, default tab `record` (`:90`), `sheet/SheetTabs.tsx:15-19`. Bottom bar `sheet/RecordBottomBar.tsx:74,117-161`. `Evolução clínica` title `P/record-modules.ts:70`.

### B3 · Durante · mobile Peça à IA · V3 · est. 212 f

| f | Camera | What happens |
| --- | --- | --- |
| ~12 | `front` | V3 from f 6. **Tap** the ask bar `Peça à IA`. Keyboard rises (12 f); the band goes compact; the tab row hides. Label `Peça à IA`. |
| 24–44 | `front` → `macro` on the ask bar, pushing in and down; the keyboard goes soft in the foreground, the bar sharp | |
| 44–72 | `macro`, drift | On `pedir`: typed `Resuma a queixa na evolução`; the black ↑ pops in. |
| ~82 | `macro` | **Tap** ↑. The field clears, the keyboard goes down (10 f), the band returns to full, the tab row comes back. |
| 90–110 | `macro` travels up the screen from the ask bar to `Evolução clínica` (the request goes to the record; the camera goes with it) | Thread card `IA do prontuário` passes: `Escrevendo em Evolução clínica…`. The writing block appears (azure-50 wash). |
| 110–150 | `macro` on the section, drift | On `escreve`: the AI text streams with the caret bar. |
| ~156 | `macro` | The block becomes the suggestion: `Sugestão da IA · do seu pedido`, `Descartar`, `Aceitar`. |
| ~178 | `macro` | On `aceitar`: **tap** `Aceitar`. The text turns into normal record text. |
| 186–212 | `macro` → `front` | Toast `Sugestão da IA no prontuário` · `Desfazer` in view as the camera pulls back. |

Code: bar placeholder `M/components/medical-record/ask/RoomAskBar.tsx:51`, send button `:208-226`; shown only during a live consultation (`MedicalRecordHubScreen.tsx:359`). Thread card `ask/AskThreadView.tsx:103-108,203-229`. Writing block `ask/SectionAiBlocks.tsx:110-133`, `ask/AiBlock.tsx:24-91`. Suggestion label `SectionAiBlocks.tsx:20`, buttons `:59-78`. Toast and undo `M/hooks/ai-notebook/useProactiveSuggestions.ts:100-106`, `M/lib/platform/toast.ts:52-53`. Send dismisses the keyboard (`RoomAskBar.tsx:86-93`). Band compact only while `(keyboard open or section editing or header collapsed)` (`MedicalRecordHubScreen.tsx:304,489`), tab row hidden while editing (`:507`), `M/components/video-call/CallBandChrome.tsx:65-113`.

### B4 · Durante · mobile Ao vivo sheet · V4 · est. 188 f

| f | Camera | What happens |
| --- | --- | --- |
| ~14 | `front` | V4 from f 6. **Tap** the wave button (icon only). The band goes compact; the sheet rises (12 f) to its detent under the band. Label `Plano ao vivo`. |
| 26–40 | `front`, drift | Sheet held: `Ao vivo`, switch `Ouvindo` (violet), tabs `IA` · `Transcrição` · `Avisos`, `Plano da consulta`, `Sugestões da IA` 1. |
| 40–66 | `front` → `layers`: the camera orbits 30° left and rises a little, and as it does the phone's real layers separate along depth | On `acompanha`. Back to front: the prontuário page; the call band with Maria live; the Ao vivo sheet; and nearest the camera, the `Lembrete do plano` reminder. Gaps 60–90 px. Each layer keeps its real position in x and y: seen from the front they are the screen. Layers spring apart back to front, 3 f apart. |
| 66–86 | `layers`, rack focus from the sheet to the reminder | On `lembra`: the reminder is sharp and nearest: title `Lembrete do plano`, its text, `Ok`, `Dispensar`. Text ≥ 34 px on the canvas here (push in if needed). Nobody taps it. |
| 86–130 | `layers`, drift | Read. |
| 130–156 | `layers` → `front`: the layers click back together as the camera returns | The sheet stays open. |
| 156–188 | `front` → `two-up` begins (see B5) | |

Code: wave button and what it opens `M/components/medical-record/sheet/RecordBottomBar.tsx:60-93` (label `Ao vivo` `:74`; opens on the plan tab unless there is a critical notice). Sheet presentation `M/app/(doctor)/medical-record/_layout.tsx:10-23`, `M/lib/navigation/stack-presets.ts:90-101`, detent under the band `M/lib/video-call/call-band.ts:96-106`. Title, switch and tabs `M/components/medical-record/room/RoomLiveSheet.tsx:23-69` (`Ouvindo` / `Pausada` `:53`, tabs `:63-65`). Plan card `M/components/ai-review/plan/ConsultationPlanPanel.tsx:74-89`. Nudges `M/components/ai-review/plan/PlanNudges.tsx:35-41`, titles and button pairs `P/plan-nudges.ts:37-57` (reminder = `Ok` / `Dispensar` `:37-47`). Transcript `M/components/medical-record/room/RoomTranscript.tsx:44,64,86-101,112`. Band compact under a room sheet `M/components/video-call/CallBandSlot.tsx:56`.

### B5 · Durante · web: the AI heard it, the doctor edits it · V5 · est. 204 f

No seam: the camera pulls back and trucks right; the web window was beside the phone all along.

| f | Camera | What happens |
| --- | --- | --- |
| −32–0 | `front` → `two-up`: pull back and truck right. Phone left and nearer, going soft; web window right and further, sharp | The web room: prontuário, Maria's video, header with `Finalizar`. The `Evolução clínica` text accepted on the phone is on the web paper: same record, both devices in frame. |
| 0–20 | `two-up` → `macro` on the web record column around `Orientações` (window edge and its header still in frame); the phone slides out of frame left, soft | V5 from f 4. On `computador` the window is sharp. Label `Sugestão ouvida`. |
| ~46 | `macro`, drift | On `sugere`: the suggestion block arrives in `Orientações` (10 f): `Sugestão da IA`, `ouvido às 14:42`, the text, `Descartar`, `Aceitar`. |
| 56–96 | `macro` | **Small lift**: the block comes forward ×1.3 (out 10 f, hold ≤ 30 f); cursor arrives. |
| ~96 | `macro` | **Tap** `Aceitar` (on the block). The block goes back (8 f) and the dialog opens in the window (10 f): `A IA sugere para Orientações`, quote tile `14:42` over `Você`, the desk tile with `Orientações`. |
| 106–124 | `macro` re-centres on the dialog (a short push; the dimmed room stays around it) | `IA escrevendo…` while the text types, then `Entra assim · clique para editar`. |
| ~132 | `macro` | **Tap** in the text (caret at the end). |
| 136–160 | `macro`, drift | On `ajusta`: typed ` Retorno em 14 dias.` |
| ~172 | `macro` | On `insere`: **tap** `Inserir no prontuário`. The dialog closes (10 f); the text is in `Orientações` as normal record text. |
| 182–204 | `macro` → `two-up`: pull back, truck left; rack focus from the window to the phone | The phone's room shows `Orientações` with the same inserted text. The window slides out right, soft. |

Code: suggestion block `W/ai-notebook/SuggestionCard.tsx:77-110` (`Sugestão da IA` `:92`, `Descartar` / `Aceitar` `:94-107`, editable textarea `:203-229`). Origin text `W/ai-notebook/proactive/ProactiveSuggestions.tsx:158-168`. A heard suggestion's accept opens the preview (`ProactiveSuggestions.tsx:198`: `isHeard ? setIsPreviewOpen(true) : proactive.accept(head)`). Dialog `W/ai-notebook/proactive/SuggestionPreview.tsx:103-135,209-219` (width 620 `:103`). Keys `P/proactive-suggestion.ts:142-146` (Esc, ⌘↵; no Tab). Landing toast text `P/inline-suggestion.ts:264-273` (not framed here). Room layout `apps/web/lib/room-panels.ts:24-36`, header `W/consultation-room/RoomParts.tsx:79-129`. Port: `jornada/ports/Sala.tsx` (section titles in `ports/salaState.ts:241-277`).

### B6 · Depois · mobile finish: the AI reviews, the doctor signs · V6 · est. 190 f

Maria has already confirmed the end in her app, so the finish screen opens on step 2 (`M/lib/medical-record/finish-step.ts:14-27`).

| f | Camera | What happens |
| --- | --- | --- |
| 0–14 | `two-up` → `front` | Chapter word `Depois` rises behind the phone. V6 from f 6. |
| ~22 | `front` | **Tap** `Finalizar`. Seam S6 (14 f): `Finalizar consulta` enters from the right. Label `Revisão e assinatura`. |
| 36–56 | `front` → `macro` on the review block, as the page scrolls to it (scroll and push are one move, same direction) | `Revisão do prontuário`, `Gerar com IA`. |
| ~66 | `macro` | On `revisa`: **tap** `Gerar com IA`. Orb thinking, `A IA está revisando o prontuário. Leva até 30 segundos.` |
| ~92 | `macro` | On `lacunas`: the finding lands and comes forward as the **small lift** (hold ≤ 30 f): amber dot, `Importante · Lacuna`, `Sinais de alarme não foram registrados nas orientações.`, `Aceitar` · `Editar` · `Rejeitar`. Nobody taps it. |
| 122–142 | `macro` → `front`, moving down to the footer | The lift is back in place before the move starts. |
| ~150 | `front` | On `assina`: **tap** `Assinar e finalizar`. `Assinando…`, then `Finalizando…`. |
| 166–181 | `front`, drift | Seam S7 (in place, sequential): `Consulta finalizada`, check mark, `Documentos assinados e enviados para o app de Maria.`, `Concluir`. |
| ~190 | `front` | **Tap** `Concluir`. |

Code: `Finalizar` action and push `MedicalRecordHubScreen.tsx:223-228,251-273`. Titles and subtitle `M/components/medical-record/finish/FinishFlow.tsx:365-377`. Steps `M/lib/medical-record/finish-step.ts:5`, dots `finish/FinishSteps.tsx:15-71`. Review section `FinishFlow.tsx:518`; blocks, `Gerar com IA` and the running line `M/components/ai-review/FinishReviews.tsx:11-44`; P16 label `M/lib/ai-review/review.ts:71`, levels `:28-32`, kinds `:40-56`; finding row and actions `M/components/ai-review/SuggestionItem.tsx:106-152,199-239`. Sign label `FinishFlow.tsx:378-381`, progress labels and certificate line `M/lib/medical-record/record-signing.ts:74-75,93-103`. Done step `finish/DoneStep.tsx`, body `FinishFlow.tsx:450`, `Concluir` `:386`, which goes to the completed consultation (`FinishFlow.tsx:204-213`, `toTabsThen`). Band on the finish screen: compact while the call is active and the step is not done (`FinishFlow.tsx:178-181,428`). Finish push `slide_from_right` (`M/app/(doctor)/medical-record/_layout.tsx`, `pushScreen`). Document rows and icons `finish/DocumentRows.tsx:15-89`, `M/components/medical-record/ui/DocumentIcon.tsx:5-15`.

### B7 · Depois · mobile pós-consulta dossier · V7 · est. 172 f

| f | Camera | What happens |
| --- | --- | --- |
| 0–14 | `front` → `orbit` 24° to the left, in the direction the page travels | Seam S8: the dossier slides in from the right over the finish screen. |
| 14–40 | `hero` (left 3/4), drift | V7 from f 8. Dossier: aura header, `Consulta finalizada`, `Maria Lima`, stats, `Resumo` · `Rascunho da IA`, tabs, panels. Label `Resumo da consulta`. |
| 40–62 | `hero` → `macro` on the `Resumo` card | |
| ~74 | `macro` | On `resumida`: **tap** the card; it expands to the full summary (12 f). |
| 86–124 | `macro`, drift | Read. |
| 124–146 | `macro` slides down the screen to the `Documentos` tiles | On `documentos`: `Receita Simples` and `Prontuário completo` sharp. |
| 146–172 | `macro` → `hero` (centred 3/4, phone slightly lower in frame to leave room for the closing line) | |

Code: frame and tabs `M/components/consultation/doctor/dossier/DossierFrame.tsx:35-39,98-116,176-195`. Aura `dossier/DossierAura.tsx:7-47`. Header and stats `dossier/DossierHeader.tsx:40-113`. Head card `dossier/DossierResumeCard.tsx` (`Rascunho da IA` `:11`), text built in `M/lib/consultation-dossier/summary.ts:73-102`. Panels in order `dossier/DoctorDossier.tsx:85-205`. Document tiles `dossier/DossierDocuments.tsx:30-91`. Nav title `M/components/consultation/doctor/CompletedConsultationScreen.tsx:44,111-115`. Arrival: `toTabsThen` = `popToTop` then `router.push` in the same tick (`M/hooks/platform/useDoctorStack.ts:12-30`), the completed route on the default `pushScreen` (`M/app/(doctor)/_layout.tsx:26`).

### Close · V8 · est. 124 f

The phone holds in `hero` on a drift. On `Prontuário com IA` the label leaves and the closing line rises word by word in the space above the phone (§7). On `Menos digitação, mais atenção` nothing new appears: the picture rests. Hold 1 s after the last word. Last frame = app + closing line, no logo.

## 10. Seams

There is no film seam in v4: one shot. In-app navigation keeps the direction the app's navigator uses.

| Id | Beat | From → to | Technique | Vector (exit → entry) |
| --- | --- | --- | --- | --- |
| S1 | B1 | Pré-consulta → `Antes de entrar` | In-app `slide_from_bottom`, 14 f | old stays and dims slightly → new rises from the bottom edge |
| S2 | B1 → B2 | Pré-sala → full-screen call | In-app, through the white loading card, then the call window grows from its 100×140 tile (280 ms ease-out); the camera's orbit starts with the growth | settles → window grows from bottom-right; camera leaves to the right |
| S3 | B2 | Call → prontuário with band | Real swipe + shared element: window morphs to the band slot (280 ms) while the record does `slide_from_right` beneath it | call shrinks up into the slot → record enters from the right |
| D1 | B4 → B5 | Phone → web | Camera pull-back and truck right into `two-up`, rack focus phone → window, then push to the window. Replaces the v3 whip | camera exits right off the phone → arrives on the window from the left |
| D2 | B5 → B6 | Web → phone | The reverse: pull back, truck left, rack focus window → phone | camera exits left off the window → arrives on the phone from the right |
| S6 | B6 | Room → `Finalizar consulta` | In-app stack push, 14 f | old slides left 30 % → new enters from the right |
| S7 | B6 | Step 2 → step 3 | In-place swap, sequential (as built in v3) | settles → rises 12 px |
| S8 | B6 → B7 | Finish → dossier | In-app `slide_from_right`, one push; the camera's orbit goes the way the page travels | finish slides left → dossier enters from the right; camera orbits left |

Carriers: the `Evolução clínica` text is on both devices in the `two-up` at D1; the `Orientações` text is on both at D2. Same record, two devices, now seen in one frame.

## 11. Colour and house rules

- **No green.** Every `success` and spark use recoloured to violet, as in v2 and v3. Red (`Desligar`, live dot, `Alergias`) and amber (`Importante`, `Dor`, header allergy note) stay.
- **Violet is an accent** outside the app UI: chapter eyebrow, the accent in the closing line, tap ripple and finger, the fill left by a small lift. Nothing else.
- Open on the app screen (B1 opens in `macro` on a live screen). No opener card. No logo overlay. The brand name is spoken once, in V8.
- Real app behaviour only. The `layers` framing separates real layers that exist in the app (page, band, sheet, card); it adds nothing and moves nothing in x or y.
- Never a crossfade of two UIs, never a cut, no robotic cursor, line icons only. No HeyGen or watermarked clips or voices.

## 12. Cut list (shipped, left out)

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

## 13. For the build (after approval)

- Ports, scene state and the v3 `Tap` stay. Replace `PhoneStage`, `WebStage` and the v3 `Lift` layer with one `Shot3D`: a perspective scene holding the phone, the web window, the back-plane type and the front plane, driven by one list of camera keys (framing name, target `data-pane`, frame).
- B4 needs the room rendered as four stacked layers (page, band, sheet, reminder) that can be offset in depth.
- Timeline is generated from the VO word timings (§4), not typed by hand: `timeline.ts` reads `public/prontuario/vo/V1..V8` durations and an anchors file.
- Audio: eight VO files, no `music.wav`.
- Gates: a still at start, middle and end of every camera move; every `macro` hold read at phone size (body ≥ 34 px on the canvas, tilt ≤ 6°); a device edge in frame on every frame; no frame static (drift on every hold); each anchor word within ± 3 f of its event; no gap between lines over 0.7 s; ground sample `#F6F5F9`; no-green grep plus a visual pass; first and last frame show the app with no logo.

## 14. Review axes (Corvo)

Six axes out of 10: Transitions, Animation, Legibility, Product truth, Clarity, **Voice and picture**. Shippable = Overall ≥ 8, Clarity ≥ 8, Voice and picture ≥ 8.

Voice and picture, watched once with sound at phone size: does each line start on its own beat; does each anchor word meet its event; does the voice add something the screen does not already say in text; is any silence longer than 0.7 s; does the camera ever move for no reason. Clarity is scored as in v3 §13, watched muted: with the voice off, do the labels and the picture alone still tell who acted and what changed?

## 15. Open questions for the user

1. **VO script** (§3): approve or edit the eight lines.
2. **Voice**: which voice and from where.
3. **Muted viewing.** Most Reels start muted, and in v4 the explanation lives in the voice. Recommendation: ship the master without captions, plus a second export with small word-by-word captions low in the safe box (remocn `caption-dim-progress`). Yes or no?
4. **UI sounds** on taps, very quiet, since there is no music. Recommendation: no, unless the silence between lines feels empty in the first render.
5. `maria-call.mp4` still shows the patient in a white coat with a stethoscope (open since v2).
