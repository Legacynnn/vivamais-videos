import * as React from "react";
import { MagnifyingGlass, PencilSimple, Star, X } from "@phosphor-icons/react";
import { PanelSurface } from "@/ui";
import { cn } from "@/ui/lib/utils";
import { scales } from "@/brand";
import { EffectThumb } from "@/toolkit/thumb";
import type { EffectView } from "@/toolkit/effect-view";
import { EffectRenderer, FrameView } from "./render";
import { walk, type Frame, type Layer } from "./model";
import { CHIP_GROUPS, CHIP_PRESETS, chipLayer } from "./chip-presets";
import { BENEFITS, FRAME_PRESETS, TEXTURES, benefitLayer, textureLayer, type Benefit } from "./presets";
import { deleteElement, layerText, placeElement, putElement, useElements, useStoredList, type Preview, type SavedElement } from "./elements";

type Size = { width: number; height: number };
type Tab = "salvos" | "chips" | "cartoes" | "molduras" | "texturas";

type Item = {
  key: string;
  tab: Tab;
  group: string;
  label: string;
  search: string;
  preview: Preview;
  mini: () => { layers: Layer[]; base: Size };
  zoom?: number;
  build: (base: Size, at: { x: number; y: number }) => { layers: Layer[]; below?: boolean };
  saved?: SavedElement;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "salvos", label: "Salvos" },
  { id: "chips", label: "Chips" },
  { id: "cartoes", label: "Cartões" },
  { id: "molduras", label: "Molduras" },
  { id: "texturas", label: "Texturas" },
];

const CARD_GROUP: Record<string, string> = { person: "Pessoa", stat: "Número", date: "Data", bubble: "Conversa", cta: "Botão" };
const DARK_CHIP = new Set(["glass", "outline"]);
const MARGIN = 48;
const muted = "text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]";
const hover = "hover:bg-[color:color-mix(in_oklab,var(--foreground)_7%,transparent)]";
const field =
  "h-7 w-full min-w-0 rounded-lg border border-[color:color-mix(in_oklab,var(--border)_12%,transparent)] bg-[color:color-mix(in_oklab,var(--input)_5%,transparent)] px-2 text-xs text-[color:var(--foreground)] outline-none hover:border-[color:color-mix(in_oklab,var(--border)_20%,transparent)] focus:border-[color:color-mix(in_oklab,var(--border)_30%,transparent)]";

export const BACKDROP: Record<Preview, string> = {
  dark: `linear-gradient(135deg, ${scales.violet["700"]}, ${scales.violet["950"]})`,
  light: scales.violet["100"],
};

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function SnapshotEffect({ effect, params, stack, radius }: React.ComponentProps<typeof EffectView>) {
  const items = effect === "stack" || stack?.length ? (stack ?? []).filter((s) => !s.hidden) : [{ id: "one", effect, params, opacity: undefined, blend: undefined }];
  return (
    <div className="relative size-full overflow-hidden" style={{ borderRadius: radius, isolation: "isolate" }}>
      {items.map((item) => (
        <div key={item.id} className="absolute inset-0" style={{ opacity: item.opacity ?? 1, mixBlendMode: item.blend as React.CSSProperties["mixBlendMode"] }}>
          <EffectThumb effect={item.effect} params={item.params} />
        </div>
      ))}
    </div>
  );
}

function withPrefix(layers: Layer[], prefix: string): Layer[] {
  const copy = structuredClone(layers);
  walk(copy, (l) => {
    l.id = `${prefix}-${l.id}`;
  });
  for (const l of copy) if (l.type === "screen") l.photo = `${prefix}-${l.photo}`;
  return copy;
}

