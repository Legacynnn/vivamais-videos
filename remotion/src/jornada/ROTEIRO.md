# Jornada — roteiro and animation plan, v2

"Consulta do começo ao fim com IA". Remotion composition `jornada`, 1920×1080, 30 fps, 6360 frames (212 s), silent, on-screen copy in pt-BR. Plays in `<video controls>` on `/medicos#jornada` beside a chapter rail that seeks to the `at` values in `apps/site/src/components/landing/doctors/journey/film.ts`. Plan only; no `.tsx` was written for v2.

v2 replaces v1 completely. What changed, in one line each:

- Every action follows `PRODUCT-FLOWS.md` (cited below as PF §n) with its verbatim labels. The chat that booked, the constellation, the deep-research card and the inline `Aceitar` are gone.
- The film opens on the app, already on. No opener card, no logo overlay, no end lockup. It ends on the app.
- No green and no spark. Headline accents are violet → iris → azure gradient text.
- Every change of screen is a remocn presentation in a `TransitionSeries`. No homemade cut-the-curve.
- The camera sits at K 1.4–2.0 and callouts point at things. The "hero text ≥ 44 px" rule is retired.

Case: Maria Lima, 34, cefaleia tensional, with Dra. Júlia Andrade (`inConsult/script.ts`). Film day: Thursday 13/08/2026. Receita: Paracetamol 750 mg. The string `1 g` appears nowhere in the film.

Notation: `f` = absolute film frame, `c+N` = frame N inside the chapter, `K` = on-screen px per port px, `W` = `vivamais-doctor-plans/apps/web/`, `C` = `apps/core/apps/`, **(V n)** = a point the builder must verify in the product source before building (list in §8.3).

## 1. Logline and through-line

**Logline.** One patient, one Thursday, inside the real doctor app: Dra. Júlia drags a free 14:30 slot on her agenda and, 212 seconds later, the consultation is signed, summarised and the return visit is booked, with the AI working beside her at every step and never instead of her.

**Through-line: one app, one cursor, one day.**

