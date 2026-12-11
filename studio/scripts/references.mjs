import { copyFileSync, createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { tmpdir } from "node:os";
import { deflateSync } from "node:zlib";
import { watchFile } from "./live.mjs";
import { basename, dirname, extname, join, normalize } from "node:path";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const dir = join(root, "references");
const mediaDir = join(dir, "media");
const indexFile = join(dir, "index.json");
const framesDir = join(dir, "frames");
const vocabFile = join(dir, "vocab.json");
const run = promisify(execFile);
const VIDEO_HOSTS = /(^|\.)(youtube\.com|youtu\.be|vimeo\.com|x\.com|twitter\.com|tiktok\.com|facebook\.com|fb\.watch|linkedin\.com)$/;
const isVideoPath = (p) => /\.(mp4|webm|mov)$/i.test(p ?? "");

const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};
const EXT = Object.fromEntries(Object.entries(MIME).filter(([ext]) => ext !== ".jpeg").map(([ext, type]) => [type, ext]));
const MAX_VIDEO_BYTES = 300 * 1024 * 1024;
const SAFE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const MAX_BYTES = 25 * 1024 * 1024;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export function readIndex() {
  if (!existsSync(indexFile)) return [];
  return JSON.parse(readFileSync(indexFile, "utf8"));
}

let lastWritten;

function writeIndex(items) {
  mkdirSync(dir, { recursive: true });
  lastWritten = `${JSON.stringify(items, null, 2)}\n`;
  writeFileSync(indexFile, lastWritten);
}

export function listReferences() {
  return readIndex().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function newId() {
  return `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`;
}

function cleanTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
}

export function readVocab() {
  if (!existsSync(vocabFile)) return { video: [] };
  return JSON.parse(readFileSync(vocabFile, "utf8"));
}

export const fmtTime = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;

async function hasTool(name) {
  try {
    await run("which", [name]);
    return true;
  } catch {
    return false;
  }
}

export async function probeVideo(abs) {
  const { stdout } = await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", abs]);
  const out = JSON.parse(stdout);
  const stream = out.streams?.[0];
  if (!stream) throw new Error("vídeo ilegível");
  const [num, den] = String(stream.r_frame_rate ?? "0/1").split("/").map(Number);
  return {
    duration: Math.round(Number(out.format?.duration ?? 0) * 100) / 100,
    width: stream.width,
    height: stream.height,
    fps: den ? Math.round((num / den) * 100) / 100 : 0,
  };
}

export async function normalizeVideo(abs) {
  const out = join(dirname(abs), `${basename(abs, extname(abs))}.norm.mp4`);
  const scale = "scale=w='if(gt(min(iw,ih),720),if(gt(iw,ih),-2,720),iw)':h='if(gt(min(iw,ih),720),if(gt(iw,ih),720,-2),ih)',scale=trunc(iw/2)*2:trunc(ih/2)*2";
  await run("ffmpeg", ["-y", "-v", "error", "-i", abs, "-map", "0:v:0", "-map", "0:a:0?", "-vf", scale, "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", out], { maxBuffer: 1 << 24 });
  const final = join(dirname(abs), `${basename(abs, extname(abs))}.mp4`);
  if (final !== abs) rmSync(abs, { force: true });
  renameSync(out, final);
  return { path: final, video: await probeVideo(final) };
}

const videoAbs = (item) => (item?.kind === "video" && isVideoPath(item.src) ? join(root, item.src) : undefined);

const GLYPHS = {
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
};

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const pngChunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};

function labelPng(text, scale = 4, pad = 6) {
  const glyphW = 5 * scale + scale;
  const w = text.length * glyphW - scale + pad * 2;
  const h = 7 * scale + pad * 2;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const gx = x - pad;
      const gy = Math.floor((y - pad) / scale);
      const idx = Math.floor(gx / glyphW);
      const col = Math.floor((gx % glyphW) / scale);
      const on = gx >= 0 && gy >= 0 && gy < 7 && idx < text.length && col < 5 && GLYPHS[text[idx]]?.[gy]?.[col] === "1";
      const o = y * (w * 4 + 1) + 1 + x * 4;
      raw.set(on ? [255, 255, 255, 255] : [0, 0, 0, 165], o);
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk("IHDR", head), pngChunk("IDAT", deflateSync(raw)), pngChunk("IEND", Buffer.alloc(0))]);
}

