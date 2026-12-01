import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { vtt } from "../src/jornada/kit/timeline.ts";

const out = join(dirname(fileURLToPath(import.meta.url)), "../out/jornada");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "jornada.vtt"), vtt());
console.log(join(out, "jornada.vtt"));
