# Remotion house kit

Every new Remotion video imports from `@/kit` (`remotion/src/kit/`). Live examples: Studio folders `Kit · Estilo`, `Kit · Telas`, `Kit · Movimento`, `Kit · Transições`, `Kit · Exemplos`. Do not copy parts from `jornada/`, `prontuario/` or `agendamento/`; extend the kit instead.

## Rules

- No green, ever. Spark `#12FFD7` counts as green. Violet is the accent, never a full-screen fill.
- Ground is light and quiet: `tile` (#F6F5F9), `white` (#FDFCFF) or `mesh` (soft violet). Pick with `<Scene ground>`.
- Type: Space Grotesk 500 headlines (never 700), DM Sans body. Headlines are literal (describe the action) and always ONE line. Accent word uses the violet to iris to azure gradient (`Headline accent`).
- Real product UI only, current and whole: see "App UI: current, whole, faithful" below. Never draw UI.
- The device stays visible. Details pop OUT of the device enlarged and tied to their origin (`Pop`); never a pane floating alone on the ground.
- Taps are very visible: `Finger` (ripple) on mobile, `Cursor` (bezier, dwell) on desktop. The camera never moves on the same frame as a press.
- Camera: Wide (everything) or one WHOLE pane (`Camera` focus). `Camera` mattes everything outside the focused pane to the ground (clip with the pane's corner radius), so neighbours never show cut at the frame edges. If the pane cannot fill the frame within the 2.5 scale cap it sits centred on the ground. No free tight zoom on one detail. Pane rects in `PANES` are measured from the real DOM at 1440x900 (radius `PANE_RADIUS`), never estimated.
- Headlines never overlap: only one on screen at any time. In a `SceneSeries` the outgoing scene's headline must be fully out before the seam window starts (`to = frames - T - 8`) and the next scene's headline starts at `from = T` or later.
- `PageSwap` keeps the app shell (`top` px of the screen, default 64) still; old content leaves in 6 frames, at most 2 frames of bare surface, new content arrives in 8. Never show a fully blank screen.
- Between scenes: `SceneSeries` with one of the four remocn transitions. Inside one app: `PageSwap` (content swaps, shell still) or `ContainerTransform` (card grows into the screen). Old out then new in, or fade through the surface.
- Quiet motion: no hard cuts, no 3D tilt, no idle wobble, no glow rings, no dim overlays, no icon tiles, no bento boldness, no Viva Mais logo overlay on product films.
- Colours come from `COLOR` (reads `brand/tokens.json`). Never hard-code hex that exists there.

## App UI: current, whole, faithful

The app on screen is the app people will open. Doctors and companies notice when it isn't.

- Current: screens come from `screens/dist`, which CI rebuilds from the monorepo `hml`. Before planning or building, run `pnpm run equipe telas` (pull the latest CI screens) and `pnpm run video:telas`; if it reports `velha`, `sem registro` or `sumiu`, run `pnpm run video:telas atualizar` (re-renders `public/shots` and recopies `public/kit/desk` from `screens/dist`). A screen that `sumiu` no longer exists in the app: replace it, never keep the old picture. The brief records the `hml` commit the film was built against (`monorepo.lock`).
- Whole: show a screen as the app renders it in that state: every section, list row, label, badge, icon and the real copy density. Never remove elements, shorten lists, swap components for simpler shapes, blank out data, restyle, or re-layout a screen to make it look cleaner, and never crop it to hide its complexity. Legibility comes from the camera (Wide or one whole pane), `Pop`, a longer hold or a calmer pace, never from editing the screen.
- Faithful in behaviour: every action happens the way the app does it (check `.monorepo/apps/mobile/src` or `apps/web` before scripting a step: which control, which gesture, which screen comes next). Copy, prices, names and states come from fixtures in `screens/fixtures/`, not from the script.
- Which kind of UI, in order: (1) `Screen` stills from `screens/dist`; (2) live real components (`src/gen/app.cjs`, rebuilt by `pnpm --dir remotion app` after `pnpm run setup:monorepo`) when the beat needs typing, streaming or in-place state changes; (3) a port, only when neither can animate the beat: a DOM recreation read verbatim from the app source at the pinned commit (labels, layout, sizes, radii, icons; contract in `src/prontuario/PORTS.md`), recording that commit, rechecked when the monorepo moves. A missing screen or state is added to the screen library (`screens/README.md`: real component plus fixture), then used; it is never faked inside the video.
- Not in the app yet: only when the request explicitly asks for a feature the app doesn't have (concept, roadmap, pitch). Build it from the app's real components and tokens (`@vivamais/web-ui`, `apps/mobile/DESIGN.md`, `brand/app-ui.css`) at the same density as the real screens around it, mark the scene `conceito` in the brief, and keep every existing screen real. Never present an existing screen as the concept and never simplify an existing screen so the concept fits.

## References and library

- References: Studio › Referências, `references/index.json`. Video refs carry timestamped `moments` (what to copy and how), `avoid` (what not to copy), a contact sheet (`references/frames/<id>.jpg`) and stills per moment. `pnpm run referencias video [termos]` lists them for agents; look at the sheets and stills, not only the notes. Every brief cites 2–3 refs with the moment it takes from each and the scene that applies it; the review checks it was applied. When a ref inspires a kit piece, link it (`pnpm run referencias kit <ref> <kit-id>`).
- Ready-made pieces: `Kit · Cenas` (generated people + real app on their devices, teleconsulta both sides; `src/kit/cenas/`), `Kit · Mockups` (Phone, `MockTablet`, Laptop playing a real screen, an app clip or footage; the app's real call screens with video in their own video slots; `ScreenOnFootage` puts a real screen on a device in footage from a per-frame quad; `src/kit/mockups/`), gradient transitions `grad*` (`src/kit/gradientes/`) and text overlays `kit-txt-*` (`src/kit/textos-prontos/`). Entries with `formats` play and export in 9:16, 16:9 and 4:5; entries with `alpha` take `transparent` and export as ProRes 4444 to lay over any edit (Studio Kit detail › Exportar, or `pnpm run kit:exportar <id> --formato 9:16,16:9,4:5 [--alpha] [--props '<json>']`, files in `remotion/out/kit/<id>/`).
- Gradient transitions are the one place a brand gradient may cover the whole frame: around the cut only, at most 12 frames of full cover.
- People footage: generated clips in `public/footage/gerado/` (`index.json` has prompt, model, cost; `.screen.json` has the device screen quad per frame for `ScreenOnFootage`), made with `pnpm run gerar:video "<prompt>" --imagem <still> [--modelo veo]` from a still made with `pnpm run imagine -m nb` (never Nano Banana Pro; the AIML key has a spending limit, keep spend low and report it). Screen quads: `tools/footage-screens.py <slug>`. People are fictional: never present them as real doctors or patients, and the person in a video slot matches the name and photo the real screen shows. Stock with a HeyGen watermark (`paciente.mp4`, `doutora.mp4`) is never used.
- Library: build from the kit before writing anything new. Every scene picks its opener, transitions, effects and closer from `Kit · Aberturas`, `Kit · Transições`, `Kit · Efeitos`, `Kit · Encerramentos` (READMEs in `src/kit/openers/`, `house-transitions/`, `gradientes/`, `effects/`, `closers/`), plus `Cenas`, `Mockups`, `Textos`, `Componentes`, `Telas`, `Movimento`. Entries tagged `aprovado` are house defaults; `candidato` pieces are allowed but say so in the brief so the user judges them on the cut. A new reusable piece goes into the kit (component + demo + registry entry tagged `candidato`), never only inside one video.

## Catalog

| Need | Use | File |
| --- | --- | --- |
| Frame, ground, fonts | `Scene`, `Ground`, `BrandFonts` | `scene.tsx` |
| Colours, fonts, formats, eases, durations | `COLOR`, `FONT`, `FORMATS`, `EASE`, `DUR` | `tokens.ts` |
| One-line headline, caption | `Headline`, `Caption` | `text.tsx` |
| Real screen (mobile 402px, desktop 1440px), scroll, crop | `Screen`, `Crop`, `shotRect`, `PANES` | `screen.tsx`, `shots.ts` |
| Phone, browser and tablet frames | `Phone`, `Desktop`, `Tablet` (web screens 1440x900, no browser bar; candidato), `phonePlace`, `deskPlace`, `tabletPlace`, `toCanvas`, `pointOn` | `devices.tsx` |
| Taps | `Finger`, `Cursor` | `pointer.tsx` |
| Camera | `Camera`, `CameraKey` | `camera.tsx` |
| Detail out of the device | `Pop` | `pop.tsx` |
| In-app navigation | `PageSwap`, `ContainerTransform` | `swap.tsx` |
| Scene transitions | `SceneSeries`, `TRANSITIONS`, `seriesLength`, `transitionWindows` | `transitions.tsx` |

Coordinates: screens live in design px (402x874 phone, 1440x900 desktop). A `Place` ({ox, oy, k}) maps design px to canvas px; `Finger`, `Cursor` and `Pop` take canvas px. Pass a `Cursor` to `Camera` as `overlay` so it follows the zoom without being matted; keep `Pop` outside it and fire it while the camera is at Wide.

Mobile screens: ids in `remotion/public/shots/` with rects in `src/shots.gen.json` (`shotRect(id, name)`; add targets in `remotion/shots.json` and rerun `node scripts/crops.mjs`). Desktop screens: `DESK_IDS` in `shots.ts`, files in `public/kit/desk/` (copy from `screens/dist/shots/<id>.png`, add the id to `DESK_IDS`, add pane rects to `PANES`). `pnpm run screens:list` lists ids.

Formats: `9:16` 1080x1920 (phone k 1.3 at (540, 950); headline y 236; keep content above y 1500), `16:9` 1920x1080 (desktop k 0.88 at (960, 622); headline y 64), `4:5` 1080x1350 (phone k 1.1 at (540, 790)). 30 fps.

## Transitions (house timings)

| id | frames | use |
| --- | --- | --- |
| `pushThrough` | 24 | act change, big turn |
| `zoomBlur` | 18 | default step to step; full-frame blur hides the overlap, keep device position the same in both scenes |
| `whipPan` | 14 | change of subject or device (phone to desktop) |
| `focusPull` | 20 | calm swap between similar screens |

Scene length is `seriesLength(frames, T)`; transition windows for Studio markers come from `transitionWindows`.

## Text treatments (`Kit · Textos`, `src/kit/motion/`)

Import from `@/kit`. Each takes `from`/`to` frames and a `y`; headline rules above still apply (one on screen at a time).

| Component | Use |
| --- | --- |
| `Headline`, `Caption` | default title with gradient accent word, one line |
| `WordRise` | phrase that opens a step, word by word with blur; `dx`/`dy`/`blur`/`per` shape the entrance and `late` holds one word back until a frame (candidato) |
| `LineMask` | act or chapter opener, line rises from a mask |
| `enter` / `exit` on `Headline`, `WordRise`, `LineMask` | direction of travel (`left`, `right`) around a whip: the title leaves the way the whip goes and the next one arrives the same way, never two on screen (candidato) |
| `TypeLine` | a real address or short command typed straight on the ground, no card, parts with their own size and colour (candidato) |
| `CardLines` | the two centred lines under the lockup in `LogoOpen` / `MarkClose` cards |
| `TwoLineTitle` | opening or closing only: context line plus gradient line and rule |
| `Typewriter` | Super IA prompt in a white card with typed text |
| `CountUp` | price counting up (illustrative values in the demo) |
| `Pill` | eyebrow above a title, `soft` or `solid` |
| `QuoteCard` | short patient or doctor quote with portrait from `public/people` |
| `LowerThird` | doctor name, specialty and CRM in 16:9 |
| `Checklist` | consultation deliverables ticked one by one |
| `BigStat` | one big number with label, real data only |
| `WordSwap` | one word of a fixed phrase swapped (specialties) |
| `FeatureList` | fixed list of real menu labels, highlight walks item to item on each click; it is the scene's text, no `Headline` with it (candidato) |
| `EndCard` | ad closing: lockup from `brand/logos`, gradient headline (allowed in closings), CTA; never on product films |
| `CaptionWords` | spoken-word caption pill, active word violet |

## More transitions (`Kit · Transições`)

The four approved ones above are the only ones for shipped videos. `lensZoom`, `pressWarpDive`, `lightBurn`, `hotSlab` are in `TRANSITIONS` as experimental, tinted violet; `SceneSeries` takes `options` to pass `point`, `from`, `to`. `lightBurn` darkens the frame and conflicts with the no-dim rule, so test before use.

## Registering a video

Add an `Entry` in `src/registry.ts` (not in the kit registry) and list scenes, transitions and headlines as `markers` (`cena`, `transicao`, `texto`).

## Banned

remocn `fog-rise`, `ui-callout`, `cta-collapse-mark` (broken vertical, hard-coded text); crossfading two different UIs; hard cuts; free 3x zooms; tilt; wobble; glow rings; dim overlays; icon tiles; green; weight 700 headlines; two-line headlines; invented UI; simplified or outdated app screens; logo overlay on product films; `src/gen/site.cjs` / `site.css` in kit code (heavy global Tailwind).

## Médico real (talk videos)

A real doctor on camera, cut from raw takes, with the app beside him. Not code: one JSON doc per project in `remotion/talks/<id>.json`, edited in the Studio (Motion › Vídeos, folder `Médico real`). Composition `src/talk/Talk.tsx`; each cut of the doc is a registry entry `<doc>--<cut>`.

- Media: originals stay outside git (`sources[].file`, e.g. `~/Downloads/IMG_1643.MOV`). `pnpm run talk:media <id>` makes the 4K 30 fps master (render) and 720p proxy (Studio) in `public/talks/<id>/` (gitignored), plus `talks/<id>/<src>.words.json` (whisper word timings) and `.peaks.json` (waveform), and regenerates `src/talk/docs.gen.ts`. Whisper times can be ~0.3 s off; set cut points by ear/waveform.
- Clips play back to back; audio is always the doctor's take. One cut per format (user's pick): `9:16` and `16:9` have their own clip lists.
- Layouts per clip: `full` (doctor), `split` (9:16: app top, doctor bottom; 16:9: doctor left, app right), `app` (app only, voice continues), `pip` (app full, doctor in a corner window). A layout change morphs the panels over 16 frames; split a clip at a word to change layout mid-sentence.
- Cuts between takes: `auto` alternates a 1.14 punch-in so jump cuts read as intentional; `blur`, `zoom`, `whip` are short effects around the cut that never overlap audio.
- App panel content = beats (`src/talk/beats.tsx`, `src/talk/app-beats/`): real app ports (prontuário Room, LiveSheet, Finish, Dossier…), driven by frames since the beat started. Consecutive clips with the same beat continue it; a new beat swaps old out (12 f) then new in (18 f). Never draw UI. Pace: calm, not rushed. Every beat event that matches a spoken word fires on that word via `c.cue('palavra', fallback)` (word timings of the run, 3 f lead); fixed frames only as fallback. Entrances ease out over ~16 f, no pop bounce on UI floats.
- Explainer beats (`src/talk/app-beats/consultorio.tsx`, group "IA no consultório"): large cards for what a phone screen can't show legibly (speaker-labelled transcript, several fields written at once then a push-in on one, a prescription being filled, signed and sent, doctor and patient notes plus follow-up plan, what the AI knows about the patient, a PubMed article tied to the patient). They lay out on a fixed 1000 px board scaled to the panel; boards up to 900 px tall centre in a full 9:16 panel, taller ones start at the top and keep the corner window's area free.
- Lettering: `lettering.lines` on a clip puts big plates over the doctor in the lower third, each line entering on its `cue` word (accent line in violet); captions hide while it is on. For the one or two phrases the video must land, not for every sentence.
- Captions: word by word from the take's transcript (`fixes` in the doc corrects whisper words; per-clip text override), white pill, active word violet; in 9:16 split they sit on the seam.

## Componentes

Studio folder `Kit · Componentes`, files in `src/kit/components/`, all from `@/kit`. Cards are white on the `tile`/`white`/`mesh` ground, radius 32, no border, violet only. Every piece takes `from` (frame it enters) so it sits in any scene. Prices and counts in demos are examples.

| Component | Use |
| --- | --- |
| `UiCallout` | label with stem pointing at a detail of a real screen |
| `BentoBuild` | feature grid assembling card by card (max 5, one can span 2) |
| `CtaMark` | closing: chips gather into the Viva Mais symbol, then title and button |
| `AgentRun` | Super IA steps running (spinner to check) with a result line each |
| `TypeField` | text typed into a field, caret, button that arms and is pressed |
| `ScreenTour` | phone stepping through real screens with step label and dots |
| `Stage`, `Spotlight` | device rising onto a floor; solid outline around a whole area with caption |
| `Toast` | notification dropping from the top (consulta confirmada, receita pronta) |
| `ChatExchange` | user bubble, thinking dots, Super IA answer word by word |
| `StatChip`, `Badge` | counting number card; trust badge |
| `DoctorCard` | portrait, name, CRM, specialty, rating, next slot (`DOCTOR_RAFAEL`) |
| `ChecklistCard` | progress bar and items ticking one by one |
| `PlanCard` | plan name, big price, perks, button |
| `DatePick` | day strip and time slots picked in sequence |

Skipped: remocn `shader-mesh-gradient` (gradient ground breaks solid over gradient; use `Scene ground="mesh"`).
