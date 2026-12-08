import { existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill } from "@remotion/renderer";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const force = args.includes("--todas");
const only = args.filter((a) => !a.startsWith("--"));

const serveUrl = await bundle({
  entryPoint: join(pkg, "src/index.ts"),
  webpackOverride: (config) => ({ ...config, resolve: { ...config.resolve, alias: { ...(config.resolve?.alias ?? {}), "@": join(pkg, "src") } } }),
});
process.once("exit", () => rmSync(serveUrl, { recursive: true, force: true }));
const comps = await getCompositions(serveUrl, { inputProps: {} });

for (const c of comps) {
  if (only.length && !only.includes(c.id)) continue;
  const output = join(pkg, "posters", `${c.id}.jpg`);
  if (existsSync(output) && !force && !only.length) continue;
  mkdirSync(dirname(output), { recursive: true });
  const frame = Math.min(c.durationInFrames - 1, Math.round(c.durationInFrames * 0.4));
  await renderStill({ composition: c, serveUrl, output, frame, imageFormat: "jpeg", jpegQuality: 85, scale: Math.min(1, 720 / Math.max(c.width, c.height)), chromiumOptions: { gl: "angle" } });
  console.log(`${c.id} f${frame} → posters/${c.id}.jpg`);
}
