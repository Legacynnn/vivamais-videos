import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const root = join(pkg, "..");
const dir = join(pkg, "comments");
const REGISTRIES = [join(pkg, "src/registry.ts"), join(pkg, "src/kit/registry.ts")];

const tc = (f, fps = 30) => {
  const s = Math.floor(f / fps);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 60))}:${p(s % 60)}:${p(f % fps)}`;
};

export function readDoc(id) {
  const file = join(dir, `${id}.json`);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { video: id, comments: [] };
}

function writeDoc(id, doc) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${id}.json`), `${JSON.stringify(doc, null, 2)}\n`);
}

export function sourceOf(id) {
  for (const reg of REGISTRIES) {
    const text = readFileSync(reg, "utf8");
    const at = text.indexOf(`id: '${id}'`);
    if (at < 0) continue;
    const imp = /import\('(\.[^']+)'\)/.exec(text.slice(at));
    if (!imp) return null;
    const base = join(dirname(reg), imp[1]);
    const file = [".tsx", ".ts", "/index.tsx", "/index.ts"].map((e) => base + e).find(existsSync);
    return file ? relative(root, file) : null;
  }
  return null;
}

function describe(id, doc, c, n) {
  const fps = doc.meta?.fps ?? 30;
  const lines = [];
  const span = c.to !== undefined ? `${tc(c.frame, fps)} → ${tc(c.to, fps)} (f ${c.frame}–${c.to})` : `${tc(c.frame, fps)} (f ${c.frame})`;
  lines.push(`#${n} ${c.id} [${c.status}] ${span} · ${c.author}`);
  if (c.x !== undefined && doc.meta) lines.push(`   ponto  ${Math.round(c.x * doc.meta.width)}, ${Math.round(c.y * doc.meta.height)} px de ${doc.meta.width}×${doc.meta.height} (${Math.round(c.x * 100)}% , ${Math.round(c.y * 100)}%)`);
  else if (c.x !== undefined) lines.push(`   ponto  ${Math.round(c.x * 100)}% x, ${Math.round(c.y * 100)}% y`);
  lines.push(...c.text.split("\n").map((l) => `   ${l}`));
  for (const r of c.replies ?? []) lines.push(`   ↳ ${r.author}: ${r.text}`);
  if (c.still) lines.push(`   frame  ${c.still}`);
  return lines.join("\n");
}

export function describeRef(ref) {
  const m = /vm:video\/([\w.-]+)(?:@(\d+)|#(c\w+))?/.exec(ref);
  if (!m) return null;
  const [, id, frame, cid] = m;
  const doc = readDoc(id);
  const src = sourceOf(id);
  const out = [`${ref}`, `  vídeo   ${id}${src ? ` → ${src}` : " (não está no registry)"}`];
  if (frame) out.push(`  frame   ${frame} (${tc(Number(frame), doc.meta?.fps ?? 30)})`);
  if (cid) {
    const i = doc.comments.findIndex((c) => c.id === cid);
    out.push(i < 0 ? `  comentário ${cid} não encontrado` : describe(id, doc, doc.comments[i], i + 1).replace(/^/gm, "  "));
  }
  return out.join("\n");
}

export async function renderStills(id, list, suffix = "") {
  const { bundle } = await import("@remotion/bundler");
  const { renderStill, selectComposition } = await import("@remotion/renderer");
  const serveUrl = await bundle({
    entryPoint: join(pkg, "src/index.ts"),
    webpackOverride: (config) => ({ ...config, resolve: { ...config.resolve, alias: { ...(config.resolve?.alias ?? {}), "@": join(pkg, "src") } } }),
  });
  process.once("exit", () => rmSync(serveUrl, { recursive: true, force: true }));
  const composition = await selectComposition({ serveUrl, id, inputProps: {} });
  const outDir = join(pkg, "out", id, "comments");
  mkdirSync(outDir, { recursive: true });
  for (const c of list) {
    const output = join(outDir, `${c.id}${suffix ? `-${suffix}` : ""}.png`);
    await renderStill({ composition, serveUrl, output, frame: Math.min(c.frame, composition.durationInFrames - 1), imageFormat: "png", chromiumOptions: { gl: "angle" } });
    c.still = relative(root, output);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const [id, action, cid, ...rest] = args.filter((a) => !a.startsWith("--"));

  if (!id) {
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
    if (!files.length) return console.log("Nenhum comentário ainda. Comente no Studio › Motion › Vídeos.");
    for (const f of files) {
      const doc = JSON.parse(readFileSync(join(dir, f), "utf8"));
      const open = doc.comments.filter((c) => c.status === "aberto").length;
      console.log(`${f.replace(/\.json$/, "").padEnd(28)} ${open} aberto(s) · ${doc.comments.length} total`);
    }
    return;
  }

  if (id.startsWith("vm:")) return console.log(describeRef(id) ?? "ref inválida");

  const doc = readDoc(id);
  if (action === "feito" || action === "responder" || action === "reabrir") {
    const c = doc.comments.find((x) => x.id === cid);
    if (!c) {
      console.error(`comentário ${cid} não existe em ${id}`);
      process.exit(1);
    }
    if (action === "feito") c.status = "feito";
    if (action === "reabrir") c.status = "aberto";
    const text = rest.join(" ").trim();
    if (text) (c.replies ??= []).push({ author: "Claude", text, at: new Date().toISOString() });
    writeDoc(id, doc);
    return console.log(describe(id, doc, c, doc.comments.indexOf(c) + 1));
  }

  const list = doc.comments.map((c, i) => ({ c, n: i + 1 })).filter(({ c }) => flags.has("--todos") || c.status === "aberto");
  const src = sourceOf(id);
  console.log(`${id}${src ? ` → ${src}` : ""}${doc.meta ? ` · ${doc.meta.width}×${doc.meta.height} ${doc.meta.fps}fps ${doc.meta.durationInFrames}f` : ""}`);
  if (!list.length) return console.log("Nenhum comentário aberto.");
  if (flags.has("--stills")) await renderStills(id, list.map((x) => x.c));
  console.log(list.map(({ c, n }) => describe(id, doc, c, n)).join("\n\n"));
  console.log(`\nResolver: pnpm run video:comentarios ${id} feito <id> "o que mudou"`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