- **The camera never leaves the product.** From frame 0 to frame 6359 the frame holds a real screen of the app (or Maria's phone). The headline lane and the callouts are the only film-made layers.
- **One cursor carries the film.** Every screen change is caused by a press, and the seam starts on the press frame. The viewer follows one hand through one working day, which is what makes 24 chapters read as one move.
- **Depth is the grammar.** Forward in the flow is a move into the screen (`pushThrough`, `pressWarpDive`, `lensZoom`). Sideways to another device is a `whipPan`, always leftward. Time passing on the same screen is a `focusPull`. A thing that becomes the next screen is a `hotSlabMorph`. Seams never oppose each other.
- **The day closes where it opened.** Frame 0 is Início with `4 consultas hoje` and Carla Mendes next. The last shot is Início again: Maria's consultation is done, Rafael Tavares is next, and the month counter went from 38 to 39.
- **Clocks stay diegetic.** Agenda now-line 08:10, phone 08:14, `Hoje, 14:30` on the Pré-consulta strip, the call timer, transcript minutes. Two jumps of the call timer are shown as time skips (§2.6), never hidden.

## 2. Global system

### 2.1 Frame layout (1080p)

| Zone | Rect | Content |
|---|---|---|
| Headline lane | x 96–1824, y 56–152 | one line, left-aligned; nothing else lives here |
| Stage hairline | x 96–1824, y 164–168 | four segments, one per stage (§2.8) |
| StageBox | x 64–1856, y 184–1080 (1792×896) | the shot layer; top radius 24, bleeds off the bottom edge |
| Action safe box | x 144–1776, y 232–1010 | every press target, typed field and callout stays inside it |
| Focus point | (960, 632) | where the camera puts its target |

There is no logo zone. The headline lane sits above the StageBox, so a headline can never cover the action. Callouts live inside the StageBox.

### 2.2 Type scale

| Role | Face | Size | Notes |
|---|---|---|---|
| Headline | Space Grotesk 500, −0.03em | 72 px, floor 68 | one line, ≤ 36 characters, white; accent words in gradient text (`ACCENT_TEXT` in `kit/brand.ts`: `#c9adff → #a796f5 → #92bff7`) |
| Stage name | DM Sans 500 | 30 px | right end of the lane, `violet-200`, baseline-aligned with the headline |
| Callout | DM Sans 500 | 48 px in an 84 px pill | ≤ 22 characters, ≤ 4 words, constant on screen at any K |
| Keystroke caps | remocn `Keystroke` | `size={72}` | bottom centre of the StageBox |
| App UI | the port's own faces | port px × K | texture at phone size; never the only carrier of a beat |

Never 700. No eyebrow rows. The frame.md rule "no gradient text except cover and closing" is overridden here by the user's direction for this film.

**Word budget per beat:** one headline plus at most two callouts on screen at once.

### 2.3 Camera

Flat: scale and translate only. No rotation, no tilt, no perspective, no handheld shake.

| Level | K (desk and room ports, 1280×800) | Shows | Use |
|---|---|---|---|
| Wide | 1.40 | full width, 640 of 800 px high | arrival on every new screen, establishing holds |
| Work | 1.6–2.0 | 1120–896 px wide, i.e. 88–70% of the screen | default; sheets, panels, typing |
| Tap | Work + 0.2, never above 2.2 | | from 12 f before a press on a small target, released over 20 f |
| Phone (410×864 port) | 1.0 full phone, 1.3–1.6 work | | Maria's phone only |

- The camera is remocn `stage` math without its 3D: `kit/pane.tsx` calls `resolveStagePose`, `getStagePlaneGeometry` and `getStageTransform` from `components/remocn/stage/index.tsx` with `rotateX: 0`, `rotateY: 0`, `scale: 1`, no shake. The `<Stage>` component itself is not mounted, because its entry tilts the plane (`rotateX + 8°`, `rotateY − 5°`, 64 px rise over 24 f) and it defaults to `rotateX 14`, `rotateY −20`.
- K ↔ stage zoom: the plane is `0.84 × 1792 = 1505` px wide, so `zoom = K × 1280 / 1505` (K 1.4 → 1.19, K 2.0 → 1.70).
- Keys are `{ f, k, at }` where `at` is a measured query (`text:…`, `[data-press=…]`), converted to the stage's `x`/`y` fractions. Easing `EXPO` from `lib/remocn/scene-motion.ts`; moves 20–30 f.
- The camera arrives 8 f before the thing it came for. It does not move while a callout is being read (first 24 f of a callout).
- At least two panes of the screen are in frame at all times; the camera never hugs one pane.

### 2.4 Cursor, drag, typing, keys

- **Look and click from remocn `simulated-cursor`**: its arrow path, white fill with the 1.2 black stroke, the dip spring (`damping 10, stiffness 200, mass 0.6`, scale to 0.82 over 14 f) and the ripple (radius 4 → 60 over 24 f, stroke `#7e3bed`). Drawn at a constant 64 px on screen.
- **Engine stays `kit/pointer.tsx`**, because `SimulatedCursor` travels linearly between typed pixel points and has no hold: the kit keeps measured targets, the 8% arc and the `0.45, 0, 0.15, 1` glide (16–22 f).
- **Drag** is new: keys `{ f, at, down: true }` … `{ f, at, up: true }`. While down the cursor holds scale 0.9 with a 10 px `violet-500` dot under the tip and no ripple; the port reads the same key list to draw its drag state, so cursor and UI cannot drift.
- The cursor enters from the nearest StageBox edge, never pops in. It is on screen at frame 0, resting.
- On the phone: the `finger` disc from the kit.
- **Typing**: kit `typed()` with the uneven rhythm of `room/typing.ts`, 1.4 f per character, caret on.
- **Keys**: remocn `<Keystroke>` in the StageBox, `theme="dark"`, `accent="#7e3bed"`, `x={0.5}`, `y={0.9}`, `size={72}`, `linger={24}`, `platform="mac"`. Four cues in the film: `enter` (pick the @mention, f 1784), `mod+j` (f 3474), `mod+enter` (f 4658), `enter` (add the drug, f 4840). The UI reacts on the cue's `at` frame.
- **AI text** streams with the chunk cadence of remocn `agent-run` (`getAgentRunChunks`, `getAgentRunReveal`, `compression: 3`), applied to text inside the real ported panels. The `<AgentRun>` panel itself is not mounted: it is a generic chat, and the film only shows real AI surfaces.
- One drag in the film (chapter 3). Never two presses within 0.3 s; the closest pair is 14 f apart.

### 2.5 Callouts

Drawn by `kit/callout.tsx`, which lifts the pill variant of remocn `ui-callout` (its target dot, elbow connector, `routeAll` placement and the `CARD` spring `mass 0.8, damping 18, stiffness 160`). The `<UiCallout>` component is not mounted as is: it lays the whole screenshot at 0.74 of the frame width with 55 px pills, which a 343 px viewer cannot read.

- Anatomy: a 2 px `violet-500` ring around the measured target rect (radius = target radius + 6), a 2 px white elbow, and the pill: `violet-600` fill, white 48 px text. Tone `red` (`#e5484d`) only for the allergy.
- The pill is screen-constant and follows its target while the camera moves. It routes to the free side of the target and never covers a press target or a typed field.
- In over 10 f (spring), held ≥ 40 f, out over 6 f (opacity). At most two at once; a third replaces the oldest.
- Callout text is the film's voice, not product copy. Product strings are always shown in the UI itself.

### 2.6 Seams: the remocn vocabulary

The film is one `TransitionSeries` of 14 shots. A seam of length T ends exactly on the chapter frame A (window `[A − T, A]`), so a seek from the rail lands on the new screen, sharp. The press that causes the seam is on frame `A − T`. Timing is always `linearTiming({ durationInFrames: T })`; the presentations carry their own easing.

| Role | Presentation and props | What it really does (from the source) |
|---|---|---|
| Open a deeper page | `pushThrough({ zoom: 1.9, blur: 10 })`, T 20 | old scene scales 1 → 1.9 with blur and fades by 62%; new one rises from 0.68 → 1.02 → 1 |
| Same level, back or sideways in the app | `zoomBlur({ blur: 12 })`, T 16 | old scales to 1.12 and fades; new arrives from 0.9 with blur |
| Other device | `whipPan({ direction: 'left', blur: 18 })`, T 14 | both scenes translate 110% left with a 12% stretch and velocity blur |
| Time passes, same screen | `focusPull({ blur: 12 })`, T 18 (T 12 for the two time skips) | old racks out of focus with a 1.3 brightness lift; new racks in from 0.97 |
| Stage change | `lensZoom({ inScaleTo: 128, inFovTo: 90, inBlurTo: 36, inRotationTo: 0, outScaleFrom: 118, outFovFrom: 80, outBlurFrom: 28, outRotationFrom: 360, outRotationTo: 360, anticipateScale: 97, anticipatePortion: 0.25, shakeAmount: 0, redScale: 1, greenScale: 1, blueScale: 1 })`, T 28 | first half: the old scene dips to 97%, then punches to 128% through a fisheye with radial blur; second half: the new one falls back from 118%. Rotation, shake and the RGB split are zeroed (flat camera; the split would also print colour fringes and a black backing) |
| A card becomes the next screen | `hotSlabMorph({ from, to, fromRadius: 0.008, toRadius: 0.014, hot: '#7e3bed', core: '#d6c3fb', deep: '#451391', haze: null, flood: 0.5, floodBlend: 'screen', seed: 4 })`, T 24 | a glowing slab heats up on `from`, springs to `to` (x first, then y), the scenes swap under it at 45–49%, the slab cools away |
| A press swallows the screen | `pressWarpDive({ point, buttonRadius: 0.03, reach: 0.8, pinch: 1, dive: 3.2, orb: '#7e3bed', rim: 'rgba(255,255,255,0.55)' })`, T 30 | the old scene pinches toward `point` and scales 3.2× into it; from 42% an orb opens from the button as a circular window on the new scene, violet-tinted until 92% |
| AI light | `lightBurnToLine({ origin: 'left', subject, to, lineWidth: 0.42, lineHeight: 0.05, light: '#ffffff', bloom: '#bc9cf7', sink: '#22084A', count: 24, seed: 3 })`, T 36 | light blobs eat the `subject` rect while the old scene sinks into the ground colour, gather into a line at `to`, and the new scene is revealed through them |

`from`, `to`, `subject`, `point` are normalised to 1920×1080 and come from measured rects stored in `kit/ledger.ts`.

**The 13 seams**

| # | Window (f) | Press that ignites it | Presentation | From → to |
|---|---|---|---|---|
| A | 370–390 | `Ver agenda` | `pushThrough` | Início → Agenda |
| B | 1056–1080 | Maria's new card | `hotSlabMorph`, `from` = the card, `to` = the Pré-consulta patient strip | Agenda → Pré-consulta |
| C | 1276–1290 | none (the reminder leaves) | `whipPan` left | Pré-consulta → Maria's phone |
| D | 1502–1530 | `Enviar anamnese` (finger) | `lensZoom` | phone → Pré-consulta; stage 1 → 2 |
| E | 1704–1740 | rail `Super IA` | `lightBurnToLine`, `subject` = the `Resumo da IA` block, `to` = the Super IA composer | Pré-consulta → Super IA |
| F | 1964–1980 | rail `Consultas` **(V 1)** | `zoomBlur` | Super IA → Pré-consulta |
| G | 2172–2190 | none | `focusPull` T 18 | Pré-consulta → the tour of it |
| H | 2382–2400 | none; time skip 08:20 → 14:30 | `focusPull` T 18 | tour → Pré-consulta at 14:30 |
| I | 2462–2492 | `Entrar na chamada` | `pressWarpDive`, `point` = the button centre | Pré-consulta → room; stage 2 → 3 in effect |
| J | 5072–5100 | `Fechar` on `Consulta finalizada` **(V 2)** | `lensZoom` | room → pós-consulta; stage 3 → 4 |
| K | 5654–5668 | none (the push leaves) | `whipPan` left | pós-consulta → Maria's phone |
| L | 5776–5790 | none | `whipPan` left | phone → pós-consulta |
| M | 6205–6225 | rail `Início` | `focusPull` T 20 | pós-consulta → Início, end state |

Inside the room there is no seam for 87 s; the camera glides. Two **time skips** inside the room use `focusPull({ blur: 8 })`, T 12, between two renders of the same room at different clocks: f 3438–3450 (timer 00:28 → 01:24) and f 4216–4228 (timer 01:58 → 02:58). They are how the film shows honestly that the AI's live cycles take a minute (PF §10).

Sheets, dialogs, popovers and toasts are not seams. They are the app's own motion, re-driven by frame: sheets slide in from the right over 14 f (`EXPO`), dialogs scale 0.96 → 1 over 10 f, toasts rise 12 px over 8 f and leave after 60 f.

**Headline swap.** The lane is its own `TransitionSeries` of 26 lines with `zoomBlur({ blur: 6, rise: 10 })`, T 10, window `[A − 8, A + 2]`. At a seek to A the new headline is 80% in.

**`screenshot-tour`** is mounted once, as shot 8 (chapter 10), inside a `StageBox` sequence (§9.1).

### 2.7 Ground and colour

- Ground: the static `--vm-grad-escuro` (violet only) for the whole film. No mesh, no shader, nothing ambient. `lightBurnToLine`'s `sink` is the ground's mid colour, so that seam sinks into the ground and not into black.
- Violet dominates. Iris and azure appear only inside the headline gradient.
- **No green, no spark.** `freeze.css` already remaps `success` tokens to violet inside `.jornada`; v2 adds a build-time grep gate over `src/jornada` for `spark`, `#12FFD7`, `success`, `emerald`, `green` and `#25D366` (§9.5). WhatsApp appears by name on a neutral notification tile, never in its brand colour.
- The clinical red (`destructive`) stays for the allergy only: header, ficha, the drug search, one callout.

### 2.8 How the four stages read

No stage card and no full-screen label. Three cues together:

1. **Hairline.** Four segments under the lane, widths proportional to the stage lengths (51 / 37 / 82 / 42 s). The current one fills left to right with the headline gradient as the stage plays; finished ones are `violet-300`; coming ones `violet-800`.
2. **Stage name** at the right end of the lane (`Antes da consulta`, `Anamnese e pré-consulta`, `Na consulta`, `Pós-consulta`), swapped with the headline swap.
3. **The heaviest seams sit on the stage changes**: `lensZoom` at f 1530 and f 5100, `pressWarpDive` into the room at f 2462–2492. The rail's stage 3 starts at f 2640; the room is already on screen by then and chapter 12 opens with the one Wide hold of the room.

### 2.9 Story data

One file, `kit/story.ts`, replaces the v1 clocks. Ports are film-native and take frame-derived props; nothing runs on the LP's `t` timeline any more.

**Dra. Júlia's Thursday** (Agenda and Início): Carla Mendes 09:00, João Pereira 10:30, Helena Prado 14:00, free 14:30–15:30, Rafael Tavares 15:30. Availability pill `Seg a Sex · 08:00–18:00`. Now-line 08:10.

**New patient form:** `Maria Lima` · `maria.lima@email.com` · CPF `123.456.789-09` · `14/03/1992` · `Feminino` · `(11) 99999-0134`. All fictional.

**Plano da consulta, 8 items in the real groups** (PF §6):

| # | Group | Priority | Text | Covered by |
|---|---|---|---|---|
| 1 | Perguntar | Crítico | `Sinais de alarme: pior dor da vida, febre, alteração visual` | l6, f 4228 |
| 2 | Perguntar | Importante | `Tempo de tela e pausas no trabalho` | l2, before f 3450 |
| 3 | Perguntar | Importante | `Analgésicos usados nos últimos dias` | l6, f 4240 |
| 4 | Perguntar | Informativo | `Sono e consumo de café` | never |
| 5 | Diagnósticos a atentar | Importante | `Cefaleia do tipo tensional` | never |
| 6 | Diagnósticos a atentar | Informativo | `Enxaqueca sem aura` | never |
| 7 | Informações importantes | Crítico | `Alergia a ibuprofeno: evitar anti-inflamatórios` | never |
| 8 | Verificar | Informativo | `Exame de refração de nov. 2025` | never |

The chip reads `Plano 0/8` → `Plano 1/8` (from f 3450) → `Plano 3/8` (from f 4240).

**Call script** (timer = story time, with the two skips):

| Line | Who | Timer | Frames | Text |
|---|---|---|---|---|
| l1 | Você | 00:00 | 2660–2730 | `Oi, Maria. Li sua anamnese. Me conta como está a dor.` |
| l2 | Maria | 00:03 | 2740–2900 | `Estou com dor de cabeça há três dias. Piora no fim da tarde, quando fico muito tempo no computador.` |
| l3 | Você | 00:10 | 2925–2975 | `Teve febre? A luz incomoda?` |
| l4 | Maria | 00:13 | 3000–3105 | `Febre não. Só um pouco de cansaço nos olhos no fim do dia.` |
| l5 | Você | 01:52 | 4090–4140 | `Alguma vez foi a pior dor da sua vida, ou a vista embaçou?` |
| l6 | Maria | 01:55 | 4140–4216 | `Não, nada disso. É um peso na testa. Tomei dipirona ontem e melhorou um pouco.` |
| l7 | Você | 03:00 | 4320–4350 | `Vou conferir o que funciona melhor no seu caso.` |
| l8 | Você | 03:14 | 4596–4636 | `Melhor só o paracetamol. E pausas na tela a cada hora.` |

`maria-call.mp4` (23.184 s) is positioned per frame by `FilmCall`: her speaking windows (clip 3.34–9.4 s, 15.43–18.94 s) are mapped onto l2, l4 and l6; elsewhere the clip loops its listening stretch (9.6–15.2 s). The clip never jumps while the video pane is in frame, except under the two time-skip seams.

**Pesquisa: real PubMed records** (carried from v1, where each abstract was read through NCBI E-utilities; not re-read for v2):

| # | Source | Finding shown | PMID · link |
|---|---|---|---|
| 1 | Cochrane, 2016 · revisão sistemática, 23 estudos | `Paracetamol: mais pacientes sem dor em 2 horas que placebo. Benefício pequeno.` | 27306653 · https://pubmed.ncbi.nlm.nih.gov/27306653/ |
| 2 | Cochrane, 2015 · revisão sistemática, 12 estudos | `Ibuprofeno 400 mg também alivia em 2 horas.` + case tag `Alergia registrada` (red) | 26230487 · https://pubmed.ncbi.nlm.nih.gov/26230487/ |
| 3 | Neurology, 2019 · lista SNNOOP10 | `Sem sinais de alerta, não há indicação de neuroimagem.` | 30587518 · https://pubmed.ncbi.nlm.nih.gov/30587518/ |

No dose and no NNT is printed for paracetamol: the review's figure is for a dose the receita does not use. Journal names are text; the PubMed logo is `PubmedLogo` from `ports/Sources.tsx`.

## 3. Chapter table

Seconds are the chapter's `at` from `film.ts`; every chapter starts on its exact frame (drift 0 s). "Seam out" names the row of §2.6.

| # | id | Seconds · frames | Headline (accent) | Screen and source | Camera | Action beats, real labels | Callouts | Seam out |
|---|---|---|---|---|---|---|---|---|
| 0 | (cold open) | 0–6 · 0–180 | `Uma consulta, do começo ao fim` (começo ao fim) | Início. **Modify** `ports/HomeDesk.tsx` + `ports/DeskChrome.tsx` against `W components/doctor/home/DoctorHome.tsx:77-86,172-229`, `shell/DoctorShell.tsx:27,100`, `DoctorNav.tsx:28-49` | Wide 1.40, slow push to 1.5 | already on at f 0; cursor resting; nothing pressed | `4 consultas hoje` | none |
| 1 | inicio | 6–13 · 180–390 | `O dia começa com tudo à vista` (tudo à vista) | same | 1.8 hero → 1.6 week strip → Tap on the button | reads `Próxima consulta · em 50 min`, `Carla Mendes`; presses `Ver agenda` | `Próxima em 50 min`, `3 horários livres` | A |
| 2 | agenda | 13–20 · 390–600 | `A semana inteira numa tela` (numa tela) | Agenda. **Modify** `ports/AgendaDesk.tsx` against `W components/doctor/agenda/AgendaScreen.tsx:222-253,390`, `TimeGrid.tsx:425-440`, `AvailabilityButton.tsx:24` | Wide → 1.8 on Thursday | hover walks the free slots: ghost `+ 14:30` | `Seu horário de atendimento`, `Horário livre` | none |
| 3 | nova-consulta | 20–28 · 600–840 | `Arraste um horário, crie a consulta` (Arraste) | Agenda + popover + sheet. **New** `ports/NovaConsultaSheet.tsx` from `agenda/NewConsultationSheet.tsx:158`, `W components/dashboard/dashboard-medic/CreateConsultationForm.tsx:400-509`, `doctor/patients/PatientPicker.tsx:58-64,95-163,290`; drag box and popover from `TimeGrid.tsx:488-559` | 1.9 on the drag → 1.6 sheet + agenda | drag 14:30 → 15:30 → 15:00; popover `Consulta` / `Bloquear`; `Consulta`; sheet `Nova consulta`; picker; types `Maria Lima`; row `Cadastrar “Maria Lima”` | `Já vem com data e hora`, `Não está na lista?` | none |
| 4 | paciente | 28–36 · 840–1080 | `Paciente nova? Cadastre ali mesmo` (ali mesmo) | **New** `ports/NovoPacienteSheet.tsx` from `doctor/patients/NewPatientSheet.tsx:97-239`; selected card from `PatientPicker.tsx:177-221,324`; agenda card from `AgendaItemCard.tsx:53-117` | 1.7 sheet → 1.8 agenda card | `Cadastrar “Maria Lima”`; 5 fields; `Cadastrar paciente`; toast; `Criar consulta`; toast; card `Agendada`; press the card | `Direto na sua lista`, `Consulta criada` | B |
| 5 | anamnese-envio | 36–43 · 1080–1290 | `Um toque lembra a anamnese` (lembra) | Pré-consulta, anamnese pending. **New** `ports/PreConsulta.tsx` from `W components/doctor/consultation/PrepareView.tsx:92-154,552-691,713-756` | Wide → 1.8 on the strip | hover the warning chip `Anamnese` (tooltip); press `Lembrar`; chip `Anamnese · enviado` | `Anamnese pendente`, `Enviado por WhatsApp` | C |
| 6 | notificacoes | 43–51 · 1290–1530 | `A paciente responde pelo celular` (responde) | Maria's phone. **Modify** `ports/PhoneLock.tsx`; **re-port** `ports/PhoneAnamnese.tsx` from `W components/anamnese/ResponseFiller.tsx:360`; message from `C consultation/anamnese.py:653-667` | phone 1.0 → 1.4 | WhatsApp notification; tap; anamnese page; answer types; `Enviar anamnese` | `Lembrete da Dra. Júlia`, `Responde no app` | D |
| 7 | anamnese-recebida | 51–58 · 1530–1740 | `A IA resume a anamnese` (resume) | `ports/PreConsulta.tsx`, answered state | Wide → 1.8 left column | `Resumo da IA` shimmers, 3 lines land; facts; press rail `Super IA` | `Resumo da IA`, `Alergia: ibuprofeno` (red) | E |
| 8 | analise | 58–66 · 1740–1980 | `A Super IA conhece a paciente` (Super IA) | Super IA page. **New** `ports/SuperIa.tsx` from `W components/doctor/ai/DoctorAiChat.tsx:167-176,221,236`, `AiEmptyState.tsx:35-91`, `AiComposer.tsx:56,261-298`, `usePatientMention.tsx:40-75`, widgets in `consultation-room/ai/parts/`. Retire `ports/ChatDesk.tsx`, `ChatWidgets.tsx`, `Analysis.tsx` | 1.6 page → 1.8 answer | types `@Mar`; menu; `enter`; pill `Paciente · Maria Lima`; question; answer with the differential list | `Conversa só sobre a Maria`, `Lê ficha, exames e histórico` | F |
| 9 | plano | 66–73 · 1980–2190 | `O plano da consulta, feito pela IA` (feito pela IA) | `ports/PreConsulta.tsx`, plan column from `W components/doctor/ai-plan/PlanWorkspace.tsx:121-557` | 1.7 right column | press `Regenerar`; 8 rows land in 4 groups | `Crítico primeiro`, `Peça mudanças por texto` | G |
| 10 | pre-consulta | 73–80 · 2190–2400 | `Tudo à vista antes de entrar` (antes de entrar) | same port, frozen, inside remocn `ScreenshotTour` | the tour's own camera, 3 stops | none | the tour's 3 labels | H |
| 11 | entrar | 80–88 · 2400–2640 | `Dois cliques e a consulta começa` (começa) | Pré-consulta at 14:30 + **new** `ports/PrecallDialog.tsx` (`PrepareView.tsx:248`, `PrecallDialog.tsx:194`); then the room, **new** `ports/Sala.tsx` (PF §7) | 1.6 strip → dive → Wide room → 1.6 | `Entrar na sala`; dialog; `Entrar na chamada`; room pane by pane | `Prontuário`, `Só você vê`, `IA ouvindo` | I inside; none out |
| 12 | transcricao | 88–97 · 2640–2910 | `Cada fala, transcrita ao vivo` (ao vivo) | `ports/Sala.tsx`: `SmartWidget.tsx:235,479`, `TranscriptPanel.tsx` | Wide hold → 1.7 right column | l1; press `Transcrição`; l2 types, `transcrevendo…`, `Ao vivo · 00:09` | `Transcrição ao vivo`, `Com o minuto de cada fala` | none |
| 13 | sugestoes | 97–106 · 2910–3180 | `A IA lembra o que falta perguntar` (lembra) | same: widget reminder (PF §7), bell `RoomNotices.tsx:173-219` | 1.8 widget → 1.7 header bell | l3; `… — Lembrete do plano` + `Feito`; l4; bell badge; `Notificações da IA` | `Lembrete do plano`, `Sinais de alarme` | none |
| 14 | ficha | 106–115 · 3180–3450 | `Ficha, histórico e exames à mão` (à mão) | **New** `ports/SalaFicha.tsx` from `PatientContextSheet.tsx:43`. Retire `ports/FichaDrawer.tsx` | 1.7 header → 1.6 dialog | patient line; `Ficha do paciente`; tabs `Resumo` → `Exames`; ⋯ → `Histórico do paciente` | `Alergia: ibuprofeno` (red), `2 exames enviados`, `2 consultas com você` | time skip |
| 15 | prontuario | 115–124 · 3450–3720 | `A anamnese vira prontuário` (prontuário) | **New** `ports/SalaIa.tsx` from `RoomAiChat.tsx:40-66,451`, `MedicalRecord.tsx:539-555`, `components/doctor/ai/ProposalSheet.tsx:262-349`; Anotações from `medical-record/PrivateNoteEditor.tsx:48` | 1.6 record + panel → 1.8 Anotações | `mod+j` on `Falar com a IA ⌘J`; starter `Resumir a anamnese no SOAP`; `Ver como fica`; `Aplicar ao prontuário`; toast; AI line `IA · 01:20` | `A paciente não vê`, `Você aprova antes`, `Rascunho ao vivo` | none |
| 16 | chat-ia | 124–134 · 3720–4020 | `Pergunte, confira e aplique` (aplique) | same; differential widget from `consultation-room/ai/parts/` | 1.7 panel → 1.6 panel + record | typed question; answer + differential list; starter `Sugerir CID pelo que foi conversado`; `Ver como fica`; `Aplicar ao prontuário` | `Hipóteses e diferenciais`, `CID sugerido pela conversa` | none |
| 17 | perguntas | 134–144 · 4020–4320 | `O plano se marca sozinho` (sozinho) | **New** `ports/SalaPlano.tsx` from `components/doctor/ai-plan/PlanPanels.tsx:93-101`, `PlanEditor.tsx:144-192`, `RoomAiPanel.tsx:36-41`. Retire `ports/PlanPopover.tsx` | 1.8 widget → 1.6 sheet + video | chip `Plano 1/8`; switch `Acompanhar ao vivo`; l5, l6; time skip; two items tick; `Plano 3/8`; `Gerar` on `Perguntas que faltam` | `A IA confere a cada minuto`, `Marcado pela fala da Maria` | none |
| 18 | pesquisa | 144–158 · 4320–4740 | `Respostas com fontes do PubMed` (PubMed) | `ports/SalaIa.tsx`: citations and comparison table from `consultation-room/ai/parts/`; proactive card (PF §7, §10); plan sheet. Retire the `SourcesCard`, keep `ports/Sources.tsx` data and `PubmedLogo` | 1.7 panel → 1.6 record → 1.6 sheet | l7; typed question; tool rows; answer with 3 PubMed citations and the comparison table; l8; `A IA sugere para Conduta` + `mod+enter`; `Gerar` on `Evolução assistida`; `Aplicar ao prontuário` | `3 fontes do PubMed`, `Ibuprofeno: alergia` (red), `Rascunho da evolução` | none |
| 19 | documentos | 158–170 · 4740–5100 | `Receita conferida e assinada` (assinada) | record blocks from `blocks/index.ts:153-235`, `blocks/MedicationLine.tsx:199-301,623`; **new** `ports/Finalizar.tsx` from `medical-record/FinalizeSheet.tsx:205-209,951,996-1021`, `ai-review/FinalizeReviews.tsx:44-59`, `ReviewItemRow.tsx:183-237` | 1.8 record → 1.6 sheet | types `ibu`: allergy line; types `par`; `enter`; posologia; `Finalizar`; `Encerrar chamada`; `Gerar com IA`; two `Aceitar`; `Assinar 1 documento`; `Consulta finalizada` | `Alergia registrada` (red), `Revisão da IA`, `Assinada com seu certificado` | J |
| 20 | historico | 170–178 · 5100–5340 | `A IA resume a consulta` (resume) | Pós-consulta. **Rework** `ports/Dossier.tsx` into `ports/PosConsulta.tsx` from `W components/doctor/consultation/CloseView.tsx:149-175` | Wide → 1.7 Resumo → 1.6 side cards | `Resumo` writes; side `Histórico`; tab `Anotações` | `Gerado da transcrição`, `Fica no histórico` | none |
| 21 | transcricao-pos | 178–185 · 5340–5550 | `Busque qualquer fala` (qualquer fala) | same; `TranscriptSection.tsx:104-150` | 1.7 on the tab | tab `Transcrição`; search `dipirona`; click the line, it plays | `Busca na conversa`, `Clique e ouça o trecho` | none |
| 22 | documentos-pos | 185–193 · 5550–5790 | `A receita chega no app da paciente` (no app) | same; then phone: `ports/PhoneLock.tsx` + `ports/PhoneDoc.tsx` (keep; check against `screens/dist`); push from `C consultation/document_notifications.py:22` | 1.7 tabs → phone 1.0 → 1.4 | tabs `Documentos`, `Envio ao paciente`; push `Documento assinado disponível`; tap; receita | `Assinatura ICP-Brasil`, `Paracetamol 750 mg` | K inside; L out |
| 23 | follow-up | 193–201 · 5790–6030 | `Retorno marcado, sem custo` (sem custo) | `ports/PosConsulta.tsx`; `close/FollowUpSection.tsx:111-145` | 1.7 on the side column | `Reconsulta` card; `Marcar reconsulta`; pick `seg., 14/09 · 14:30`; confirm | `Sem custo, até 90 dias`, `Reconsulta marcada` | none |
| 24 | evolucao | 201–212 · 6030–6360 | `Evolução: a IA rascunha, você assina` (você assina), then from f 6225 `Consulta do começo ao fim com IA` (com IA) | `ports/PosConsulta.tsx` tab `Prontuário`; then `ports/HomeDesk.tsx`, end state | 1.7 → seam M → 1.6 easing out to Wide | tab `Prontuário`; evolução read; press rail `Início`; Início end state | `Rascunho da IA`, `Assinada por você` | M inside; film ends |

Final headline set, in order: `Uma consulta, do começo ao fim` · `O dia começa com tudo à vista` · `A semana inteira numa tela` · `Arraste um horário, crie a consulta` · `Paciente nova? Cadastre ali mesmo` · `Um toque lembra a anamnese` · `A paciente responde pelo celular` · `A IA resume a anamnese` · `A Super IA conhece a paciente` · `O plano da consulta, feito pela IA` · `Tudo à vista antes de entrar` · `Dois cliques e a consulta começa` · `Cada fala, transcrita ao vivo` · `A IA lembra o que falta perguntar` · `Ficha, histórico e exames à mão` · `A anamnese vira prontuário` · `Pergunte, confira e aplique` · `O plano se marca sozinho` · `Respostas com fontes do PubMed` · `Receita conferida e assinada` · `A IA resume a consulta` · `Busque qualquer fala` · `A receita chega no app da paciente` · `Retorno marcado, sem custo` · `Evolução: a IA rascunha, você assina` · `Consulta do começo ao fim com IA`.

## 4. Beats per chapter

Frames are `c+N` unless marked `f`. Every callout is `kit/callout`; "tone red" where noted.

### Stage 1 — Antes da consulta

**0 · cold open (f 0–180).** Frame 0 is complete: Início at Wide 1.40, the headline already in the lane, the cursor resting right of the hero. Rail: `Bom dia,` / `Júlia` / `qui., 13 de agosto`, nav `Início, Agenda, Consultas, Plantão, Super IA` then `Pacientes, Financeiro, Benefícios, Modelos, Meu perfil`. Page: `Seu dia no consultório`, meta `4 consultas hoje`; blocks in the real order: `Renovações de receita`, the hero beside `Atalhos`, `Rascunhos`, the three stats, `Próximas consultas`. f 0–180 one slow push 1.40 → 1.50 toward the hero (the only drift in the film; it stands in for an opener). f 24 callout `4 consultas hoje` on the meta, out at f 120. f 140 the cursor starts toward the hero.

**1 · inicio (f 180–390).** c+0–22 camera to K 1.8 on the hero: chip `Próxima consulta · em 50 min`, `Carla Mendes`, buttons `Preparar consulta` and `Ver agenda`; the stats row stays in frame under it (`Atendimentos em agosto 38`, `Repasse de agosto`, `Comparecimento 94%`). c+24 callout `Próxima em 50 min` on the chip. c+78–100 glide to K 1.6 on `Próximas consultas`, the week strip, line `4 consultas · 3 horários livres`; c+104 callout `3 horários livres` on today's column. c+150–168 glide back to the hero; c+172 Tap; c+190 (f 370) press `Ver agenda`; the rail's `Agenda` lights on the press frame. Seam A f 370–390.

**2 · agenda (f 390–600).** Lands at Wide on the week (`Seg 10` … `Dom 16`, today `Qui 13`, now-line 08:10): header `Agenda`, `Bloquear horário`, `Nova consulta`, the `Mês / Semana / Dia` switch on `Semana`, the pill `Seg a Sex · 08:00–18:00`, hours outside it striped (`Fora do seu horário`), and the hint `Arraste num horário livre para escolher um intervalo.` c+18 callout `Seu horário de atendimento` on the pill (out c+70). c+72–96 camera to K 1.8 on Thursday 12:00–17:00: `Helena Prado 14:00`, the gap, `Rafael Tavares 15:30`. c+90 the cursor comes down the column; under it the dashed violet 30-min ghost follows, reading `+ 13:00`, `+ 13:30`, then it stops on `+ 14:30` at c+128. c+134 callout `Horário livre` on the ghost. Hold; the hint line is in frame at the top of the grid. c+200 the cursor settles on the ghost's top edge.

**3 · nova-consulta (f 600–840).** c+6 mouse down on 14:30: the ghost becomes the selection box with the primary ring, `14:30–15:00`. c+10–34 drag down, snapping every 30 min: `14:30–15:30` and `1h`; it stops against Rafael's card, as `lib/agenda.ts:249-263` does. c+40–52 the hand comes back up one step: `14:30–15:00`. c+58 release. The popover opens on the box: `qui 13 · 14:30–15:00 · 30 min` **(V 3)**, buttons `Consulta` (primary) and `Bloquear`. Camera K 1.9 through all of this. c+84 press `Consulta`. c+90–104 the sheet `Nova consulta` / `Escolha o paciente, a data e o horário` slides in from the right; camera eases to K 1.6 with the agenda column still in frame on the left. Fields as in the form: `Paciente` (`Buscar por nome ou e-mail`), `Modalidade do registro`, `Data da consulta` `13/08/2026`, `Horário` `14:30`, `Tipo de consulta` `Online` / `Presencial`, `Especialidade` `Clínica geral`, `Canal da consulta` `Sala de reunião online` / `Somente chat`. c+110 callout `Já vem com data e hora` on the two prefilled fields. c+124 press the picker: six of her own patients, A–Z, avatar + name + e-mail. c+140–176 types `Maria Lima`; c+184 (the 250 ms debounce) the list empties to its last row: violet user-plus, `Cadastrar “Maria Lima”`, `Novo paciente na sua lista`. c+196 callout `Não está na lista?` on that row. The cursor travels to the row and rests on it at c+232.

**4 · paciente (f 840–1080).** c+0 press `Cadastrar “Maria Lima”`. c+6–20 the sheet `Novo paciente` / `Ele entra direto na sua lista de pacientes.` covers the first one, `Nome completo` already `Maria Lima`. Camera K 1.7. The other five fields fill one after another, time-compressed (16 f each, typed, the cursor clicking into each): `E-mail` c+22, `CPF` c+38, `Data de nascimento` c+54, `Sexo biológico` → `Feminino` c+70, `Celular` c+86. c+40 callout `Direto na sua lista` on the sheet subtitle (out c+100). c+108 press `Cadastrar paciente`. c+116 toast `Maria Lima agora está na sua lista de pacientes.`; the sheet leaves and the picker in `Nova consulta` now holds the grey selected card: avatar, `Maria Lima`, `maria.lima@email.com · 34 anos · (11) 99999-0134`, `Trocar`. c+156 press `Criar consulta`. c+164 toast `Consulta criada com sucesso!`; the sheet slides out and Maria's card sits at 14:30: soft violet, violet left bar, `14:30`, avatar, `Maria Lima`, `Clínica geral`; legend `Agendada`. The card is 30 minutes tall, which is what the product draws. c+170–190 camera to K 1.8 on the card; c+176 callout `Consulta criada`. c+216 (f 1056) press the card. Seam B f 1056–1080: the slab heats on the card and springs to the Pré-consulta strip **(V 4)**.

**5 · anamnese-envio (f 1080–1290).** Lands on `Pré-consulta` at Wide: title, the strip `Maria Lima` · `34 anos · Feminino · Clínica geral · Vídeo` · `Hoje, 14:30`, chips `Pagamento`, the warning chip `Anamnese` with the button `Lembrar`, and `Histórico do paciente` + `Pedir acesso`. Left column: the anamnese block in its not-answered state **(V 5)**. Right column: `Plano da consulta`, generating (it was queued by this first open, PF §4). c+0–24 push to K 1.8 on the strip. c+30 callout `Anamnese pendente` on the warning chip. c+56 the cursor hovers the chip: tooltip `Sem anamnese a consulta é cancelada no horário`, held to c+96. c+98 Tap; c+110 press `Lembrar`: the button is gone on that frame and the chip reads `Anamnese · enviado`. No toast, as in the product. c+118 callout `Enviado por WhatsApp`. Hold to c+190. Seam C f 1276–1290.

**6 · notificacoes (f 1290–1530).** Maria's phone, whole, at K 1.0 on the ground; lock screen `08:14`, `quinta-feira, 13 de agosto`. One notification is already docked when the whip settles: a neutral tile, app name `WhatsApp`, sender `Viva Mais`, body = the reminder template, verbatim from `C consultation/anamnese.py:653-667` with Maria's values (name, `14:30`, `13/08`, `Dra. Júlia Andrade`, link) **(V 6)**. c+8 callout `Lembrete da Dra. Júlia`. c+50 the finger enters; c+60 tap; the tile grows into the browser page `/anamnese/…` (in-phone, 16 f). Camera to K 1.4 on the form. c+84–150 her answer types in the first question: `Estou com dor de cabeça faz três dias e piora quando passo muito tempo no computador.`; c+150–176 the pain control settles on `6 de 10` and the allergy answer `Ibuprofeno` fills (texture). c+120 callout `Responde no app`. c+200 Tap; c+212 (f 1502) the finger presses `Enviar anamnese`. Seam D f 1502–1530.

### Stage 2 — Anamnese e pré-consulta

**7 · anamnese-recebida (f 1530–1740).** `Pré-consulta` again at Wide; the `Anamnese` chip has lost its warning. c+0–22 push to K 1.8 on the left column: `Anamnese`, `Ver completa`, the violet orb and `Resumo da IA` shimmering over three bars. c+50–92 the three lines land, chunked: `Dor de cabeça há 3 dias, em pressão na testa, pior no fim da tarde depois de horas no computador.` / `Sem febre.` / `Cansaço nos olhos ao fim do dia.` c+56 callout `Resumo da IA` on the orb. Below, in frame: `Nas palavras do paciente` with her sentence, then `Dor` `Cabeça · 6 de 10`, `Alergias` `Ibuprofeno` in red, `Medicamentos` `Anticoncepcional oral`, `Condições` `Nenhuma informada`. c+112 callout `Alergia: ibuprofeno`, tone red. c+146 the cursor leaves for the rail; c+174 (f 1704) press `Super IA`. Seam E f 1704–1740: the light eats the `Resumo da IA` block and gathers into the composer line.

**8 · analise (f 1740–1980).** `/doctor/ai` at K 1.6: header `Super Inteligência` · `Sua IA clínica`, `Conversas`, `Nova conversa`; empty state `Como posso ajudar?` with the cards `Checar interação`, `Revisar conduta`, `Ajustar dose`; composer placeholder `Pergunte sobre interações, conduta ou dose…` with `Anexar arquivo`, `Gravar áudio` and the ghost `Paciente`. c+8 click the composer. c+12–30 types `@Mar`; from c+16 the menu sits above the composer: `Conversar sobre um paciente · ↑↓ e Enter`, one row `Maria Lima`. c+44 (f 1784) `Keystroke` `enter`: the page becomes the patient-scoped conversation, header pill `Paciente · Maria Lima`, empty state `O que quer saber sobre Maria Lima?` **(V 7)**. c+50 callout `Conversa só sobre a Maria` on the pill. c+62–100 types `O que devo observar nesta cefaleia?`; c+106 press send. c+112–138 two tool rows run (history and documents; row labels copied from the product **(V 8)**). c+124 callout `Lê ficha, exames e histórico`. c+138–200 camera K 1.8; the answer streams: `Quadro compatível com cefaleia do tipo tensional. Atenção à alergia a ibuprofeno registrada. Vale perguntar por sinais de alarme e pelo uso de analgésicos.` followed by the differential list widget: `Cefaleia do tipo tensional` · `Enxaqueca sem aura` · `Cefaleia por uso excessivo de analgésicos`. Hold. c+212 the cursor goes to the rail; c+224 (f 1964) press `Consultas` **(V 1)**. Seam F f 1964–1980. This chapter shows what the Super IA can do (read and reason) and nothing it cannot: it never books and never creates anything.

**9 · plano (f 1980–2190).** `Pré-consulta` at K 1.7 on the right column, the anamnese column still in frame at the left. `Plano da consulta` holds the first, pre-anamnese plan. c+14 Tap; c+24 press `Regenerar`. c+30–66 the column shimmers. c+66–146 the eight rows of §2.9 land, 10 f apart, under their group titles `Perguntar`, `Diagnósticos a atentar`, `Informações importantes`, `Verificar`, each with its priority tag `Crítico` / `Importante` / `Informativo`. c+92 callout `Crítico primeiro` on row 1's tag. c+150 the camera eases down 60 px to bring the ask field into the safe box: `Pergunte ou peça uma mudança no plano…`; c+156 callout `Peça mudanças por texto`. Hold to c+190. Seam G f 2172–2190.

**10 · pre-consulta (f 2190–2400).** Shot 8 is remocn `ScreenshotTour` around the frozen `PreConsulta` port, 192 f: `establish` 18 f, three stops of 50 f, `return` 24 f. Props: `screenshotWidth={1280}`, `screenshotHeight={800}`, `framesPerStop={50}`, `dim={0.35}`, `pullBack`, `theme="dark"`, `accent="#7e3bed"`, `ink="#ffffff"`, `background="transparent"`, `fontFamily` DM Sans, `scale={1}`, `timing` trimming `establish` so frame 0 of the shot is already settled. Stops (rect in port px, label): the strip and its chips → `Paciente, pagamento e anamnese`; the anamnese column (resumo, quote, facts) → `Resumo, dor e alergias`; the plan column → `Plano em 8 itens`. The pull-back recap lists the three labels over the whole screen, which is the chapter's last image. The pills `Ficha e exames` and `Histórico` are inside stop 2's rect; they are used in the room, in chapter 14. No press in this chapter. Seam H f 2382–2400 is the time skip to the afternoon.

**11 · entrar (f 2400–2640).** Shot 9: `Pré-consulta` at K 1.6 on the strip, now `Hoje, 14:30` with the violet `Entrar na sala`. c+6 the cursor arrives; c+14 Tap; c+24 press `Entrar na sala`. c+30–40 the camera/mic dialog opens centred: her own preview (`doctor-julia.webp`), mic and camera toggles on, button `Entrar na chamada`. Camera K 1.8 on the dialog. c+50 the cursor is on the button; c+62 (f 2462) press. Seam I f 2462–2492: the frame pinches into the button, the violet orb opens on the room. c+92 the room is on at Wide: header `Maria Lima`, `34 anos`, red `· alergia a ibuprofeno`, timer `00:00`, black `Finalizar`; Prontuário on the left (tabs `Anamnese` | `Prontuário`, `Falar com a IA ⌘J` in its header), video top-right with Maria connected, `Anotações` below it (`Só você vê.`), and under the video the widget: `Ouvindo a consulta. As falas aparecem em Transcrição.`, chip `Plano 0/8`, `Chat` / `IA` / `Transcrição` **(V 9)**. Three callouts walk the room without moving the camera: c+110 `Prontuário` on the record, c+150 `Só você vê` on Anotações (replaces the first), c+190 `IA ouvindo` on the widget. All out by c+232.

### Stage 3 — Na consulta

**12 · transcricao (f 2640–2910).** Seek lands on the whole room at Wide, timer running. c+0–18 hold. c+18–40 camera to K 1.7 on the right column, a third of the record still in frame. c+20–90 l1 shows in the widget's live line. c+60 press `Transcrição`; c+66 the panel opens: row `00:00 · Você` with l1. c+100–260 Maria speaks (clip 3.34–9.4 s at 1.14×): row `00:03 · Maria`, first the grey italic `transcrevendo…`, then her words arriving in phrases, final at c+260; footer `Ao vivo · 00:09`. c+110 callout `Transcrição ao vivo` on the footer; c+196 it is replaced by `Com o minuto de cada fala` on the `00:03` stamp. The record's foot bar is in frame at the left: `Pergunte à IA: “o que ainda falta perguntar?”`.

**13 · sugestoes (f 2910–3180).** c+0–14 camera to K 1.8 on the widget and the video. c+15–65 l3 in the live line and as row `00:10 · Você`. c+70 the widget turns into a reminder: `Sinais de alarme: pior dor da vida, febre, alteração visual — Lembrete do plano` with the button `Feito`. c+78 callout `Lembrete do plano`. The doctor does not press `Feito`: she will ask it in chapter 17. c+90–195 l4, Maria on camera (clip 15.43–18.94 s). c+200 the bell in the header gets its badge; c+204–222 camera to K 1.7 on the header; c+226 press the bell: `Notificações da IA`, one notice from `Sinais de alarme` **(V 10)**. c+234 callout `Sinais de alarme`. c+262 the popover closes on a click outside.

**14 · ficha (f 3180–3450).** K 1.7 on the header. c+10 Tap; c+18 press the patient line: menu `Ficha do paciente` / `Histórico do paciente`. c+34 press `Ficha do paciente`. c+40–50 the centred dialog opens over the dimmed room, tabs `Resumo`, `Condições`, `Hábitos`, `Exames`; camera K 1.6 on it with the video still visible behind at the right. `Resumo`: `Alergias` `Ibuprofeno` (red), `Medicamentos` `Anticoncepcional oral`, `Condições` `Nenhuma informada`, `Medidas` `62 kg · 1,65 m`. c+58 callout `Alergia: ibuprofeno`, tone red. c+100 press `Exames`: `Hemograma completo` `mar. 2026` `PDF`, `Exame de refração` `nov. 2025` `Imagem`. c+108 callout `2 exames enviados`. c+150 the dialog closes (its close button). c+160 press ⋯ in the header; c+174 press `Histórico do paciente`; c+180–190 the dialog: `12/07/2026 · Clínica geral` `Dor nas costas` `M54.5 Dor lombar baixa`, `03/02/2026` `Check-up anual`. c+196 callout `2 consultas com você`. c+244 it closes. f 3438–3450 time skip (`focusPull`, T 12): the timer goes 00:28 → 01:24 and the chip becomes `Plano 1/8`.

**15 · prontuario (f 3450–3720).** K 1.6 on the record and the space beside it. c+8 the cursor reaches `Falar com a IA ⌘J`; c+24 (f 3474) `Keystroke` `mod+j` and the button's pressed state on the same frame. c+30–44 the panel opens between record and video: `IA da consulta · o paciente não vê`, chip `Ouvindo`, four starters `Revisar o prontuário`, `Resumir a anamnese no SOAP`, `Sugerir CID pelo que foi conversado`, `O que falta perguntar?`, input `Peça uma mudança ou pergunte sobre Maria…`. c+48 callout `A paciente não vê`. c+70 press `Resumir a anamnese no SOAP`. c+78–110 the reply works, then the card `Proposta para Subjetivo` **(V 11)**: `Cefaleia há 3 dias, em pressão frontal, pior no fim da tarde, associada a uso prolongado de tela. Nega febre.` c+136 press `Ver como fica`: the sheet `Como fica no prontuário`, the record with the AI's text in grey. c+142 callout `Você aprova antes`. c+166 press `Aplicar ao prontuário`. c+172 the card reads `Aplicado ao prontuário · Desfazer`, toast `Subjetivo entrou no prontuário`, and the text is now ink in the record. c+182–206 camera to K 1.8 on `Anotações` (video above it in frame). c+212 a line lands there: `Dor em pressão, pior com tela. Sem febre.` with the grey stamp `IA · 01:20`. c+218 callout `Rascunho ao vivo`. Hold to c+262; glide back to the panel.

**16 · chat-ia (f 3720–4020).** K 1.7 on the panel, record at the left. c+0–36 types `Com o que ela contou, quais hipóteses?`; c+42 press send. c+48–70 the reply works. c+70–130 the answer streams: `Sem sinais de alarme até aqui. O quadro é compatível com cefaleia do tipo tensional: dor em pressão, sem febre, pior com o uso de tela.` and under it the differential list: `Cefaleia do tipo tensional`, `Enxaqueca sem aura`, `Cefaleia por uso excessivo de analgésicos`. c+96 callout `Hipóteses e diferenciais`. c+160 press the starter `Sugerir CID pelo que foi conversado` **(V 12)**; it is sent as `Adicione no Diagnóstico o CID que melhor cabe no que foi conversado.` c+176–200 the card `Proposta para Diagnóstico`: `G44.2 Cefaleia do tipo tensional`. c+184 callout `CID sugerido pela conversa`. c+214 press `Ver como fica`; `Como fica no prontuário` shows the line in grey under `Diagnóstico`. c+250 press `Aplicar ao prontuário`. c+256 `Aplicado ao prontuário · Desfazer`, toast `Diagnóstico entrou no prontuário`. c+262–288 camera eases to K 1.6 so the record's `Diagnóstico` and the panel are both in frame.

**17 · perguntas (f 4020–4320).** c+0–14 camera to K 1.8 on the widget. c+16 press the chip `Plano 1/8`. c+22–36 the sheet opens: `Plano da consulta` `1 de 8`, the switch `Acompanhar ao vivo` with `A IA confere a conversa e o prontuário a cada minuto.`, the eight items (item 2 already checked, struck through, with `“quando fico muito tempo no computador” · na consulta`), and the list of room skills with `Gerar`: `Perguntas que faltam`, `Hipóteses e diferenciais`, `Exames pertinentes`, `Análise de exames`, `Resumo longitudinal`, `Organização de documentos`, `Evolução assistida`. Camera K 1.6 on the sheet with the video beside it **(V 13)**. c+44 Tap; c+56 press the switch: on. c+62 callout `A IA confere a cada minuto`. c+70–120 l5; c+120–196 l6, Maria on camera (clip 3.34–9.4 s at 2.4×). f 4216–4228 time skip: timer 01:58 → 02:58. c+208 item 1 changes state: checkbox filled, text struck through, expanded quote `“Não, nada disso. É um peso na testa.” · na consulta`. c+220 item 3 the same: `“Tomei dipirona ontem e melhorou um pouco.” · na consulta`. The header reads `3 de 8` and the chip `Plano 3/8`. The change is a plain state swap with a 6 f fade (the product has no tick animation). c+228 callout `Marcado pela fala da Maria`. c+256 press `Gerar` on `Perguntas que faltam`; c+262–290 two lines arrive under it: `Como tem dormido?` and `Quanto café por dia?` (item 4, still open). Hold; c+306 the sheet closes.

**18 · pesquisa (f 4320–4740).** Three beats.
A, the research, c+0–270. K 1.7 on the panel. c+0–30 l7 in the widget line. c+30–76 types `Paracetamol funciona em cefaleia tensional?`; c+82 press send. c+88–130 tool rows for the PubMed search **(V 8)**. c+130–210 the answer streams with numbered citations: `Sim, com benefício pequeno em 2 horas [1]. O ibuprofeno também funciona [2], mas a Maria tem alergia registrada. Sem sinais de alarme, não há indicação de imagem [3].` Under it the comparison table: columns `Paracetamol` | `Ibuprofeno`, rows `Alívio em 2 horas` (`pequeno` | `moderado`) and `Para a Maria` (`indicado` | red `alergia registrada`). c+210–236 the three source rows of §2.9 list under the answer with the PubMed mark. c+216 callout `3 fontes do PubMed`; c+240 it is joined by `Ibuprofeno: alergia`, tone red, on the table cell. Hold to c+270.
B, the conduct, c+270–348. c+270–284 camera to K 1.6 on the record. c+276–316 l8 in the widget line. c+320 the proactive card opens in the record: `A IA sugere para Conduta` **(V 11)**: `Paracetamol se dor. Pausas de tela a cada hora.`, button `Inserir no prontuário ⌘↵`. c+338 (f 4658) `Keystroke` `mod+enter`: the text is in the record.
C, the evolução draft, c+348–420. c+350 press the chip `Plano 3/8`; the sheet opens (camera K 1.6). c+366 press `Gerar` on `Evolução assistida`. c+372–402 the draft arrives as `Proposta para Evolução` **(V 14)**: the first two sentences of `EVOLUTION` visible. c+378 callout `Rascunho da evolução`. c+408 press `Aplicar ao prontuário`; the sheet closes at c+414.

**19 · documentos (f 4740–5100).** K 1.8 on the record's Receita area. c+8 press the drug line `Digite o remédio…`; the first group shows `Em uso pelo paciente · renovar?` with `Anticoncepcional oral`. c+20–32 types `ibu`: one row, `Ibuprofeno 400 mg`, in red; the line under it reads `Alergia registrada. Adicionar mesmo assim? ↵`. c+38 callout `Alergia registrada`, tone red; hold to c+62. She does not add it: c+62–70 the text is deleted. c+72–84 types `par`: rows with the class dot, **`Paracetamol 750 mg`**, `comprimido · fabricante`; footer `↑↓ escolher ↵ adicionar ⇥ bula`. c+100 (f 4840) `Keystroke` `enter`: the drug is a block. c+106–124 the posologia opens inline with `Suas posologias`, `Do catálogo`, `Modelos comuns`; c+120 press `1 cp · 6/6 h · se dor`. c+134–144 camera to K 1.6, header in frame; c+146 press `Finalizar`. c+152–166 the sheet `Finalizar consulta`: steps `Encerrar chamada` → `Revisar e assinar` → `Concluída`; blocks `Pendências`, `Documentos` (`Receita`), `Paciente` (`Liberar reconsulta`). c+170 press the step's action to end the call **(V 15)**; the video pane goes to its ended state and the stepper moves to `Revisar e assinar`. c+180 the collapsible `Revisão da IA` (`opcional`, `não bloqueia a assinatura`) opens; c+190 press `Gerar com IA`. c+196–218 it works. c+218 two findings land **(V 16)**: under `Revisão da receita`, `Alerta` · `Posologia sem limite diário. Sugestão: máximo de 4 comprimidos por dia.`; under `Plano de retorno`, `Retorno em 30 dias, ou antes se a dor mudar de padrão.` Each has `Aceitar / Editar / Rejeitar`. c+224 callout `Revisão da IA`. c+240 press `Aceitar` on the first; c+262 press `Aceitar` on the second. c+272 the line `Certificado A1, válido até 03/2027: a assinatura sai direto daqui.` is in frame; c+276 callout `Assinada com seu certificado`. c+290 press `Assinar 1 documento` **(V 17)**; `Assinando…` to c+318. c+320 `Consulta finalizada` / `Documentos assinados e enviados para o app de Maria.` c+332 (f 5072) press to close it **(V 2)**. Seam J f 5072–5100.

### Stage 4 — Pós-consulta

**20 · historico (f 5100–5340).** The closed consultation at Wide: `Maria Lima`, status `Concluída`, tabs `Resumo`, `Anotações`, `Documentos`, `Prontuário`, `Anamnese`, `Envio ao paciente`, `Gravação`, `Transcrição`; side cards `Reconsulta`, `Financeiro`, `Histórico`. c+0–20 push to K 1.7 on `Resumo`, side column still in frame. c+20–110 the summary writes in chunks: `Queixa` `Cefaleia há 3 dias, pior no fim da tarde, ligada à tela.` / `Hipótese` `Cefaleia do tipo tensional, sem sinais de alarme.` / `Conduta` `Paracetamol se dor e pausas na tela a cada hora.` c+60 callout `Gerado da transcrição`. c+124–146 glide to K 1.6 on the side `Histórico`: today on top, then `12/07/2026 Dor nas costas`, `03/02/2026 Check-up anual`; c+150 callout `Fica no histórico`. c+186 press the tab `Anotações`: the private notes with the line stamped `IA · 01:20` kept. Hold to c+232.

**21 · transcricao-pos (f 5340–5550).** c+6 press `Transcrição`; K 1.7. The eight rows of §2.9 with their minutes, and the search field above them. c+34 click the search; c+40–64 types `dipirona`; c+70 the row `01:55 · Maria` is the one match, the word highlighted. c+76 callout `Busca na conversa`. c+112 press the row: it takes the playing state and the recording's position jumps to `01:55` **(V 18)**. c+120 callout `Clique e ouça o trecho` (replaces the first). Hold to c+200. The tab `Gravação` is beside it in frame.

**22 · documentos-pos (f 5550–5790).** c+6 press `Documentos`: one row, `Receita` · `Paracetamol 750 mg` · `Assinado`. c+14 callout `Assinatura ICP-Brasil`. c+62 press `Envio ao paciente`: the delivery status of the receita to Maria's app **(V 19)**. Hold to c+100. Seam K f 5654–5668. Maria's phone, K 1.0, lock screen `15:07`: the push `Documento assinado disponível` from the Viva Mais app is already docked. c+150 the finger taps; the patient app's document opens (16 f); camera K 1.4: `Receita`, `Paracetamol 750 mg`, `1 comprimido de 6 em 6 horas, se dor. Máximo de 4 por dia.`, `Dra. Júlia Andrade`, the ICP-Brasil signature strip with its QR. c+166 callout `Paracetamol 750 mg`. Hold to c+224. Seam L f 5776–5790.

**23 · follow-up (f 5790–6030).** Pós-consulta at K 1.7 on the side column, tab content at the left. The `Reconsulta` card: `Retorno sem custo para o paciente, até 90 dias`, button `Marcar reconsulta`. c+16 callout `Sem custo, até 90 dias`. In frame on the tab side, the record's `Retorno · 30 dias` (the AI's `Plano de retorno`, accepted in chapter 19): this is what makes the follow-up "suggested". c+70 Tap; c+82 press `Marcar reconsulta`. c+90–104 the scheduling step opens as the product draws it **(V 20)**; c+120 she picks `seg., 14/09/2026` and `14:30`; c+150 she confirms. c+158 the card shows the booked return, `14/09 · 14:30`. c+164 callout `Reconsulta marcada`. Hold to c+230.

