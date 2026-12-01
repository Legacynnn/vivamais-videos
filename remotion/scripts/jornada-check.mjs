import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { CHAPTERS, FPS, LINES, SEAMS, SHOTS, TOTAL, checkTimeline, frameOf, shotSpan } from "../src/jornada/kit/timeline.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "../src/jornada");
let failed = false;
const fail = (message) => {
  failed = true;
  console.log(`FAIL ${message}`);
};

for (const error of checkTimeline()) fail(error);
console.log(`chapters ${CHAPTERS.length}: ${CHAPTERS.map((row) => `${row.id}@${frameOf(row.at)}`).join(" ")}`);
console.log(`lines ${LINES.length}, shots ${SHOTS.length}, seams ${SEAMS.length}`);
const sum = SHOTS.reduce((total, shot) => total + shotSpan(shot.id).duration, 0);
const overlap = SEAMS.reduce((total, seam) => total + seam.T, 0);
console.log(`Σ shot durations ${sum} − Σ T ${overlap} = ${sum - overlap} (TOTAL ${TOTAL})`);
for (const seam of SEAMS) console.log(`seam ${seam.id} ${seam.kind.padEnd(7)} [${seam.at - seam.T}, ${seam.at}] T ${seam.T} mid ${seam.at - Math.round(seam.T / 2)}`);
for (const line of CHAPTERS) if (frameOf(line.at) !== line.at * FPS) fail(`chapter ${line.id}`);

const GREEN = /spark(?!le)|12FFD7|success|emerald|green|25D366/i;
const walk = (dir) => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]));
for (const file of walk(root).filter((path) => /\.(tsx?|css)$/.test(path))) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, index) => {
      if (!GREEN.test(line)) return;
      if (file.endsWith("kit/freeze.css") && /--(color-)?success/.test(line)) return;
      fail(`no-green: ${relative(root, file)}:${index + 1}: ${line.trim().slice(0, 120)}`);
    });
}

const sources = walk(root).filter((path) => /\.tsx?$/.test(path));
const text = Object.fromEntries(sources.map((file) => [file, readFileSync(file, "utf8")]));
const panes = new Set(Object.values(text).flatMap((body) => [...body.matchAll(/data-pane="([^"]+)"/g)].map((match) => match[1])));
const dynamicPanes = Object.values(text).some((body) => /data-pane=\{/.test(body));
for (const [file, body] of Object.entries(text)) {
  const where = relative(root, file);
  for (const match of body.matchAll(/<(Lane|Callouts|Callout)\b/g)) fail(`v3: ${where} mounts <${match[1]}>`);
  if (!where.startsWith("scenes/")) continue;
  for (const match of body.matchAll(/\btap\(/g)) fail(`v3: ${where} uses tap() at offset ${match.index}`);
  for (const match of body.matchAll(/\{\s*f:[^{}]*?\bk:\s*[\d.]/g)) fail(`v3: ${where} has a k-camera key: ${match[0].slice(0, 60)}`);
  for (const match of body.matchAll(/\bframe:\s*['"]([^'"]+)['"]/g)) {
    const value = match[1];
    if (value === "wide") continue;
    if (/^[a-z0-9-]+$/i.test(value)) {
      if (!panes.has(value) && !dynamicPanes) fail(`v3: ${where} frames '${value}', no data-pane="${value}" in ports/scenes`);
      if (!panes.has(value) && dynamicPanes) console.log(`warn ${where}: '${value}' not found literally (dynamic data-pane exists)`);
      continue;
    }
    if (!value.includes("[data-pane")) fail(`v3: ${where} frame '${value}' is neither wide nor a [data-pane] selector`);
  }
}

for (const [file, body] of Object.entries(text)) {
  const where = relative(root, file);
  if (!where.startsWith("scenes/")) continue;
  const keys = [...body.matchAll(/\{\s*f:\s*(\d+),\s*x:\s*(\d+),\s*y:\s*(\d+)/g)].map((match) => ({ f: Number(match[1]), x: Number(match[2]), y: Number(match[3]) }));
  for (let index = 1; index < keys.length; index += 1) {
    const a = keys[index - 1];
    const b = keys[index];
    if (b.f <= a.f) continue;
    const speed = (Math.hypot(b.x - a.x, b.y - a.y) * 1.23 * 1.6) / (b.f - a.f);
    if (speed > 120) fail(`cursor: ${where} f${a.f} → f${b.f} implies ~${speed.toFixed(0)} px/f`);
  }
}

console.log(failed ? "jornada check: FAILED" : "jornada check: ok");
process.exit(failed ? 1 : 0);
