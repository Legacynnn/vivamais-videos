import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeTalkIndex } from "./talk-index.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [id, ...flags] = process.argv.slice(2);
if (!id) {
  console.error("uso: pnpm run talk:media <id> [--only master|proxy|words|peaks] [--force]");
  process.exit(1);
}
const only = flags.includes("--only") ? flags[flags.indexOf("--only") + 1] : null;
const force = flags.includes("--force");
const want = (k) => !only || only === k;

const docPath = join(root, "remotion/talks", `${id}.json`);
const doc = JSON.parse(readFileSync(docPath, "utf8"));
const pub = join(root, "remotion/public/talks", id);
const data = join(root, "remotion/talks", id);
mkdirSync(pub, { recursive: true });
mkdirSync(data, { recursive: true });

const MODEL = process.env.WHISPER_MODEL ?? join(homedir(), ".cache/whisper/ggml-large-v3-turbo-q5_0.bin");
const PROMPT = doc.prompt ?? "Viva Mais, IA, prontuário, teleconsulta, losartana, atestado, pedido de exame.";
const expand = (p) => (p.startsWith("~/") ? join(homedir(), p.slice(2)) : resolve(root, p));

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: ["ignore", "inherit", "inherit"] });
  if (r.status !== 0) throw new Error(`${cmd} falhou (${r.status})`);
};

const probe = (file) => {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", file], { encoding: "utf8" });
  const j = JSON.parse(out);
  const [n, d] = j.streams[0].r_frame_rate.split("/").map(Number);
  return { w: j.streams[0].width, h: j.streams[0].height, fps: n / d, duration: Number(j.format.duration) };
};

// iPhone indoor footage is noisy and soft; zooms magnify both.
const CLEAN = "hqdn3d=2:1.5:6:4.5,unsharp=5:5:0.55:5:5:0";
const audioChain ="highpass=f=80,afftdn=nf=-30,loudnorm=I=-16:TP=-1.5:LRA=11";

function speechChunks(pk) {
  const { rate, peaks: v } = pk;
  const TH = 70;
  const gap = Math.round(0.3 * rate);
  const regions = [];
  let start = -1;
  let quiet = 0;
  v.forEach((x, i) => {
    if (x >= TH) {
      if (start < 0) start = i;
      quiet = 0;
    } else if (start >= 0 && ++quiet >= gap) {
      regions.push([start / rate, (i - quiet + 1) / rate]);
      start = -1;
      quiet = 0;
    }
  });
  if (start >= 0) regions.push([start / rate, v.length / rate]);
  const chunks = [];
  for (const [a, b] of regions) {
    const last = chunks[chunks.length - 1];
    if (last && b - last[0] < 12 && (last[1] - last[0] < 0.7 || b - a < 0.4) && a - last[1] < 0.6) last[1] = b;
    else chunks.push([a, b]);
  }
  return chunks.filter(([a, b]) => b - a > 0.25);
}

function transcribe(wav, offset) {
  const base = join(tmpdir(), `talk-${id}-${process.pid}-${Math.round(offset * 1000)}`);
  spawnSync("whisper-cli", ["-m", MODEL, "-l", "pt", "-ojf", "--prompt", PROMPT, "-of", base, "-f", wav, "-np"], { stdio: "ignore" });
  if (!existsSync(`${base}.json`)) return [];
  const j = JSON.parse(readFileSync(`${base}.json`, "utf8"));
  rmSync(`${base}.json`);
  const out = [];
  for (const seg of j.transcription) {
    for (const t of seg.tokens) {
      if (t.text.startsWith("[")) continue;
      const at = offset + t.offsets.from / 1000;
      const end = offset + t.offsets.to / 1000;
      if (t.text.startsWith(" ") || !out.length) out.push({ w: t.text.trim(), s: at, e: end, p: t.p });
      else {
        const last = out[out.length - 1];
        last.w += t.text;
        last.e = end;
        last.p = Math.min(last.p, t.p);
      }
    }
  }
  return out;
}