**24 · evolucao (f 6030–6360).** c+6 press the tab `Prontuário`. K 1.7 on `Evolução clínica`: `Paciente com cefaleia em pressão há 3 dias, pior ao fim da tarde e com o uso de tela. Nega febre, pior dor da vida e alteração visual. Uso de dipirona com melhora parcial. Alergia a ibuprofeno.` Under it `Diagnóstico` `G44.2 Cefaleia do tipo tensional` and the receita block. The text is already there (it was drafted in chapter 18 and signed in 19); nothing writes itself here. c+30 callout `Rascunho da IA` on the paragraph; c+96 it is replaced by `Assinada por você` on the signature line. Hold to c+160. c+164 the cursor goes to the rail; c+175 (f 6205) press `Início`. Seam M f 6205–6225, and the headline swaps to `Consulta do começo ao fim com IA`.
**Ending, in product (f 6225–6360).** Início at K 1.6 on the hero, easing out to Wide 1.40 over f 6225–6300, then still for the last 60 f. End state of the same screen the film opened on: meta `4 consultas hoje`, hero `Próxima consulta · em 25 min` / `Rafael Tavares` / `Preparar consulta` · `Ver agenda`; stat `Atendimentos em agosto 39`; in `Próximas consultas`, today's column shows Carla, João, Helena and Maria as done and Rafael next. The cursor rests beside `Preparar consulta`. No logo, no CTA, no card: the last frame is the app with the film's title above it.

