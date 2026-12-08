import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import { findChrome } from "../../tools/chrome.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const [input = "presentations/index.html", id = "deck-apresentacao", name = "Apresentação comercial", audience = "empresa"] = process.argv.slice(2);
const html = resolve(root, input);
const rasterDir = join(root, "assets/decks", id.replace(/^deck-/, ""));
mkdirSync(rasterDir, { recursive: true });

const W = 1920;
const H = 1080;
const MIN_TEXT = 15;
const MIN_IMAGE = 140;

function collect([MIN_TEXT, MIN_IMAGE]) {
  const slide = document.querySelector(".slide.is-current");
  const origin = slide.getBoundingClientRect();
  const out = { texts: [], images: [], title: slide.id || "" };
  const transformed = (el) => {
    for (let p = el; p && p !== slide; p = p.parentElement) {
      const t = getComputedStyle(p).transform;
      if (t && t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)") return true;
    }
    return false;
  };
  const masked = (el) => {
    for (let p = el; p && p !== slide; p = p.parentElement) {
      const s = getComputedStyle(p);
      if ((s.clipPath && s.clipPath !== "none") || (s.maskImage && s.maskImage !== "none") || (s.webkitMaskImage && s.webkitMaskImage !== "none")) return true;
    }
    return false;
  };
  const inline = (el) => getComputedStyle(el).display === "inline";
  const rel = (r) => ({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height });

  const blocks = new Set();
  const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue;
    let b = node.parentElement;
    while (b && b !== slide && inline(b) && b.parentElement) b = b.parentElement;
    if (!b || b === slide) b = node.parentElement;
    blocks.add(b);
  }

  const family = (f) => (/space grotesk/i.test(f) ? "display" : /mono/i.test(f) ? "mono" : "body");
  const px = (v) => Number.parseFloat(v) || 0;

  let n = 0;
  for (const b of blocks) {
    const cs = getComputedStyle(b);
    const size = px(cs.fontSize);
    if (size < MIN_TEXT || transformed(b) || masked(b) || cs.visibility === "hidden" || px(cs.opacity) === 0) continue;
    const runs = [];
    const rects = [];
    let lastTop = null;
    const visit = (el) => {
      for (const child of el.childNodes) {
        if (child.nodeType === 3) {
          const text = child.textContent.replace(/\s+/g, " ");
          if (!text.trim() && !text) continue;
          const parent = child.parentElement;
          const ps = getComputedStyle(parent);
          const words = text.split(/(\s+)/);
          let offset = 0;
          let chunk = "";
          const flush = () => {
            if (!chunk) return;
            const style = {};
            if (parent !== b) {
              if (ps.color !== cs.color) style.color = ps.color;
              if (ps.fontWeight !== cs.fontWeight) style.fontWeight = Number(ps.fontWeight);
              if (ps.fontStyle !== cs.fontStyle) style.fontStyle = ps.fontStyle;
              if (ps.fontSize !== cs.fontSize) style.fontSize = px(ps.fontSize);
              if (ps.fontFamily !== cs.fontFamily) style.fontFamily = ps.fontFamily;
              if (ps.textTransform !== cs.textTransform && ps.textTransform !== "none") style.textTransform = ps.textTransform;
            }
            const clip = ps.webkitBackgroundClip === "text" || ps.backgroundClip === "text";
            if (clip && ps.backgroundImage !== "none") style.color = ps.backgroundImage;
            if (parent.tagName === "MARK" && ps.backgroundColor !== "rgba(0, 0, 0, 0)") {
              style.backgroundColor = ps.backgroundColor;
              style.borderRadius = ps.borderRadius;
              style.padding = ps.padding;
            }
            const prev = runs[runs.length - 1];
            if (prev && JSON.stringify(prev.style) === JSON.stringify(style)) prev.text += chunk;
            else runs.push({ text: chunk, style });
            chunk = "";
          };
          for (const w of words) {
            if (!w) continue;
            if (w.trim()) {
              const range = document.createRange();
              range.setStart(child, offset);
              range.setEnd(child, offset + w.length);
              const list = [...range.getClientRects()].filter((r) => r.width > 0);
              if (list.length) {
                const top = list[0].top;
                if (lastTop !== null && top - lastTop > size * 0.5) {
                  chunk = chunk.replace(/\s+$/, "");
                  flush();
                  const prev = runs[runs.length - 1];
                  if (prev) prev.text = prev.text.replace(/\s+$/, "") + "\n";
                }
                lastTop = top;
                rects.push(...list);
              }
              chunk += w;
            } else if (lastTop !== null) {
              chunk += " ";
            }
            offset += w.length;
          }
          flush();
        } else if (child.nodeType === 1) {
          if (child.tagName === "BR") continue;
          if (!inline(child) && child !== b) {
            const ds = getComputedStyle(child).display;
            if (ds !== "inline-block" && ds !== "inline-flex") continue;
          }
          visit(child);
        }
      }
    };
    visit(b);
    const text = runs.map((r) => r.text).join("").replace(/[ \t]+\n/g, "\n").trim();
    if (!text || !rects.length) continue;
    const left = Math.min(...rects.map((r) => r.left));
    const right = Math.max(...rects.map((r) => r.right));
    const top = Math.min(...rects.map((r) => r.top));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    const lh = cs.lineHeight === "normal" ? size * 1.2 : px(cs.lineHeight);
    const firstH = rects[0].height;
    const lines = text.split("\n").length;
    const y = top - (lh - firstH) / 2;
    const plain = runs.every((r) => !Object.keys(r.style).length);
    const cleanRuns = runs.map((r) => ({ text: r.text, ...(Object.keys(r.style).length ? { style: r.style } : {}) }));
    cleanRuns[cleanRuns.length - 1].text = cleanRuns[cleanRuns.length - 1].text.replace(/\s+$/, "");
    cleanRuns[0].text = cleanRuns[0].text.replace(/^\s+/, "");
    const align = cs.textAlign === "center" ? "center" : cs.textAlign === "right" || cs.textAlign === "end" ? "right" : undefined;
    const clipped = cs.webkitBackgroundClip === "text" && cs.backgroundImage !== "none";
    b.dataset.vmText = String(n++);
    out.texts.push({
      x: Math.round(left - origin.left - (align === "center" ? 4 : 0)),
      y: Math.round(y - origin.top),
      w: Math.ceil(right - left + (align === "center" ? 8 : 6)),
      h: Math.round(lh * lines),
      text,
      runs: plain ? undefined : cleanRuns,
      font: family(cs.fontFamily),
      size: Math.round(size * 100) / 100,
      weight: Number(cs.fontWeight),
      color: clipped ? cs.backgroundImage : cs.color,
      leading: Math.round(lh * 100) / 100,
      tracking: Math.round((px(cs.letterSpacing) / size) * 1000) / 1000,
      align,
      upper: cs.textTransform === "uppercase" || undefined,
      name: (text.split("\n")[0] || "Texto").slice(0, 40),
    });
  }

  for (const img of slide.querySelectorAll("img")) {
    const r = img.getBoundingClientRect();
    if (r.width < MIN_IMAGE || r.height < MIN_IMAGE || transformed(img) || masked(img)) continue;
    const s = getComputedStyle(img);
    if (s.visibility === "hidden" || px(s.opacity) < 0.99) continue;
    let covered = 0;
    let probes = 0;
    for (let gx = 1; gx < 8; gx++)
      for (let gy = 1; gy < 8; gy++) {
        const pxX = r.left + (r.width * gx) / 8;
        const pxY = r.top + (r.height * gy) / 8;
        if (pxX < origin.left || pxY < origin.top || pxX > origin.right || pxY > origin.bottom) continue;
        probes++;
        const top = document.elementsFromPoint(pxX, pxY).find((el) => {
          const es = getComputedStyle(el);
          return es.visibility !== "hidden" && !el.closest("[data-vm-skip]");
        });
        if (top && top !== img && !img.contains(top) && !top.contains(img)) {
          for (let el = top; el && el !== slide && !el.contains(img); el = el.parentElement) {
            const es = getComputedStyle(el);
            const solid = es.backgroundImage !== "none" || !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(es.backgroundColor) || el.tagName === "IMG" || el.tagName === "svg";
            if (solid) {
              covered++;
              break;
            }
          }
        }
      }
    if (covered > 0) continue;
    let box = rel(r);
    let radius = px(s.borderTopLeftRadius);
    for (let p = img.parentElement; p && p !== slide; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (ps.overflow === "hidden" || ps.overflow === "clip") {
        const pr = p.getBoundingClientRect();
        const cut = rel(pr);
        if (cut.w < box.w - 1 || cut.h < box.h - 1) box = { x: Math.max(box.x, cut.x), y: Math.max(box.y, cut.y), w: Math.min(box.x + box.w, cut.x + cut.w) - Math.max(box.x, cut.x), h: Math.min(box.y + box.h, cut.y + cut.h) - Math.max(box.y, cut.y) };
        radius = Math.max(radius, px(ps.borderTopLeftRadius));
        break;
      }
    }
    img.dataset.vmImage = "1";
    out.images.push({
      src: decodeURI(new URL(img.currentSrc || img.src).pathname),
      x: Math.round(box.x),
      y: Math.round(box.y),
      w: Math.round(box.w),
      h: Math.round(box.h),
      radius: radius || undefined,
      fit: s.objectFit === "contain" ? "contain" : undefined,
      position: s.objectPosition !== "50% 50%" ? s.objectPosition : undefined,
      name: (img.alt || img.src.split("/").pop()).slice(0, 40),
    });
  }
  return out;
}