export async function makeSheet(item) {
  const abs = videoAbs(item);
  if (!abs) return undefined;
  const duration = item.video?.duration ?? (await probeVideo(abs)).duration;
  mkdirSync(framesDir, { recursive: true });
  const work = join(tmpdir(), `ref-sheet-${item.id}-${process.pid}`);
  mkdirSync(work, { recursive: true });
  try {
    for (let i = 0; i < 12; i++) {
      const t = duration * (0.03 + (0.94 * (i + 0.5)) / 12);
      const label = join(work, `t${i}.png`);
      writeFileSync(label, labelPng(fmtTime(t)));
      await run("ffmpeg", ["-y", "-v", "error", "-ss", t.toFixed(3), "-i", abs, "-i", label, "-filter_complex", "[0:v]scale=360:-2[f];[f][1:v]overlay=8:H-h-8", "-frames:v", "1", join(work, `f${String(i).padStart(2, "0")}.png`)]);
    }
    const out = join(framesDir, `${item.id}.jpg`);
    await run("ffmpeg", ["-y", "-v", "error", "-framerate", "1", "-i", join(work, "f%02d.png"), "-vf", "tile=4x3:padding=4:color=black", "-frames:v", "1", "-q:v", "4", out]);
    return `references/frames/${item.id}.jpg`;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

export const stillPath = (id, t) => `references/frames/${id}@${t.toFixed(2)}.jpg`;

export async function momentStills(item, { force = false } = {}) {
  mkdirSync(framesDir, { recursive: true });
  const wanted = new Set((item.moments ?? []).map((m) => `${item.id}@${m.t.toFixed(2)}.jpg`));
  for (const name of readdirSync(framesDir)) {
    if (name.startsWith(`${item.id}@`) && !wanted.has(name)) rmSync(join(framesDir, name), { force: true });
  }
  const abs = videoAbs(item);
  if (!abs) return;
  for (const m of item.moments ?? []) {
    const out = join(root, stillPath(item.id, m.t));
    if (!force && existsSync(out)) continue;
    await run("ffmpeg", ["-y", "-v", "error", "-ss", String(m.t), "-i", abs, "-frames:v", "1", "-vf", "scale='min(1080,iw)':-2", "-q:v", "3", out]);
  }
}

function removeFrames(id) {
  if (!existsSync(framesDir)) return;
  for (const name of readdirSync(framesDir)) {
    if (name === `${id}.jpg` || name.startsWith(`${id}@`)) rmSync(join(framesDir, name), { force: true });
  }
}

function patchItem(id, apply) {
  const items = readIndex();
  const item = items.find((i) => i.id === id);
  if (!item) throw new Error("referência não encontrada");
  apply(item);
  writeIndex(items);
  return item;
}

export async function processVideo(item, { force = false } = {}) {
  const abs = videoAbs(item);
  if (!abs) return item;
  const video = item.video ?? (await probeVideo(abs));
  const sheet = force || !item.sheet || !existsSync(join(root, item.sheet)) ? await makeSheet({ ...item, video }) : item.sheet;
  await momentStills({ ...item, video }, { force });
  return patchItem(item.id, (it) => {
    it.video = video;
    it.sheet = sheet;
  });
}

function cleanMoments(list) {
  if (!Array.isArray(list)) throw new Error("momentos inválidos");
  const out = list.map((m) => {
    const t = Math.round(Number(m?.t) * 100) / 100;
    if (!Number.isFinite(t) || t < 0) throw new Error("tempo de momento inválido");
    const moment = { t, note: String(m.note ?? "").trim() };
    const to = Math.round(Number(m.to) * 100) / 100;
    if (m.to !== undefined && m.to !== null && Number.isFinite(to) && to > t) moment.to = to;
    const tags = cleanTags(m.tags);
    if (tags.length) moment.tags = tags;
    return moment;
  });
  return out.sort((a, b) => a.t - b.t);
}

function saveMedia(id, ext, buffer, index) {
  mkdirSync(mediaDir, { recursive: true });
  const name = `${id}${index === undefined ? "" : `-${index + 1}`}${ext}`;
  writeFileSync(join(mediaDir, name), buffer);
  return `references/media/${name}`;
}

function decodeDataUrl(data) {
  const match = /^data:([\w.+/-]+);base64,(.+)$/s.exec(data);
  if (!match || !EXT[match[1]]) throw new Error("arquivo inválido: use imagem ou vídeo (mp4, webm, mov)");
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > (match[1].startsWith("video/") ? MAX_VIDEO_BYTES : MAX_BYTES)) throw new Error("arquivo grande demais");
  return { ext: EXT[match[1]], buffer };
}

function meta(html, prop) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
    if (key !== prop) continue;
    const value = /content\s*=\s*"([^"]*)"|content\s*=\s*'([^']*)'/i.exec(tag);
    const text = value?.[1] ?? value?.[2];
    if (text) return text.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  }
  return undefined;
}

