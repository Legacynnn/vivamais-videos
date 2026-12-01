# Viva Mais media

Brand system, videos, and presentations for Viva Mais. The apps live in sibling checkouts (`../vivamaisa-app`, `../vivamais-web`); nothing here is installed into them.

```
brand/           tokens.json → tokens.css, app-ui.css, fonts/, logos/, frame.md, formats.json
assets/          shared media library (app illustrations/icons, people, footage)
videos/
  ads/           short: motion + voice + music
  tutorials/     long: chapters + transitions + on-screen text
  clips/         small clips shipped in the app
  kit/           motion/ + screens/ runtime libraries, legacy capture kit
  capture/       Expo-on-web capture (webcap)
  templates/     per model: BRIEF, index, starter scenes
  STYLE.md       house style learned from reviews
presentations/   static HTML decks (apresentação, proposta)
tools/           repo scripts
```

## Para quem não é dev

1. Primeira vez no Mac: o dev roda `glab auth login` e `glab repo clone`; depois é só dar dois cliques em **Abrir Studio.command** (ele prepara tudo sozinho).
2. Todo dia: dois cliques em **Abrir Studio.command**. Ele busca as novidades da equipe e abre o Studio no navegador. Deixe a janela do Terminal aberta.
3. No Studio, o quadro **Equipe** (menu da esquerda) mostra o que é seu e ainda não foi enviado, se tem novidade da outra pessoa e se as telas do app estão em dia:
   - **Buscar**: traz o que a outra pessoa enviou.
   - **Enviar**: manda o que você fez (peças, imagens, vídeos, decks).
   - **Atualizar telas do app**: aparece quando o app tem versão nova; refaz as telas dos mockups.
4. Se as duas pessoas mexerem na mesma peça, nada se perde: fica a versão da outra pessoa e a sua como “(minha versão)”.
5. Pedindo para a IA (Claude Code), dá para falar “envia minhas mudanças” ou “pega as novidades”.

## Setup

```bash
pnpm install     # root + studio/ + remotion/ (pnpm workspace): kit, capture, deck export, Studio, Remotion
pnpm run sync    # copy brand + library files into every video and deck
```

Needs Node 24 and pnpm 11 (`npm install -g pnpm`). Each video folder is a standalone HyperFrames project outside the workspace: its own scripts run with `npm run` / `npx` inside that folder, and videos with their own `package-lock.json` (the finished ones) need `npm ci` there.

## Brand

`brand/tokens.json` is the source. After editing it:

```bash
pnpm run sync:brand   # regenerate tokens.css (+ app-ui.css from ../vivamaisa-app) and sync everywhere
```

## Videos

With an agent (Claude Code): ask for the video, the `/video` skill plans it (`video-director`), builds every scene in parallel (`scene-builder`), reviews (`video-reviewer`) and renders. House style in `videos/STYLE.md`, kit API in `videos/kit/README.md`.

By hand:

```bash
pnpm run new ad consulta-em-minutos portrait
pnpm run new tutorial agendar-consulta landscape
```

Creates `videos/<ads|tutorials>/<slug>` from `videos/templates/<model>/`: `BRIEF.md`, `index.html`, working starter scenes in `compositions/` (motion kit for ads, recreated-screen kit for tutorials), `ledger.json`, `assets.json`, synced brand + kit. Fill `BRIEF.md`, build, then:

```bash
pnpm run list                  # catalog: model, size, length, status, renders
pnpm run check                # every video
pnpm run check <slug>         # one video
pnpm run render <slug>        # sync + check + render + strip vertical rotation flag
```

HyperFrames skills are per machine: `npx hyperframes skills update` once after cloning.

| Video | Model | Format | Notes |
|---|---|---|---|
| `ads/intro-vivamais` | ad | 1080×1920, ~3:00 | narrated, office TV |
| `ads/plantao-simulator` | ad | 1080×1920, ~1:00 | silent draft |
| `tutorials/tutorial-plantao` | tutorial | 1080×1920, ~5:00 | client app, plantão |
| `tutorials/tutorial-painel-empresarial` | tutorial | 1920×1080, ~3:50 | web company panel |
| `tutorials/onboarding-paciente` | tutorial | 1080×1920, ~5:40 | new patient onboarding, in progress |
| `tutorials/tutorial-medico` | tutorial | 1080×1920, ~11:00 | doctor journey, recreated screens, 2 parts |
| `clips/landing-demo` | clip | 390×840 @2× | tap-driven demo for the web landing |
| `clips/onboard` | clip | 1080×1080 | app onboarding carousel |

## Shared assets

Put a file used by more than one video in `assets/`, map it in each video's `assets.json` (`"local/path": "library/path"`), run `pnpm run sync`. Synced copies are gitignored.

## TV playlist

```bash
pnpm run tv
pnpm run tv tutorial-painel-empresarial videos/clips/onboard/renders/onboard-medicos-master.mp4
```

Builds `dist-tv/vivamais-tv.zip`: fullscreen looping player for the office TV Mac. No args = newest render of each slug in `tools/tv/playlist.json`. Unzip on the TV Mac and double-click `Play TV.command` (no Node needed). Keys: ←/→ previous/next, space pause.

## Presentations

See `presentations/README.md`. Export with `pnpm run deck:export` / `pnpm run deck:pptx`.

## Stock

`pnpm run stock video "<tag>"` searches keyless Mixkit/Openverse stock and appends credits next to the download.
