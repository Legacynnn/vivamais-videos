import journeyFile from "../../../screens/journeys.json";

const assetFiles = import.meta.glob("../../../assets/{posts,people}/**/*.{jpg,jpeg,png,webp,svg}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const shotFiles = import.meta.glob("../../../screens/dist/shots/*.png", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

import photoAudience from "../../../assets/posts/photo-audience.json";

export type Audience = "paciente" | "medico" | "empresa";
export type Device = "mobile" | "desktop";

type ManifestEntry = { title: string; states: string[]; route?: string; audience?: Audience; device?: Device; journey?: string; width?: number; height?: number };

const manifestFiles = import.meta.glob("../../../screens/dist/manifest.json", { eager: true, import: "default" }) as Record<string, Record<string, ManifestEntry>>;

const ASSETS = Object.fromEntries(Object.entries(assetFiles).map(([key, url]) => [key.replace("../../../", ""), url]));

export function assetUrl(path: string): string {
  return ASSETS[path] ?? (path.startsWith("assets/") || path.startsWith("presentations/") ? `/repo-${path}` : path);
}

export type LibraryItem = { value: string; label: string; src: string; group?: string };

function listAssets(prefix: string): LibraryItem[] {
  return Object.entries(ASSETS)
    .filter(([path]) => path.startsWith(prefix))
    .map(([path, src]) => ({ value: path, label: path.slice(prefix.length).replace(/\.\w+$/, ""), src }));
}

export const photos = [...listAssets("assets/posts/ui-photos/"), ...listAssets("assets/posts/photos/"), ...listAssets("assets/posts/paper/")].filter(
  (p) => !p.value.endsWith(".svg"),
);

export function photoChoices(src: string, choices?: string[]): LibraryItem[] {
  const pool = [...photos, ...people];
  if (choices?.length) return pool.filter((p) => choices.some((c) => p.value === c || (c.endsWith("/") && p.value.startsWith(c))));
  const folder = src.slice(0, src.lastIndexOf("/") + 1);
  const same = pool.filter((p) => p.value.startsWith(folder));
  return same.length > 1 ? same : pool;
}
export const people = listAssets("assets/people/");
export const highlightIcons = listAssets("assets/posts/highlights/");

const manifest = Object.values(manifestFiles)[0] ?? {};

export const AUDIENCES: { id: Audience; label: string }[] = [
  { id: "paciente", label: "Paciente" },
  { id: "medico", label: "Médico" },
  { id: "empresa", label: "Empresa" },
];

const PHOTO_AUDIENCE = photoAudience as Partial<Record<Audience, string[]>>;

export function photoFits(path: string, audience: Audience): boolean {
  return audience === "paciente" || (PHOTO_AUDIENCE[audience] ?? []).some((prefix) => path.startsWith(prefix));
}

export function audienceOf(id: string): Audience {
  const entry = manifest[id];
  if (entry?.audience) return entry.audience;
  const route = entry?.route ?? "";
  if (route.startsWith("(doctor)")) return "medico";
  if (route.includes("painel-empresarial")) return "empresa";
  return "paciente";
}

export function deviceOf(id: string): Device {
  return manifest[id]?.device ?? "mobile";
}

export const allScreens: LibraryItem[] = Object.entries(shotFiles)
  .map(([key, src]) => {
    const value = key.split("/").pop()!.replace(/\.png$/, "");
    const [id, state] = value.split("--");
    const title = manifest[id]?.title ?? id;
    return { value, label: `${title} · ${state}`, src, group: id };
  })
  .filter((s) => !s.value.startsWith("kit-") && (!Object.keys(manifest).length || manifest[s.group!]))
  .sort((a, b) => a.label.localeCompare(b.label));

export const screens: LibraryItem[] = allScreens.filter((s) => deviceOf(s.group!) === "mobile");
export const desktopScreens: LibraryItem[] = allScreens.filter((s) => deviceOf(s.group!) === "desktop");

export function screenUrl(value: string): string | undefined {
  return allScreens.find((s) => s.value === value)?.src;
}

export function isDesktopScreen(value: string): boolean {
  return deviceOf(value.split("--")[0]) === "desktop";
}

export function screenSize(value: string): { width: number; height: number } {
  const entry = manifest[value.split("--")[0]];
  return entry?.width && entry?.height ? { width: entry.width, height: entry.height } : deviceOf(value.split("--")[0]) === "desktop" ? { width: 1440, height: 900 } : { width: 402, height: 874 };
}

export const screenGroups: LibraryItem[] = Object.values(
  Object.fromEntries(allScreens.map((s) => [s.group!, { value: s.group!, label: manifest[s.group!]?.title ?? s.group!, src: s.src }])),
).sort((a, b) => a.label.localeCompare(b.label));

export function screenState(value: string): string {
  return value.split("--")[1] ?? value;
}

const JOURNEYS = journeyFile as Record<Audience, { label: string; flows: string[] }[]>;

const STATE_WORDS: Record<string, string> = {
  default: "Padrão",
  empty: "Vazio",
  loading: "Carregando",
  filled: "Preenchido",
  video: "Vídeo",
  chat: "Chat",
  answer: "Resposta",
  summary: "Resumo",
  cardio: "Cardio",
  symptom: "Sintoma",
  since: "Desde quando",
  pain: "Dor",
  health: "Saúde",
  sent: "Enviada",
  done: "Concluída",
  typing: "Digitando",
  full: "Completa",
  day: "Dia",
  tarde: "tarde",
  slot: "Horário",
  preco: "Preço",
  open: "Aberto",
  picked: "Escolhido",
  company: "Empresa",
  where: "Onde",
  blank: "vazio",
  credit: "Crédito",
  reading: "Lendo",
  calling: "Chamando",
  position: "Posição",
  preparing: "Preparando",
  ready: "Pronto",
  transcript: "Transcrição",
  documents: "Documentos",
  clinica: "Clínica",
  filtered: "filtrado",
  set: "Aplicado",
  especialistas: "Especialistas",
  button: "Botão",
  picker: "Seletor",
  photo: "Foto",
  pdf: "PDF",
  rafael: "Rafael",
  in: "Em",
  call: "chamada",
};

export function stateLabel(state: string): string {
  const m = /^m(\d+)$/.exec(state);
  if (m) return `Mensagem ${m[1]}`;
  if (state === "in-call") return "Em chamada";
  return state
    .split("-")
    .map((w, i) => (STATE_WORDS[w] ? (i === 0 ? STATE_WORDS[w] : STATE_WORDS[w].toLowerCase()) : /^\d+$/.test(w) ? `${w}º` : w))
    .join(" · ")
    .replace(/^Posição · (\d+º)$/, "Posição $1");
}

export type ScreenFlow = { id: string; title: string; audience: Audience; device: Device; states: LibraryItem[] };
export type ScreenJourney = { label: string; audience: Audience; flows: ScreenFlow[] };

const flowOf = (id: string): ScreenFlow => {
  const order = manifest[id]?.states ?? [];
  const states = allScreens.filter((s) => s.group === id).sort((a, b) => order.indexOf(screenState(a.value)) - order.indexOf(screenState(b.value)));
  return { id, title: manifest[id]?.title ?? id, audience: audienceOf(id), device: deviceOf(id), states };
};

export const screenJourneys: ScreenJourney[] = AUDIENCES.flatMap(({ id: audience }) => {
  const ids = screenGroups.map((g) => g.value).filter((id) => audienceOf(id) === audience);
  const planned = JOURNEYS[audience];
  const known = new Set(planned.flatMap((j) => j.flows));
  const byMeta = new Map<string, string[]>();
  for (const id of ids.filter((id) => !known.has(id))) {
    const label = manifest[id]?.journey ?? "Outras telas";
    byMeta.set(label, [...(byMeta.get(label) ?? []), id]);
  }
  const rest = [...byMeta].sort(([a], [b]) => (a === "Outras telas" ? 1 : b === "Outras telas" ? -1 : 0)).map(([label, flows]) => ({ label, flows }));
  return [...planned, ...rest]
    .map((j) => ({ label: j.label, audience, flows: j.flows.filter((id) => ids.includes(id)).map(flowOf).filter((f) => f.states.length) }))
    .filter((j) => j.flows.length);
});

export function screenFlow(value: string): ScreenFlow | undefined {
  const id = value.split("--")[0];
  return screenJourneys.flatMap((j) => j.flows).find((f) => f.id === id);
}

export function journeyOf(flowId: string): string | undefined {
  return screenJourneys.find((j) => j.flows.some((f) => f.id === flowId))?.label;
}

export function audienceLabel(audience: Audience): string {
  return AUDIENCES.find((a) => a.id === audience)?.label ?? audience;
}