## 5. Phone legibility check (343 px wide, scale 0.179)

Sizes on a phone: headline 72 px → 12.9 px; callout 48 px → 8.6 px in a 15 px pill; `Keystroke` caps 72 px → 13 px. App text at K 1.4–2.0 is 3.5–6.5 px: shape and colour only, by design. So each chapter must be readable from the headline, at most two callouts and one visible state change.

| # | Chapter | Read on a phone (headline + callouts) | Shape that carries it |
|---|---|---|---|
| 0 | cold open | headline; `4 consultas hoje` | the app, whole |
| 1 | inicio | `Próxima em 50 min`, `3 horários livres` | violet hero card, a button pressed |
| 2 | agenda | `Seu horário de atendimento`, `Horário livre` | week grid, dashed ghost moving down a column |
| 3 | nova-consulta | `Já vem com data e hora`, `Não está na lista?` | the box stretching under the cursor, popover, sheet sliding in |
| 4 | paciente | `Direto na sua lista`, `Consulta criada` | five fields filling, a violet card appearing in the grid |
| 5 | anamnese-envio | `Anamnese pendente`, `Enviado por WhatsApp` | warning chip turning neutral, button gone |
| 6 | notificacoes | `Lembrete da Dra. Júlia`, `Responde no app` | a phone, a notification tapped, text typing |
| 7 | anamnese-recebida | `Resumo da IA`, red `Alergia: ibuprofeno` | shimmer becoming three lines, one red row |
| 8 | analise | `Conversa só sobre a Maria`, `Lê ficha, exames e histórico` | `enter` keycap, a pill appearing in the header, answer streaming |
| 9 | plano | `Crítico primeiro`, `Peça mudanças por texto` | eight rows landing in four groups |
| 10 | pre-consulta | the tour labels (38 px → 6.8 px: the weakest text in the film, see below) | spotlight moving over three regions |
| 11 | entrar | `Prontuário`, `Só você vê`, `IA ouvindo` | button, dialog with a face, the dive, Maria's face |
| 12 | transcricao | `Transcrição ao vivo`, `Com o minuto de cada fala` | Maria talking, a row growing under her |
| 13 | sugestoes | `Lembrete do plano`, `Sinais de alarme` | widget changing colour, bell badge |
| 14 | ficha | red `Alergia: ibuprofeno`, `2 exames enviados`, `2 consultas com você` | centred dialog, tabs switching |
| 15 | prontuario | `A paciente não vê`, `Você aprova antes`, `Rascunho ao vivo` | `⌘J` keycaps, a panel opening, grey text turning ink |
| 16 | chat-ia | `Hipóteses e diferenciais`, `CID sugerido pela conversa` | answer streaming, card, grey line turning ink |
| 17 | perguntas | `A IA confere a cada minuto`, `Marcado pela fala da Maria` | switch on, two rows struck through |
| 18 | pesquisa | `3 fontes do PubMed`, red `Ibuprofeno: alergia`, `Rascunho da evolução` | table with one red cell, `⌘↵` keycaps |
| 19 | documentos | red `Alergia registrada`, `Revisão da IA`, `Assinada com seu certificado` | red row in the drug search, `↵` keycap, stepper advancing |
| 20 | historico | `Gerado da transcrição`, `Fica no histórico` | three blocks writing |
| 21 | transcricao-pos | `Busca na conversa`, `Clique e ouça o trecho` | one row lit among eight |
| 22 | documentos-pos | `Assinatura ICP-Brasil`, `Paracetamol 750 mg` | the phone, the document page |
| 23 | follow-up | `Sem custo, até 90 dias`, `Reconsulta marcada` | a date picked, the card changing |
| 24 | evolucao | `Rascunho da IA`, `Assinada por você`; then the title | a paragraph; then the home screen pulling back |

