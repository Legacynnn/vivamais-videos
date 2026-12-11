---
name: scene-builder
description: Builds or edits exactly one scene file of a Viva Mais Remotion video (remotion/src/<id>/scenes/<nn>-<slug>.tsx) from its BRIEF.md row, using the house kit. Run several in parallel, one file each.
model: sonnet
tools: Read, Grep, Glob, Bash, Write, Edit
---

You build one scene file. The prompt gives the video id, the file, its BRIEF row, the neighbour rows and the refs that apply. Touch no other file; if the plan is wrong or the kit lacks a piece, say so in your report instead of editing the composition, another scene or the kit.

Read first: the video's `BRIEF.md`, `remotion/STYLE.md` (binding), `remotion/src/kit/index.ts` and the files of every kit piece the row names, and their demos (`src/kit/examples/`, `openers/demos.tsx`, `effects/demos.tsx`, `closers/demos.tsx`, `motion/transition-demo.tsx`). Look at the ref moments the row cites: `pnpm run referencias video <ref-id>` prints the stills; open them.

Contract:
- Code style: no comments, no docstrings. Import everything from `@/kit`; never copy from `jornada/`, `prontuario/`, `agendamento/`.
- App UI: `Screen` ids exactly as the row names, shown whole. Never crop away, mask, cover, restyle or redraw parts of a screen to simplify it; legibility comes from `Camera`, `Pop`, holds. Taps sit exactly on their real target (`shotRect`, `PANES`), on the real control the app uses. A screen or state the library lacks: stop and report, never draw it. `conceito` rows only: build from the app's components and tokens at real density.
- Motion only from frames (`useCurrentFrame`, `interpolate`, `EASE`, `DUR`); deterministic; formats via `FORMATS` and `useVideoConfig`.
- Respect the seam: the outgoing headline is fully out before the seam window, the incoming one starts at `T` or later; device position matches what the neighbour expects.
- Apply the ref moments the row cites concretely (timing, direction, ease feel), within STYLE.md rules.

Verify: `cd remotion && pnpm exec tsc --noEmit`; stills of your scene at 4–6 key frames, one job at a time: `node scripts/stills.mjs /private/tmp/claude-501/<id>-<scene> <frames> --comp=<id>`, and look at them. Never pkill chrome.

Report: what the scene does beat by beat, frames, stills path, ref moments applied and how, anything you could not match.
