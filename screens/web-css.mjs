import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import { requireCheckout, root } from "../tools/monorepo.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const mono = requireCheckout();
const styles = join(mono, "packages/web-ui/src/styles");
const scope = ".vmw";

const fonts = `
@font-face { font-family: "Space Grotesk"; font-weight: 500; font-display: block; src: url("fonts/SpaceGrotesk-Medium.ttf") format("truetype"); }
@font-face { font-family: "Space Grotesk"; font-weight: 600 700; font-display: block; src: url("fonts/SpaceGrotesk-Bold.ttf") format("truetype"); }
@font-face { font-family: "DM Sans"; font-weight: 400; font-display: block; src: url("fonts/DMSans-Regular.ttf") format("truetype"); }
@font-face { font-family: "DM Sans"; font-weight: 500 600; font-display: block; src: url("fonts/DMSans-Medium.ttf") format("truetype"); }
@font-face { font-family: "DM Sans"; font-weight: 700; font-display: block; src: url("fonts/DMSans-Bold.ttf") format("truetype"); }
`;

function absolute(css) {
  return css
    .replace(/@import '@vivamais\/theme\/theme\.css'/, `@import '${join(mono, "packages/theme/theme.css")}'`)
    .replace(/@import '\.\.\/theme\/built\/vivamais\.css'/, `@import '${join(mono, "packages/web-ui/src/theme/built/vivamais.css")}'`)
    .replace(/@import '\.\/([\w-]+\.css)'/g, `@import '${styles}/$1'`);
}

function scoped() {
  return {
    postcssPlugin: "vm-scope",
    Once(css) {
      css.walkRules((rule) => {
        if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
        rule.selectors = rule.selectors.map((selector) => {
          const root = selector.replace(/(^|[\s,>+~(])(:root|html|body)(?![\w-])/g, `$1${scope}`);
          if (root !== selector) return root;
          return `${scope} ${selector}`;
        });
      });
    },
  };
}
scoped.postcss = true;

export async function buildWebCss(outFile) {
  const cache = join(here, ".cache/web");
  mkdirSync(cache, { recursive: true });
  const link = join(cache, "node_modules");
  if (!lstatSync(link, { throwIfNoEntry: false })) symlinkSync(join(root, "studio/node_modules"), link, "dir");
  const app = readFileSync(join(mono, "apps/web/app/globals.css"), "utf8").replace(/^@import '@vivamais\/web-ui\/globals\.css';\n/, "");
  const foundation = absolute(readFileSync(join(styles, "foundation.css"), "utf8"));
  const entry = join(cache, "web-entry.css");
  writeFileSync(
    entry,
    [
      foundation,
      "@import '@astryxdesign/core/astryx.css';",
      `@source '${join(mono, "packages/web-ui/src/components")}';`,
      `@source '${join(mono, "packages/web-ui/src/primitives")}';`,
      `@source '${join(mono, "packages/web-ui/src/charts")}';`,
      `@source '${join(mono, "apps/web/app")}';`,
      `@source '${join(mono, "apps/web/components")}';`,
      `@source '${join(here, "web")}';`,
      app,
    ].join("\n")
  );
  const raw = join(cache, "web-raw.css");
  execFileSync(join(root, "remotion/node_modules/.bin/tailwindcss"), ["-i", entry, "-o", raw], { cwd: cache, stdio: ["ignore", "ignore", "pipe"] });
  const result = await postcss([scoped()]).process(readFileSync(raw, "utf8"), { from: raw });
  const base = `${scope} { position: absolute; inset: 0; overflow: hidden; display: flex; flex-direction: column; background: #fff; text-align: left; -webkit-font-smoothing: antialiased; }\n`;
  writeFileSync(outFile, `${fonts}${result.css}\n${base}`);
}
