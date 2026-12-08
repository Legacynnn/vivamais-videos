import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function writeTalkIndex() {
  const dir = join(root, "remotion/talks");
  const docs = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : [];
  const lines = ["import type { TalkBundle } from './bundle';"];
  const items = [];
  docs.forEach((file, i) => {
    const doc = JSON.parse(readFileSync(join(dir, file), "utf8"));
    lines.push(`import d${i} from '../../talks/${file}';`);
    const words = doc.sources
      .filter((s) => existsSync(join(dir, doc.id, `${s.id}.words.json`)))
      .map((s, j) => {
        lines.push(`import d${i}w${j} from '../../talks/${doc.id}/${s.id}.words.json';`);
        return `'${s.id}': d${i}w${j}`;
      });
    items.push(`  { doc: d${i}, words: { ${words.join(", ")} } }`);
  });
  lines.push("", `export const TALKS = [\n${items.join(",\n")}\n] as unknown as TalkBundle[];`, "");
  writeFileSync(join(root, "remotion/src/talk/docs.gen.ts"), lines.join("\n"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeTalkIndex();
