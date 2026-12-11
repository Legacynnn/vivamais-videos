import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../../brand/elements", import.meta.url));
const SAFE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;

function file(id) {
  if (!SAFE_ID.test(id)) throw new Error(`id inválido: ${id}`);
  return join(dir, `${id}.json`);
}

function list() {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => {
      try {
        return [JSON.parse(readFileSync(join(dir, f), "utf8"))];
      } catch {
        return [];
      }
    })
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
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

const size = (v, a, b) => v && typeof v === "object" && Number.isFinite(v[a]) && Number.isFinite(v[b]) && v[a] > 0 && v[b] > 0;

function clean(item, id) {
  if (item.id !== id) throw new Error("id não confere");
  const name = String(item.name ?? "").trim().slice(0, 80);
  if (!name) throw new Error("nome vazio");
  if (!size(item.base, "width", "height")) throw new Error("base inválida");
  if (!size(item.size, "w", "h")) throw new Error("tamanho inválido");
  if (!Array.isArray(item.layers) || !item.layers.length || item.layers.some((l) => !l || typeof l.id !== "string" || typeof l.type !== "string")) throw new Error("camadas inválidas");
  const group = String(item.group ?? "").trim().slice(0, 40);
  return {
    id,
    name,
    ...(group ? { group } : {}),
    base: { width: item.base.width, height: item.base.height },
    size: { w: Math.round(item.size.w), h: Math.round(item.size.h) },
    preview: item.preview === "light" ? "light" : "dark",
    layers: item.layers,
    createdAt: String(item.createdAt || new Date().toISOString()),
  };
}

export function elementsApi() {
  return {
    name: "studio-elements-api",
    configureServer(server) {
      server.middlewares.use("/api/elements", async (req, res) => {
        const send = (status, body) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        try {
          const [id, extra] = (req.url ?? "/").split("?")[0].split("/").filter(Boolean);
          if (extra) return send(404, { error: "rota desconhecida" });
          if (!id && req.method === "GET") return send(200, list());
          if (id && req.method === "PUT") {
            const item = clean(await readBody(req), id);
            mkdirSync(dir, { recursive: true });
            writeFileSync(file(id), `${JSON.stringify(item, null, 2)}\n`);
            return send(200, item);
          }
          if (id && req.method === "DELETE") {
            rmSync(file(id), { force: true });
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
