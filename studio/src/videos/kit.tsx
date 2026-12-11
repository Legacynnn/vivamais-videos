import * as React from "react";
import { MagnifyingGlass, Stack } from "@phosphor-icons/react";
import { PanelSurface } from "@/ui";
import { cn } from "@/ui/lib/utils";
import { clipsApi, previewsApi, useClips, useJobs, usePreviews, type Audience, type Clip } from "./api";
import { AUDIENCE_LABEL, NO_GROUP, chip, groupOrder } from "./clips";
import { Detail } from "./kit-detail";
import { ClipCard, EntryCard, type Item, type PreviewState } from "./kit-tile";
import { Btn, Seg, faint, field, hairline, muted } from "./panels";
import { useNavBottom } from "./page";
import { isFromFrame, type CatalogEntry } from "./protocol";

const CATEGORIES = ["Clipes", "Cenas", "Mockups", "Aberturas", "Transições", "Textos", "Componentes", "Telas", "Movimento", "Efeitos", "Encerramentos", "Estilo", "Exemplos"];
const PREFIX = "Kit · ";
const GRID = { gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" };

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function readRoute() {
  const [, cat, id] = window.location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
  return { cat: cat ? decodeURIComponent(cat) : "", id: id ? decodeURIComponent(id) : "" };
}

const go = (cat: string, id?: string) => {
  window.location.hash = `/kit/${slug(cat)}${id ? `/${encodeURIComponent(id)}` : ""}`;
};

function useCatalog() {
  const [catalog, setCatalog] = React.useState<CatalogEntry[]>([]);
  const probe = React.useRef<HTMLIFrameElement>(null);
  React.useEffect(() => {
    const on = (event: MessageEvent) => {
      if (event.source === probe.current?.contentWindow && isFromFrame(event.data) && event.data.type === "v:catalog") setCatalog(event.data.entries);
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);
  return { catalog, probe };
}

const haystack = (item: Item) =>
  item.kind === "entry"
    ? [item.entry.title, item.entry.id, item.entry.description ?? "", ...(item.entry.tags ?? [])]
    : [item.clip.title, item.clip.group ?? "", item.clip.entry, item.clip.notes ?? "", ...item.clip.tags];

const tagsOf = (item: Item) => (item.kind === "entry" ? (item.entry.tags ?? []) : item.clip.tags);

export function KitPage() {
  const { catalog, probe } = useCatalog();
  const { clips, reload: reloadClips } = useClips();
  const { previews, reload: reloadPreviews } = usePreviews();
  const { jobs, reload: reloadJobs } = useJobs(reloadPreviews);
  const navBottom = useNavBottom();
  const [route, setRoute] = React.useState(readRoute);
  const [query, setQuery] = React.useState("");
  const [audience, setAudience] = React.useState<Audience | "">("");
  const [tags, setTags] = React.useState<string[]>([]);
  const [moreTags, setMoreTags] = React.useState(false);

  React.useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  const entries = React.useMemo(() => new Map(catalog.map((e) => [e.id, e])), [catalog]);
  const byCategory = React.useMemo(() => {
    const map = new Map<string, CatalogEntry[]>();
    catalog.filter((e) => e.folder.startsWith(PREFIX)).forEach((e) => {
      const c = e.folder.slice(PREFIX.length);
      map.set(c, [...(map.get(c) ?? []), e]);
    });
    return map;
  }, [catalog]);
  const categories = React.useMemo(() => [...CATEGORIES, ...[...byCategory.keys()].filter((c) => !CATEGORIES.includes(c))], [byCategory]);
  const category = categories.find((c) => slug(c) === route.cat) ?? categories[0];
  const isClips = category === "Clipes";

  const all = React.useMemo<Item[]>(
    () =>
      isClips
        ? clips.map((clip) => ({ kind: "clip", key: clip.id, clip, entry: entries.get(clip.entry) }))
        : (byCategory.get(category) ?? []).map((entry) => ({ kind: "entry", key: entry.id, entry })),
    [isClips, clips, entries, byCategory, category],
  );

  const busyIds = React.useMemo(() => new Set(jobs.filter((j) => (j.status === "fila" || j.status === "rodando") && j.spec.preview).map((j) => j.spec.preview!.id)), [jobs]);
  const previewState = React.useCallback((id: string): PreviewState => ({ mtime: previews[id]?.mtime ?? null, busy: busyIds.has(id) }), [previews, busyIds]);
  const missing = React.useMemo(() => [...byCategory.values()].flat().filter((e) => !previews[e.id] && !busyIds.has(e.id)).map((e) => e.id), [byCategory, previews, busyIds]);
  const pendingClips = clips.filter((c) => c.stale && !c.rendering).length;

  const scoped = isClips && audience ? all.filter((i) => i.kind === "clip" && i.clip.audience === audience) : all;
  const rankedTags = React.useMemo(() => {
    const count = new Map<string, number>();
    scoped.forEach((i) => tagsOf(i).forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR")).map(([t]) => t);
  }, [scoped]);
  const shownTags = moreTags ? rankedTags : [...new Set([...rankedTags.slice(0, 12), ...tags])];

  const visible = scoped.filter((i) => {
    if (tags.some((t) => !tagsOf(i).includes(t))) return false;
    const q = query.trim().toLowerCase();
    return !q || haystack(i).some((s) => s.toLowerCase().includes(q));
  });
  const groups = React.useMemo(() => {
    if (!isClips) return [["", visible] as [string, Item[]]];
    const map = new Map<string, Item[]>();
    visible.forEach((i) => {
      const g = (i.kind === "clip" && i.clip.group) || NO_GROUP;
      map.set(g, [...(map.get(g) ?? []), i]);
    });
    return [...map.entries()].sort(([a], [b]) => groupOrder(a, b));
  }, [visible, isClips]);
  const ordered = groups.flatMap(([, list]) => list);

  const current = route.id ? all.find((i) => i.key === route.id) : undefined;
  const navList = current && ordered.some((i) => i.key === current.key) ? ordered : all;

  const regen = (ids: string[]) => previewsApi.render(ids).then(reloadJobs).catch(() => {});
  const count = (c: string) => (c === "Clipes" ? clips.length : (byCategory.get(c)?.length ?? 0));

  const resetFilters = (c: string) => {
    setTags([]);
    setQuery("");
    setAudience("");
    go(c);
  };

  return (
    <div className="absolute inset-0 bg-[color:var(--background)]">
      <iframe ref={probe} title="catálogo" src="/video.html" className="hidden" />
      <div className="pointer-events-auto absolute bottom-2.5 left-2.5 flex w-[220px] flex-col" style={{ top: navBottom ? navBottom + 10 : 380 }}>
        <PanelSurface className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg">
          <div className="min-h-0 flex-1 overflow-y-auto px-1.5 py-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => resetFilters(c)}
                className={cn(
                  "flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-[12.5px] transition-colors",
                  c === category
                    ? "bg-[color:color-mix(in_oklab,var(--foreground)_9%,transparent)] text-[color:var(--foreground)]"
                    : "text-[color:color-mix(in_oklab,var(--foreground)_75%,transparent)] hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] hover:text-[color:var(--foreground)]",
                )}
              >
                <span className="truncate">{c}</span>
                <span className={cn("ml-auto font-mono text-[10.5px]", faint)}>{count(c)}</span>
              </button>
            ))}
          </div>
        </PanelSurface>
      </div>

      <div className="absolute inset-y-0 right-0 overflow-y-auto" style={{ left: 244 }}>
        <div className="flex min-h-full flex-col gap-5 py-9 pr-8 pl-4">
          <header className="flex items-center gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="flex items-center gap-2 text-[20px] font-medium tracking-[-0.01em] text-[color:var(--foreground)]">
                <Stack size={20} /> Kit · {category}
              </h1>
              <p className={cn("text-[13px]", muted)}>Peças padrão para montar vídeos novos. Clique para ver ao vivo, copiar o uso e ler o código.</p>
            </div>
            <span className="flex-1" />
            {isClips ? (
              <Btn disabled={!pendingClips} onClick={() => clipsApi.renderStale().then(reloadClips).then(reloadJobs)} title="Renderiza em fila os clipes sem MP4 ou com o trecho alterado">
                Renderizar pendentes ({pendingClips})
              </Btn>
            ) : null}
            <Btn primary disabled={!missing.length} onClick={() => regen(missing)} title="Renderiza em fila o preview curto de cada peça do Kit que ainda não tem">
              Gerar previews ({missing.length})
            </Btn>
          </header>

          <div className="flex flex-wrap items-center gap-3">
            {isClips ? (
              <div className="w-[300px]">
                <Seg value={audience} onChange={setAudience} options={[{ value: "", label: "Todos" }, ...(["paciente", "medico", "empresa"] as const).map((a) => ({ value: a, label: AUDIENCE_LABEL[a] }))]} />
              </div>
            ) : null}
            <div className="relative">
              <MagnifyingGlass size={13} className={cn("absolute top-1/2 left-2 -translate-y-1/2", faint)} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar" className={cn(field, "h-7 w-[220px] py-0 pl-7")} />
            </div>
            {shownTags.map((t) => (
              <button key={t} type="button" className={chip(tags.includes(t))} onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}>
                {t}
              </button>
            ))}
            {rankedTags.length > 12 ? (
              <button type="button" className={cn("cursor-pointer text-[12px] hover:text-[color:var(--foreground)]", faint)} onClick={() => setMoreTags((v) => !v)}>
                {moreTags ? "menos" : `+${rankedTags.length - 12} tags`}
              </button>
            ) : null}
          </div>

          {!catalog.length ? <p className={cn("text-[13px]", faint)}>Carregando…</p> : null}
          {catalog.length && !all.length ? (
            <p className={cn("text-[12.5px]", faint)}>
              {isClips ? "Nenhum clipe ainda. No editor, marque in/out e use “Salvar clipe”, ou crie um por cena." : "Nada nesta categoria ainda."}
            </p>
          ) : null}
          {all.length && !visible.length ? <p className={cn("text-[12.5px]", faint)}>Nada com esses filtros.</p> : null}

          <div className={isClips ? "flex flex-wrap items-start gap-x-10 gap-y-9" : "contents"}>
          {groups.map(([group, list]) =>
            list.length ? (
              <section key={group} className={cn("flex flex-col gap-3", isClips && "max-w-full")}>
                {group ? (
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-[13px] font-medium text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]">{group}</h2>
                    <span className={cn("font-mono text-[10.5px]", faint)}>{list.length}</span>
                  </div>
                ) : null}
                <div className={isClips ? "flex flex-wrap gap-x-5 gap-y-7 [&>*]:w-[230px]" : "grid gap-x-5 gap-y-7"} style={isClips ? undefined : GRID}>
                  {list.map((i) =>
                    i.kind === "clip" ? (
                      <ClipCard key={i.key} clip={i.clip} entry={i.entry} onOpen={() => go(category, i.key)} />
                    ) : (
                      <EntryCard key={i.key} entry={i.entry} state={previewState(i.entry.id)} onOpen={() => go(category, i.key)} />
                    ),
                  )}
                </div>
              </section>
            ) : null,
          )}
          </div>
        </div>
      </div>

      {current ? (
        <Detail
          item={current}
          list={navList}
          category={category}
          clips={clips as Clip[]}
          previewState={previewState}
          onRegen={(id) => regen([id])}
          onClose={() => go(category)}
          onGo={(key) => go(category, key)}
          onClipsChange={reloadClips}
        />
      ) : null}
    </div>
  );
}
