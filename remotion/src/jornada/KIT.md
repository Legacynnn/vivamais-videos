# Jornada kit (v3): how to build a scene

Composition `jornada`, 1920×1080, 30 fps, 5100 f (170 s). `V3.md` wins over `RECUT.md`, which wins over `ROTEIRO.md`. Product truth: `PRODUCT-FLOWS.md` and `reference/`. Code style: no comments or docstrings (one short line for truly non-obvious logic).

## How the film is put together

`Jornada.tsx` = `<Ground>` (full-frame violet) + one `TransitionSeries` over `SHOTS`. No headline lane and no callouts (the `.vtt` from `vtt()` carries the chapter titles; `Callouts` is a no-op kept only until every scene drops it). Each shot gets `{ shot: ShotId }`.

- `kit/timeline.ts`: `CHAPTERS`, `LINES`, `SHOTS` (12), `SEAMS` (11), `SKIPS`, `ROOM_SPLIT`, `shotSpan(id)`, `vtt()`, `checkTimeline()`. Chapter frames = `at × 30`.
- A shot runs film frames `[from − T_in, to)`: it is on screen during the seams on both ends. `useFilmFrame()` is the absolute film frame everywhere; everything is a function of it (no timers, random, Date, CSS animation).
- `At({ f, duration })`: a 1920×1080 Sequence in film frames, for remocn components with their own timeline (`ScreenshotTour`).

## Stage and framing: `Shot` (`kit/pane.tsx`)

```tsx
<Shot w={1280} h={800} keys={[{ f: 0, frame: 'wide' }, { f: 174, frame: 'hero', dur: 22 }, { f: 230, frame: 'hero' }, { f: 252, frame: 'wide' }]}>
  <DeskChrome …><HomeDesk … /></DeskChrome>
  <Cursor keys={…} />
</Shot>
```

- Only two framings. `'wide'`: the whole port window contain-fitted into the frame with a 48 px margin, window radius (`radius` prop, default 16; phone: pass its body radius) and a soft shadow. A pane: `frame: 'hero'` (= `[data-pane="hero"]`) or any selector that resolves to a `[data-pane]` element; its live rect is contain-fitted with the same margin and a matte clips everything outside it, using the element's own border radius (16 if none).
- A key means "framed like this AT `f`": camera and matte move together over the `dur` frames before `f` (default 20, ease in-out). Repeat a key to hold. Hold ≥ 45 f. Shots start and end on `'wide'`, so every seam is on Wide.
- Panes are measured every frame in pane px, so sheets, dialogs and popovers work as soon as they are in the DOM (key the framing after they open). Frame a sub-pane if text is too small at phone size.
- `data-pane` convention (V3.md): desk `main`; home `hero`, `atalhos`, `stats`, `proximas`, `pacientes`; agenda `grid`, `thursday`, `toolbar`; sheet `nova-consulta`, `picker`; Super IA `thread`, `conversations`, `composer`; pré-consulta `header`, `anamnese`, `plano`; room `record`, `video`, `widget`, `notes`, `ai-panel`, `plan-sheet`, `ficha`, `history`, `finalize`; pós `header`, `resumo`, `side`, `documentos`, `transcricao`, `reconsulta`; phone `screen`. Add the attribute in the port; give the element its real radius.
- Banned (fails `jornada:check`): `k`/`at`/`x`/`y` camera keys, `tap()`, `<Callouts>`, `<Lane>`. Old keys still compile but render as Wide.
- Queries for cursor and probes: `text:Some words` (`#1` = second match), any CSS selector, `outer >> inner`; press targets carry `data-press="id"`. Also `useRect(s)`, `useScreenRect`, `useCamera()` (`k`, `state`, `at(frame)`, `toBox`), `ScreenLayer`, `Pin`, `Probe`.

## Cursor and drag (`kit/pointer.tsx`)

`<Cursor keys={[…]} from? to? finger?>` inside the `Shot` (clipped by the matte). Key `{ f, at | x,y, dx?, dy?, press?, down?, up?, value? }` = where the pointer IS at `f`. Travel is automatic: a gentle bezier arc, duration ≈ 10 f + screen distance / 60 (12–30 f), ease in-out with a soft tail; it leaves no earlier than 5 f after a press and, for a press key, arrives 7 f before it and dwells (`move` is ignored). Hold = repeat the point. Never teleport: the first key of a shot is the last point of the previous one (`HANDOFF` in `kit/ledger.ts`), or an off-window point so it enters from the nearest edge. `dragState(keys, frame)` / `pointerAt(keys, frame)` read the same schedule. Runtime `[audit]` warnings flag legs over 120 px/f and presses within 10 f of a camera move.

## Navigation and record opening (`kit/swap.tsx`)

