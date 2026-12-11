import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
import puppeteer from "puppeteer-core";
import { findChrome } from "../../tools/chrome.mjs";
import { downsample, exportDir } from "./posts.mjs";
import { FUNDO_TAGS, fundoKey } from "./fundo-meta.mjs";

const jobs = new Map();
const outDir = join(exportDir, "fundos");
const thumbDir = fileURLToPath(new URL("../../assets/posts/fundos", import.meta.url));
const thumbIndex = join(thumbDir, "index.json");
const THUMB = { width: 432, height: 540, source: 1080 / 432, quality: 82 };

function slug(text) {
  return String(text || "fundo").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "fundo";
}

const launch = () => puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--disable-gpu-vsync", "--disable-frame-rate-limit"] });

async function openJob(browser, job, origin, scale) {
  const id = randomBytes(6).toString("hex");
  jobs.set(id, job);
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewport({ width: job.width, height: job.height, deviceScaleFactor: scale });
    await page.goto(`${origin}/effects.html?job=${id}`, { waitUntil: "networkidle0" });
    await page.waitForFunction("window.__fundoReady === true", { timeout: 60000 });
    if (errors.length) throw new Error(errors.join("\n"));
    return page;
  } finally {
    jobs.delete(id);
  }
}

async function render(job, origin) {
  mkdirSync(outDir, { recursive: true });
  const width = Math.min(7680, Math.max(16, Math.round(job.width)));
  const height = Math.min(7680, Math.max(16, Math.round(job.height)));
  const name = `${slug(job.name)}-${width}x${height}`;
  const browser = await launch();
  try {
    const scale = job.seconds ? 1 : width * height > 3840 * 2160 ? 1 : 2;
    const page = await openJob(browser, { ...job, width, height }, origin, scale);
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
    await browser.close();
  }
}

function readThumbIndex() {
  try {
    const index = JSON.parse(readFileSync(thumbIndex, "utf8"));
    return Object.fromEntries(Object.entries(index).filter(([id]) => SAFE_ID.test(id) && existsSync(join(thumbDir, `${id}.jpg`))));
  } catch {
    return {};
  }
}

function writeThumbIndex(index, server) {
  mkdirSync(thumbDir, { recursive: true });
  const sorted = Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(thumbIndex, `${JSON.stringify(sorted, null, 2)}\n`);
  server?.ws.send({ type: "custom", event: "studio:fundo-thumbs", data: sorted });
}

async function thumbnail(browser, preset, origin) {
  const stack = preset.stack?.length ? preset.stack : [{ id: "s", effect: preset.effect, params: preset.params }];
  const width = Math.round(THUMB.width * THUMB.source);
  const height = Math.round(THUMB.height * THUMB.source);
  const page = await openJob(browser, { stack, width, height }, origin, 1);
  try {
    const png = Buffer.from(await page.screenshot({ clip: { x: 0, y: 0, width, height } })).toString("base64");
    await page.setViewport({ width: THUMB.width, height: THUMB.height, deviceScaleFactor: 1 });
    await page.setContent(`<html><body style="margin:0"><img id="t" src="data:image/png;base64,${png}" style="display:block;width:${THUMB.width}px;height:${THUMB.height}px"></body></html>`);
    await page.evaluate(() => document.getElementById("t").decode());
    const jpeg = await page.screenshot({ type: "jpeg", quality: THUMB.quality, clip: { x: 0, y: 0, width: THUMB.width, height: THUMB.height } });
    writeFileSync(join(thumbDir, `${preset.id}.jpg`), jpeg);
  } finally {
    await page.close();
  }
}

let thumbQueue = Promise.resolve();

function makeThumbs(presets, origin, server) {
  const run = thumbQueue.then(async () => {
    const result = { made: [], failed: [] };
    if (!presets.length) return result;
    mkdirSync(thumbDir, { recursive: true });
    const browser = await launch();
    try {
      for (const preset of presets) {
        try {
          await thumbnail(browser, preset, origin);
          writeThumbIndex({ ...readThumbIndex(), [preset.id]: fundoKey(preset) }, server);
          result.made.push(preset.id);
        } catch (e) {
          result.failed.push({ id: preset.id, error: e instanceof Error ? e.message : String(e) });
        }
      }
    } finally {
      await browser.close();
    }
    return result;
  });
  thumbQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function removeThumb(id, server) {
  rmSync(join(thumbDir, `${id}.jpg`), { force: true });
  const index = readThumbIndex();
  if (!(id in index)) return;
  delete index[id];
  writeThumbIndex(index, server);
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
  const tags = Array.isArray(item.tags) ? FUNDO_TAGS.filter((t) => item.tags.includes(t)) : [];
  if (tags.length) out.tags = tags;
  return out;
}

export function effectsApi() {
  return {
    name: "studio-effects-api",
    configureServer(server) {
      const origin = () => (server.resolvedUrls?.local[0] ?? `http://localhost:${server.config.server.port}/`).replace(/\/$/, "");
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
          if (id === "render" && req.method === "POST") return send(200, await render(await readBody(req), origin()));
          if (id === "thumbs" && req.method === "GET") return send(200, readThumbIndex());
          if (id === "thumbs" && req.method === "POST") {
            const body = await readBody(req);
            const list = read();
            const index = readThumbIndex();
            const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
            const unknown = ids.filter((x) => !list.some((p) => p.id === x));
            const targets = ids.length ? list.filter((p) => ids.includes(p.id)) : body.all ? list : list.filter((p) => index[p.id] !== fundoKey(p));
            const result = await makeThumbs(targets, origin(), server);
            return send(200, { ...result, unknown, total: list.length });
          }
          if (id === "thumbs") return send(405, { error: "método não suportado" });
          const list = read();
          if (!id && req.method === "GET") return send(200, list);
          if (id && req.method === "PUT") {
            const item = clean({ ...(await readBody(req)), id });
            const next = list.some((p) => p.id === id) ? list.map((p) => (p.id === id ? item : p)) : [...list, item];
            writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
            send(200, item);
            makeThumbs([item], origin(), server).then(
              (r) => r.failed.forEach((f) => server.config.logger.warn(`[fundos] capa de ${f.id} falhou: ${f.error}`)),
              (e) => server.config.logger.warn(`[fundos] capa de ${id} falhou: ${e instanceof Error ? e.message : e}`),
            );
            return;
          }
          if (id && req.method === "DELETE") {
            if (!SAFE_ID.test(id)) throw new Error("id inválido");
            writeFileSync(file, `${JSON.stringify(list.filter((p) => p.id !== id), null, 2)}\n`);
            removeThumb(id, server);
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
