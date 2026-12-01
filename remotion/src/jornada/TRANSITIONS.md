# Jornada v3.2 (user, 2026-11-26): never two screens at once

User on v3.1: screens "glitch" between transitions (two screens overlapping), the call clip was a HeyGen placeholder, doubts about the anamnese should open an AI sidebar and then regenerate the plan. Where this block disagrees with v3.1 below, it wins.

- **No double exposure.** No frame shows two different screens blended. Page swap: old content out in 5 f, new content in over 10 f starting when the old is gone (`PAGE` in `kit/swap.tsx`). Card open: the card grows opaque and covers the page by 55 % of T; the new page fades in inside it after that. Topbar titles swap the same way.
- **Leaving the desk** (precall → room, room → agenda): fade through the window surface (`veil` in `kit/seams.ts`). Precall: the desk settles to surface, the camera tile travels to the room's video pane, the room comes up around it. Room → agenda: room settles to surface, then the agenda comes up. No blur.
- **Time skips** are blur-cuts (`kit/skip.tsx`): the old moment blurs to 10 px, the new one sharpens from it; the swap sits at peak blur. Framing is identical on both sides; when the framed pane hides everything that changes (room history sheet at 2550), there is no skip effect at all.
- **Anamnese doubts** stay on the Pré-consulta: `Perguntar à IA` opens the `IA da consulta` sidebar (`data-pane="pre-ai"`), the doctor asks, the AI answers from ficha/exames/histórico, the sidebar closes and `Regenerar` rebuilds the plan with the new items. The Super IA page detour (shots `super-ia`, `pre-plano`, seams E/F) is gone.
- **Call clip**: `public/jornada/maria-call.mp4` is Mixkit 4863 (no watermark); `mariaClip()` in `kit/story.ts` maps speech onto its talking stretch and ping-pongs the closing smile while Maria listens; jumps dissolve over 8 f inside the tile.

# Jornada v3.1: transitions and cursor (user, 2026-11-26)

User notes on v3: the home → agenda zoom is not right; a sidebar click that opens a screen and then focuses is not right; entering the pré-consulta from the agenda card is the worst transition; avoid hard cuts and a cursor that moves abruptly or robotically. Everything else in v3 stays (`V3.md`: Wide or whole pane, no callouts, no headline).

## Principle

It is one app window the whole time. Desk screens (Início, Agenda, Super IA, Pré-consulta, Pós) share the same shell, so moving between them is in-app navigation, not a film transition. The window never jumps, scales, warps or flashes between desk screens; only what changes in the real app changes.

## Navigation inside the desk (replaces seams A, E, F, M and the in-shot rail cuts in Agenda)

1. The camera is on Wide (or settles to Wide) before the press.
2. The cursor travels to the target, dwells 6–8 f, presses (dip + ripple).
3. On the press frame: the rail's active circle slides from the old item to the new one (8–10 f, ease in-out); the top-bar title/crumbs crossfade.
4. Page swap in the main card: the old content fades out and drifts up ~16 px over 8 f; the new content fades in and rises from +16 px over 12 f, starting at f+4. The shell, rail and card background stay perfectly still.
5. Only after the new page has settled (≥ 10 f) does the camera move to a pane.

## Opening a record from a card (seam B agenda card → Pré-consulta, seam J agenda card → Pós)

A container transform: the pressed card is the shared element. On the press, the card's rect grows (ease in-out, 22–26 f) from its place in the grid to the main card's content rect, its fill going from the card's soft violet to the page background, while the agenda content fades out under it and the Pré-consulta/Pós content fades in inside the growing rect over the last 60 %. The header row (photo, `Maria Lima`, meta) lands where the card's name was heading. Rail and shell stay still. Camera on Wide throughout.

## Entering the room (seam I)

The room has no desk shell, so this one is a film transition: on `Entrar na chamada`, the precall dialog's video tile is the shared element and grows into the room's video pane (container transform, 26–30 f) while the room fades in around it. No warp, no blur burst.

## Phone (seams K, L)

Keep the whip pans; they read as leaving the desk for the phone. Make sure the motion blur ramps in and out (no single-frame jump) and the cursor is hidden across them.

## Camera moves

Pane ⇄ Wide moves stay 18–24 f ease in-out, never on the same frame as a navigation; at least 10 f apart from a page swap or a press.

## Cursor

- Paths: gentle arcs (bezier, small perpendicular offset), duration from distance (≈ 10 f + distance/60 px, clamped 12–30 f), ease-in-out with a soft ease-out tail; no linear segments, no instant jumps.
- Before a press: decelerate, dwell 6–8 f, press; after a press, wait 4–6 f before moving.
- Typing: the cursor parks beside the field (not over the text) while keys play.
- Continuity: the cursor position carries across navigation and seams (end position of one shot = start of the next). Never teleport; when a shot must start elsewhere, the cursor enters from the nearest frame edge.
- Idle: no wobble; it simply rests.

## Checks

`jornada:check` adds: no Remotion `TransitionSeries` seam between two desk shots (A, E, F, M are page swaps now); cursor keys with gaps implying speed > 120 px/f fail; chapter frames still = `at × 30`, total 5100.