function hide() {
  const style = document.createElement("style");
  style.textContent = `
    [data-vm-text], [data-vm-text] * { -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; }
    [data-vm-image] { visibility: hidden !important; }
  `;
  document.head.appendChild(style);
  for (const el of document.querySelectorAll("[data-vm-text], [data-vm-text] *")) {
    const s = getComputedStyle(el);
    if ((s.webkitBackgroundClip === "text" || s.backgroundClip === "text") && s.backgroundImage !== "none") el.style.setProperty("background-image", "none", "important");
  }
}

const tokens = JSON.parse(readFileSync(join(root, "brand/tokens.json"), "utf8")).color;
const byHex = new Map();
for (const [scale, value] of Object.entries(tokens)) {
  if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) && !byHex.has(value.toUpperCase())) byHex.set(value.toUpperCase(), scale);
  if (typeof value === "object") for (const [step, hex] of Object.entries(value)) if (/^#[0-9a-f]{6}$/i.test(hex)) byHex.set(hex.toUpperCase(), byHex.get(hex.toUpperCase()) ?? `${scale}.${step}`);
}
const h2 = (n) => Number(n).toString(16).padStart(2, "0").toUpperCase();
function tokenize(css) {
  return String(css).replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/g, (_, r, g, b, a) => {
    const hex = `#${h2(r)}${h2(g)}${h2(b)}`;
    const alpha = a === undefined ? 1 : Number(a);
    const ref = byHex.get(hex);
    if (ref) return alpha >= 1 ? `{${ref}}` : `{${ref}}/${Math.round(alpha * 100)}`;
    return alpha >= 1 ? hex : `${hex}${h2(Math.round(alpha * 255))}`;
  });
}
function tokenizeLayer(layer) {
  if (layer.color) layer.color = tokenize(layer.color);
  for (const run of layer.runs ?? []) {
    if (run.style?.color) run.style.color = tokenize(run.style.color);
    if (run.style?.backgroundColor) run.style.backgroundColor = tokenize(run.style.backgroundColor);
  }
  return layer;
}

