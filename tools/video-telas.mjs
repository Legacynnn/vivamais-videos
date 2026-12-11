import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "screens/dist");
const pkg = join(root, "remotion");
const stampFile = join(pkg, "public/shots/sources.json");

const hash = (file) => (existsSync(file) ? createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 12) : null);
const mobile = Object.keys(JSON.parse(readFileSync(join(pkg, "shots.json"), "utf8")));
const desk = [...readFileSync(join(pkg, "src/kit/shots.ts"), "utf8").match(/DESK_IDS = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const css = hash(join(dist, "assets/screens/screens.css"));

const source = (id, kind) => {
  if (kind === "desk") return hash(join(dist, "shots", `${id}.png`));
  const html = hash(join(dist, "assets/screens/html", `${id}.html`));
  return html && `${html}:${css}`;
};

const stamps = existsSync(stampFile) ? JSON.parse(readFileSync(stampFile, "utf8")) : {};
const rows = [...mobile.map((id) => ({ id, kind: "mobile" })), ...desk.map((id) => ({ id, kind: "desk" }))].map((r) => {
  const now = source(r.id, r.kind);
  const used = r.kind === "desk" ? hash(join(pkg, "public/kit/desk", `${r.id}.png`)) : stamps[r.id];
  const state = !now ? "sumiu" : r.kind === "desk" ? (used === now ? "ok" : "velha") : !used ? "sem registro" : used === now ? "ok" : "velha";
  return { ...r, now, state };
});

const update = process.argv[2] === "atualizar";
const json = process.argv.includes("--json");

if (update) {
  const r = spawnSync(process.execPath, [join(pkg, "scripts/crops.mjs")], { cwd: pkg, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
  const next = {};
  for (const row of rows) {
    if (!row.now) continue;
    if (row.kind === "desk") copyFileSync(join(dist, "shots", `${row.id}.png`), join(pkg, "public/kit/desk", `${row.id}.png`));
    else next[row.id] = row.now;
  }
  writeFileSync(stampFile, `${JSON.stringify(next, null, 2)}\n`);
  const gone = rows.filter((r) => !r.now);
  console.log(`telas do Remotion atualizadas a partir de screens/dist (${rows.length - gone.length}).`);
  if (gone.length) console.log(`não existem mais no app, troque nos vídeos: ${gone.map((r) => r.id).join(", ")}`);
  process.exit(0);
}

if (json) {
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

const bad = rows.filter((r) => r.state !== "ok");
if (!bad.length) {
  console.log(`telas do Remotion em dia com screens/dist (${rows.length}).`);
  process.exit(0);
}
for (const state of ["sumiu", "velha", "sem registro"]) {
  const list = bad.filter((r) => r.state === state);
  if (list.length) console.log(`${state} (${list.length}): ${list.map((r) => r.id).join(", ")}`);
}
console.log("rode `pnpm run equipe telas` (telas novas do CI) e depois `pnpm run video:telas atualizar`.");
process.exit(1);
