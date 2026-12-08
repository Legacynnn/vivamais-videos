import { mkdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, "..");
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const found = args.find((arg) => arg.startsWith(`--${name}=`));
  return found ? found.split("=").slice(1).join("=") : fallback;
};
const positional = args.filter((arg) => !arg.startsWith("--"));
const [out, ...frameArgs] = positional;
if (!out || frameArgs.length === 0) {
  console.error("usage: node scripts/stills.mjs <outDir> <frame|from-to:step>... [--scale=0.5] [--phone] [--comp=jornada] [--props=json]");
  process.exit(1);
}
const frames = frameArgs.flatMap((arg) => {
  const match = /^(\d+)-(\d+)(?::(\d+))?$/.exec(arg);
  if (!match) return [Number(arg)];
  const [, a, b, step = "10"] = match;
  const list = [];
  for (let f = Number(a); f <= Number(b); f += Number(step)) list.push(f);
  return list;
});
const phone = args.includes("--phone");
const scale = Number(flag("scale", phone ? String(343 / 1920) : "0.5"));
const comp = flag("comp", "jornada");
const inputProps = JSON.parse(flag("props", "{}"));

// One render at a time across parallel builders: Chrome stacks up fast otherwise.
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
const release = () => rmSync(lock, { recursive: true, force: true });
process.on("exit", release);
process.on("SIGINT", () => process.exit(130));

try {
  const serveUrl = await bundle({
    entryPoint: join(pkg, "src/index.ts"),
    webpackOverride: (config) => ({ ...config, resolve: { ...config.resolve, alias: { ...(config.resolve?.alias ?? {}), "@": join(pkg, "src") } } }),
    publicDir: join(pkg, "public"),
  });
  process.once("exit", () => rmSync(serveUrl, { recursive: true, force: true }));
  const composition = await selectComposition({ serveUrl, id: comp, inputProps });
  mkdirSync(resolve(out), { recursive: true });
  for (const frame of frames) {
    const output = resolve(out, `${comp}-${String(frame).padStart(4, "0")}${phone ? "-phone" : ""}.png`);
    await renderStill({
      serveUrl,
      composition,
      frame,
      output,
      scale,
      inputProps,
      chromiumOptions: { gl: "angle" },
      onBrowserLog: (log) => console.log(`[browser f${frame}] ${log.text}`),
    });
    console.log(output);
  }
} finally {
  release();
}
