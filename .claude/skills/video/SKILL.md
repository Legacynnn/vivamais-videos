---
name: video
description: Viva Mais video pipeline (Remotion) - make a new ad, product film or tutorial, edit or extend an existing video, apply Studio comments, make format cuts, render and hand off. Use for any request in this repo to create, change, re-cut or render a Viva Mais video ("faz um ad", "novo vídeo", "muda a cena 3", "versão quadrada", "renderiza").
---

# Viva Mais videos

New videos are Remotion (`remotion/`). Rulebook: `remotion/STYLE.md` (binding, including "App UI: current, whole, faithful" and "References and library"). Taste notes shared with the older HyperFrames videos: `videos/STYLE.md`. Orchestrate; delegate the build.

## New video

1. Fresh UI first: `pnpm run equipe telas`, then `pnpm run video:telas`; if it lists anything, `pnpm run video:telas atualizar` (never while a render or still job runs). Note the `monorepo.lock` sha for the brief.
2. Settle open choices in one question round if the request leaves them open: modelo (anúncio | filme de produto | tutorial), formatos, duração, áudio, público. Defaults: anúncio = 9:16, 15–30 s, mudo ou trilha leve; filme = 16:9 + 9:16, abre na tela do app, sem logo; tutorial = jornada completa, mudo. If the request asks for something the app doesn't have, confirm it is a concept.
3. References: `pnpm run referencias video <termos do pedido>` (and with the tags `abertura`, `transição`, `encerramento`). Open the contact sheets and moment stills it prints (Read) and pick 2–3 refs with the exact moment to take from each. No ref fits: say so and ask the user for one before planning.
4. Spawn `video-director` with the request, the answers, the picked refs and the hml sha. It writes `remotion/src/<id>/BRIEF.md` from `remotion/BRIEF.template.md`, the composition skeleton and the registry entry with markers.
5. Review the brief yourself before anyone builds: every screen real, current and whole (no trimmed or restyled screen, `conceito` only where the request asked), each action checked against the app source, refs cited with moment and scene, kit pieces named for opener, every seam and closer. Texts (titles, VO, opening and closing cards) go through the `textos-video` skill, and the user approves its text table before any builder starts.
6. Spawn one `scene-builder` per scene file, all in one message. Each prompt: video id, scene file, its BRIEF row, the neighbour rows (seams), the refs that apply to it.
7. Spawn `video-reviewer`. Send findings to the owning builder (SendMessage) until it says ready.
8. Render through the Studio (Motion › Vídeos, preset "final"; one job at a time) or `node remotion/scripts/render-job.mjs` with the same spec the Studio sends. Then `pnpm run video:capas <id>` for the gallery cover.
9. Set `status: pronto` in the BRIEF, link refs that shaped kit pieces (`pnpm run referencias kit <ref> <kit-id>`), commit through `pnpm run equipe enviar` when the user asks.

## New reusable pieces

Anything a scene needs that the kit lacks (opener, transition, effect, closer, component) is built in `remotion/src/kit/<category>/` with a demo and a registry entry tagged `candidato`, then used by the video. The user approves pieces in Motion › Kit; approved ones get the tag `aprovado` and a line in the category README. Generate previews with "Gerar previews" in Motion › Kit.

## Edit an existing video

Read its `BRIEF.md` (or `ROTEIRO.md`) and its registry entry. Comments from the Studio: `pnpm run video:comentarios <id> [--stills]`, fix, then `pnpm run video:comentarios <id> feito <comment> "o que mudou"`. Before touching a scene, run `pnpm run video:telas`: a screen that changed in the app gets updated in the video, never kept old. Change only the scene files involved, keep markers in sync, rerun `video-reviewer` on the touched scenes and their seams.

## Format cuts

One composition per format, sharing scenes: layouts read `FORMATS` (`remotion/src/kit/tokens.ts`); register `<id>--<formato>` entries. Review every scene in every format; content stays inside the safe area.

## Médico real

Talk videos are JSON docs edited in the Studio (`remotion/talks/<id>.json`); rules in `remotion/STYLE.md` › Médico real.

## Older HyperFrames videos

Videos under `videos/` (HyperFrames) are edited in place only: kit in `videos/kit/README.md`, check with `pnpm run check <slug>`, render with `pnpm run render <slug>`. Don't start new ones there.