async function fetchTimeout(url, ms, init) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(ms), headers: { "User-Agent": UA, "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8", ...init?.headers } });
}

async function scrapeLink(url) {
  const out = {};
  try {
    const res = await fetchTimeout(url, 8000);
    if (!res.ok) return out;
    const html = (await res.text()).slice(0, 600000);
    out.title = meta(html, "og:title") ?? /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim();
    const image = meta(html, "og:image") ?? meta(html, "twitter:image");
    if (image) {
      const img = await fetchTimeout(new URL(image, url).href, 10000);
      const type = (img.headers.get("content-type") ?? "").split(";")[0].trim();
      if (img.ok && EXT[type]) {
        const buffer = Buffer.from(await img.arrayBuffer());
        if (buffer.length <= MAX_BYTES) out.image = { ext: EXT[type], buffer };
      }
    }
  } catch {
    return out;
  }
  return out;
}

const BROWSER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-User": "?1",
  "Upgrade-Insecure-Requests": "1",
  "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": '"macOS"',
};

function instagramCode(url) {
  return /instagram\.com\/(?:[\w.]+\/)?(?:p|reel|tv)\/([\w-]+)/.exec(url)?.[1];
}

function findMedia(node, code) {
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = findMedia(child, code);
      if (hit) return hit;
    }
  } else if (node && typeof node === "object") {
    if (node.code === code && (node.image_versions2 || node.carousel_media)) return node;
    for (const child of Object.values(node)) {
      const hit = findMedia(child, code);
      if (hit) return hit;
    }
  }
  return undefined;
}

function bestUrl(media) {
  const pick = (list) => list.reduce((a, b) => ((b.width ?? 0) > (a.width ?? 0) ? b : a)).url;
  if (media.video_versions?.length) return pick(media.video_versions);
  return pick(media.image_versions2.candidates);
}

// Logged-out instagram only ships post JSON when the request looks like a real browser navigation.
async function scrapeInstagram(code) {
  const res = await fetch(`https://www.instagram.com/p/${code}/`, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`instagram respondeu ${res.status}`);
  const html = await res.text();
  let post;
  for (const match of html.matchAll(/<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      post = findMedia(JSON.parse(match[1]), code);
    } catch {
      continue;
    }
    if (post) break;
  }
  if (!post) throw new Error("não achei a mídia do post (privado ou instagram bloqueou)");
  const items = post.carousel_media?.length ? post.carousel_media : [post];
  const media = [];
  for (const item of items) {
    const file = await fetchTimeout(bestUrl(item), 60000);
    const type = (file.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!file.ok || !EXT[type]) throw new Error(`mídia do instagram falhou (${file.status})`);
    media.push({ ext: EXT[type], buffer: Buffer.from(await file.arrayBuffer()) });
  }
  return {
    media,
    user: post.user?.username,
    date: post.taken_at ? new Date(post.taken_at * 1000).toISOString().slice(0, 10) : undefined,
    caption: post.caption?.text?.trim() ?? "",
  };
}

function sourceOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").split(".").slice(-2, -1)[0];
  } catch {
    return undefined;
  }
}

