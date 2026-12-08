import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { enqueue, jobs, publicJob, readBody, send, streamFile } from "./videos.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const clipsDir = join(root, "remotion/clips");
const mediaDir = join(root, "assets/clips");
const outDir = join(root, "remotion/out/clips");
const AUDIENCES = new Set(["paciente", "medico", "empresa"]);
const SAFE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const MEDIA = /^([a-z0-9][a-z0-9-]{0,63})\.(mp4|jpg|gif)$/;

let author = null;
function gitAuthor() {
  if (author) return author;
  try {
    author = execFileSync("git", ["config", "user.name"], { cwd: root }).toString().trim() || "Equipe";
  } catch {
    author = "Equipe";
  }
  return author;
}

const slug = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");

export const clipKey = (c) => `${c.entry}:${c.from}:${c.to}`;

const docFile = (id) => join(clipsDir, `${id}.json`);
const mp4Of = (id) => join(mediaDir, `${id}.mp4`);
const posterOf = (id) => join(mediaDir, `${id}.jpg`);
const gifOf = (id) => join(outDir, `${id}.gif`);

export function readClip(id) {
  if (!SAFE.test(id ?? "") || !existsSync(docFile(id))) return null;
  try {
    return JSON.parse(readFileSync(docFile(id), "utf8"));
  } catch {
    return null;
  }
}

function writeClip(doc) {
  mkdirSync(clipsDir, { recursive: true });
  writeFileSync(docFile(doc.id), `${JSON.stringify(doc, null, 2)}\n`);
}

export function listClips() {
  if (!existsSync(clipsDir)) return [];
  return readdirSync(clipsDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => readClip(f.slice(0, -5)))
    .filter(Boolean)
    .sort((a, b) => String(a.createdAt ?? "").localeCompare(String(b.createdAt ?? "")));
}

const rendering = (id) => jobs.some((j) => j.spec.clip?.id === id && (j.status === "fila" || j.status === "rodando"));

function mediaUrl(file) {
  if (!existsSync(file)) return null;
  return `/api/clips/media/${basename(file)}?v=${Math.round(statSync(file).mtimeMs)}`;
}

function view(doc) {
  const mp4 = mp4Of(doc.id);
  return {
    ...doc,
    tags: doc.tags ?? [],
    media: { mp4: mediaUrl(mp4), poster: mediaUrl(posterOf(doc.id)), gif: mediaUrl(gifOf(doc.id)) },
    stale: !existsSync(mp4) || doc.rendered?.key !== clipKey(doc),
    rendering: rendering(doc.id),
  };
}

function enqueueClip(doc) {
  if (rendering(doc.id)) return null;
  mkdirSync(outDir, { recursive: true });
  return enqueue({
    id: doc.entry,
    kind: "video",
    preset: "clip",
    codec: "h264",
    crf: 18,
    range: [doc.from, doc.to],
    output: join(outDir, `${doc.id}.render.mp4`),
    clip: { id: doc.id, key: clipKey(doc) },
  });
}

function tagsOf(value) {
  if (!Array.isArray(value)) return undefined;
  return [...new Set(value.map((t) => String(t).trim()).filter(Boolean))];
}

function patchOf(body, doc) {
  const next = { ...doc };
  if (typeof body.title === "string" && body.title.trim()) next.title = body.title.trim();
  if (typeof body.entry === "string" && body.entry.trim()) next.entry = body.entry.trim();
  if (Number.isFinite(body.from)) next.from = Math.max(0, Math.round(body.from));
  if (Number.isFinite(body.to)) next.to = Math.max(0, Math.round(body.to));
  if ("audience" in body) {
    if (AUDIENCES.has(body.audience)) next.audience = body.audience;
    else delete next.audience;
  }
  if ("group" in body) {
    if (typeof body.group === "string" && body.group.trim()) next.group = body.group.trim();
    else delete next.group;
  }
  if ("notes" in body) {
    if (typeof body.notes === "string" && body.notes.trim()) next.notes = body.notes.trim();
    else delete next.notes;
  }
  const tags = tagsOf(body.tags);
  if (tags) next.tags = tags;
  return next;
}

