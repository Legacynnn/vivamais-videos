import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, resolve, relative } from "node:path";
import { parseArgs } from "node:util";
import { spawnSync } from "node:child_process";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "remotion/public/footage/gerado");
const INDEX = join(OUT, "index.json");

const MODELOS = {
  veo: { id: "google/veo-3.1-lite-generate-001", porSegundo: 0.05, duracoes: [4, 6, 8], formato: true, extra: { resolution: "1080P", generate_audio: false } },
  kling: { id: "kling-video/v2.6/pro/image-to-video", porSegundo: 0.07, duracoes: [5, 10], extra: { generate_audio: false } },
  kling3: { id: "kling-video/v3/standard/image-to-video", porSegundo: 0.084, duracoes: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], extra: { generate_audio: false } },
  hailuo: { id: "minimax/hailuo-2.3-fast", porClipe: { 6: 0.247, 10: 0.19 }, duracoes: [6, 10], extra: { resolution: "768P", enhance_prompt: false } },
  wan: { id: "alibaba/wan2.6-i2v-flash", porSegundo: 0.025, duracoes: [5, 10, 15], extra: { resolution: "1080p", generate_audio: false, enhance_prompt: false } },
  seedance: { id: "bytedance/seedance-1-0-pro-fast", duracoes: [5, 10], extra: { resolution: "1080p", camerafixed: true, watermark: false } },
};

const NEGATIVO = "camera movement, zoom, pan, dolly, handheld shake, text, letters, captions, logos, watermark, subtitles, UI on screen, distorted hands, extra fingers, morphing face, flicker";

for (const f of [join(ROOT, ".env"), join(ROOT, ".monorepo/apps/core/.env")]) {
  if (existsSync(f)) try { process.loadEnvFile(f); } catch {}
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    imagem: { type: "string", short: "i" },
    modelo: { type: "string", short: "m", default: "veo" },
    duracao: { type: "string", short: "d", default: "4" },
    formato: { type: "string", short: "f" },
    nome: { type: "string", short: "n" },
    negativo: { type: "string", default: NEGATIVO },
    audio: { type: "boolean", default: false },
    tarefa: { type: "string" },
    resolucao: { type: "string" },
  },
});

function falha(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

const uso = 'uso: pnpm run gerar:video "<prompt de movimento>" --imagem <still.jpg> [--modelo veo|kling|kling3|hailuo|wan|seedance] [--duracao 4] [--formato 9:16|16:9] [--nome <slug>] [--resolucao 720P|1080P] [--tarefa <id> para retomar sem cobrar]';
const prompt = positionals.join(" ").trim();
if (!prompt || !values.imagem) falha(`faltou o prompt ou a imagem\n${uso}`);
const key = process.env.AIMLAPI_API_KEY;
if (!key) falha("AIMLAPI_API_KEY não encontrada: coloque a chave no .env na raiz do repo");
const base = (process.env.AIMLAPI_BASE_URL || "https://api.aimlapi.com/v1").replace(/\/v1\/?$/, "");

const modelo = MODELOS[values.modelo] ?? { id: values.modelo, duracoes: null, extra: {} };
const imagem = resolve(values.imagem);
if (!existsSync(imagem)) falha(`imagem não encontrada: ${values.imagem}`);

let duracao = Number(values.duracao);
if (modelo.duracoes && !modelo.duracoes.includes(duracao)) {
  const prox = modelo.duracoes.find((d) => d >= duracao) ?? modelo.duracoes.at(-1);
  console.log(`! ${values.modelo} não faz ${duracao}s; gerando ${prox}s (corte depois se precisar)`);
  duracao = prox;
}

function medidas(file) {
  const r = spawnSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", file], { encoding: "utf8" });
  const w = Number(r.stdout.match(/pixelWidth: (\d+)/)?.[1]);
  const h = Number(r.stdout.match(/pixelHeight: (\d+)/)?.[1]);
  return w && h ? [w, h] : null;
}

const [w, h] = medidas(imagem) ?? [0, 0];
const formato = values.formato ?? (w && h ? (h > w ? "9:16" : "16:9") : "16:9");
if (w && h) {
  const [fw, fh] = formato.split(":").map(Number);
  if (Math.abs(w / h - fw / fh) > 0.08) console.log(`! a imagem é ${w}×${h}, não ${formato}: o vídeo sai na proporção da imagem`);
}

const slug = values.nome ?? prompt.toLowerCase().normalize("NFD").replace(/[^\w\s-]/g, "").trim().split(/\s+/).slice(0, 5).join("-");
await mkdir(OUT, { recursive: true });
const still = join(OUT, `${slug}.still.jpg`);
if (imagem !== still) {
  if ([".jpg", ".jpeg"].includes(extname(imagem).toLowerCase())) await copyFile(imagem, still);
  else {
    const r = spawnSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "90", imagem, "--out", still], { encoding: "utf8" });
    if (r.status !== 0) falha(`não consegui converter a imagem para jpg: ${r.stderr.trim()}`);
  }
}
const dataUri = `data:image/jpeg;base64,${(await readFile(still)).toString("base64")}`;