Honest reading: 8.6 px callouts are at the floor, as v1's 8 px hero words were, but they are now white on a violet pill and never more than four words, and each beat also has a headline at 12.9 px. Three risks to check on a real phone in review: (1) chapter 10, where `ScreenshotTour` sizes its own labels at about 38 px; if they fail, pass `scale={1.25}`, and if that crops, replace the labels with kit callouts over the tour; (2) chapters 18 and 19, the densest, where two callouts overlap in time for 30 f; (3) chapter 3's popover, which is small at K 1.9: the Tap level may go to 2.2 there.

Native controls cover about the bottom 40 px of a phone player while shown; `Keystroke` at `y={0.9}` of the StageBox sits at y 990 of 1080 → 177 of 193, inside that band. If review shows it hidden, move the caps to `y={0.82}`.

## 6. VTT cue list

```
WEBVTT

00:00.000 --> 00:06.000
Uma consulta, do começo ao fim

00:06.000 --> 00:13.000
O dia começa com tudo à vista

00:13.000 --> 00:20.000
A semana inteira numa tela

00:20.000 --> 00:28.000
Arraste um horário, crie a consulta

00:28.000 --> 00:36.000
Paciente nova? Cadastre ali mesmo

00:36.000 --> 00:43.000
Um toque lembra a anamnese

00:43.000 --> 00:51.000
A paciente responde pelo celular

00:51.000 --> 00:58.000
A IA resume a anamnese

00:58.000 --> 01:06.000
A Super IA conhece a paciente

01:06.000 --> 01:13.000
O plano da consulta, feito pela IA

01:13.000 --> 01:20.000
Tudo à vista antes de entrar

01:20.000 --> 01:28.000
Dois cliques e a consulta começa

01:28.000 --> 01:37.000
Cada fala, transcrita ao vivo

01:37.000 --> 01:46.000
A IA lembra o que falta perguntar

01:46.000 --> 01:55.000
Ficha, histórico e exames à mão

01:55.000 --> 02:04.000
A anamnese vira prontuário

02:04.000 --> 02:14.000
Pergunte, confira e aplique

02:14.000 --> 02:24.000
O plano se marca sozinho

02:24.000 --> 02:38.000
Respostas com fontes do PubMed

02:38.000 --> 02:50.000
Receita conferida e assinada

02:50.000 --> 02:58.000
A IA resume a consulta

02:58.000 --> 03:05.000
Busque qualquer fala

03:05.000 --> 03:13.000
A receita chega no app da paciente

03:13.000 --> 03:21.000
Retorno marcado, sem custo

03:21.000 --> 03:27.500
Evolução: a IA rascunha, você assina

03:27.500 --> 03:32.000
Consulta do começo ao fim com IA
```