- Desk ↔ desk is in-app navigation, never a film seam: seams between desk shots are `page` (A, E, F, M: rail circle slides 10 f, top bar crossfades, content out 8 f / in 12 f from +4 f, shell still) or `card` (B: the pressed card grows into the main card, 24 f). In one shot use `<DeskSwap at from to before after kind?='page'|'card' rect?>`; the press is on `at`. `DeskChrome` reads the swap context; scenes do nothing else.
- Film seams: I (`grow`: the precall video tile grows into the room's video pane), J (`stage`), K/L (whip). The cursor is hidden across them.
- Camera: on Wide at every press that navigates; pane moves 18–24 f and ≥ 10 f away from any press or swap.

## Keys (`kit/keys.tsx`)

`<Keys cues={[{ f, keys: 'enter' }]} />` BESIDE the `Shot`. remocn `Keystroke`, dark, violet, 72 px at y 0.9 of the frame; the keys fire on `f`, where the UI reacts.

## Text (`kit/motion.ts`, `kit/stream.ts`)

- `typed(text, frame, from, to?)`: room/typing.ts rhythm, 1.4 f per char; with `to`, the same rhythm fitted to end there. `typedEnd(text, from)`. Draw your own caret.
- `streamed(text, frame, from, to?)`: AI text in remocn agent-run chunks; `streamEnd`, `streaming`. Only inside real ported AI surfaces.
- `progress`, `clock` (piecewise film → component clock; repeat a frame to jump), `fade`, `arrive`, `EASE`.

## Story (`kit/story.ts`)

All case data (§2.9): `DOCTOR`, `DAY`, `PATIENT`, `AGENDA`, `HOME.start/end`, `ANAMNESE`, `PLAN` (8 items with `coveredAt`) + `planCount/planChip(frame)`, `CALL` (l1–l8 with frames and stamps), `callSeconds/callTimer(frame)` (00:00 until 1928, skips 00:28 → 01:24 at 2550 and 01:58 → 02:58 at 3247, stops at 3860), `MARIA_CLIP`, `NOTE_LINE`, `HISTORY`, `EXAMS`, `DIFFERENTIAL`, `CID`, `PUBMED`, `RECEITA`, `EVOLUCAO`, `SUMMARY`, `RETURN`. Never retype these strings in a scene.

## Seams, ledger, time skips

- `kit/seams.ts` builds each seam's presentation; seams play on Wide. `kit/ledger.ts` holds the B/E/I rects in desk PANE px (1280×800) and maps them through the Wide framing; re-measure with `<Probe name="B.from" at='[data-ledger="B.from"]' f={818} />` (logs `pane {…} screen {…}`) and copy the pane rect. `from`/`subject`/`point` are read at `at − T`, `to` at `at`.
- `<TimeSkip at={990}>{shot}</TimeSkip>` (`kit/skip.tsx`): in `[at − 12, at)` renders the content twice, frozen at `at − 12` and `at`, through `focusPull`. Clocks must jump at `at`.

## Desk chrome (`ports/DeskChrome.tsx`)

`<DeskChrome active="home|agenda|consultas|oncall|ai|clientes|…" title? meta? crumbs? actions? collapsed?>{main}</DeskChrome>` at 1280×800: real narrow icon rail, top bar (crumbs, 17 px title, meta, bell `data-press="bell"`, avatar), main card `data-pane="main"` at `DESK_MAIN` (x 92, y 60, 1180×732, inner padding `DESK_PAD`); `collapsed` is the room's bare layout (`DESK_MAIN_BARE`). Rail items carry `data-press="rail-<section>"`; switch `active` on the press frame. Top bar meta is `[data-desk="meta"]`.

## Room state

The room port is `<Sala state={SalaState} />` (`ports/Sala.tsx`, types in `ports/salaState.ts`), 1280×800. `SalaA` and `SalaB` are one shot split at `ROOM_SPLIT` (2790): each builds a `SalaState` purely from the frame (and `kit/story.ts`), e.g. `function stateAt(frame): SalaState`, and passes it down; nothing else drives the port. At 2790 both sides must produce the same state, camera key and pointer.

## Environment

- `export PATH=~/.nvm/versions/node/v24.22.3/bin:$PATH`; `pnpm run <script> <args>` with no `--`.
- Stills only: `pnpm run stills <outDir> <frames…>` from `remotion/` (`a-b:step`, `--phone`, `--scale=1`, `--props='{"only":"Agenda"}'` renders only that scene's shots). Shared lock; never `remotion render`; never two at once; `pkill -f chrome-headless-shell` if it stalls. `console.log` prints as `[browser fN]`.
- Typecheck `node_modules/.bin/tsc --noEmit -p .`; timeline tests + no-green grep: `pnpm run jornada:check`.
- Site components come from `src/gen/site.cjs` (`import * as site from '../../gen/site.cjs'`); do not edit `site/index.tsx`. Classes written in `src/jornada` compile into `site.css` only after `pnpm run site`.
- All `@remotion/*` packages are pinned to 4.0.540; a mismatched `@remotion/google-fonts` breaks every bundle.

## Gates before you report

1. Product: every on-screen label verbatim from `PRODUCT-FLOWS.md` or the cited `apps/web` file; answer your V rows (§8.3).
2. Seams: still at `at − T`, mid and `at` of each seam you own (and both time skips): press on the first frame, nothing rotates, no colour fringe, new screen sharp at `at`.
3. No green: `pnpm run jornada:check` clean for your files (no `success`/`green`/`emerald`/`#12FFD7`/`#25D366`); then look at a still per chapter for green pixels from imported components.
4. Framing: every key is `wide` or a `[data-pane]`; one still per held framing shows the whole app or one whole pane, no text touching the matte edge.
5. Legibility: one still per held pane framing with `--phone`, and read it.
6. Seek: a still at each chapter's `at × 30` shows that chapter's screen.
7. Frames 0 and 5099 are the app, complete, no logo overlay.
