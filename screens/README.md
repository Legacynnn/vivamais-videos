# Screens

App screens rendered from the real app source, for videos, decks and static ads. Nothing here is redrawn: each screen imports the component from `.monorepo/apps/mobile/src` (the pinned monorepo checkout) and feeds it fixture data.

## How it works

`pnpm run screens` bundles every `mobile/*.screen.tsx` with esbuild, mounts it in headless Chrome at 402×874 and writes to `dist/` (committed; CI owns it):

- `assets/screens/html/<id>--<state>.html`: static markup, one file per state.
- `assets/screens/screens.css`: Tailwind compiled with the app's own `tailwind.config.js`, scoped under `.vms`, no transitions.
- `shots/<id>--<state>.png`: 3x stills, ready for static ads.
- `index.html`: gallery of every screen and state.

React Native, Reanimated, Expo and the rest are replaced by `shims/` (DOM equivalents; unknown native packages become inert stubs). Reduced motion is on, so entrance animations render settled.

## Adding a screen

```tsx
import { SignInScreen } from '~/components/auth/SignInScreen';

export const meta = { title: 'Entrar', route: '(auth)/signin' };
export const states = {
  default: {},
  filled: { form: { email: 'ana.souza@email.com', password: 'segredo123' } },
};
export default SignInScreen;
```

A state is a fixture (`fixture.ts`):

- `queries`: `[{ key, data }]`, served to `useQuery` by key prefix. `pnpm run screens <id> --keys` lists every key the screen asks for and whether it was fed. Unfed keys render the empty state; `loading: true` renders loading.
- `form`: react-hook-form default values.
- `params`, `pathname`: expo-router.
- `user`, `role`: auth session.
- `props`: props for the component.
- `press`: labels to tap after mount, in order (matched by `aria-label`, then exact text), for state held in `useState` (selected channel, form step).
- `queue`, `devicesTested`, `anamnese`: read by the plantão mocks in `mocks/stores` and `mocks/hooks/anamnese`.

Shared data lives in `fixtures/`. When a hook cannot be fed through queries, put a replacement at `mocks/<path under ~/>` (see `mocks/contexts/auth-context.tsx`).

## Web screens (desktop)

`web/*.screen.tsx` are screens from `.monorepo/apps/web` (Next.js, Tailwind 4, `@vivamais/web-ui`). Same contract as mobile, plus `meta.device: 'desktop'`, and the same build: `pnpm run screens` (or `pnpm run screens <id>`) builds both folders. Ids must be unique across `mobile/` and `web/`.

- Rendered at 1440×900 (2x) into the same `dist/shots`, `assets/screens/html` and `manifest.json`. Manifest entries carry `device` (`mobile` | `desktop`), `width` and `height`.
- CSS is `assets/screens/web.css`: the web app's own Tailwind (`web-ui` foundation + `apps/web/app/globals.css`, compiled by the Tailwind 4 CLI from `remotion/`), every selector scoped under `.vmw`, with DM Sans / Space Grotesk. The screen markup is wrapped in `<div class="vmw">`; the parent needs `position: relative` and a 1440×900 box. Load `web.css` next to (not instead of) `screens.css` when mixing.
- `resolver-web.mjs` maps `@/` to `apps/web`, `@vivamais/*` to the checkout, and real packages (react, radix, recharts, framer-motion...) to `studio/node_modules`. Unknown packages become inert stubs. `web-shims/` replaces `next/navigation`, `next/link`, `next/image`, `next/dynamic`; `@tanstack/react-query` uses the mobile query mock.
- `fixture.ts` fields work as on mobile (`queries` by SDK query key, `params`, `pathname`, `user`, `press`), plus `search` (URL query params) and `http`: `[{ match, data }]` for pages that call axios directly (`@/api/api` is `web/mocks/api/api.ts`, first entry whose `match` is contained in the URL wins). Replace a hook or module with a file at `web/mocks/<path under @/>` (see `web/mocks/contexts/useAuth.tsx`).
- The panel layout (sidebar, header) is the real `painel-empresarial/layout.tsx`: wrap the page with `panel(Page)` from `kit/panel.tsx`. Pages that redirect or are server components import the client component instead.
- The browser clock is fixed to 2026-11-26 (America/Sao_Paulo) so dates and "this month" are stable; write fixtures against that day (`fixtures/company.ts` holds Construtora Horizonte, ~124 colaboradores, credits, invoices).
- `pnpm run screens <id> --keys` lists the query keys a web screen asks for, as on mobile.

## Component sheets

`mobile/kit-*.screen.tsx` lay out the app's `components/ui` primitives (buttons, selection, fields, headers, feedback, identity) with the helpers in `kit/sheet.tsx`. They build like any screen; the Studio's UI mobile page shows them at full height. Add a sheet when a primitive is missing from the kit.

## Using a screen

In a composition or deck, leave a marker; `pnpm run sync` fills it and copies the CSS, fonts and images into `assets/screens/`:

```html
<link rel="stylesheet" href="assets/screens/screens.css">
<div class="scr"><!-- screen:signin filled --><!-- /screen --></div>
```

The parent needs `position: relative` and a 402×874 box. Target elements by `aria-label` or `data-testid` (the app's `accessibilityLabel` and `testID`). Screens carry `data-layout-ignore`: the HyperFrames layout and contrast audits skip product UI, so check overlays on top of a screen in snapshots.

## Users and journeys

Every screen's `meta` sets `audience`: `paciente`, `medico` or `empresa`. `journeys.json` orders each audience's flows into journeys; the Studio picker and `pnpm run screens:list [audience]` both read it. Add a new screen id to its journey there.

## Staying current

The `screens` GitHub Action keeps `dist/` current: every hour it compares `hml` with `monorepo.lock`, and on a move (or a push touching `screens/`, or a manual run) it fetches the monorepo, regenerates brand colours, runs the full build on macOS and commits `dist/`, `screens.lock.json`, `monorepo.lock` and the brand files. A screen that fails keeps its previous shots and gets `stale: true` in `manifest.json`; the run is marked failed so the dev sees it. Run it by hand with `gh workflow run screens.yml` (add `-f force=true` to rebuild without an `hml` move).

Locally, `pnpm run screens <id>` previews a screen you are writing; push the `.screen.tsx` and CI builds the committed version. `pnpm run sync:monorepo` does the CI job on your machine when you need it now. `screens.lock.json` records the hash of every app file each screen bundles; when the app changed under a screen the build says so (`changed` in the manifest). Compare the new shot, re-check videos that use the screen, then `pnpm run screens --stamp <id>`.

## Limits

- Tab bar and navigation headers come from layouts, not screens; compose them in the screen file when a video needs them.
- Skia, maps, video and WebView render empty.
- Web screens render the client component of a page; server components, server actions and real HTTP are not run. Data comes from fixtures only.
- Recharts animates in JS, so web screens are built with `useReducedMotion` forced on (shim in `web-shims/`) to settle instantly.
