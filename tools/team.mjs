import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { config, readLock, root } from "./monorepo.mjs";

const env = { ...process.env, PATH: [dirname(process.execPath), "/usr/local/bin", "/opt/homebrew/bin", process.env.PATH].join(":") };
const machine = process.argv.includes("--machine");
const say = (line) => console.log(line);

class Friendly extends Error {}

function run(cmd, args, { cwd = root, timeout, quiet } = {}) {
  const out = spawnSync(cmd, args, { cwd, env, encoding: "utf8", timeout, maxBuffer: 64 * 1024 * 1024, stdio: quiet ? "pipe" : ["ignore", "pipe", "pipe"] });
  if (!quiet) {
    if (out.stdout) process.stdout.write(out.stdout);
    if (out.stderr) process.stdout.write(out.stderr);
  }
  return { ok: out.status === 0, out: (out.stdout ?? "").trim(), raw: out.stdout ?? "", err: (out.stderr ?? "").trim() };
}

const git = (...args) => run("git", args, { quiet: true });
const must = (...args) => {
  const r = git(...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")}: ${r.err || r.out}`);
  return r.out;
};

function upstream() {
  const r = git("rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}");
  if (r.ok) return { remote: r.out.split("/")[0], ref: r.out };
  const branch = must("rev-parse", "--abbrev-ref", "HEAD");
  return { remote: "origin", ref: `origin/${branch}`, missing: true };
}

function changedFiles() {
  const r = git("status", "--porcelain=v1", "-z", "--untracked-files=all");
  if (!r.ok) throw new Error(r.err);
  const raw = r.raw;
  const files = [];
  const parts = raw.split("\0").filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    const code = parts[i].slice(0, 2);
    files.push({ code, path: parts[i].slice(3) });
    if (code[0] === "R" || code[0] === "C") i++;
  }
  return files;
}

function postName(path) {
  try {
    return JSON.parse(readFileSync(join(root, path), "utf8")).name ?? basename(path, ".json");
  } catch {
    return basename(path, ".json");
  }
}

export function describe(paths) {
  const posts = new Set();
  const groups = new Map();
  const add = (label) => groups.set(label, (groups.get(label) ?? 0) + 1);
  for (const path of paths) {
    if (/^posts\/[^/]+\.json$/.test(path)) posts.add(postName(path));
    else if (path.startsWith("videos/")) add(`vídeo ${path.split("/")[2] ?? path.split("/")[1]}`);
    else if (path.startsWith("presentations/")) add("apresentações");
    else if (path.startsWith("assets/") || path.startsWith("references/")) add("imagens e referências");
    else if (path.startsWith("brand/")) add("marca");
    else if (path === "monorepo.lock" || path.startsWith("screens/")) add("telas do app");
    else add("outros arquivos");
  }
  const items = [...posts].map((name) => `peça “${name}”`);
  for (const [label, n] of groups) items.push(n > 1 && label !== "apresentações" && label !== "telas do app" ? `${label} (${n})` : label);
  return items;
}

function identity() {
  const name = git("config", "user.name").out;
  const email = git("config", "user.email").out;
  if (!name || !email) throw new Friendly("O git não sabe quem é você. Peça ao dev para rodar: git config --global user.name \"Seu Nome\" e user.email.");
  return name.split(" ")[0];
}

function commitAll(reason) {
  const files = changedFiles();
  if (!files.length) return false;
  const who = identity();
  const what = describe(files.map((f) => f.path));
  must("add", "-A");
  const summary = what.slice(0, 4).join(", ") + (what.length > 4 ? ` e mais ${what.length - 4}` : "");
  must("commit", "-q", "-m", `studio(${who}): ${summary}`, "-m", reason);
  say(`Salvei suas mudanças: ${summary}.`);
  return true;
}

function freeName(path) {
  const dir = dirname(path);
  const ext = extname(path);
  const stem = basename(path, ext);
  for (let n = 1; ; n++) {
    const candidate = join(dir, `${stem}-minha-versao${n > 1 ? `-${n}` : ""}${ext}`);
    if (!existsSync(join(root, candidate))) return candidate;
  }
}

