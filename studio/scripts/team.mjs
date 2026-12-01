import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const cli = fileURLToPath(new URL("../../tools/team.mjs", import.meta.url));
const ACTIONS = new Set(["buscar", "enviar", "telas"]);

let job = null;
let cached = null;

function exec(action, onLine) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [cli, action, "--machine"], { cwd: root, env: process.env });
    let result = null;
    let rest = "";
    const read = (chunk) => {
      rest += chunk.toString("utf8");
      const lines = rest.split(/\r?\n/);
      rest = lines.pop() ?? "";
      for (const line of lines) {
        if (line.startsWith("@@result ")) result = JSON.parse(line.slice(9));
        else if (line.trim()) onLine(line.replace(/\x1b\[[0-9;]*m/g, ""));
      }
    };
    child.stdout.on("data", read);
    child.stderr.on("data", read);
    child.on("close", () => resolve(result ?? { ok: false, message: "O processo parou sem resposta. Tente de novo." }));
  });
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export function teamApi() {
  return {
    name: "studio-team",
    configureServer(server) {
      server.middlewares.use("/api/team", async (req, res) => {
        const path = (req.url ?? "/").split("?")[0];
        if (req.method === "GET" && path === "/status") {
          if (job?.running) return send(res, 200, { busy: true });
          const fresh = cached && Date.now() - cached.at < 20000 && !(req.url ?? "").includes("force");
          if (!fresh) cached = { at: Date.now(), data: await exec("status", () => {}) };
          return send(res, 200, cached.data);
        }
        if (req.method === "GET" && path === "/job") return send(res, 200, job ?? { running: false });
        const action = path.slice(1);
        if (req.method === "POST" && ACTIONS.has(action)) {
          if (job?.running) return send(res, 409, { error: "Já tem uma tarefa rodando." });
          job = { action, running: true, log: [], startedAt: Date.now() };
          const current = job;
          cached = null;
          exec(action, (line) => {
            current.log.push(line);
            if (current.log.length > 400) current.log.splice(0, current.log.length - 400);
          }).then((result) => {
            current.running = false;
            current.result = result;
          });
          return send(res, 202, job);
        }
        send(res, 404, { error: "não encontrado" });
      });
    },
  };
}