function words(wav, pk) {
  const out = [];
  const chunks = speechChunks(pk);
  chunks.forEach(([a, b], i) => {
    const from = Math.max(0, a - 0.25);
    const part = join(tmpdir(), `talk-${id}-${process.pid}-part.wav`);
    run("ffmpeg", ["-v", "error", "-y", "-ss", String(from), "-t", String(b - from + 0.3), "-i", wav, part]);
    const ws = transcribe(part, from).filter((w) => w.w && w.s < b + 0.3);
    const voiced = [];
    for (let k = Math.floor(a * pk.rate); k < Math.ceil(b * pk.rate); k++) if ((pk.peaks[k] ?? 0) >= 70) voiced.push(k / pk.rate);
    if (voiced.length && ws.length) {
      const weight = ws.map((w) => w.w.replace(/[^\p{L}\p{N}]/gu, "").length + 1.5);
      const total = weight.reduce((x, y) => x + y, 0);
      const at = (q) => voiced[Math.min(voiced.length - 1, Math.max(0, Math.floor(q * voiced.length)))];
      let acc = 0;
      ws.forEach((w, j) => {
        w.s = at(acc / total);
        acc += weight[j];
        w.e = at(acc / total - 1e-6) + 1 / pk.rate;
      });
    }
    out.push(...ws);
    rmSync(part, { force: true });
    process.stdout.write(`\r  transcrição ${i + 1}/${chunks.length}`);
  });
  process.stdout.write("\n");
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    out[i].e = Math.max(out[i].s + 0.08, Math.min(out[i].e, next ? Math.max(next.s, out[i].s + 0.08) : out[i].e, out[i].s + 1.2));
    out[i].s = +out[i].s.toFixed(3);
    out[i].e = +out[i].e.toFixed(3);
    out[i].p = +out[i].p.toFixed(2);
  }
  return out;
}

function peaks(wav) {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", wav, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], { maxBuffer: 1 << 30 });
  const samples = new Int16Array(raw.buffer, raw.byteOffset, Math.floor(raw.length / 2));
  const rate = 50;
  const per = 8000 / rate;
  const out = [];
  for (let i = 0; i < samples.length; i += per) {
    let m = 0;
    for (let j = i; j < Math.min(samples.length, i + per); j++) m = Math.max(m, Math.abs(samples[j]));
    out.push(m);
  }
  const top = Math.max(1, ...out);
  return { rate, peaks: out.map((v) => Math.round(Math.sqrt(v / top) * 255)) };
}

for (const src of doc.sources) {
  const file = expand(src.file);
  if (!existsSync(file)) {
    console.error(`× ${src.id}: original não encontrado em ${file}`);
    continue;
  }
  console.log(`▸ ${src.id} (${src.file})`);
  const meta = probe(file);
  Object.assign(src, { w: meta.w, h: meta.h, srcFps: Math.round(meta.fps * 100) / 100, duration: +meta.duration.toFixed(3) });

  const master = join(pub, `${src.id}.mp4`);
  if (want("master") && (force || !existsSync(master))) {
    console.log("  master 30fps…");
    run("ffmpeg", ["-v", "error", "-stats", "-y", "-i", file, "-map", "0:v:0", "-map", "0:a:0", "-vf", `fps=30,${CLEAN},format=yuv420p`, "-c:v", "h264_videotoolbox", "-b:v", "60M", "-profile:v", "high", "-g", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-af", audioChain, "-movflags", "+faststart", master]);
  }
  const proxy = join(pub, `${src.id}.proxy.mp4`);
  if (want("proxy") && (force || !existsSync(proxy))) {
    console.log("  proxy 720p…");
    run("ffmpeg", ["-v", "error", "-stats", "-y", "-i", file, "-map", "0:v:0", "-map", "0:a:0", "-vf", "fps=30,scale=1280:-2,format=yuv420p", "-c:v", "h264_videotoolbox", "-b:v", "3M", "-g", "10", "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-af", audioChain, "-movflags", "+faststart", proxy]);
  }
  const wordsFile = join(data, `${src.id}.words.json`);
  const peaksFile = join(data, `${src.id}.peaks.json`);
  if ((want("words") && (force || !existsSync(wordsFile))) || (want("peaks") && (force || !existsSync(peaksFile)))) {
    const wav = join(tmpdir(), `talk-${id}-${src.id}.wav`);
    run("ffmpeg", ["-v", "error", "-y", "-i", file, "-vn", "-ac", "1", "-ar", "16000", "-af", audioChain, wav]);
    const pk = peaks(wav);
    if (want("peaks") && (force || !existsSync(peaksFile))) writeFileSync(peaksFile, JSON.stringify(pk));
    if (want("words") && (force || !existsSync(wordsFile))) writeFileSync(wordsFile, JSON.stringify(words(wav, pk)));
    rmSync(wav, { force: true });
  }
}

const latest = JSON.parse(readFileSync(docPath, "utf8"));
latest.sources = latest.sources.map((s) => ({ ...s, ...Object.fromEntries(Object.entries(doc.sources.find((d) => d.id === s.id) ?? {}).filter(([k]) => ["w", "h", "srcFps", "duration"].includes(k))) }));
writeFileSync(docPath, `${JSON.stringify(latest, null, 2)}\n`);
writeTalkIndex();
console.log("✓ pronto");
