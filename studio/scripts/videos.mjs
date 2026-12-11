import { execFileSync, spawn } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join, normalize, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const pkg = join(root, "remotion");
const src = join(pkg, "src");
const gen = join(src, "gen");
const pub = join(pkg, "public");
const out = join(pkg, "out");
const previewsDir = join(pkg, "previews");
const commentsDir = join(pkg, "comments");
const jobScript = join(pkg, "scripts/render-job.mjs");
const studioSrc = join(root, "studio/src/");

const MIME = {
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".vtt": "text/vtt",
};

const PREVIEW_FILE = /^([\w.-]+)\.(mp4|jpg)$/;
const SOURCE_EXT = new Set([".ts", ".tsx"]);

const OUTPUT_EXT = new Set([".mp4", ".mov", ".webm", ".png", ".gif"]);

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });
}

export function streamFile(req, res, file) {
  const size = statSync(file).size;
  res.setHeader("Content-Type", MIME[extname(file).toLowerCase()] ?? "application/octet-stream");
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Cache-Control", "no-cache");
  const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "");
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    res.statusCode = 206;
    res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
    res.setHeader("Content-Length", end - start + 1);
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.setHeader("Content-Length", size);
  createReadStream(file).pipe(res);
}

function inside(base, rel) {
  const file = normalize(join(base, rel));
  return file.startsWith(base) && existsSync(file) && statSync(file).isFile() ? file : null;
}

export const safeId = (id) => (/^[\w.-]+$/.test(id ?? "") ? id : null);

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

function commentsPath(id) {
  return join(commentsDir, `${id}.json`);
}

function readComments(id) {
  const file = commentsPath(id);
  if (!existsSync(file)) return { video: id, comments: [] };
  return JSON.parse(readFileSync(file, "utf8"));
}

function writeComments(id, doc) {
  mkdirSync(commentsDir, { recursive: true });
  writeFileSync(commentsPath(id), `${JSON.stringify(doc, null, 2)}\n`);
}

const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function listRenders(id) {
  const rows = [];
  const add = (file) => {
    const st = statSync(file);
    rows.push({ path: relative(out, file), name: basename(file), size: st.size, at: st.mtimeMs, kind: extname(file) === ".png" ? "still" : "video" });
  };
  const dir = join(out, id);
  const walk = (d) => {
    if (!existsSync(d)) return;
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (OUTPUT_EXT.has(extname(f).toLowerCase())) add(p);
    }
  };
  walk(dir);
  if (existsSync(out)) {
    for (const f of readdirSync(out)) {
      const p = join(out, f);
      if (statSync(p).isFile() && OUTPUT_EXT.has(extname(f).toLowerCase()) && (f === `${id}${extname(f)}` || f.startsWith(`${id}-`) || f.startsWith(`${id}.`))) add(p);
    }
  }
  return rows.sort((a, b) => b.at - a.at);
}

function posterOf(id) {
  const main = join(pkg, "posters", `${id}.jpg`);
  if (existsSync(main)) return main;
  const stills = join(out, id, "stills");
  if (!existsSync(stills)) return null;
  const files = readdirSync(stills).filter((f) => /\.png$/i.test(f)).map((f) => join(stills, f));
  return files.sort((x, y) => statSync(y).mtimeMs - statSync(x).mtimeMs)[0] ?? null;
}