async function downloadVideo(url, id) {
  mkdirSync(mediaDir, { recursive: true });
  try {
    const { stdout } = await run(
      "yt-dlp",
      ["--no-playlist", "--no-warnings", "-f", "bv*[height<=1080]+ba/b[height<=1080]/b", "--merge-output-format", "mp4", "--max-filesize", "300M", "--print", "title", "--no-simulate", "-o", join(mediaDir, `${id}.%(ext)s`), url],
      { maxBuffer: 1 << 24, timeout: 600000 },
    );
    const file = readdirSync(mediaDir).find((n) => n.startsWith(`${id}.`) && isVideoPath(n));
    if (!file) return undefined;
    return { src: `references/media/${file}`, title: stdout.trim().split("\n")[0] };
  } catch {
    for (const n of readdirSync(mediaDir)) if (n.startsWith(`${id}.`)) rmSync(join(mediaDir, n), { force: true });
    return undefined;
  }
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

export async function createItem(body, { local = false } = {}) {
  const id = newId();
  const item = {
    id,
    kind: body.kind === "post" ? "post" : body.data || body.fromFile || body.fromPath ? "image" : "link",
    title: String(body.title ?? "").trim(),
    note: String(body.note ?? ""),
    tags: cleanTags(body.tags),
    createdAt: new Date().toISOString(),
  };
  const media = Array.isArray(body.media) ? body.media.filter((m) => typeof m === "string") : [];
  if (media.length) item.kind = media.length > 1 ? "carousel" : media[0].startsWith("data:video/") ? "video" : "image";
  else if (body.kind === "link" || (!body.data && !body.fromFile && !body.fromPath)) item.kind = "link";
  if (body.source) item.source = String(body.source);

  if (media.length) {
    item.media = media.map((m, i) => {
      const { ext, buffer } = decodeDataUrl(m);
      return saveMedia(id, ext, buffer, i);
    });
    item.src = item.media[0];
  } else if (body.data) {
    const { ext, buffer } = decodeDataUrl(body.data);
    item.src = saveMedia(id, ext, buffer);
  } else if (local && body.fromPath) {
    const abs = String(body.fromPath);
    if (!MIME[extname(abs).toLowerCase()] || !existsSync(abs) || !statSync(abs).isFile()) throw new Error("arquivo inválido");
    mkdirSync(mediaDir, { recursive: true });
    item.src = `references/media/${id}${extname(abs).toLowerCase()}`;
    copyFileSync(abs, join(root, item.src));
    item.title ||= basename(abs, extname(abs));
  } else if (body.fromFile) {
    const rel = normalize(String(body.fromFile)).replace(/^[/\\]+/, "");
    const abs = join(root, rel);
    const allowed = join(root, "posts", "export");
    if (!abs.startsWith(allowed) || !MIME[extname(abs)] || !existsSync(abs) || !statSync(abs).isFile()) throw new Error("arquivo inválido");
    mkdirSync(mediaDir, { recursive: true });
    item.src = `references/media/${id}${extname(abs)}`;
    copyFileSync(abs, join(root, item.src));
    item.title ||= basename(abs, extname(abs));
  }

  if (!item.src && !body.url) throw new Error("envie uma imagem, um vídeo ou um link");

  if (body.url) {
    let parsed;
    try {
      parsed = new URL(String(body.url));
      if (!/^https?:$/.test(parsed.protocol)) throw new Error();
    } catch {
      throw new Error("link inválido");
    }
    item.url = parsed.href;
    item.source ??= sourceOf(item.url);
    const code = item.kind === "link" ? instagramCode(item.url) : undefined;
    if (code) {
      const found = await scrapeInstagram(code);
      item.url = `https://www.instagram.com/p/${code}/`;
      item.source = "instagram";
      item.media = found.media.map((m, i) => saveMedia(id, m.ext, m.buffer, i));
      item.src = item.media[0];
      item.kind = item.media.length > 1 ? "carousel" : found.media[0].ext === ".mp4" ? "video" : "image";
      item.title ||= [found.user && `@${found.user}`, found.date].filter(Boolean).join(" · ");
      if (found.caption) item.note = item.note ? `${item.note}\n\nLegenda${found.user ? ` (@${found.user})` : ""}: ${found.caption}` : found.caption;
    } else if (item.kind === "link" && VIDEO_HOSTS.test(parsed.hostname) && (await hasTool("yt-dlp"))) {
      const got = await downloadVideo(item.url, id);
      if (got) {
        item.src = got.src;
        item.kind = "video";
        item.title ||= got.title;
      } else {
        const found = await scrapeLink(item.url);
        if (found.image) item.src = saveMedia(id, found.image.ext, found.image.buffer);
        item.title ||= found.title ?? parsed.hostname.replace(/^www\./, "");
      }
    } else if (item.kind === "link") {
      const found = await scrapeLink(item.url);
      if (found.image) item.src = saveMedia(id, found.image.ext, found.image.buffer);
      item.title ||= found.title ?? parsed.hostname.replace(/^www\./, "");
    }
  }
  item.title ||= "Sem título";

  if (item.src && isVideoPath(item.src) && !item.media?.length) item.kind = "video";
  const files = item.media?.length ? item.media : item.src ? [item.src] : [];
  for (const [i, src] of files.entries()) {
    if (!isVideoPath(src)) continue;
    const done = await normalizeVideo(join(root, src));
    const rel = `references/media/${basename(done.path)}`;
    if (item.media?.length) item.media[i] = rel;
    if (i === 0) item.src = rel;
    if (item.kind === "video") item.video = done.video;
  }
  if (item.kind === "video") {
    try {
      item.sheet = await makeSheet(item);
      await momentStills(item);
    } catch {
      delete item.sheet;
    }
  }

  writeIndex([item, ...readIndex()]);
  return item;
}

export async function updateItem(id, body) {
  const current = readIndex().find((i) => i.id === id);
  if (!current) throw new Error("referência não encontrada");
  const patch = {};
  if (typeof body.title === "string") patch.title = body.title.trim() || current.title;
  if (typeof body.note === "string") patch.note = body.note;
  if (body.tags) patch.tags = cleanTags(body.tags);
  if (typeof body.url === "string") {
    const url = body.url.trim();
    if (!url) patch.url = null;
    else if (/^https?:\/\//.test(url)) {
      patch.url = url;
      patch.source = sourceOf(url);
    }
  }
  if (typeof body.avoid === "string") patch.avoid = body.avoid.trim() || null;
  if (body.kit !== undefined) {
    if (!Array.isArray(body.kit)) throw new Error("kit inválido");
    patch.kit = [...new Set(body.kit.map((k) => String(k).trim()).filter(Boolean))];
  }
  if (body.moments !== undefined) {
    patch.moments = cleanMoments(body.moments);
    await momentStills({ ...current, moments: patch.moments });
  }
  return patchItem(id, (item) => {
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || (Array.isArray(value) && !value.length && key !== "tags")) delete item[key];
      else item[key] = value;
    }
  });
}