const body = { model: modelo.id, prompt, image_url: dataUri, duration: duracao, ...modelo.extra };
if (modelo.formato) body.aspect_ratio = formato;
if (values.resolucao) body.resolution = values.resolucao;
if (values.audio && "generate_audio" in body) body.generate_audio = true;
if (values.negativo && !modelo.id.startsWith("bytedance/")) body.negative_prompt = values.negativo;

function explica(status, json) {
  const txt = JSON.stringify(json);
  if (status === 402 || /credit|balance|quota|insufficient|billing|payment/i.test(txt)) return `sem créditos na AIML (${status}): recarregue a conta e rode de novo. Resposta: ${txt.slice(0, 300)}`;
  if (status === 401) return `chave recusada (401): confira AIMLAPI_API_KEY no .env`;
  if (status === 403) return `acesso negado (403), pode ser chave, limite de gasto ou modelo bloqueado: ${txt.slice(0, 300)}`;
  if (status === 429) return `limite de requisições (429): espere um pouco e tente de novo`;
  if (/real person|sensitive|moderation|safety|policy/i.test(txt)) return `o modelo recusou a imagem ou o prompt (moderação): ${txt.slice(0, 300)}`;
  return `erro ${status}: ${txt.slice(0, 400)}`;
}

const auth = { Authorization: `Bearer ${key}` };
const t0 = Date.now();
let job = { id: values.tarefa, status: "queued" };
if (!values.tarefa) {
  const res = await fetch(`${base}/v2/video/generations`, {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  job = await res.json().catch(() => ({}));
  if (!res.ok || !job.id) falha(explica(res.status, job));
}
console.log(`… ${modelo.id} ${duracao}s ${formato} → tarefa ${job.id}${values.tarefa ? " (retomada, sem nova cobrança)" : ""}`);

let estado = job;
while (!["completed", "error", "failed"].includes(estado.status)) {
  await new Promise((r) => setTimeout(r, 10000));
  const r = await fetch(`${base}/v2/video/generations?generation_id=${encodeURIComponent(job.id)}`, { headers: auth });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status >= 500) continue;
    falha(explica(r.status, j));
  }
  estado = j;
  process.stdout.write(`\r… ${estado.status} ${Math.round((Date.now() - t0) / 1000)}s   `);
  if (Date.now() - t0 > 20 * 60 * 1000) falha(`a tarefa ${job.id} passou de 20 min sem terminar; retome depois com --tarefa ${job.id}`);
}
process.stdout.write("\n");
if (estado.status !== "completed") falha(`a geração falhou: ${estado.error?.message ?? JSON.stringify(estado).slice(0, 400)}`);

const url = Array.isArray(estado.video) ? estado.video[0]?.url : estado.video?.url;
if (!url) falha(`a tarefa terminou sem vídeo: ${JSON.stringify(estado).slice(0, 400)}`);
const mp4 = join(OUT, `${slug}.mp4`);
let baixado = null;
for (let tentativa = 1; tentativa <= 3 && !baixado; tentativa++) {
  try {
    const dl = await fetch(url, { signal: AbortSignal.timeout(90000) });
    if (dl.ok) baixado = Buffer.from(await dl.arrayBuffer());
  } catch {}
  if (!baixado && tentativa < 3) console.log(`! download falhou, tentando de novo (${tentativa}/3)`);
}
if (!baixado) falha(`não consegui baixar o vídeo; retome com --tarefa ${job.id} (não cobra de novo) ou baixe: ${url}`);
await writeFile(mp4, baixado);

const usage = estado.meta?.usage ?? job.meta?.usage ?? null;
const estimado = modelo.porSegundo ? +(modelo.porSegundo * duracao).toFixed(3) : modelo.porClipe?.[duracao] ?? null;
const custo = usage?.usd_spent ?? null;

const index = existsSync(INDEX) ? JSON.parse(await readFile(INDEX, "utf8")) : [];
const entrada = {
  slug,
  arquivo: relative(ROOT, mp4),
  prompt,
  still: relative(ROOT, still),
  origem: relative(ROOT, imagem),
  modelo: modelo.id,
  duracao,
  formato,
  custo_usd: custo,
  custo_estimado_usd: estimado,
  creditos: usage?.credits_used ?? null,
  tarefa: job.id,
  data: new Date().toISOString(),
};
const i = index.findIndex((e) => e.slug === slug);
if (i >= 0) index[i] = entrada;
else index.push(entrada);
await writeFile(INDEX, JSON.stringify(index, null, 2) + "\n");

console.log(`✓ ${relative(ROOT, mp4)} em ${Math.round((Date.now() - t0) / 1000)}s · ${custo != null ? `US$ ${custo}` : `~US$ ${estimado ?? "?"} (estimado)`}`);