export const jobs = [];
let running = null;

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function pump() {
  if (running) return;
  const job = jobs.find((j) => j.status === "fila");
  if (!job) return;
  running = job;
  job.status = "rodando";
  job.startedAt = Date.now();
  const child = spawn(process.execPath, [jobScript, JSON.stringify(job.spec)], { cwd: pkg, env: process.env });
  job.child = child;
  let rest = "";
  const read = (chunk) => {
    rest += chunk.toString("utf8");
    const lines = rest.split(/\r?\n/);
    rest = lines.pop() ?? "";
    for (const line of lines) {
      if (line.startsWith("@@progress ")) Object.assign(job, JSON.parse(line.slice(11)));
      else if (line.startsWith("@@done ")) Object.assign(job, JSON.parse(line.slice(7)), { status: "pronto" });
      else if (line.trim()) {
        job.log.push(line.replace(/\x1b\[[0-9;]*m/g, ""));
        if (job.log.length > 200) job.log.splice(0, job.log.length - 200);
      }
    }
  };
  child.stdout.on("data", read);
  child.stderr.on("data", read);
  child.on("close", (code) => {
    if (job.status === "rodando") job.status = job.cancelled ? "cancelado" : code === 0 ? "pronto" : "erro";
    job.finishedAt = Date.now();
    delete job.child;
    running = null;
    pump();
  });
}

export const publicJob = ({ child, ...rest }) => rest;

export function enqueue(spec) {
  const id = safeId(spec.id);
  if (!id) return null;
  const ext = spec.kind === "still" ? "png" : spec.codec === "prores" ? "mov" : spec.codec === "vp9" ? "webm" : "mp4";
  const range = spec.range ? `-f${spec.range[0]}-${spec.range[1]}` : spec.kind === "still" ? `-f${spec.frame}` : "";
  const name = `${id}-${spec.preset ?? "custom"}${range}-${stamp()}.${ext}`;
  const output = spec.output ?? join(out, id, spec.kind === "still" ? "stills" : "", name);
  const job = {
    jid: `j${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    status: "fila",
    stage: "Na fila",
    progress: 0,
    log: [],
    createdAt: Date.now(),
    output: relative(out, output),
    spec: { ...spec, id, output },
  };
  jobs.unshift(job);
  for (let i = jobs.length - 1; jobs.length > 30 && i >= 0; i--) if (jobs[i].status !== "fila" && jobs[i].status !== "rodando") jobs.splice(i, 1);
  pump();
  return job;
}

function genToEsm(code, file) {
  const target = /module\.exports\s*=\s*__toCommonJS\((\w+)\)/.exec(code)?.[1];
  const names = new Set();
  if (target) {
    const block = new RegExp(`__export\\(${target},\\s*\\{([\\s\\S]*?)\\}\\);`).exec(code)?.[1] ?? "";
    for (const m of block.matchAll(/([A-Za-z_$][\w$]*)\s*:/g)) names.add(m[1]);
  }
  names.delete("default");
  const mods = [...new Set([...code.matchAll(/require\("([^"]+)"\)/g)].map((m) => m[1]))];
  const imports = mods.map((m, i) => `import * as __m${i} from ${JSON.stringify(m)};`).join("\n");
  const table = mods.map((m, i) => `${JSON.stringify(m)}: __m${i}`).join(", ");
  const list = [...names];
  return [
    imports,
    `const __mods = { ${table} };`,
    `const __require = (n) => { const m = __mods[n]; if (!m) throw new Error("gen require " + n + " in ${basename(file)}"); return m.default && typeof m.default === "object" ? m.default : m; };`,
    `const module = { exports: {} };`,
    `(function (require, module, exports) {\n${code}\n})(__require, module, module.exports);`,
    `export default module.exports;`,
    list.length ? `export const { ${list.join(", ")} } = module.exports;` : "",
  ].join("\n");
}

function listPreviews() {
  const rows = {};
  if (!existsSync(previewsDir)) return rows;
  for (const f of readdirSync(previewsDir)) {
    const m = /^([\w.-]+)\.mp4$/.exec(f);
    if (m && !f.endsWith(".tmp.mp4") && existsSync(join(previewsDir, `${m[1]}.jpg`))) rows[m[1]] = { mtime: Math.round(statSync(join(previewsDir, f)).mtimeMs) };
  }
  return rows;
}

const previewing = (id) => jobs.some((j) => j.spec.preview?.id === id && (j.status === "fila" || j.status === "rodando"));

function enqueuePreview(id) {
  if (previewing(id)) return null;
  return enqueue({ id, kind: "video", preset: "preview", codec: "h264", crf: 18, output: join(out, "previews", `${id}.render.mp4`), preview: { id } });
}

const KIT_FORMATS = ["9:16", "16:9", "4:5"];

function enqueueKitExport(body) {
  const id = safeId(body.id);
  if (!id || !KIT_FORMATS.includes(body.format)) return null;
  const alpha = body.alpha === true;
  let props = {};
  if (body.props && typeof body.props === "object" && !Array.isArray(body.props)) props = body.props;
  const output = join(out, "kit", id, `${id}--${body.format.replace(":", "x")}.${alpha ? "mov" : "mp4"}`);
  return enqueue({ id, kind: "video", preset: "kit", format: body.format, props, output, ...(alpha ? { codec: "prores", alpha: true } : { codec: "h264", crf: 16 }), kit: { id, format: body.format, alpha } });
}

function readSource(path) {
  const file = normalize(join(root, String(path ?? "")));
  if (!file.startsWith(src + sep) || !SOURCE_EXT.has(extname(file)) || !existsSync(file) || !statSync(file).isFile() || statSync(file).size > 400000) return null;
  return readFileSync(file, "utf8");
}

export function videosApi() {
  return {
    name: "studio-videos",
    enforce: "pre",
    resolveId(id, importer) {
      if (!importer || !importer.split("?")[0].startsWith(src)) return null;
      const rest = id.startsWith("@/") ? id.slice(2) : id.startsWith(studioSrc) ? id.slice(studioSrc.length) : null;
      if (rest === null) return null;
      return this.resolve(join(src, rest), importer, { skipSelf: true });
    },
    transform(code, id) {
      const file = id.split("?")[0];
      if (!file.startsWith(gen) || !file.endsWith(".cjs")) return null;
      return { code: genToEsm(code, file), map: null };
    },
    configureServer(server) {
      server.middlewares.use("/remotion-public", (req, res, next) => {
        const file = inside(pub, decodeURIComponent((req.url ?? "/").split("?")[0]));
        if (!file) return next();
        streamFile(req, res, file);
      });

      server.middlewares.use("/api/video", async (req, res) => {
        const url = new URL(req.url ?? "/", "http://x");
        const parts = url.pathname.split("/").filter(Boolean);

        if (parts[0] === "comments") {
          const id = safeId(parts[1]);
          if (!id) return send(res, 400, { error: "id inválido" });
          const doc = readComments(id);
          if (req.method === "GET") return send(res, 200, doc);
          if (req.method === "POST" && parts.length === 2) {
            const body = await readBody(req);
            if (!body.text?.trim()) return send(res, 400, { error: "texto vazio" });
            const c = {
              id: newId(),
              frame: Math.max(0, Math.round(body.frame ?? 0)),
              ...(Number.isFinite(body.to) ? { to: Math.round(body.to) } : {}),
              ...(Number.isFinite(body.x) ? { x: +body.x.toFixed(4), y: +body.y.toFixed(4) } : {}),
              text: body.text.trim(),
              author: body.author || gitAuthor(),
              createdAt: new Date().toISOString(),
              status: "aberto",
              replies: [],
            };
            if (body.meta && typeof body.meta === "object") doc.meta = { fps: body.meta.fps, width: body.meta.width, height: body.meta.height, durationInFrames: body.meta.durationInFrames };
            doc.comments.push(c);
            doc.comments.sort((a, b) => a.frame - b.frame);
            writeComments(id, doc);
            return send(res, 201, c);
          }
          const c = doc.comments.find((x) => x.id === parts[2]);
          if (!c) return send(res, 404, { error: "comentário não encontrado" });
          if (req.method === "PATCH") {
            const body = await readBody(req);
            if (typeof body.text === "string" && body.text.trim()) c.text = body.text.trim();
            if (body.status === "aberto" || body.status === "feito") c.status = body.status;
            if (Number.isFinite(body.frame)) c.frame = Math.round(body.frame);
            if (body.reply?.trim()) (c.replies ??= []).push({ author: body.author || gitAuthor(), text: body.reply.trim(), at: new Date().toISOString() });
            writeComments(id, doc);
            return send(res, 200, c);
          }
          if (req.method === "DELETE") {
            doc.comments = doc.comments.filter((x) => x.id !== c.id);
            writeComments(id, doc);
            return send(res, 200, { ok: true });
          }
        }

        if (parts[0] === "renders" && req.method === "GET") {
          const id = safeId(url.searchParams.get("id"));
          if (!id) return send(res, 400, { error: "id inválido" });
          return send(res, 200, listRenders(id));
        }

        if (parts[0] === "poster" && req.method === "GET") {
          const id = safeId(url.searchParams.get("id"));
          const file = id ? posterOf(id) : null;
          if (!file) return send(res, 404, { error: "sem capa" });
          return streamFile(req, res, file);
        }

        if (parts[0] === "previews") {
          if (parts.length === 1 && req.method === "GET") return send(res, 200, listPreviews());
          if (parts[1] === "media" && parts.length === 3 && req.method === "GET") {
            const m = PREVIEW_FILE.exec(decodeURIComponent(parts[2]));
            const file = m ? inside(previewsDir, `${m[1]}.${m[2]}`) : null;
            if (!file) return send(res, 404, { error: "arquivo não encontrado" });
            return streamFile(req, res, file);
          }
          if (parts[1] === "render" && parts.length === 2 && req.method === "POST") {
            const body = await readBody(req);
            const ids = [...new Set((Array.isArray(body.ids) ? body.ids : []).map(safeId).filter(Boolean))];
            return send(res, 202, ids.map(enqueuePreview).filter(Boolean).map(publicJob));
          }
        }

        if (parts[0] === "source" && req.method === "GET") {
          const text = readSource(url.searchParams.get("path"));
          if (text === null) return send(res, 404, { error: "arquivo não encontrado" });
          return send(res, 200, { path: url.searchParams.get("path"), text });
        }

        if (parts[0] === "file" && req.method === "GET") {
          const file = inside(out, url.searchParams.get("path") ?? "");
          if (!file) return send(res, 404, { error: "arquivo não encontrado" });
          if (url.searchParams.has("download")) res.setHeader("Content-Disposition", `attachment; filename="${basename(file)}"`);
          return streamFile(req, res, file);
        }

        if (parts[0] === "reveal" && req.method === "POST") {
          const body = await readBody(req);
          const file = inside(out, body.path ?? "");
          if (!file) return send(res, 404, { error: "arquivo não encontrado" });
          spawn("open", ["-R", file], { detached: true, stdio: "ignore" }).unref();
          return send(res, 200, { ok: true });
        }

        if (parts[0] === "jobs") {
          if (req.method === "GET") return send(res, 200, jobs.map(publicJob));
          if (req.method === "POST" && parts[2] === "cancel") {
            const job = jobs.find((j) => j.jid === parts[1]);
            if (!job) return send(res, 404, { error: "não encontrado" });
            job.cancelled = true;
            if (job.status === "fila") job.status = "cancelado";
            job.child?.kill("SIGINT");
            return send(res, 200, publicJob(job));
          }
        }

        if (parts[0] === "kit" && parts[1] === "export" && req.method === "POST") {
          const job = enqueueKitExport(await readBody(req));
          if (!job) return send(res, 400, { error: "pedido inválido" });
          return send(res, 202, publicJob(job));
        }

        if (parts[0] === "render" && req.method === "POST") {
          const job = enqueue(await readBody(req));
          if (!job) return send(res, 400, { error: "pedido inválido" });
          return send(res, 202, publicJob(job));
        }

        send(res, 404, { error: "não encontrado" });
      });
    },
  };
}
