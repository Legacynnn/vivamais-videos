# Remotion house kit

Every new Remotion video imports from `@/kit` (`remotion/src/kit/`). Live examples: Studio folders `Kit · Estilo`, `Kit · Telas`, `Kit · Movimento`, `Kit · Transições`, `Kit · Exemplos`. Do not copy parts from `jornada/`, `prontuario/` or `agendamento/`; extend the kit instead.

## Rules

- No green, ever. Spark `#12FFD7` counts as green. Violet is the accent, never a full-screen fill.
- Ground is light and quiet: `tile` (#F6F5F9), `white` (#FDFCFF) or `mesh` (soft violet). Pick with `<Scene ground>`.
- Type: Space Grotesk 500 headlines (never 700), DM Sans body. Headlines are literal (describe the action) and always ONE line. Accent word uses the violet to iris to azure gradient (`Headline accent`).
- Real product UI only: stills from `screens/dist` (`Screen id`). Never draw UI.
- The device stays visible. Details pop OUT of the device enlarged and tied to their origin (`Pop`); never a pane floating alone on the ground.
- Taps are very visible: `Finger` (ripple) on mobile, `Cursor` (bezier, dwell) on desktop. The camera never moves on the same frame as a press.
- Camera: Wide (everything) or one WHOLE pane (`Camera` focus). `Camera` mattes everything outside the focused pane to the ground (clip with the pane's corner radius), so neighbours never show cut at the frame edges. If the pane cannot fill the frame within the 2.5 scale cap it sits centred on the ground. No free tight zoom on one detail. Pane rects in `PANES` are measured from the real DOM at 1440x900 (radius `PANE_RADIUS`), never estimated.
- Headlines never overlap: only one on screen at any time. In a `SceneSeries` the outgoing scene's headline must be fully out before the seam window starts (`to = frames - T - 8`) and the next scene's headline starts at `from = T` or later.
- `PageSwap` keeps the app shell (`top` px of the screen, default 64) still; old content leaves in 6 frames, at most 2 frames of bare surface, new content arrives in 8. Never show a fully blank screen.
- Between scenes: `SceneSeries` with one of the four remocn transitions. Inside one app: `PageSwap` (content swaps, shell still) or `ContainerTransform` (card grows into the screen). Old out then new in, or fade through the surface.
- Quiet motion: no hard cuts, no 3D tilt, no idle wobble, no glow rings, no dim overlays, no icon tiles, no bento boldness, no Viva Mais logo overlay on product films.
- Colours come from `COLOR` (reads `brand/tokens.json`). Never hard-code hex that exists there.

## Catalog

| Need | Use | File |
| --- | --- | --- |
| Frame, ground, fonts | `Scene`, `Ground`, `BrandFonts` | `scene.tsx` |
| Colours, fonts, formats, eases, durations | `COLOR`, `FONT`, `FORMATS`, `EASE`, `DUR` | `tokens.ts` |
| One-line headline, caption | `Headline`, `Caption` | `text.tsx` |
| Real screen (mobile 402px, desktop 1440px), scroll, crop | `Screen`, `Crop`, `shotRect`, `PANES` | `screen.tsx`, `shots.ts` |
| Phone and browser frames | `Phone`, `Desktop`, `phonePlace`, `deskPlace`, `toCanvas`, `pointOn` | `devices.tsx` |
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

## Registering a video

Add an `Entry` in `src/registry.ts` (not in the kit registry) and list scenes, transitions and headlines as `markers` (`cena`, `transicao`, `texto`).

## Banned

remocn `fog-rise`, `ui-callout`, `cta-collapse-mark` (broken vertical, hard-coded text); crossfading two different UIs; hard cuts; free 3x zooms; tilt; wobble; glow rings; dim overlays; icon tiles; green; weight 700 headlines; two-line headlines; invented UI; logo overlay on product films; `src/gen/site.cjs` / `site.css` in kit code (heavy global Tailwind).