26 cues, no stage-label cues (v1 had four). Generated by `vtt()` in `kit/timeline.ts` from the same table the lane reads. Captions render at the bottom of the player and the lane is at the top.

## 7. Poster frame

**Frame 2790 (93.0 s), chapter 12.** Headline `Cada fala, transcrita ao vivo`; the room at K 1.7: Maria on the call mid-sentence, the `Transcrição` panel under her with the row `00:03 · Maria` growing, the callout `Transcrição ao vivo`, a third of the Prontuário at the left and the black `Finalizar` in the header. A face, the real room and the AI at work in one frame, and at 343 px it still reads as a video call with live text and one label.

The clip carries the HeyGen watermark. If that is not acceptable on a poster, use **frame 4266 (142.2 s), chapter 17**: the plan sheet with two items struck through, the callout `Marcado pela fala da Maria`, headline `O plano se marca sozinho`, with the camera nudged so the video pane is out of frame for that one still.

## 8. Honesty

### 8.1 Chapter labels in `film.ts` that should change

| id | Label now | Why it is off | Proposed label |
|---|---|---|---|
| `notificacoes` | Notificações ao paciente | One WhatsApp reminder, sent by the doctor's press. Booking sends nothing; there is no set of notifications (PF §4) | **Paciente responde a anamnese** |
| `documentos` | Documentos da transcrição | Documents are not generated from the transcript. The doctor prescribes in the Prontuário; the AI only suggests conduct text and reviews (PF §8) | **Receita e assinatura** |
| `historico` | Histórico da IA | There is no "AI history" screen in the closed consultation. What is real: the AI-written `Resumo`, and the side `Histórico` | **Resumo da IA** |
| `perguntas` | Perguntas ao paciente | Acceptable, but the feature shown is the plan tracking itself | Plano acompanhado ao vivo (optional) |
| `follow-up` | Follow-up sugerido | The AI suggests the return in `Revisão da IA` (chapter 19); here the doctor books it | Reconsulta marcada (optional) |
| `evolucao` | Evolução clínica | True as a tab name; the AI's part is a draft made in the room | Evolução assistida (optional) |
| `analise` | Análise com o agente | True; the product calls it Super IA | Super IA sobre a paciente (optional) |