export function Miniature({ layers, base, preview, id, className, pad = 10, max = 0.5, zoom }: { layers: Layer[]; base: Size; preview: Preview; id: string; className?: string; pad?: number; max?: number; zoom?: number }) {
  const outer = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const [fit, setFit] = React.useState<{ k: number; x: number; y: number } | null>(null);
  const frame = React.useMemo<Frame>(() => ({ id: `mini-${id}`, name: "", background: "transparent", layers: withPrefix(layers, `mini-${id}`) }), [layers, id]);

  React.useLayoutEffect(() => {
    const box = outer.current;
    const root = inner.current?.firstElementChild as HTMLElement | null;
    if (!box || !root) return;
    let live = true;
    const read = () => {
      if (!live) return;
      const r0 = root.getBoundingClientRect();
      const k0 = r0.width / root.offsetWidth || 1;
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const node of Array.from(root.children)) {
        const r = node.getBoundingClientRect();
        if (r.width < 0.5 && r.height < 0.5) continue;
        x0 = Math.min(x0, (r.left - r0.left) / k0);
        y0 = Math.min(y0, (r.top - r0.top) / k0);
        x1 = Math.max(x1, (r.right - r0.left) / k0);
        y1 = Math.max(y1, (r.bottom - r0.top) / k0);
      }
      if (!Number.isFinite(x0) || x1 - x0 < 1 || y1 - y0 < 1) return;
      const bw = box.clientWidth - pad * 2;
      const bh = box.clientHeight - pad * 2;
      const k = zoom ?? Math.min(bw / (x1 - x0), bh / (y1 - y0), max);
      const next = { k, x: (box.clientWidth - (x1 - x0) * k) / 2 - x0 * k, y: (box.clientHeight - (y1 - y0) * k) / 2 - y0 * k };
      setFit((f) => (f && Math.abs(f.k - next.k) < 0.001 && Math.abs(f.x - next.x) < 0.5 && Math.abs(f.y - next.y) < 0.5 ? f : next));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(box);
    for (const node of Array.from(root.children)) ro.observe(node);
    void document.fonts.ready.then(read);
    const timers = [setTimeout(read, 300), setTimeout(read, 1200)];
    return () => {
      live = false;
      ro.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [frame, pad, max, zoom]);

  return (
    <div ref={outer} className={cn("pointer-events-none relative overflow-hidden rounded-lg", className)} style={{ background: BACKDROP[preview] }}>
      <div
        ref={inner}
        className="absolute top-0 left-0"
        style={{ transformOrigin: "0 0", transform: fit ? `translate(${fit.x}px, ${fit.y}px) scale(${fit.k})` : "scale(0.05)", visibility: fit ? "visible" : "hidden" }}
      >
        <EffectRenderer.Provider value={SnapshotEffect}>
          <FrameView frame={frame} width={base.width} height={base.height} base={base} />
        </EffectRenderer.Provider>
      </div>
    </div>
  );
}

function savedMini(el: SavedElement) {
  const layers = el.layers.map((l) => (l.type === "screen" || l.fill ? l : ({ ...l, x: l.x + MARGIN, y: l.y + MARGIN } as Layer)));
  return { layers, base: { width: el.size.w + MARGIN * 2, height: el.size.h + MARGIN * 2 } };
}

function cardPreview(b: Benefit): Preview {
  return b.chip.tone === "dark" || b.chip.tone === "deep" ? "dark" : "light";
}

function builtIns(): Item[] {
  const chips = CHIP_PRESETS.map<Item>((p) => ({
    key: `chip:${p.id}`,
    tab: "chips",
    group: p.group,
    label: p.label,
    search: norm(`${p.label} ${p.group} ${p.chip.title} ${p.chip.subtitle ?? ""}`),
    preview: DARK_CHIP.has(p.chip.tone ?? "") ? "dark" : "light",
    mini: () => ({ layers: [chipLayer(p, MARGIN, MARGIN)], base: { width: 1400, height: 400 } }),
    build: (_base, at) => ({ layers: [chipLayer(p, at.x, at.y)] }),
  }));
  const cards = BENEFITS.filter((b) => b.chip.variant !== "pill").map<Item>((b) => ({
    key: `card:${b.label}`,
    tab: "cartoes",
    group: CARD_GROUP[b.chip.variant] ?? "Cartões",
    label: b.label,
    search: norm(`${b.label} ${CARD_GROUP[b.chip.variant] ?? ""} ${b.chip.title} ${b.chip.subtitle ?? ""} ${b.chip.badge ?? ""}`),
    preview: cardPreview(b),
    mini: () => ({ layers: [benefitLayer(b, MARGIN * 2, MARGIN * 2)], base: { width: 1400, height: 600 } }),
    build: (_base, at) => ({ layers: [benefitLayer(b, at.x, at.y)] }),
  }));
  const frames = FRAME_PRESETS.map<Item>((p) => {
    const sample = p.build({ width: 1080, height: 1350 });
    return {
      key: `frame:${p.label}`,
      tab: "molduras",
      group: "Molduras",
      label: p.label,
      search: norm(`${p.label} moldura ${layerText(sample)}`),
      preview: p.preview,
      mini: () => ({ layers: p.build(p.sample ?? { width: 1080, height: 1350 }), base: p.sample ?? { width: 1080, height: 1350 } }),
      build: (base) => ({ layers: p.build(base) }),
    };
  });
  const textures = TEXTURES.map<Item>((t) => ({
    key: `texture:${t.label}`,
    tab: "texturas",
    group: "Texturas",
    label: t.label,
    search: norm(`${t.label} textura`),
    preview: t.light ? "light" : "dark",
    mini: () => ({ layers: [{ ...textureLayer(t, { width: 1080, height: 1350 }), opacity: Math.min(1, t.opacity * 2.5) }], base: { width: 1080, height: 1350 } }),
    zoom: 0.4,
    build: (base) => ({ layers: [textureLayer(t, base)], below: true }),
  }));
  return [...chips, ...cards, ...frames, ...textures];
}

const BUILT_INS = builtIns();

function savedItems(list: SavedElement[]): Item[] {
  return list.map((el) => ({
    key: `saved:${el.id}`,
    tab: "salvos",
    group: el.group || "Sem grupo",
    label: el.name,
    search: norm(`${el.name} ${el.group ?? ""} ${layerText(el.layers)}`),
    preview: el.preview,
    mini: () => savedMini(el),
    build: (base) => ({ layers: placeElement(el, base) }),
    saved: el,
  }));
}

function groupsOf(items: Item[], order?: readonly string[]): [string, Item[]][] {
  const map = new Map<string, Item[]>();
  for (const g of order ?? []) map.set(g, []);
  for (const item of items) map.set(item.group, [...(map.get(item.group) ?? []), item]);
  return [...map.entries()].filter(([, list]) => list.length);
}

function Thumb({ item, className, pad }: { item: Item; className: string; pad?: number }) {
  const { layers, base } = React.useMemo(() => item.mini(), [item]);
  return <Miniature layers={layers} base={base} preview={item.preview} id={item.key.replace(/[^a-z0-9-]/gi, "")} className={className} pad={pad} zoom={item.zoom && pad !== undefined ? item.zoom / 2 : item.zoom} />;
}

function EditSaved({ element, groups, onDone }: { element: SavedElement; groups: string[]; onDone: () => void }) {
  const [name, setName] = React.useState(element.name);
  const [group, setGroup] = React.useState(element.group ?? "");
  const [error, setError] = React.useState<string | null>(null);
  async function save() {
    try {
      await putElement({ ...element, name: name.trim() || element.name, group: group.trim() || undefined });
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }
  async function remove() {
    if (!window.confirm(`Excluir o elemento "${element.name}"? Ele some para toda a equipe.`)) return;
    try {
      await deleteElement(element.id);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }
  return (
    <div
      className="flex flex-col gap-1.5 px-0.5 pt-1"
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") void save();
        if (e.key === "Escape") onDone();
      }}
    >
      <input aria-label="Nome" className={field} value={name} autoFocus onChange={(e) => setName(e.target.value)} />
      <input aria-label="Grupo" placeholder="Grupo (opcional)" className={field} list="elementos-grupos" value={group} onChange={(e) => setGroup(e.target.value)} />
      <datalist id="elementos-grupos">
        {groups.map((g) => (
          <option key={g} value={g} />
        ))}
      </datalist>
      {error ? <p className="text-[11px] text-[color:var(--destructive)]">{error}</p> : null}
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => void save()} className="h-7 flex-1 cursor-pointer rounded-lg bg-[color:var(--primary)] px-2 text-[11.5px] font-medium text-[color:var(--primary-foreground)]">
          Salvar
        </button>
        <button type="button" onClick={onDone} className={cn("h-7 cursor-pointer rounded-lg px-2 text-[11.5px]", hover)}>
          Cancelar
        </button>
        <button type="button" onClick={() => void remove()} className={cn("h-7 cursor-pointer rounded-lg px-2 text-[11.5px] text-[color:var(--destructive)]", hover)}>
          Excluir
        </button>
      </div>
    </div>
  );
}

function Card({ item, fav, onFav, onInsert, editing, onEdit, groups }: { item: Item; fav: boolean; onFav: () => void; onInsert: () => void; editing: boolean; onEdit: (on: boolean) => void; groups: string[] }) {
  const chrome = item.preview === "dark" ? "bg-black/25 text-white hover:bg-black/45" : "bg-white/70 hover:bg-white";
  const ink = item.preview === "dark" ? undefined : { color: scales.violet["900"] };
  return (
    <div className={cn("group relative flex min-w-0 flex-col gap-1 rounded-lg p-1 transition-colors", hover, editing && "col-span-2")}>
      <button
        type="button"
        title={`Inserir: ${item.label}`}
        onClick={onInsert}
        className="flex min-w-0 cursor-pointer flex-col gap-1 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
      >
        <Thumb item={item} className="h-[92px] w-full" />
        {editing ? null : <span className="truncate px-0.5 text-[11px] opacity-75">{item.label}</span>}
      </button>
      <div className={cn("absolute top-2 right-2 flex gap-1 transition-opacity", fav || editing ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100")}>
        {item.saved ? (
          <button type="button" title="Renomear, mudar grupo ou excluir" aria-label="Editar elemento" onClick={() => onEdit(!editing)} className={cn("flex size-6 cursor-pointer items-center justify-center rounded-md [&_svg]:size-3.5", chrome)} style={ink}>
            <PencilSimple />
          </button>
        ) : null}
        <button type="button" title={fav ? "Tirar dos favoritos" : "Favoritar"} aria-label={fav ? "Tirar dos favoritos" : "Favoritar"} aria-pressed={fav} onClick={onFav} className={cn("flex size-6 cursor-pointer items-center justify-center rounded-md [&_svg]:size-3.5", chrome)} style={ink}>
          <Star weight={fav ? "fill" : "regular"} />
        </button>
      </div>
      {editing && item.saved ? <EditSaved element={item.saved} groups={groups} onDone={() => onEdit(false)} /> : null}
    </div>
  );
}

export function ElementsPanel({ base, insertAt, onInsert, onClose }: { base: Size; insertAt: { x: number; y: number }; onInsert: (layers: Layer[], below: boolean) => void; onClose: () => void }) {
  const saved = useElements();
  const [tab, setTab] = React.useState<Tab>(() => {
    try {
      const t = localStorage.getItem("studio:posts:elements:tab") as Tab | null;
      return t && TABS.some((x) => x.id === t) ? t : "chips";
    } catch {
      return "chips";
    }
  });
  const [query, setQuery] = React.useState("");
  const [favOnly, setFavOnly] = React.useState(false);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [recent, setRecent] = useStoredList("studio:posts:elements:recent", 8);
  const [favs, setFavs] = useStoredList("studio:posts:elements:fav");
  const panel = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    try {
      localStorage.setItem("studio:posts:elements:tab", tab);
    } catch {
      return;
    }
  }, [tab]);

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      event.stopPropagation();
      onClose();
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const items = React.useMemo(() => [...savedItems(saved ?? []), ...BUILT_INS], [saved]);
  const byKey = React.useMemo(() => new Map(items.map((i) => [i.key, i])), [items]);
  const groups = React.useMemo(() => [...new Set((saved ?? []).map((e) => e.group).filter((g): g is string => !!g))].sort(), [saved]);
  const q = norm(query.trim());
  const cross = !!q || favOnly;
  const shown = items.filter((i) => (cross ? (!q || q.split(/\s+/).every((w) => i.search.includes(w))) && (!favOnly || favs.includes(i.key)) : i.tab === tab));
  const recents = recent.map((k) => byKey.get(k)).filter((i): i is Item => !!i);

  function insert(item: Item) {
    const { layers, below } = item.build(base, insertAt);
    onInsert(layers, !!below);
    setRecent((list) => [item.key, ...list.filter((k) => k !== item.key)]);
  }

  const toggleFav = (key: string) => setFavs((list) => (list.includes(key) ? list.filter((k) => k !== key) : [key, ...list]));

  const sections: [string, Item[]][] = cross
    ? TABS.map((t) => [t.label, shown.filter((i) => i.tab === t.id)] as [string, Item[]]).filter(([, l]) => l.length)
    : groupsOf(shown, tab === "chips" ? CHIP_GROUPS : undefined);

  return (
    <PanelSurface ref={panel} className="pointer-events-auto flex max-h-full w-[360px] flex-col overflow-hidden rounded-lg" data-panel-id="elements">
      <div className="flex h-11 shrink-0 items-center justify-between px-3">
        <span className="text-[13px] font-semibold">Elementos</span>
        <button type="button" title="Fechar (Esc)" aria-label="Fechar" onClick={onClose} className={cn("flex size-7 cursor-pointer items-center justify-center rounded-md opacity-70 hover:opacity-100 [&_svg]:size-4", hover)}>
          <X />
        </button>
      </div>
      <div className="flex shrink-0 flex-col gap-2 px-3 pb-2">
        <div className="flex items-center gap-1.5">
          <label className={cn("relative flex flex-1 items-center", field, "px-0")}>
            <MagnifyingGlass className="pointer-events-none absolute left-2 size-3.5 opacity-50" />
            <input
              aria-label="Buscar elementos"
              placeholder="Buscar em tudo…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Escape") {
                  if (query) setQuery("");
                  else onClose();
                }
              }}
              className="h-full w-full min-w-0 bg-transparent pr-2 pl-7 text-xs outline-none"
            />
          </label>
          <button
            type="button"
            title="Mostrar só favoritos"
            aria-pressed={favOnly}
            onClick={() => setFavOnly((v) => !v)}
            className={cn(
              "flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 text-[11.5px] transition-colors [&_svg]:size-3.5",
              favOnly ? "bg-[color:color-mix(in_oklab,var(--primary)_30%,transparent)] text-[color:var(--foreground)]" : cn(muted, hover),
            )}
          >
            <Star weight={favOnly ? "fill" : "regular"} />
            Favoritos
          </button>
        </div>
        <div className={cn("flex gap-0.5", cross && "opacity-40")}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setQuery("");
                setFavOnly(false);
              }}
              className={cn(
                "flex h-7 flex-1 cursor-pointer items-center justify-center rounded-md px-1 text-[11.5px] font-medium whitespace-nowrap transition-colors",
                !cross && tab === t.id ? "bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)] text-[color:var(--foreground)]" : cn(muted, hover),
              )}
            >
              {t.label}
              {t.id === "salvos" && saved?.length ? <span className="ml-1 opacity-50">{saved.length}</span> : null}
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto border-t border-[color:color-mix(in_oklab,var(--border)_8%,transparent)] p-3">
        {!cross && recents.length ? (
          <section className="flex flex-col gap-2">
            <h4 className={cn("text-[11px] font-medium tracking-wide uppercase", muted)}>Recentes</h4>
            <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
              {recents.map((item) => (
                <button key={item.key} type="button" title={`Inserir: ${item.label}`} onClick={() => insert(item)} className={cn("shrink-0 cursor-pointer rounded-lg p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]", hover)}>
                  <Thumb item={item} className="h-[52px] w-[76px]" pad={5} />
                </button>
              ))}
            </div>
          </section>
        ) : null}
        {sections.map(([group, list]) => (
          <section key={group} className="flex flex-col gap-2">
            {sections.length > 1 || cross || tab === "salvos" ? <h4 className={cn("text-[11px] font-medium tracking-wide uppercase", muted)}>{group}</h4> : null}
            <div className="grid grid-cols-2 gap-1">
              {list.map((item) => (
                <Card
                  key={item.key}
                  item={item}
                  fav={favs.includes(item.key)}
                  onFav={() => toggleFav(item.key)}
                  onInsert={() => insert(item)}
                  editing={editing === item.key}
                  onEdit={(on) => setEditing(on ? item.key : null)}
                  groups={groups}
                />
              ))}
            </div>
          </section>
        ))}
        {!sections.length ? (
          <p className={cn("px-1 py-6 text-center text-[12px] leading-5", muted)}>
            {cross
              ? favOnly && !q
                ? "Nenhum favorito ainda. Passe o mouse num elemento e clique na estrela."
                : "Nada encontrado. Tente outra palavra."
              : saved === null
                ? "Carregando…"
                : "Nenhum elemento salvo ainda. Selecione uma ou mais camadas na peça e clique no marcador do painel Design (ou ⌘⇧E). O elemento aparece aqui, em qualquer peça, para toda a equipe."}
          </p>
        ) : null}
      </div>
    </PanelSurface>
  );
}

