import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const FORMATS = ["9:16", "16:9", "4:5"];

const flag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? null : (args[i + 1] ?? "");
};
const valued = new Set(["--formato", "--props"]);
const ids = args.filter((a, i) => !a.startsWith("--") && !valued.has(args[i - 1]));
const all = args.includes("--todos");
const alpha = args.includes("--alpha");
const formatArg = flag("--formato");
const propsArg = flag("--props");

const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};

let props = {};
if (propsArg) {
  try {
    props = JSON.parse(propsArg);
  } catch {
    fail("--props precisa ser JSON válido");
  }
}
const asked = formatArg ? formatArg.split(",").map((f) => f.trim()) : null;
if (asked?.some((f) => !FORMATS.includes(f))) fail(`--formato aceita ${FORMATS.join(", ")}`);
if (!ids.length && !all) fail("uso: pnpm run kit:exportar <id ...|--todos> [--formato 9:16,16:9,4:5] [--alpha] [--props '<json>']");

async function entries() {
  const r = await build({
    entryPoints: [join(pkg, "src/kit/registry.ts")],
    bundle: true,
    write: false,
    platform: "node",
    format: "esm",
    packages: "external",
    logLevel: "error",
    loader: { ".png": "empty", ".jpg": "empty", ".svg": "empty", ".mp4": "empty", ".woff2": "empty", ".css": "empty", ".cjs": "empty" },
  });
  const dir = join(pkg, "out");
  const file = join(dir, `.registry-${process.pid}.mjs`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, r.outputFiles[0].text);
  try {
    return (await import(file)).KIT_ENTRIES;
  } finally {
    rmSync(file, { force: true });
  }
}

const registry = await entries();
const targets = all ? registry.filter((e) => e.formats?.length) : ids.map((id) => registry.find((e) => e.id === id) ?? fail(`entrada de kit "${id}" não existe`));

const nativeFormat = (e) => (e.width > e.height ? "16:9" : e.height / e.width > 1.5 ? "9:16" : "4:5");

const jobs = [];
for (const e of targets) {
  const formats = asked ?? e.formats ?? [nativeFormat(e)];
  for (const format of formats) {
    const useAlpha = alpha && e.alpha !== false;
    if (alpha && !e.alpha) console.warn(`aviso: ${e.id} não declara alpha; exportando com transparent=true mesmo assim`);
    const name = `${e.id}--${format.replace(":", "x")}.${useAlpha ? "mov" : "mp4"}`;
    jobs.push({
      id: e.id,
      kind: "video",
      format,
      props,
      ...(useAlpha ? { alpha: true, codec: "prores" } : { codec: "h264", crf: 16 }),
      output: join(pkg, "out/kit", e.id, name),
    });
  }
}

const run = (spec) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(pkg, "scripts/render-job.mjs"), JSON.stringify(spec)], { cwd: pkg, stdio: ["ignore", "pipe", "pipe"] });
    let rest = "";
    let last = "";
    const read = (chunk) => {
      rest += chunk.toString("utf8");
      const lines = rest.split(/\r?\n/);
      rest = lines.pop() ?? "";
      for (const line of lines) {
        if (line.startsWith("@@progress ")) {
          const p = JSON.parse(line.slice(11));
          const text = `${p.stage} ${Math.round((p.progress ?? 0) * 100)}%`;
          if (text !== last && process.stdout.isTTY) process.stdout.write(`\r  ${text}      `);
          last = text;
        } else if (line.trim() && !line.startsWith("@@")) console.log(line);
      }
    };
    child.stdout.on("data", read);
    child.stderr.on("data", read);
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`render falhou (${code})`))));
  });

if (!jobs.length) fail("nada para exportar (nenhuma entrada com formats)");

for (const [i, job] of jobs.entries()) {
  console.log(`[${i + 1}/${jobs.length}] ${job.id} ${job.format}${job.alpha ? " alfa" : ""}`);
  await run(job);
  if (process.stdout.isTTY) process.stdout.write("\r\x1b[K");
  console.log(`  ${relative(join(pkg, ".."), job.output)}`);
}
