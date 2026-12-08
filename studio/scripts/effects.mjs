import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import puppeteer from "puppeteer-core";
import { findChrome } from "../../tools/chrome.mjs";
import { downsample, exportDir } from "./posts.mjs";

const jobs = new Map();
const outDir = join(exportDir, "fundos");

function slug(text) {
  return String(text || "fundo").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fundo";
}

async function render(job, origin) {
  const id = randomBytes(6).toString("hex");
  jobs.set(id, job);
  mkdirSync(outDir, { recursive: true });
  const width = Math.min(7680, Math.max(16, Math.round(job.width)));
  const height = Math.min(7680, Math.max(16, Math.round(job.height)));
  const name = `${slug(job.name)}-${width}x${height}`;
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--disable-gpu-vsync", "--disable-frame-rate-limit"] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const scale = job.seconds ? 1 : width * height > 3840 * 2160 ? 1 : 2;
    await page.setViewport({ width, height, deviceScaleFactor: scale });
    await page.goto(`${origin}/effects.html?job=${id}`, { waitUntil: "networkidle0" });
    await page.waitForFunction("window.__fundoReady === true", { timeout: 60000 });
    if (errors.length) throw new Error(errors.join("\n"));
    if (!job.seconds) {
      const shot = Buffer.from(await page.screenshot({ clip: { x: 0, y: 0, width, height } }));
      const file = join(outDir, `${name}.png`);
      writeFileSync(file, scale > 1 ? downsample(shot, scale) : shot);
      return { file: `fundos/${name}.png` };
    }
    const fps = 30;
    const total = Math.round(Math.min(20, job.seconds) * fps);
    const file = join(outDir, `${name}.mp4`);
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", file], { stdio: ["pipe", "ignore", "pipe"] });
    let err = "";
    ff.stderr.on("data", (d) => (err += d));
    const done = new Promise((ok, fail) => ff.on("close", (code) => (code === 0 ? ok() : fail(new Error(err || `ffmpeg ${code}`)))));
    for (let i = 0; i < total; i++) {
      await page.evaluate((t) => window.__fundoSeek(t), (i / fps) * 1000);
      const shot = await page.screenshot({ clip: { x: 0, y: 0, width, height }, type: "jpeg", quality: 95 });
      if (!ff.stdin.write(shot)) await new Promise((r) => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await done;
    return { file: `fundos/${name}.mp4` };
  } finally {
    jobs.delete(id);
    await browser.close();
  }
}

const file = fileURLToPath(new URL("../../brand/effects.json", import.meta.url));
const SAFE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

function read() {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return [];
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        resolve(JSON.parse(data || "{}"));
      } catch (e) {
        reject(e);
      }
    });
  });
}

function clean(item) {
  if (!SAFE_ID.test(String(item.id ?? ""))) throw new Error("id inválido");
  if (typeof item.effect !== "string" || typeof item.params !== "object") throw new Error("preset inválido");
  const out = { id: item.id, name: String(item.name ?? item.id).slice(0, 80), effect: item.effect, params: item.params };
  if (Array.isArray(item.stack)) out.stack = item.stack;
  return out;
}

export function effectsApi() {
  return {
    name: "studio-effects-api",
    configureServer(server) {
      server.middlewares.use("/api/effects", async (req, res) => {
        const send = (status, body) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        try {
          const [id] = (req.url ?? "/").split("?")[0].split("/").filter(Boolean);
          if (id === "job" && req.method === "GET") {
            const job = jobs.get(new URLSearchParams((req.url ?? "").split("?")[1] ?? "").get("id"));
            return job ? send(200, job) : send(404, { error: "job não encontrado" });
          }
          if (id === "render" && req.method === "POST") {
            const origin = (server.resolvedUrls?.local[0] ?? `http://localhost:${server.config.server.port}/`).replace(/\/$/, "");
            return send(200, await render(await readBody(req), origin));
          }
          const list = read();
          if (!id && req.method === "GET") return send(200, list);
          if (id && req.method === "PUT") {
            const item = clean({ ...(await readBody(req)), id });
            const next = list.some((p) => p.id === id) ? list.map((p) => (p.id === id ? item : p)) : [...list, item];
            writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
            return send(200, item);
          }
          if (id && req.method === "DELETE") {
            writeFileSync(file, `${JSON.stringify(list.filter((p) => p.id !== id), null, 2)}\n`);
            return send(200, { ok: true });
          }
          send(405, { error: "método não suportado" });
        } catch (e) {
          send(400, { error: e instanceof Error ? e.message : String(e) });
        }
      });
    },
  };
}