export function SaveElementForm({
  draft,
  name: initialName,
  preview: initialPreview,
  onSave,
  onCancel,
}: {
  draft: { layers: Layer[]; size: { w: number; h: number } };
  name: string;
  preview: Preview;
  onSave: (meta: { name: string; group?: string; preview: Preview }) => Promise<void>;
  onCancel: () => void;
}) {
  const saved = useElements();
  const groups = [...new Set((saved ?? []).map((e) => e.group).filter((g): g is string => !!g))].sort();
  const [name, setName] = React.useState(initialName);
  const [group, setGroup] = React.useState("");
  const [preview, setPreview] = React.useState(initialPreview);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const mini = React.useMemo(() => savedMini({ id: "rascunho", name: "", base: { width: 1, height: 1 }, size: draft.size, preview: "dark", layers: draft.layers, createdAt: "" }), [draft]);

  async function submit() {
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSave({ name: name.trim(), group: group.trim() || undefined, preview });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  }

  return (
    <div
      className="mx-3 mt-2 flex flex-col gap-2 rounded-lg border border-[color:color-mix(in_oklab,var(--border)_14%,transparent)] bg-[color:color-mix(in_oklab,var(--foreground)_4%,transparent)] p-2.5"
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") void submit();
        if (e.key === "Escape") onCancel();
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold">Salvar como elemento</span>
        <button type="button" title="Cancelar (Esc)" aria-label="Cancelar" onClick={onCancel} className={cn("flex size-6 cursor-pointer items-center justify-center rounded-md opacity-70 [&_svg]:size-3.5", hover)}>
          <X />
        </button>
      </div>
      <Miniature layers={mini.layers} base={mini.base} preview={preview} id="rascunho" className="h-[96px] w-full" />
      <input aria-label="Nome do elemento" placeholder="Nome" className={field} value={name} autoFocus onFocus={(e) => e.currentTarget.select()} onChange={(e) => setName(e.target.value)} />
      <input aria-label="Grupo" placeholder="Grupo (opcional)" className={field} list="elementos-grupos-salvar" value={group} onChange={(e) => setGroup(e.target.value)} />
      <datalist id="elementos-grupos-salvar">
        {groups.map((g) => (
          <option key={g} value={g} />
        ))}
      </datalist>
      <div className="flex items-center gap-1.5 text-[11.5px]">
        <span className={muted}>Fundo da miniatura</span>
        {(["dark", "light"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPreview(p)}
            className={cn(
              "flex h-6 cursor-pointer items-center gap-1.5 rounded-md px-2 transition-colors",
              preview === p ? "bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)] text-[color:var(--foreground)]" : cn(muted, hover),
            )}
          >
            <span className="size-3 rounded-full border border-white/30" style={{ background: BACKDROP[p] }} />
            {p === "dark" ? "Escuro" : "Claro"}
          </button>
        ))}
      </div>
      {error ? <p className="text-[11px] text-[color:var(--destructive)]">{error}</p> : null}
      <div className="flex gap-1">
        <button
          type="button"
          disabled={!name.trim() || busy}
          onClick={() => void submit()}
          className="h-7 flex-1 cursor-pointer rounded-lg bg-[color:var(--primary)] px-2 text-[11.5px] font-medium text-[color:var(--primary-foreground)] disabled:cursor-default disabled:opacity-50"
        >
          {busy ? "Salvando…" : "Salvar elemento"}
        </button>
        <button type="button" onClick={onCancel} className={cn("h-7 cursor-pointer rounded-lg px-2.5 text-[11.5px]", hover)}>
          Cancelar
        </button>
      </div>
      <p className={cn("text-[10.5px] leading-4", muted)}>Fica em Elementos › Salvos, para qualquer peça e para toda a equipe.</p>
    </div>
  );
}
