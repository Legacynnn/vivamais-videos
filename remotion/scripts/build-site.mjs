import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { requireCheckout } from "../../tools/monorepo.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, "..");
const gen = join(pkg, "src/gen");
const mono = process.env.SITE_MONOREPO ?? requireCheckout();
const site = join(mono, "apps/site");
if (!existsSync(join(site, "node_modules"))) throw new Error(`${site} has no node_modules: run pnpm install in that checkout`);

const lock = join(tmpdir(), "vivamais-remotion-stills.lock");
for (;;) {
  try {
    mkdirSync(lock);
    break;
  } catch {
    try {
      if (Date.now() - statSync(lock).mtimeMs > 10 * 60 * 1000) rmSync(lock, { recursive: true, force: true });
    } catch {}
    await new Promise((done) => setTimeout(done, 1500));
  }
}
process.on("exit", () => rmSync(lock, { recursive: true, force: true }));

mkdirSync(gen, { recursive: true });

const fromSite = {
  name: "site",
  setup(api) {
    api.onResolve({ filter: /^@\// }, (args) => api.resolve(`./${args.path.slice(2)}`, { resolveDir: join(site, "src"), kind: args.kind }));
    api.onResolve({ filter: /^(react|react-dom|scheduler)(\/|$)/ }, () => null);
    api.onResolve({ filter: /^[^./]/ }, (args) => {
      if (args.pluginData === "site" || args.kind === "entry-point" || !args.importer.startsWith(join(pkg, "site"))) return null;
      return api.resolve(args.path, { resolveDir: site, kind: args.kind, pluginData: "site" });
    });
  },
};

const loader = Object.fromEntries([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"].map((ext) => [ext, "dataurl"]));
await build({
  entryPoints: [join(pkg, "site/index.tsx")],
  outfile: join(gen, "site.cjs"),
  bundle: true,
  format: "cjs",
  platform: "browser",
  jsx: "automatic",
  logLevel: "error",
  loader: { ...loader, ".css": "empty" },
  external: ["react", "react-dom", "react/jsx-runtime", "scheduler"],
  define: { "process.env.NODE_ENV": '"production"', "import.meta.env.PUBLIC_SITE_URL": '""' },
  plugins: [fromSite],
});

const doctors = join(site, "src/components/landing/doctors");
const entry = join(gen, "site.entry.css");
writeFileSync(
  entry,
  `@import "${join(site, "src/styles/global.css")}" source(none);\n@import "${join(doctors, "inConsult/inConsult.css")}";\n@source "${join(site, "src/components/landing")}";\n@source "${join(pkg, "src/jornada")}";\n`,
);
execFileSync(join(pkg, "node_modules/.bin/tailwindcss"), ["-i", entry, "-o", join(gen, "site.css")], { cwd: site, stdio: "inherit" });
mkdirSync(join(gen, "site-fonts"), { recursive: true });
for (const family of ["dm-sans", "space-grotesk"]) {
  const files = join(site, "node_modules/@fontsource-variable", family, "files");
  for (const file of readdirSync(files)) if (/wght-normal\.woff2$/.test(file)) cpSync(join(files, file), join(gen, "site-fonts", file));
}
writeFileSync(join(gen, "site.css"), readFileSync(join(gen, "site.css"), "utf8").replaceAll("url(./files/", "url(./site-fonts/"));
mkdirSync(join(pkg, "public/jornada"), { recursive: true });
cpSync(join(site, "public/landing/medicos/maria-call.mp4"), join(pkg, "public/jornada/maria-call.mp4"));
const barrel = readFileSync(join(pkg, "site/index.tsx"), "utf8");
const names = [
  ...[...barrel.matchAll(/export \* as (\w+)/g)].map((match) => match[1]),
  ...[...barrel.matchAll(/export \{([^}]+)\}/g)].flatMap((match) => match[1].split(",").map((part) => part.trim().split(/\s+as\s+/).pop()).filter(Boolean)),
];
writeFileSync(join(gen, "site.d.cts"), names.map((name) => `export declare const ${name}: any;`).join("\n") + "\n");
console.log(`remotion/src/gen: site.cjs + site.css from ${site}`);
