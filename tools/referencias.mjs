import { resolve } from "node:path";
import { createItem, fmtTime, listReferences, processVideo, readVocab, stillPath, updateItem } from "../studio/scripts/references.mjs";

const argv = process.argv.slice(2);
const json = argv.includes("--json");
const flags = {};
const rest = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--json" || a === "--todas") flags[a.slice(2)] = true;
  else if (a.startsWith("--")) flags[a.slice(2)] = argv[++i];
  else rest.push(a);
}
const [cmd, ...args] = rest;

const fold = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const list = (v) => String(v ?? "").split(",").map((t) => t.trim()).filter(Boolean);
const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};

function parseTime(text) {
  const parts = String(text).split(":").map(Number);
  if (!parts.length || parts.length > 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) return NaN;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

function range(text) {
  const [a, b] = String(text).split("-");
  const t = parseTime(a);
  const to = b === undefined ? undefined : parseTime(b);
  if (!Number.isFinite(t) || (b !== undefined && !Number.isFinite(to))) fail(`tempo inválido: ${text} (use m:ss ou m:ss-m:ss)`);
  return { t, to };
}

const span = (m) => `${fmtTime(m.t).replace(/\.0$/, "")}${m.to ? `-${fmtTime(m.to).replace(/\.0$/, "")}` : ""}`;

function findItem(id) {
  const all = listReferences();
  const hit = all.find((i) => i.id === id) ?? all.filter((i) => i.id.startsWith(id));
  if (Array.isArray(hit)) {
    if (hit.length === 1) return hit[0];
    fail(hit.length ? `id ambíguo: ${id}` : `não achei: ${id}`);
  }
  return hit ?? fail(`não achei: ${id}`);
}

function printVideo(i) {
  console.log(`# ${i.title}`);
  console.log(`  id       ${i.id}`);
  if (i.url) console.log(`  url      ${i.url}`);
  if (i.video) console.log(`  vídeo    ${fmtTime(i.video.duration)} · ${i.video.width}x${i.video.height} · ${i.video.fps}fps`);
  if (i.tags.length) console.log(`  tags     ${i.tags.join(", ")}`);
  if (i.note) console.log(`  nota     ${i.note.replace(/\s+/g, " ").trim().slice(0, 400)}`);
  if (i.avoid) console.log(`  evitar   ${i.avoid.replace(/\s+/g, " ").trim()}`);
  console.log(`  arquivo  ${i.src ?? "-"}`);
  console.log(`  sheet    ${i.sheet ?? "- (rode: pnpm run referencias frames " + i.id + ")"}`);
  if (i.moments?.length) {
    console.log("  momentos");
    for (const m of i.moments) console.log(`    ${[span(m), (m.tags ?? []).join(","), m.note, stillPath(i.id, m.t)].filter(Boolean).join(" · ")}`);
  }
  if (i.kit?.length) console.log(`  kit      ${i.kit.join(", ")}`);
  console.log("");
}

async function main() {
  if (!cmd) {
    const all = listReferences();
    if (json) return console.log(JSON.stringify(all, null, 2));
    for (const i of all) console.log([i.id, i.kind, i.title.replace(/\s+/g, " ").slice(0, 70), i.tags.join(",")].join("\t"));
    return console.error(`${all.length} referências`);
  }

  if (cmd === "video") {
    const vocab = readVocab().video ?? [];
    const terms = args.map(fold);
    const hits = listReferences().filter((i) => {
      if (i.kind !== "video") return false;
      const hay = fold([i.title, i.note, i.avoid ?? "", i.tags.join(" "), ...(i.moments ?? []).flatMap((m) => [m.note, ...(m.tags ?? [])])].join(" "));
      return terms.every((t) => hay.includes(t));
    });
    if (json) return console.log(JSON.stringify(hits, null, 2));
    if (!hits.length) return console.log(`nenhum vídeo${terms.length ? " para esses termos" : ""}. tags: ${vocab.join(", ")}`);
    for (const i of hits) printVideo(i);
    return console.error(`${hits.length} vídeo(s)`);
  }

  if (cmd === "add") {
    const [target] = args;
    if (!target) fail('uso: referencias add <url|arquivo> [--titulo t] [--tags a,b] [--nota n]');
    const body = { title: flags.titulo, tags: list(flags.tags), note: flags.nota };
    const item = /^https?:\/\//i.test(target) ? await createItem({ ...body, kind: "link", url: target }) : await createItem({ ...body, fromPath: resolve(target) }, { local: true });
    if (json) return console.log(JSON.stringify(item, null, 2));
    console.log(`ok ${item.id} · ${item.kind} · ${item.title}`);
    if (item.sheet) console.log(`sheet ${item.sheet}`);
    return;
  }

  if (cmd === "frames") {
    const targets = flags.todas || !args.length ? listReferences().filter((i) => i.kind === "video") : args.map(findItem);
    if (!targets.length) return console.log("nenhum vídeo");
    for (const i of targets) {
      if (i.kind !== "video") {
        console.log(`pulei ${i.id} (não é vídeo)`);
        continue;
      }
      const done = await processVideo(i, { force: true });
      console.log(`ok ${done.id} · ${done.sheet} · ${done.moments?.length ?? 0} momento(s)`);
    }
    return;
  }

  if (cmd === "momento") {
    const [id, when, ...noteParts] = args;
    const note = noteParts.join(" ").trim();
    if (!id || !when || !note) fail('uso: referencias momento <id> <m:ss[-m:ss]> "<nota>" [--tags a,b]');
    const item = findItem(id);
    if (item.kind !== "video") fail("só vale para vídeos");
    const { t, to } = range(when);
    const moment = { t, note, ...(to ? { to } : {}), ...(flags.tags ? { tags: list(flags.tags) } : {}) };
    const vocab = readVocab().video ?? [];
    const odd = (moment.tags ?? []).filter((x) => !vocab.includes(x));
    const done = await updateItem(item.id, { moments: [...(item.moments ?? []), moment] });
    console.log(`ok ${done.id} · ${done.moments.length} momento(s) · ${stillPath(done.id, done.moments.find((m) => m.t === Math.round(t * 100) / 100)?.t ?? t)}`);
    if (odd.length) console.error(`aviso: fora do vocabulário: ${odd.join(", ")}`);
    return;
  }

  if (cmd === "kit") {
    const [id, ...ids] = args;
    if (!id || !ids.length) fail("uso: referencias kit <id> <kit-id ...>");
    const item = findItem(id);
    const done = await updateItem(item.id, { kit: [...(item.kit ?? []), ...ids] });
    return console.log(`ok ${done.id} · kit: ${done.kit.join(", ")}`);
  }

  fail("comandos: (nada) | video [termos] | add <url|arquivo> | frames [id|--todas] | momento <id> <m:ss> <nota> | kit <id> <kit-id...>");
}

main().catch((e) => fail(`erro: ${e instanceof Error ? e.message : e}`));