function stage(n, path) {
  const r = spawnSync("git", ["show", `:${n}:${path}`], { cwd: root, env, maxBuffer: 256 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
}

const generated = (path) =>
  ["monorepo.lock", "screens/screens.lock.json", "pnpm-lock.yaml", "brand/tokens.css", "brand/app-ui.css"].includes(path) || path.startsWith("screens/dist/");

function resolveConflicts() {
  const conflicted = must("diff", "--name-only", "--diff-filter=U").split("\n").filter(Boolean);
  const kept = [];
  let pin = false;
  for (const path of conflicted) {
    const mine = stage(2, path);
    const theirs = stage(3, path);
    if (generated(path)) {
      must("checkout", "--theirs", "--", path);
      pin = true;
    } else if (/^posts\/[^/]+\.json$/.test(path) && mine && theirs) {
      writeFileSync(join(root, path), theirs);
      const copy = freeName(path);
      const doc = JSON.parse(mine.toString("utf8"));
      doc.id = basename(copy, ".json");
      doc.name = `${doc.name ?? doc.id} (minha versão)`;
      writeFileSync(join(root, copy), `${JSON.stringify(doc, null, 2)}\n`);
      must("add", "--", copy);
      kept.push(doc.name);
    } else if ((path.startsWith("assets/") || path.startsWith("references/") || path.startsWith("posts/")) && mine && theirs) {
      writeFileSync(join(root, path), theirs);
      const copy = freeName(path);
      writeFileSync(join(root, copy), mine);
      must("add", "--", copy);
      kept.push(copy);
    } else if (mine && !theirs) {
      must("add", "--", path);
    } else if (theirs && !mine) {
      must("checkout", "--theirs", "--", path);
    } else {
      git("merge", "--abort");
      throw new Friendly(`Você e a outra pessoa mexeram no mesmo arquivo técnico (${path}). Nada foi perdido: suas mudanças continuam salvas aqui. Chame o dev para juntar.`);
    }
    must("add", "--", path);
  }
  must("commit", "-q", "--no-edit");
  return { kept, pin };
}

function pnpm(args, label) {
  say(`${label}…`);
  const r = spawnSync("pnpm", args, { cwd: root, env, stdio: "inherit" });
  return r.status === 0;
}

function afterPull(before, after, forcePin) {
  if (before === after && !forcePin) return [];
  const touched = before === after ? [] : must("diff", "--name-only", before, after).split("\n").filter(Boolean);
  const notes = [];
  if (touched.some((p) => p === "pnpm-lock.yaml" || p.endsWith("package.json"))) {
    if (!pnpm(["install"], "Instalando o que mudou nas dependências")) notes.push("A instalação de dependências falhou; chame o dev.");
    else notes.push("Dependências atualizadas: feche e abra o Studio de novo se algo parecer estranho.");
  }
  if (forcePin || touched.some((p) => p === "monorepo.lock" || p === "monorepo.json")) {
    if (!pnpm(["run", "setup:monorepo"], "Atualizando o código do app usado pelo Studio")) notes.push("Não consegui baixar o código do app (UI web e Tokens podem ficar desatualizados); as telas já vieram prontas.");
  } else if (touched.some((p) => p.startsWith("brand/"))) {
    pnpm(["run", "sync:brand"], "Atualizando a marca");
  }
  if (touched.some((p) => /^(brand|assets|videos|presentations|screens)\//.test(p) || p === "monorepo.lock")) pnpm(["run", "sync"], "Copiando marca e telas para vídeos e decks");
  return notes;
}

function pull() {
  const up = upstream();
  if (up.missing) return { pulled: 0, kept: [], notes: [] };
  say("Buscando novidades…");
  const fetched = git("fetch", "--quiet", up.remote);
  if (!fetched.ok) throw new Friendly("Não consegui falar com o servidor. Confira a internet e tente de novo.");
  const before = must("rev-parse", "HEAD");
  const incoming = Number(must("rev-list", "--count", `HEAD..${up.ref}`));
  if (!incoming) return { pulled: 0, kept: [], notes: [] };
  commitAll("Salvo automaticamente antes de buscar novidades.");
  const merge = git("merge", "--no-edit", "-q", up.ref);
  let kept = [];
  let pin = false;
  if (!merge.ok) {
    if (!must("diff", "--name-only", "--diff-filter=U")) throw new Error(merge.err || merge.out);
    ({ kept, pin } = resolveConflicts());
  }
  const after = must("rev-parse", "HEAD");
  const notes = afterPull(before, after, pin);
  say(`Peguei ${incoming} ${incoming === 1 ? "atualização" : "atualizações"}.`);
  return { pulled: incoming, kept, notes };
}

function push() {
  const up = upstream();
  for (let attempt = 0; attempt < 2; attempt++) {
    say("Enviando…");
    const r = up.missing ? git("push", "-u", up.remote, "HEAD") : git("push", "--quiet", up.remote, `HEAD:${up.ref.slice(up.remote.length + 1)}`);
    if (r.ok) return;
    if (attempt === 0 && /rejected|fetch first|non-fast-forward/i.test(r.err)) {
      pull();
      continue;
    }
    if (/auth|denied|permission|403|401/i.test(r.err)) throw new Friendly("O servidor não aceitou seu login. Peça ao dev para rodar glab auth login nesta máquina.");
    throw new Friendly(`Não consegui enviar: ${r.err.split("\n").pop()}`);
  }
}

function monorepoState() {
  const lock = readLock();
  const local = existsSync(join(root, ".monorepo/.git")) ? run("git", ["-C", join(root, ".monorepo"), "rev-parse", "HEAD"], { quiet: true }).out : null;
  const remote = run("git", ["ls-remote", config.url, `refs/heads/${config.ref}`], { quiet: true, timeout: 20000 });
  const head = remote.ok ? remote.out.split(/\s+/)[0] : null;
  return {
    ref: config.ref,
    date: lock?.date ?? null,
    sha: lock?.sha ?? null,
    local: existsSync(join(root, "screens/dist/manifest.json")),
    fetched: Boolean(lock && local === lock.sha),
    latest: head ? head === lock?.sha : null,
  };
}

export function status() {
  const up = upstream();
  const online = up.missing ? true : git("fetch", "--quiet", up.remote).ok;
  const files = changedFiles();
  const counts = up.missing ? ["0", "0"] : must("rev-list", "--left-right", "--count", `HEAD...${up.ref}`).split(/\s+/);
  const ahead = Number(counts[0]);
  const behind = Number(counts[1]);
  const unsent = ahead ? must("diff", "--name-only", `${up.ref}...HEAD`).split("\n").filter(Boolean) : [];
  const incoming = behind ? must("log", "--format=%an: %s", `HEAD..${up.ref}`).split("\n").filter(Boolean).slice(0, 8) : [];
  return {
    online,
    branch: must("rev-parse", "--abbrev-ref", "HEAD"),
    mine: describe([...new Set([...files.map((f) => f.path), ...unsent])]),
    behind,
    incoming,
    monorepo: monorepoState(),
  };
}

function screens() {
  const got = pull();
  const notes = [...got.notes];
  const state = monorepoState();
  if (!state.fetched && !pnpm(["run", "setup:monorepo"], "Atualizando o código do app usado pelo Studio")) {
    notes.push("Não consegui baixar o código do app (UI web e Tokens podem ficar desatualizados); as telas funcionam.");
  }
  if (state.latest !== false) return { ...got, notes: [...notes, "As telas do app já estão em dia."] };
  const asked = run("gh", ["workflow", "run", "screens.yml", "-f", "force=false"], { quiet: true, timeout: 20000 }).ok;
  notes.push(
    asked
      ? "O app tem versão nova. Pedi para o GitHub gerar as telas; em uns 10 minutos clique em Buscar para recebê-las."
      : "O app tem versão nova. O GitHub gera as telas sozinho a cada hora; clique em Buscar mais tarde."
  );
  return { ...got, notes };
}

const actions = {
  status: () => status(),
  buscar: () => pull(),
  enviar: () => {
    commitAll("Enviado pelo Studio.");
    const got = pull();
    push();
    say("Pronto, a equipe já recebe suas mudanças.");
    return { ...got, sent: true };
  },
  telas: () => screens(),
};

const isMain = process.argv[1] && basename(process.argv[1]) === "team.mjs";
if (isMain) {
  const action = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "status";
  if (!actions[action]) {
    console.error("uso: pnpm run equipe [status|buscar|enviar|telas]");
    process.exit(2);
  }
  try {
    const result = actions[action]();
    if (machine) console.log(`@@result ${JSON.stringify({ ok: true, ...result })}`);
    else if (action === "status") {
      say(result.mine.length ? `Suas mudanças ainda não enviadas: ${result.mine.join(", ")}` : "Tudo seu já foi enviado.");
      say(result.behind ? `${result.behind} novidade(s) da equipe:\n  ${result.incoming.join("\n  ")}` : "Nenhuma novidade da equipe.");
      say(`Telas do app (${result.monorepo.ref} ${result.monorepo.date}): ${!result.monorepo.local ? "faltando, clique em Buscar" : result.monorepo.latest === false ? "o app tem versão mais nova; o GitHub gera em até 1h" : "em dia"}`);
    } else for (const note of [...(result.notes ?? []), ...(result.kept ?? []).map((k) => `Guardei sua versão também: ${k}`)]) say(note);
  } catch (error) {
    const message = error instanceof Friendly ? error.message : `Algo deu errado: ${String(error.message ?? error).split("\n")[0]}`;
    if (machine) console.log(`@@result ${JSON.stringify({ ok: false, message })}`);
    else console.error(message);
    process.exit(1);
  }
}