function buildGif(id) {
  const mp4 = mp4Of(id);
  const gif = gifOf(id);
  mkdirSync(outDir, { recursive: true });
  const filter = "fps=15,scale='min(540,iw)':-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse";
  return new Promise((resolve, reject) => {
    execFile("ffmpeg", ["-y", "-v", "error", "-i", mp4, "-vf", filter, "-loop", "0", gif], (error, _out, stderr) => {
      if (error) reject(new Error(stderr?.trim() || error.message));
      else resolve(gif);
    });
  });
}

function removeClip(id) {
  for (const j of jobs) {
    if (j.spec.clip?.id !== id) continue;
    j.cancelled = true;
    if (j.status === "fila") j.status = "cancelado";
    j.child?.kill("SIGINT");
  }
  for (const f of [docFile(id), mp4Of(id), posterOf(id), gifOf(id)]) rmSync(f, { force: true });
}

export function clipsApi() {
  return {
    name: "studio-clips",
    configureServer(server) {
      server.middlewares.use("/api/clips", async (req, res) => {
        try {
          const url = new URL(req.url ?? "/", "http://x");
          const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);

          if (parts[0] === "media" && parts.length === 2 && req.method === "GET") {
            const m = MEDIA.exec(parts[1]);
            if (!m) return send(res, 404, { error: "arquivo não encontrado" });
            const file = m[2] === "gif" ? gifOf(m[1]) : join(mediaDir, parts[1]);
            if (!existsSync(file)) return send(res, 404, { error: "arquivo não encontrado" });
            if (url.searchParams.has("download")) res.setHeader("Content-Disposition", `attachment; filename="${parts[1]}"`);
            return streamFile(req, res, file);
          }

          if (!parts.length) {
            if (req.method === "GET") return send(res, 200, listClips().map(view));
            if (req.method === "POST") {
              const body = await readBody(req);
              const title = typeof body.title === "string" ? body.title.trim() : "";
              const entry = typeof body.entry === "string" ? body.entry.trim() : "";
              if (!title || !entry || !Number.isFinite(body.from) || !Number.isFinite(body.to)) return send(res, 400, { error: "pedido inválido" });
              const from = Math.max(0, Math.round(body.from));
              const to = Math.round(body.to);
              if (to < from) return send(res, 400, { error: "out antes do in" });
              const base = slug(title) || "clipe";
              let id = base;
              for (let n = 2; existsSync(docFile(id)); n++) id = `${base.slice(0, 60)}-${n}`;
              const doc = patchOf(body, {
                id,
                title,
                entry,
                from,
                to,
                tags: [],
                createdAt: new Date().toISOString(),
                author: gitAuthor(),
              });
              writeClip(doc);
              enqueueClip(doc);
              return send(res, 201, view(doc));
            }
          }

          if (parts[0] === "render-stale" && req.method === "POST") {
            const queued = listClips()
              .filter((c) => view(c).stale && !rendering(c.id))
              .map((c) => enqueueClip(c))
              .filter(Boolean);
            return send(res, 202, queued.map(publicJob));
          }

          const doc = readClip(parts[0]);
          if (!doc) return send(res, 404, { error: "clipe não encontrado" });

          if (parts.length === 1) {
            if (req.method === "GET") return send(res, 200, view(doc));
            if (req.method === "PATCH") {
              const next = patchOf(await readBody(req), doc);
              if (next.to < next.from) return send(res, 400, { error: "out antes do in" });
              writeClip(next);
              if (clipKey(next) !== clipKey(doc)) enqueueClip(next);
              return send(res, 200, view(next));
            }
            if (req.method === "DELETE") {
              removeClip(doc.id);
              return send(res, 200, { ok: true });
            }
          }

          if (parts[1] === "render" && req.method === "POST") {
            const job = enqueueClip(doc);
            return send(res, 202, job ? publicJob(job) : view(doc));
          }

          if (parts[1] === "gif" && req.method === "POST") {
            if (!existsSync(mp4Of(doc.id))) return send(res, 409, { error: "clipe ainda não renderizado" });
            if (!existsSync(gifOf(doc.id)) || statSync(gifOf(doc.id)).mtimeMs < statSync(mp4Of(doc.id)).mtimeMs) await buildGif(doc.id);
            return send(res, 200, { gif: mediaUrl(gifOf(doc.id)) });
          }

          send(res, 404, { error: "não encontrado" });
        } catch (error) {
          send(res, 500, { error: error instanceof Error ? error.message : "erro" });
        }
      });
    },
  };
}
