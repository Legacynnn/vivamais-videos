import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { config, readLock, root } from "./monorepo.mjs";

const git = (args, timeout = 4000) => {
  const r = spawnSync("git", args, { cwd: root, encoding: "utf8", timeout });
  return r.status === 0 ? r.stdout.trim() : null;
};

const lock = readLock();
const manifestFile = join(root, "screens/dist/manifest.json");
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : null;
const lines = [];

if (manifest) {
  const stale = Object.entries(manifest).filter(([, m]) => m.stale).map(([id]) => id);
  lines.push(
    `App screens: ${Object.keys(manifest).length} in screens/dist, built from ${config.ref} ${lock?.sha.slice(0, 9)} (${lock?.date}) by CI (.github/workflows/screens.yml). Pick with \`pnpm run screens:list [paciente|medico|empresa]\`.` +
      (stale.length ? ` Failed last build, kept old shots: ${stale.join(", ")}.` : "")
  );
} else lines.push("App screens missing from screens/dist: run `pnpm run equipe buscar`.");

const upstream = git(["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]);
if (upstream) {
  git(["fetch", "--quiet", upstream.split("/")[0]], 6000);
  const behind = Number(git(["rev-list", "--count", `HEAD..${upstream}`]) ?? 0);
  if (behind) lines.push(`Repo is ${behind} commit(s) behind ${upstream} (screens/brand may be newer there): run \`pnpm run equipe buscar\` before using screens or brand colours.`);
}

const local = existsSync(join(root, ".monorepo/.git")) ? git(["-C", ".monorepo", "rev-parse", "HEAD"]) : null;
if (!local) lines.push("No .monorepo checkout: app source/docs (CONTEXT.md, apps/mobile/DESIGN.md) unavailable; `pnpm run setup:monorepo` fetches it (needs GitLab access).");
else if (lock && local !== lock.sha) lines.push(`.monorepo is at ${local.slice(0, 9)}, lock says ${lock.sha.slice(0, 9)}: run \`pnpm run setup:monorepo\`.`);
else lines.push("App source and docs: .monorepo (CONTEXT.md, apps/mobile/DESIGN.md, PRODUCT.md) match the screens.");

const telas = spawnSync(process.execPath, [join(root, "tools/video-telas.mjs"), "--json"], { cwd: root, encoding: "utf8", timeout: 4000 });
if (telas.status === 0) {
  const bad = JSON.parse(telas.stdout).filter((r) => r.state !== "ok");
  if (bad.length) lines.push(`Remotion stills: ${bad.length} not in step with screens/dist (${[...new Set(bad.map((r) => r.state))].join(", ")}): run \`pnpm run video:telas atualizar\` before building or editing a video.`);
}

console.log(lines.join("\n"));