const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pretty = (t) => (t ? t.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) : "Slide");

const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--disable-gpu-vsync", "--disable-frame-rate-limit", "--allow-file-access-from-files"] });
const frames = [];
try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(html).href, { waitUntil: "networkidle0" });
  const count = await page.$$eval(".slide", (s) => s.length);
  for (let i = 1; i <= count; i++) {
    await page.goto(`${pathToFileURL(html).href}?slide=${i}`, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 400));
    const data = await page.evaluate(collect, [MIN_TEXT, MIN_IMAGE]);
    await page.evaluate(hide);
    await new Promise((r) => setTimeout(r, 150));
    const rect = await page.$eval(".slide.is-current", (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + window.scrollX, y: r.top + window.scrollY };
    });
    const file = join(rasterDir, `${String(i).padStart(2, "0")}-${slug(data.title) || "slide"}.jpg`);
    await page.screenshot({ path: file, type: "jpeg", quality: 92, clip: { x: rect.x, y: rect.y, width: W, height: H } });
    const toRepo = (p) => relative(root, p).split("\\").join("/");
    const layers = [
      { id: `bg${i}`, type: "image", name: "Fundo (do HTML)", src: toRepo(file), x: 0, y: 0, w: W, h: H, fill: true, locked: true },
      ...data.images.map((im, k) => ({
        id: `im${i}-${k}`,
        type: "image",
        name: im.name,
        src: toRepo(im.src),
        x: im.x,
        y: im.y,
        w: im.w,
        h: im.h,
        ...(im.radius ? { radius: im.radius } : {}),
        ...(im.fit ? { fit: im.fit } : {}),
        ...(im.position ? { position: im.position } : {}),
      })),
      ...data.texts.map((t, k) => {
        const layer = { id: `tx${i}-${k}`, type: "text", name: t.name, x: t.x, y: t.y, w: t.w, text: t.text, font: t.font, size: t.size, weight: t.weight, color: t.color, leading: t.leading, tracking: t.tracking };
        if (t.runs) layer.runs = t.runs;
        if (t.align) layer.align = t.align;
        if (t.upper) layer.upper = true;
        return tokenizeLayer(layer);
      }),
    ];
    frames.push({ id: data.title || `s${i}`, name: pretty(data.title), background: "#000000", layers });
    console.log(`slide ${i}: ${data.texts.length} textos, ${data.images.length} imagens → ${basename(file)}`);
  }
} finally {
  await browser.close();
}

const doc = { id, name, kind: "deck", format: "slide", base: { width: W, height: H }, frames, audience, source: relative(root, html), updatedAt: new Date().toISOString() };
const target = join(root, "posts", `${id}.json`);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, `${JSON.stringify(doc, null, 2)}\n`);
console.log(`→ posts/${id}.json`);