The first three are needed for the rail to be truthful. The film is truthful under either set, because it shows the real flow whatever the label says. `anamnese-envio`, `nova-consulta` and `paciente` are already right.

### 8.2 What the film still bends

- **Staged: the AI creates the patient from attached files (v2.3, user's call).** In Super IA the doctor attaches Maria's exams and an approval card creates her; the doctor then books in the agenda with the real flow. No AI tool in the product creates patients (`apps/core/apps/ai/toolsets/registry.py`). See `RECUT.md`.
- **Film-only: AI analysis line under each exam in the ficha.** The real ficha lists exams by name and date (`PatientContextSheet.tsx:167-214`); exam analysis lives in the `Análise de exames` skill of the plan sheet. The extra Hábitos panels (sono, café, tela, atividade) are also film-only. Maria's history, exams and photos are film-written.

- **Time.** The AI's live cycles run 60 s after new transcript (PF §10). The film shows two time skips with a visible timer jump instead of waiting. Form filling, signing and the patient's answer are also compressed.
- **Tick.** The product has no tick animation; the film uses a 6 f state fade and nothing more.
- **Colour.** The product's success states are green. Inside the film they are remapped to violet, on the user's instruction. WhatsApp is named but not drawn in its green, and its chat screen is not shown at all: the notification opens the anamnese link directly.
- **Film-written content inside real surfaces.** AI answers, the differential list, the comparison table's wording, the two `Revisão da IA` findings, the `Perguntas que faltam` output, the `Sinais de alarme` notice and the Anotações line are plausible outputs written for Maria's case, not captured from the model. The surfaces, labels and flows around them are real.
- **Callouts** are the film's voice. `Enviado por WhatsApp` and `Assinatura ICP-Brasil` state facts from PF §4 and §8 that the UI itself does not print at that spot.
- **The acted cursor**, the HeyGen call clip (watermarked) and all patient data are staged.
- **30-minute card.** The drag ends on 30 minutes on purpose: the product draws a 30-minute card whatever the drag length (`AgendaScreen.tsx:400`), and the film does not paper over that with a longer card.
- **Pesquisa.** The three PubMed records were verified for v1 and are carried over unread. The answer avoids any paracetamol dose or NNT, so nothing on screen disagrees with the 750 mg receita.

### 8.3 Verify in the product source before building

Each is a detail `PRODUCT-FLOWS.md` does not pin down. The builder reads the cited file, uses the real string or behaviour, and reports the result; the fallback applies if the product does not do it.

| V | Question | Where | Fallback |
|---|---|---|---|
| 1 | How the doctor gets from Super IA back to a consultation's Pré-consulta | `DoctorNav.tsx`, the Consultas list | keep the press on `Consultas`; seam F covers the list |
| 2 | The control that leaves `Consulta finalizada` for the closed view | `FinalizeSheet.tsx:996-1021` | use whatever button it has; seam J starts on it |
| 3 | Exact popover string and the duration format for 30 min | `TimeGrid.tsx:488-559` | copy verbatim |
| 4 | Clicking an agenda card opens Pré-consulta | `AgendaItemCard.tsx`, `AgendaScreen.tsx` | go through the card's own menu or `Preparar consulta` |
| 5 | The anamnese block and plan column before the patient answers | `PrepareView.tsx:552-691`, `PlanWorkspace.tsx` | frame the strip only, K 2.0 |
| 6 | The WhatsApp template text | `C consultation/anamnese.py:653-667` | none: it must be verbatim |
| 7 | `{nome}` in the pill and empty state: full or first name | `DoctorAiChat.tsx:167-176,221` | copy verbatim |
| 8 | Tool-row labels in Super IA and the room panel; that the room panel has the PubMed tool | `W components/ai/`, `C ai/toolsets/registry.py:46-122` | if the room lacks PubMed, chapter 18 A happens on the Super IA page in a `Paciente · Maria Lima` conversation, reached and left with `zoomBlur` |
| 9 | Whether the `IA da consulta` panel is open by default | `lib/room-panels.ts:24-36` | if open, chapter 11 shows it and `mod+j` in chapter 15 focuses its input |
| 10 | What a `Sinais de alarme` notice says, and whether it fires with no red flag present | `RoomNotices.tsx:173-219`, `C ai/skills/clinical/` | drop the bell beat; hold the reminder to c+262 |
| 11 | Record section names (`Subjetivo`, `Conduta`, `Evolução`, `Diagnóstico`) | `C consultation/record_seed.py` | use the real names in every `Proposta para …`, `A IA sugere para …` and toast |
| 12 | Whether the starters stay reachable after the first message | `RoomAiChat.tsx:40-66` | chapter 15 becomes the Anotações beat plus the proactive card, without the panel; chapter 16 opens the panel with `mod+j`, presses `Sugerir CID pelo que foi conversado` first, then types its question |
| 13 | Plan sheet geometry: what stays visible beside it | `PlanPanels.tsx` | frame the sheet and the nearest visible pane; l5 and l6 are then read through the item quotes |
| 14 | Where `Evolução assistida` puts its output | `RoomAiPanel.tsx:36-41`, `ProposalSheet.tsx` | show the output where it lands; keep the press on `Gerar` |
| 15 | The button that ends the call in step 1 | `FinalizeSheet.tsx:205-209` | copy verbatim |
| 16 | Finding layout, and what `Aceitar` changes | `ReviewItemRow.tsx:183-237` | if it does not edit the record, drop `Máximo de 4 por dia.` from the receita in chapter 22 |
| 17 | Singular of `Assinar N documentos` | `FinalizeSheet.tsx:996-1021` | copy verbatim |
| 18 | What the page shows when a transcript line is clicked | `TranscriptSection.tsx:104-150` | show its real playing state |
| 19 | What `Envio ao paciente` lists | `CloseView.tsx:149-175` | copy verbatim |
| 20 | What `Marcar reconsulta` opens | `close/FollowUpSection.tsx:111-145` | follow it; if it is the `Nova consulta` sheet, reuse `ports/NovaConsultaSheet.tsx` with Maria preselected |

## 9. Build split

Order: phase 0 (kit, one builder; room port, one builder), phase 1 (eight scene files in parallel), phase 2 (one seam and review pass). Nothing is rendered until phase 2; stills only, queued, as `KIT.md` says.

### 9.1 Kit changes

| File | Change |
|---|---|
| `kit/timeline.ts` | new chapter rows (headline, accent per §3; no opener card, `end` at 207.5 kept for the last headline only); `SHOTS` (14, with `from`, `to`, component) and `SEAMS` (13, with `T` and presentation); `vtt()` without stage cues. Tests: every chapter frame = `at × 30`; `Σ shot durations − Σ T = 6360`; every seam window is `[A − T, A]` except I |
| `Jornada.tsx` | `<Ground>` + one `<TransitionSeries>` over `SHOTS` + `<Lane>`. Shot `i` runs film frames `[from − T_in, to)`, so `durationInFrames = to − from + T_in`, and it is wrapped in `<FilmOffset.Provider value={from − T_in}>`: `useFilmFrame()` keeps returning absolute film frames and the roteiro's numbers apply directly. Remove `Opener`, `EndCard`, `CornerLogo`, `LEAD` |
| `kit/Frame.tsx` | `StageBox` (x 64, y 184, 1792×896) replaces `StageMask`; it is a positioned div holding a `<Sequence width={1792} height={896}>` (check the override on Remotion 4.0.540 with one still; if it does not apply, scale the remocn component with a CSS wrapper) so remocn components inside read the box as their composition size (`useSceneConfig`). Static ground. Delete `CornerLogo` |
| `kit/Headline.tsx` → `kit/Lane.tsx` | 72 px lane as its own `TransitionSeries` with `zoomBlur({ blur: 6, rise: 10 })`; stage name; stage hairline. Width guard: drop to 68 px, then fail the build |
| `kit/pane.tsx` | `Shot` keeps measured queries but takes its transform from remocn `stage` (`resolveStagePose`, `getStagePlaneGeometry`, `getStageTransform`) with zero rotation; K guard warns outside 1.0–2.2; `tap()` capped at 2.2 |
| `kit/pointer.tsx` | remocn `simulated-cursor` arrow, dip and ripple; `down`/`up` keys and `dragState(keys, frame)` for ports; 64 px |
| `kit/callout.tsx` (new; replaces `Callout`, `Marker`, `FlightChip`, `SlotChip` in `hero.tsx`) | pill variant lifted from `components/remocn/ui-callout.tsx` (copy the drawing and `routeAll`; do not edit the registry file); ring, elbow, 48 px pill, tones violet and red, two-at-once rule enforced |
| `kit/seams.ts` | delete `ctcExit`, `ctcEntry`, `ctcUpExit`, `ctcUpEntry`. Export the eight presets of §2.6 as functions taking measured rects, plus `timeSkip()` |
| `kit/keys.tsx` (new) | thin wrapper placing remocn `<Keystroke>` in the StageBox with the film's props and film-frame cues |
| `kit/stream.ts` (new) | `streamed(text, frame, from)` built on `agent-run`'s `getAgentRunChunks` / `getAgentRunReveal` |
| `kit/story.ts` (new) | §2.9: patient, agenda day, plan items with their cover frames, call lines with frames and timer, timer function with the two skips, PubMed rows |
| `kit/ledger.ts` | one row per seam: the measured rects for B (`from`, `to`), E (`subject`, `to`), I (`point`), and the room pose at f 3720 (K 1.7 on the panel, all room state equal on both sides) |
| `kit/Room.tsx` | deleted; replaced by `ports/Sala.tsx`. `FilmCall` moves into the port |
| `kit/freeze.css` | unchanged remap; add the no-green grep to the review script |
| `KIT.md` | rewritten for the above; the "hero ≥ 44 px" section is replaced by §2.3 and §2.5 of this file |
| `remotion/site/index.tsx` | no new exports needed. `Prepare`, `AiPanel`, `RecordSheet`, `RoomWidget`, `Transcript`, `AskBar`, `Dossier`, `FinalizeModal`, `WidgetView`, `chatDemo`, `heroScript` stop being used by the film; `Orb`, `Shimmer`, `Wave`, `Initials`, `AiOrb`, `icons`, `cn`, `DocPage`, `doctorPhoto` stay |

### 9.2 Ports

LP components are not faithful enough for the room, the pré-consulta, the finalize sheet or the closed view: they are stylised, they carry invented behaviour (`Sugestão da IA … Aceitar`, a transcript pane in place of Anotações, four plan items, four tabs), and they run on the LP's clock. v2 ports the real screens; LP atoms (`Orb`, `Shimmer`, `Wave`, `Initials`) and its Tailwind tokens are reused inside them.

| Port | Status | Copy layout and copy from |
|---|---|---|
| `DeskChrome.tsx` | modify: real nav and greeting; `assistente` becomes `Super IA` | `DoctorShell.tsx:27,100`, `DoctorNav.tsx:28-49` |
| `HomeDesk.tsx` | modify: block order and labels; props for the end state | `DoctorHome.tsx:77-86,172-229`, `HomeHero.tsx:126-143` |
| `AgendaDesk.tsx` | modify: header, hint, pill, striped off-hours, ghost, drag box, popover, card with legend; reads `dragState` | PF §2 files |
| `NovaConsultaSheet.tsx` | new | `NewConsultationSheet.tsx:158`, `CreateConsultationForm.tsx:400-509`, `PatientPicker.tsx` |
| `NovoPacienteSheet.tsx` | new | `NewPatientSheet.tsx:97-239` |
| `PreConsulta.tsx`, `PrecallDialog.tsx` | new; three states (pending, answered, 14:30) | `PrepareView.tsx`, `PlanWorkspace.tsx:121-557`, `PrecallDialog.tsx:194` |
| `SuperIa.tsx` | new | PF §5 files |
| `PhoneLock.tsx` | modify: neutral WhatsApp tile, push variant | PF §4, §9 |
| `PhoneAnamnese.tsx` | re-port | `ResponseFiller.tsx:360` |
| `PhoneDoc.tsx`, `PhoneShell.tsx` | keep; check the document screen against `screens/dist` | |
| `Sala.tsx` | new: header, record with blocks and foot bar, video, widget with its three tabs, transcript panel, Anotações, bell, toasts | PF §7 files |
| `SalaIa.tsx` | new: panel, starters, proposal card, `Como fica no prontuário`, proactive card, differential list, comparison table, citations | `RoomAiChat.tsx`, `ProposalSheet.tsx:262-349`, `consultation-room/ai/parts/` |
| `SalaPlano.tsx` | new: plan sheet, live switch, item states, skills list | `PlanPanels.tsx:93-101`, `PlanEditor.tsx:144-192`, `RoomAiPanel.tsx:36-41` |
| `SalaFicha.tsx` | new: menu and centred dialog | `PatientContextSheet.tsx:43` |
| `Finalizar.tsx` | new: sheet, stepper, `Revisão da IA`, signing states | PF §8 files |
| `PosConsulta.tsx` | rework of `Dossier.tsx`: eight tabs, three side cards, search, reconsulta | `CloseView.tsx:149-175`, `TranscriptSection.tsx:104-150`, `close/FollowUpSection.tsx:111-145` |
| `ChatDesk.tsx`, `ChatWidgets.tsx`, `Analysis.tsx`, `FichaDrawer.tsx`, `PlanPopover.tsx` | delete | |
| `Sources.tsx` | keep the evidence data and `PubmedLogo`; delete `SourcesCard`, `SourcesBody`; replace `findingPt` texts with §2.9 | |

### 9.3 Phase 0 (two builders)

- **Kit builder:** everything in §9.1, `DeskChrome.tsx`, and a stub shot per scene so the `TransitionSeries` runs end to end with all 13 seams on flat placeholders. Deliver stills of every seam at its mid frame.
- **Room builder:** `Sala.tsx`, `SalaIa.tsx`, `SalaPlano.tsx`, `SalaFicha.tsx`, `Finalizar.tsx`, driven by a typed `SalaState` (panel open, widget tab, proposal stage, plan ticks, notices, sheet step, timer) so both room scenes only write state by frame. Resolve V 9–17 here.

### 9.4 Phase 1 (eight scene files, parallel)

| File | Shots | Chapters | Frames | Owns |
|---|---|---|---|---|
| `scenes/Inicio.tsx` | 1, 14 | 0, 1, ending | 0–390, 6225–6360 | `HomeDesk.tsx` |
| `scenes/Agenda.tsx` | 2 | 2, 3, 4 | 390–1080 | `AgendaDesk.tsx`, `NovaConsultaSheet.tsx`, `NovoPacienteSheet.tsx`; V 3, 4 |
| `scenes/PreConsulta.tsx` | 3, 5, 7, 8, 9 | 5, 7, 9, 10, 11 (to f 2492) | 1080–1290, 1530–1740, 1980–2492 | `PreConsulta.tsx`, `PrecallDialog.tsx`, the `ScreenshotTour` shot; V 5 |
| `scenes/Celular.tsx` | 4, 12 | 6, 22 (phone half) | 1290–1530, 5668–5790 | phone ports; V 6 |
| `scenes/SuperIa.tsx` | 6 | 8 | 1740–1980 | `SuperIa.tsx`; V 1, 7, 8 |
| `scenes/SalaA.tsx` | 10, first half | 11 (from f 2462), 12, 13, 14, 15 | 2462–3720 | room state by frame; the f 3438 time skip |
| `scenes/SalaB.tsx` | 10, second half | 16, 17, 18, 19 | 3720–5100 | room state by frame; the f 4216 time skip |
| `scenes/Pos.tsx` | 11, 13 | 20, 21, 22 (desk half), 23, 24 | 5100–5668, 5790–6225 | `PosConsulta.tsx`; V 2, 18, 19, 20 |

`SalaA` and `SalaB` are two halves of one shot with no seam between them: `Jornada.tsx` mounts them as one sequence, switching component at f 3720, and both read the pose and `SalaState` at that frame from `kit/ledger.ts`.

### 9.5 Phase 2: gates before any render

1. **Product gate.** Every label on screen is found verbatim in `PRODUCT-FLOWS.md` or in the cited `apps/web` file; all 20 V rows are answered in the builders' reports.
2. **Seam gate.** A still at the first, middle and last frame of each of the 13 seams and both time skips: the press is on the first frame, nothing rotates, no colour fringe, and the chapter frame shows the new screen sharp.
3. **No-green gate.** `grep -rniE "spark|12FFD7|success|emerald|green|25D366" src/jornada` returns only the remap in `freeze.css`; then a contact sheet of one still per chapter is checked by eye for any green pixel from an imported component.
4. **Zoom gate.** No camera key above K 2.2 or below 1.0; at every chapter frame at least two panes are in frame.
5. **Legibility.** One still per chapter at its densest callout frame, rendered with `--phone`, read on a phone.
6. **Seek test.** A still at each `at × 30`: the chapter's own screen, its headline at least 80% in.
7. **First and last frame.** Frame 0 and frame 6359 are both the app, complete, with no logo.
