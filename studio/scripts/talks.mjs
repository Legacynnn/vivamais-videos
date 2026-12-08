import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { writeTalkIndex } from "../../tools/talk-index.mjs";
import { watchJsonDir } from "./live.mjs";

const root = fileURLToPath(new URL("../..", import.meta.url));
const talksDir = join(root, "remotion/talks");
const shotsDir = join(root, "remotion/public/shots");

const SAFE = /^[\w.-]+$/;
const FORMATS = new Set(["9:16", "16:9"]);
const LAYOUTS = new Set(["full", "split", "app", "pip"]);
const GROUNDS = new Set(["tile", "white", "mesh"]);

const written = new Map();

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(typeof body === "string" ? body : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : null);
      } catch {
        resolve(null);
      }
    });
  });
}

const docFile = (id) => join(talksDir, `${id}.json`);

function invalid(doc, id) {
  if (!doc || typeof doc !== "object") return "corpo inválido";
  if (doc.id !== id) return "id do documento não confere";
  if (typeof doc.title !== "string" || !Number.isFinite(doc.fps) || !Array.isArray(doc.sources) || !Array.isArray(doc.cuts)) return "faltam campos (title, fps, sources, cuts)";
  const sources = new Set(doc.sources.map((s) => s?.id));
  const cutIds = new Set();
  for (const cut of doc.cuts) {
    if (!cut || !SAFE.test(cut.id ?? "") || cutIds.has(cut.id)) return `corte com id inválido: ${cut?.id}`;
    cutIds.add(cut.id);
    if (!FORMATS.has(cut.format)) return `formato inválido no corte ${cut.id}`;
    if (cut.ground !== undefined && !GROUNDS.has(cut.ground)) return `fundo inválido no corte ${cut.id}`;
    if (!Array.isArray(cut.clips)) return `corte ${cut.id} sem trechos`;
    const clipIds = new Set();
    for (const c of cut.clips) {
      if (!c || typeof c.id !== "string" || clipIds.has(c.id)) return `trecho com id inválido no corte ${cut.id}`;
      clipIds.add(c.id);
      if (!sources.has(c.src)) return `trecho ${c.id}: take ${c.src} não existe`;
      if (!Number.isFinite(c.in) || !Number.isFinite(c.out) || c.out <= c.in || c.in < 0) return `trecho ${c.id}: in/out inválidos`;
      if (!LAYOUTS.has(c.layout)) return `trecho ${c.id}: layout inválido`;
    }
  }
  return null;
}

function cutIdsOf(text) {
  try {
    return (JSON.parse(text).cuts ?? []).map((c) => c.id).join("|");
  } catch {
    return "";
  }
}

function writeAtomic(file, text) {
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, file);
}

function sidecar(id, kind, src) {
  if (!SAFE.test(src ?? "")) return null;
  const file = normalize(join(talksDir, id, `${src}.${kind}.json`));
  return file.startsWith(talksDir) && existsSync(file) ? file : null;
}

export function talksApi() {
  return {
    name: "studio-talks",
    hotUpdate({ file, read }) {
      if (!file.startsWith(talksDir) || !file.endsWith(".json")) return;
      const id = file.slice(talksDir.length + 1, -5);
      if (!written.has(id)) return;
      return Promise.resolve(read()).then((text) => (text === written.get(id) ? [] : undefined));
    },
    configureServer(server) {
      watchJsonDir(server, talksDir, "studio:talk", (id, text) => {
        if (!SAFE.test(id) || text === null || written.get(id) === text) return undefined;
        written.delete(id);
        return { id, doc: JSON.parse(text) };
      });

      server.middlewares.use("/api/talk-shots", (req, res) => {
        const shots = existsSync(shotsDir) ? readdirSync(shotsDir).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)).sort() : [];
        send(res, 200, shots);
      });

      server.middlewares.use("/api/talks", async (req, res) => {
        const url = new URL(req.url ?? "/", "http://x");
        const [id, kind, src] = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
        if (!SAFE.test(id ?? "")) return send(res, 400, { error: "id inválido" });
        const file = docFile(id);

        if (!kind) {
          if (req.method === "GET") {
            if (!existsSync(file)) return send(res, 404, { error: "documento não encontrado" });
            return send(res, 200, readFileSync(file, "utf8"));
          }
          if (req.method === "PUT") {
            if (!existsSync(file)) return send(res, 404, { error: "documento não encontrado" });
            const doc = await readBody(req);
            const problem = invalid(doc, id);
            if (problem) return send(res, 400, { error: problem });
            const before = readFileSync(file, "utf8");
            const text = `${JSON.stringify(doc, null, 2)}\n`;
            if (text !== before) {
              written.set(id, text);
              writeAtomic(file, text);
              if (cutIdsOf(before) !== cutIdsOf(text)) writeTalkIndex();
            }
            return send(res, 200, { ok: true });
          }
        }

        if ((kind === "words" || kind === "peaks") && req.method === "GET") {
          const f = sidecar(id, kind, src);
          if (!f) return send(res, 404, { error: "arquivo não encontrado" });
          return send(res, 200, readFileSync(f, "utf8"));
        }

        send(res, 404, { error: "não encontrado" });
      });
    },
  };
}