export function removeItem(id) {
  const items = readIndex();
  const item = items.find((i) => i.id === id);
  if (item) removeMedia(item);
  removeFrames(id);
  writeIndex(items.filter((i) => i.id !== id));
}

function removeMedia(item) {
  for (const src of new Set([item.src, ...(item.media ?? [])])) {
    if (src?.startsWith("references/media/")) rmSync(join(root, src), { force: true });
  }
}

export function referencesApi() {
  return {
    name: "studio-references-api",
    configureServer(server) {
      watchFile(server, indexFile, "studio:references", (text) => {
        if (text === lastWritten) return undefined;
        lastWritten = text;
        return { items: listReferences() };
      });
      const serveDir = (prefix, base) => server.middlewares.use(prefix, (req, res, next) => {
        const file = normalize(join(base, decodeURIComponent((req.url ?? "/").split("?")[0])));
        if (!file.startsWith(`${base}/`) || !existsSync(file) || !statSync(file).isFile()) return next();
        const size = statSync(file).size;
        res.setHeader("Content-Type", MIME[extname(file)] ?? "application/octet-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Accept-Ranges", "bytes");
        const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
        if (range) {
          const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
          const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
          res.statusCode = 206;
          res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
          res.setHeader("Content-Length", end - start + 1);
          return createReadStream(file, { start, end }).pipe(res);
        }
        res.setHeader("Content-Length", size);
        createReadStream(file).pipe(res);
      });
      serveDir("/references-media", mediaDir);
      serveDir("/references-frames", framesDir);
      server.middlewares.use("/api/references", async (req, res) => {
        const send = (status, body) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        try {
          const [id] = (req.url ?? "/").split("?")[0].split("/").filter(Boolean);
          if (id && !SAFE_ID.test(id)) return send(400, { error: "id inválido" });
          if (id === "vocab" && req.method === "GET") return send(200, readVocab());
          if (!id && req.method === "GET") return send(200, listReferences());
          if (!id && req.method === "POST") return send(200, await createItem(await readBody(req)));
          if (id && req.method === "PUT") return send(200, await updateItem(id, await readBody(req)));
          if (id && req.method === "DELETE") {
            removeItem(id);
            return send(200, { ok: true });
          }
          send(404, { error: "rota desconhecida" });
        } catch (error) {
          send(500, { error: error instanceof Error ? error.message : String(error) });
        }
      });
    },
  };
}
