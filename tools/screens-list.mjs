import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readLock, root } from "./monorepo.mjs";

const AUDIENCES = { paciente: "Paciente", medico: "Médico", empresa: "Empresa" };
const args = process.argv.slice(2);
const json = args.includes("--json");
const filter = args.find((a) => !a.startsWith("--"));

const manifestFile = join(root, "screens/dist/manifest.json");
if (!existsSync(manifestFile)) throw new Error("screens/dist/manifest.json missing: run `pnpm run screens`");
const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
const journeys = JSON.parse(readFileSync(join(root, "screens/journeys.json"), "utf8"));

const audienceOf = (id) => {
  const entry = manifest[id];
  if (entry.audience) return entry.audience;
  if ((entry.route ?? "").startsWith("(doctor)")) return "medico";
  if ((entry.route ?? "").includes("painel-empresarial")) return "empresa";
  return "paciente";
};

const ids = Object.keys(manifest).filter((id) => !id.startsWith("kit-"));
const catalog = Object.keys(AUDIENCES).map((audience) => {
  const mine = ids.filter((id) => audienceOf(id) === audience);
  const planned = (journeys[audience] ?? []).map((j) => ({ label: j.label, flows: j.flows.filter((id) => mine.includes(id)) }));
  const known = new Set(planned.flatMap((j) => j.flows));
  const extra = new Map();
  for (const id of mine.filter((id) => !known.has(id))) {
    const label = manifest[id].journey ?? "Outras telas";
    extra.set(label, [...(extra.get(label) ?? []), id]);
  }
  const groups = [...planned, ...[...extra].map(([label, flows]) => ({ label, flows }))].filter((j) => j.flows.length);
  return {
    audience,
    label: AUDIENCES[audience],
    journeys: groups.map((j) => ({
      label: j.label,
      flows: j.flows.map((id) => ({
        id,
        title: manifest[id].title ?? id,
        device: manifest[id].device ?? "mobile",
        route: manifest[id].route,
        screens: manifest[id].states.map((state) => `${id}--${state}`),
      })),
    })),
  };
});

const shown = filter ? catalog.filter((c) => c.audience === filter || c.journeys.some((j) => j.flows.some((f) => f.id.includes(filter)))) : catalog;
if (json) {
  console.log(JSON.stringify(shown, null, 2));
} else {
  const lock = readLock();
  console.log(`screens from monorepo ${lock?.ref ?? "?"} ${lock?.sha?.slice(0, 9) ?? ""} (${lock?.date ?? "?"}). Use the value after → as "screen" in posts/*.json.\n`);
  for (const c of shown) {
    if (!c.journeys.length) {
      console.log(`# ${c.label}: no screens yet\n`);
      continue;
    }
    console.log(`# ${c.label}`);
    for (const j of c.journeys) {
      console.log(`  ${j.label}`);
      for (const f of j.flows) console.log(`    ${f.title}${f.device === "desktop" ? " [desktop]" : ""} → ${f.screens.join(", ")}`);
    }
    console.log("");
  }
}
