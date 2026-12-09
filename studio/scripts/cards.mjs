import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { findChrome } from "../../tools/chrome.mjs";
import { downsample } from "./posts.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const dir = join(root, "cards");
const exportDir = join(dir, "export");
const SAFE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const SIZES = { slide: [1920, 1080], feed: [1080, 1350], square: [1080, 1080], story: [1080, 1920] };
const SUPERSAMPLE = 2;

function file(id) {
  if (!SAFE_ID.test(id)) throw new Error(`id inválido: ${id}`);
  return join(dir, `${id}.json`);
}

function list() {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")))
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

function readBody(req) {
  return new Promise((ok, fail) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        ok(JSON.parse(data || "{}"));
      } catch (e) {
        fail(e);
      }
    });
  });
}

async function exportCards(id, origin, formats) {
  const out = join(exportDir, id);
  mkdirSync(out, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--disable-gpu-vsync", "--disable-frame-rate-limit"] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const files = [];
    for (const fmt of formats) {
      const [width, height] = SIZES[fmt] ?? SIZES.slide;
      await page.setViewport({ width, height, deviceScaleFactor: SUPERSAMPLE });
      await page.goto(`${origin}/cards.html?id=${encodeURIComponent(id)}&format=${fmt}`, { waitUntil: "networkidle0" });
      await page.waitForFunction("window.__cardsReady === true", { timeout: 30000 });
      if (errors.length) throw new Error(errors.join("\n"));
      const shot = await page.screenshot({ clip: { x: 0, y: 0, width, height }, omitBackground: true });
      const target = join(out, `${fmt}.png`);
      writeFileSync(target, downsample(Buffer.from(shot), SUPERSAMPLE));
      files.push(resolve(target).slice(root.length));
    }
    return { files };
  } finally {
    await browser.close();
  }
}

export function cardsApi() {
  return {
    name: "studio-cards-api",
    configureServer(server) {
      server.middlewares.use("/api/cards", async (req, res) => {
        const send = (status, body) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        try {
          const [path, query] = (req.url ?? "/").split("?");
          const [id, action] = path.split("/").filter(Boolean);
          if (!id && req.method === "GET") return send(200, list());
          if (id && action === "export" && req.method === "POST") {
            const origin = (server.resolvedUrls?.local[0] ?? `http://localhost:${server.config.server.port}/`).replace(/\/$/, "");
            const formats = (new URLSearchParams(query ?? "").get("formats") ?? "slide").split(",").filter((f) => f in SIZES);
            return send(200, await exportCards(id, origin, formats.length ? formats : ["slide"]));
          }
          if (id && req.method === "GET") return send(200, JSON.parse(readFileSync(file(id), "utf8")));
          if (id && req.method === "PUT") {
            const doc = await readBody(req);
            if (doc.id !== id) return send(400, { error: "id não confere" });
            mkdirSync(dir, { recursive: true });
            writeFileSync(file(id), `${JSON.stringify(doc, null, 2)}\n`);
            return send(200, { ok: true });
          }
          if (id && req.method === "DELETE") {
            rmSync(file(id), { force: true });
            return send(200, { ok: true });
          }
          send(404, { error: "rota desconhecida" });
        } catch (e) {
          send(500, { error: e instanceof Error ? e.message : String(e) });
        }
      });
    },
  };
}
