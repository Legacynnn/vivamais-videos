import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import PptxGenJS from "pptxgenjs";
import { findChrome } from "../../tools/chrome.mjs";
import { downsample, exportDir, exportPost, readPost } from "./posts.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const SAFE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const PX_PER_IN = 144;
const PT_PER_PX = 0.5;

const palette = () => JSON.parse(readFileSync(join(root, "brand/tokens.json"), "utf8")).color;

function tokenHex(path, colors, depth = 0) {
  if (depth > 6) return undefined;
  const [head, step] = path.split(".");
  const entry = colors[head];
  const raw = step ? (typeof entry === "object" ? entry[step] : undefined) : typeof entry === "string" ? entry : undefined;
  const inner = raw && /^\{([\w-]+(?:\.[\w-]+)?)\}$/.exec(raw);
  return inner ? tokenHex(inner[1], colors, depth + 1) : raw;
}

function solid(value, colors) {
  const v = String(value ?? "").trim();
  const ref = /\{([\w-]+(?:\.[\w-]+)?)\}(?:\/(\d{1,3}))?/.exec(v);
  if (ref) return { hex: (tokenHex(ref[1], colors) ?? "#000000").replace("#", "").slice(0, 6).toUpperCase(), alpha: ref[2] ? Number(ref[2]) / 100 : 1 };
  const hex = /#([0-9a-f]{6})([0-9a-f]{2})?/i.exec(v);
  if (hex) return { hex: hex[1].toUpperCase(), alpha: hex[2] ? parseInt(hex[2], 16) / 255 : 1 };
  const rgb = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(v);
  if (rgb) return { hex: [rgb[1], rgb[2], rgb[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("").toUpperCase(), alpha: rgb[4] ? Number(rgb[4]) : 1 };
  return { hex: "000000", alpha: 1 };
}

const FONT = { display: "Space Grotesk", body: "DM Sans", mono: "DM Mono" };

function runOptions(layer, style, colors) {
  const color = solid(style?.color ?? layer.color, colors);
  const weight = Number(style?.fontWeight ?? layer.weight ?? (layer.font === "display" ? 500 : 400));
  const family = style?.fontFamily ? (/grotesk/i.test(style.fontFamily) ? FONT.display : FONT.body) : FONT[layer.font] ?? FONT.body;
  const size = Number(style?.fontSize ?? layer.size);
  const opts = { color: color.hex, fontFace: family, fontSize: Math.round(size * PT_PER_PX * 10) / 10, bold: weight >= 600, italic: style?.fontStyle === "italic" };
  if (color.alpha < 1) opts.transparency = Math.round((1 - color.alpha) * 100);
  if (style?.backgroundColor) opts.highlight = solid(style.backgroundColor, colors).hex;
  return opts;
}

function textRuns(layer, colors) {
  const runs = layer.runs?.length ? layer.runs : [{ text: layer.text }];
  const out = [];
  for (const run of runs) {
    const parts = String(layer.upper ? run.text.toUpperCase() : run.text).split("\n");
    parts.forEach((part, i) => {
      const options = runOptions(layer, run.style, colors);
      if (i < parts.length - 1) options.breakLine = true;
      out.push({ text: part, options });
    });
  }
  return out;
}

async function renderPages(id, origin, browser) {
  const doc = readPost(id);
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { width, height } = doc.base;
  const slides = [];
  for (const frame of doc.frames) {
    await page.setViewport({ width, height, deviceScaleFactor: 2 });
    await page.goto(`${origin}/render.html?id=${encodeURIComponent(id)}&format=slide&frame=${encodeURIComponent(frame.id)}&notext=1`, { waitUntil: "networkidle0" });
    await page.waitForFunction("window.__postReady === true", { timeout: 60000 });
    const bg = downsample(Buffer.from(await page.screenshot({ clip: { x: 0, y: 0, width, height } })), 2);
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await page.goto(`${origin}/render.html?id=${encodeURIComponent(id)}&format=slide&frame=${encodeURIComponent(frame.id)}`, { waitUntil: "networkidle0" });
    await page.waitForFunction("window.__postReady === true", { timeout: 60000 });
    const rects = await page.evaluate(() => {
      const view = document.querySelector("[data-frame-view]");
      const o = view.getBoundingClientRect();
      return Object.fromEntries(
        [...view.querySelectorAll(":scope > [data-layer]")].map((el) => {
          const r = el.getBoundingClientRect();
          return [el.dataset.layer, { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }];
        }),
      );
    });
    if (errors.length) throw new Error(errors.join("\n"));
    slides.push({ frame, bg, rects });
  }
  await page.close();
  return { doc, slides };
}

async function buildPptx(id, origin) {
  const colors = palette();
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--disable-gpu-vsync", "--disable-frame-rate-limit"] });
  try {
    const { doc, slides } = await renderPages(id, origin, browser);
    const pptx = new PptxGenJS();
    pptx.defineLayout({ name: "VM", width: doc.base.width / PX_PER_IN, height: doc.base.height / PX_PER_IN });
    pptx.layout = "VM";
    pptx.title = doc.name;
    pptx.company = "Viva Mais";
    for (const { frame, bg, rects } of slides) {
      const slide = pptx.addSlide();
      slide.background = { data: `image/png;base64,${bg.toString("base64")}` };
      for (const layer of frame.layers) {
        if (layer.type !== "text" || layer.hidden) continue;
        const r = rects[layer.id];
        if (!r) continue;
        const size = Number(layer.size);
        const leading = Number(layer.leading ?? Math.round(size * (layer.font === "display" ? 1 : 1.35)));
        slide.addText(textRuns(layer, colors), {
          x: r.x / PX_PER_IN,
          y: r.y / PX_PER_IN,
          w: (r.w * 1.03 + 4) / PX_PER_IN,
          h: Math.max(r.h, leading) / PX_PER_IN,
          margin: 0,
          valign: "top",
          align: layer.align ?? "left",
          lineSpacing: Math.round(leading * PT_PER_PX * 10) / 10,
          charSpacing: Math.round(Number(layer.tracking ?? (layer.font === "display" ? -0.045 : 0)) * size * PT_PER_PX * 100) / 100,
          fit: "none",
          wrap: true,
          objectName: layer.name,
        });
      }
    }
    const out = join(exportDir, id, "slide");
    mkdirSync(out, { recursive: true });
    const file = join(out, `${id}.pptx`);
    writeFileSync(file, await pptx.write({ outputType: "nodebuffer" }));
    return { file: resolve(file).slice(root.length) };
  } finally {
    await browser.close();
  }
}

async function buildPdf(id, origin) {
  const { files } = await exportPost(id, origin, "slide");
  const pngs = files.filter((f) => f.endsWith(".png"));
  const doc = readPost(id);
  const { width, height } = doc.base;
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true });
  try {
    const page = await browser.newPage();
    const imgs = pngs.map((f) => `<img src="${origin}/repo-export/${f.replace(/^\/?posts\/export\//, "")}">`).join("");
    await page.setContent(`<!doctype html><style>@page{size:${width}px ${height}px;margin:0}html,body{margin:0}img{display:block;width:${width}px;height:${height}px;break-after:page}</style>${imgs}`, { waitUntil: "networkidle0" });
    const file = join(exportDir, id, "slide", `${id}.pdf`);
    await page.pdf({ path: file, width: `${width}px`, height: `${height}px`, printBackground: true });
    return { file: resolve(file).slice(root.length), pages: pngs.length };
  } finally {
    await browser.close();
  }
}

export function decksApi() {
  return {
    name: "studio-decks-api",
    configureServer(server) {
      server.middlewares.use("/api/decks", async (req, res) => {
        const send = (status, body) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        try {
          const [id, action] = (req.url ?? "/").split("?")[0].split("/").filter(Boolean);
          if (!id || !SAFE_ID.test(id) || req.method !== "POST") return send(404, { error: "rota desconhecida" });
          const origin = (server.resolvedUrls?.local[0] ?? `http://localhost:${server.config.server.port}/`).replace(/\/$/, "");
          if (action === "pdf") return send(200, await buildPdf(id, origin));
          if (action === "pptx") return send(200, await buildPptx(id, origin));
          if (action === "png") return send(200, await exportPost(id, origin, "slide"));
          send(404, { error: "ação desconhecida" });
        } catch (e) {
          send(500, { error: e instanceof Error ? e.message : String(e) });
        }
      });
    },
  };
}
