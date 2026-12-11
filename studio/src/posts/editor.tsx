import * as React from "react";
import { ArrowLeft, Cards, DeviceMobile, FilmStrip, Image as ImageIcon, Keyboard, Shapes, Sparkle, Square, TextT } from "@phosphor-icons/react";
import { builtInPresets, effectLayer } from "@/toolkit/presets";
import { Actions, Panel, PanelIconButton, PanelSection, PanelSurface, Select, Switch, TextInput } from "@/ui";
import { cn } from "@/ui/lib/utils";
import { Workspace } from "@/shell/workspace";
import { FRAME_GAP, PostCanvas, selectedIds, toggleSelection, type Selection } from "./canvas";
import { FORMATS, FORMAT_BY_ID, KIND_LABEL, frameSize, type Format } from "./formats";
import { BackgroundPicker, backgroundLayer } from "./background";
import { ContentFields, LayerDesign, LayerRow, MultiDesign, TYPE_LABEL, measure } from "./inspector";
import { IconButton } from "./props";
import { useFocusMode } from "@/shell/focus";
import { photos, screens } from "./library";
import { cloneWithIds, findLayer, isTopLevel, mapLayers, slugify, uid, walk, type Frame, type Kind, type Layer, type Override, type PostDoc } from "./model";
import { ElementsPanel, SaveElementForm } from "./elements-panel";
import { elementFromSelection, elementId, previewFor, putElement, type Preview } from "./elements";
import { cloneForPaste, lastStash, resolvePaste, stashLayers, type Stash } from "./clipboard";
import { CanvasMenu, canvasEntries, layerEntries, type MenuEntry } from "./context-menu";
import { ShortcutSheet } from "./shortcut-sheet";
import { commandLabel, loadKeyboardLayout, matchShortcut, shortcutLabel, type CommandId } from "./shortcuts";
import { arrangeLayers, boundsOf, cycleLayer, framePoint, inside, roughSize, selectableLayers, shiftLayers, visibleArea, type Arrange } from "./commands";
import { canReframe, measureReframe, type Framing, type ReframeSetup } from "./reframe";
import { DOC_AUDIENCES, STYLES, TOPICS, audienceOfDoc, cloneFrame, type DocAudience } from "./catalog";
import { TEXT_STYLE_BY_ID, stylePatch, styleUnit } from "./text-styles";
import { AudienceContext } from "./audience-context";
import { ClipsProvider } from "./clips-context";
import { useClips, type Clip } from "../videos/api";
import { LiveEffects, place, type Placement } from "./render";
import { api, pickExportFolder, saveExport, type usePosts } from "./store";
import { referencesApi } from "@/references/store";

const PLACE_KEYS = new Set(["x", "y", "w", "h", "rotate", "hidden", "scale"]);

function readPref(key: string, fallback: string): string {
  try {
    return localStorage.getItem(`studio:posts:${key}`) ?? fallback;
  } catch {
    return fallback;
  }
}

function writePref(key: string, value: string) {
  try {
    localStorage.setItem(`studio:posts:${key}`, value);
  } catch {
    return;
  }
}

function newLayer(type: Layer["type"], size: { width: number; height: number }, clips: Clip[]): Layer {
  const base = { id: uid(), x: Math.round(size.width * 0.1), y: Math.round(size.height * 0.4), anchor: "center" as const };
  switch (type) {
    case "text":
      return { ...base, type, name: "Texto", text: "Novo texto", font: "display", size: 72, color: "{white}", w: Math.round(size.width * 0.74), ...stylePatch(TEXT_STYLE_BY_ID.titulo, styleUnit(size)) };
    case "image":
      return { ...base, type, name: "Imagem", src: photos[0]?.value ?? "", w: 480, h: 600, radius: 24 };
    case "phone":
      return { ...base, type, name: "Celular", screen: screens[0]?.value ?? "client-home--default", w: 414 };
    case "clip":
      return { ...base, type, name: "Clipe", clip: clips.find((c) => !c.entry.startsWith("flow-") && c.media.mp4)?.id ?? clips.find((c) => c.media.mp4)?.id ?? "", w: 540, h: 960, radius: 24 };
    case "logo":
      return { ...base, type, name: "Logo", variant: "lockupWhite", h: 40 };
    case "rect":
      return { ...base, type, name: "Forma", background: "{violet.500}", w: 400, h: 400, radius: 24 };
    case "effect":
      return { ...effectLayer(builtInPresets().find((p) => p.effect === "meshGradient")!, size, false), radius: 32 };
    default:
      return { ...base, type: "chip", name: "Cartão", variant: "pill", title: "Plantão 24h · ao vivo" };
  }
}

function exportSummary(files: string[], where: string) {
  const png = files.filter((f) => f.endsWith(".png")).length;
  const parts = [png ? `${png} PNG` : null, files.some((f) => f.endsWith(".mp4")) ? "MP4" : null, files.some((f) => f.endsWith(".gif")) ? "GIF" : null].filter(Boolean);
  return `${parts.join(" + ")} em ${where}`;
}

function FormatBar({ formats, current, onSelect, back, onHelp }: { formats: Format[]; current?: string; onSelect: (id: string) => void; back?: () => void; onHelp: () => void }) {
  return (
    <PanelSurface className="pointer-events-auto flex items-center gap-0.5 rounded-lg p-1" data-panel-id="formats">
      {back ? (
        <>
          <PanelIconButton label="Voltar aos modelos" onClick={back}>
            <ArrowLeft />
          </PanelIconButton>
          <span className="mx-1 block h-5 w-px bg-[color:color-mix(in_oklab,var(--border)_8%,transparent)]" />
        </>
      ) : null}
      {formats.map((f) => (
        <button
          key={f.id}
          type="button"
          title={f.note}
          onClick={() => onSelect(f.id)}
          className={cn(
            "flex h-7 items-center rounded-md px-2.5 text-[12.5px] font-medium whitespace-nowrap outline-none",
            "text-[color:color-mix(in_oklab,var(--foreground)_70%,transparent)] transition-colors duration-100",
            "hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] hover:text-[color:var(--foreground)]",
            "focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]",
            current === f.id && "bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)] text-[color:var(--foreground)]",
          )}
        >
          {f.label}
        </button>
      ))}
      <span className="mx-1 block h-5 w-px bg-[color:color-mix(in_oklab,var(--border)_8%,transparent)]" />
      <PanelIconButton label="Atalhos do teclado (?)" onClick={onHelp}>
        <Keyboard />
      </PanelIconButton>
    </PanelSurface>
  );
}

export type PostsStore = ReturnType<typeof usePosts>;

export function TopicPicker({ value, onChange }: { value: string[]; onChange: (topics: string[]) => void }) {
  const all = [...new Set([...TOPICS, ...value])];
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12px] text-[color:color-mix(in_oklab,var(--foreground)_60%,transparent)]">Temas</span>
      <div className="flex flex-wrap gap-1">
        {all.map((t) => {
          const on = value.includes(t);
          return (
            <button
              key={t}
              type="button"
              onClick={() => onChange(on ? value.filter((x) => x !== t) : [...value, t])}
              className={cn(
                "h-6 cursor-pointer rounded-full px-2.5 text-[11px] transition-colors duration-100",
                on
                  ? "bg-[color:color-mix(in_oklab,var(--accent)_22%,transparent)] text-[color:var(--foreground)]"
                  : "bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] text-[color:color-mix(in_oklab,var(--foreground)_60%,transparent)] hover:text-[color:var(--foreground)]",
              )}
            >
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PostsEditor({ store, doc, onOpen, onClose }: { store: PostsStore; doc: PostDoc; onOpen: (id: string) => void; onClose: () => void }) {
  const { docs, put, remove, save, flush } = store;
  const { clips } = useClips();
  const [elementsOpen, setElementsOpen] = React.useState(false);
  const [saving, setSaving] = React.useState<{ key: string; draft: { layers: Layer[]; size: { w: number; h: number }; base: { width: number; height: number } }; name: string; preview: Preview } | null>(null);
  const kind: Kind = doc.kind ?? "post";
  const formats =
    kind === "post"
      ? FORMATS.filter((f) => f.kind === "post")
      : doc.format === "carousel"
        ? [FORMAT_BY_ID.carousel, FORMAT_BY_ID.story, FORMAT_BY_ID.square]
        : [FORMAT_BY_ID[doc.format]];
  const prefKey = `${kind === "sequence" ? doc.format : kind}:format`;
  const [viewFormat, setViewFormat] = React.useState(() => readPref(prefKey, formats[0].id));
  const [selection, setSelection] = React.useState<Selection | null>(null);
  const [guides, setGuides] = React.useState(true);
  const [status, setStatus] = React.useState<string | null>(null);
  const [closed, setClosed] = React.useState<Record<string, boolean>>({ frame: true, insert: true });
  const history = React.useRef<{ undo: PostDoc[]; redo: PostDoc[] }>({ undo: [], redo: [] });
  const [editing, setEditing] = React.useState<string | null>(null);
  const [reframe, setReframe] = React.useState<{ frame: string; layer: string; setup: ReframeSetup } | null>(null);
  const reframePushed = React.useRef(false);
  const [menu, setMenu] = React.useState<{ x: number; y: number; kind: "layer" | "canvas"; frame: string; point?: { x: number; y: number } } | null>(null);
  const [sheet, setSheet] = React.useState(false);

  const format = formats.find((f) => f.id === viewFormat) ?? formats[0];
  const size = frameSize(format, doc.base);
  const native = doc.format === format.id;

  const frame = doc?.frames.find((f) => f.id === selection?.frame) ?? doc?.frames[0];
  const layer = frame && selection?.layer ? findLayer(frame.layers, selection.layer) : undefined;
  const topLevel = !!(frame && layer && isTopLevel(frame, layer.id));
  const overrides = native ? undefined : doc?.overrides?.[format.id];
  const placement = frame && layer && topLevel && doc ? place(layer, size, doc.base, overrides?.[layer.id], frame.layers) : undefined;

  React.useEffect(() => writePref(prefKey, format.id), [prefKey, format.id]);
  React.useEffect(() => {
    history.current = { undo: [], redo: [] };
    setSelection(null);
    setStatus(null);
    setSaving(null);
    setEditing(null);
    setReframe(null);
    setMenu(null);
  }, [doc?.id]);

  useFocusMode();
  const dragging = React.useRef<string | null>(null);
  const [dropHint, setDropHint] = React.useState<{ id: string; pos: "above" | "below" } | null>(null);
  const fold = (key: string) => ({ collapsible: true, collapsed: !!closed[key], onCollapsedChange: (value: boolean) => setClosed((c) => ({ ...c, [key]: value })) });

  const commit = React.useCallback(
    (next: PostDoc, record = true) => {
      if (!doc) return;
      if (record) {
        history.current.undo.push(doc);
        if (history.current.undo.length > 100) history.current.undo.shift();
        history.current.redo = [];
      }
      put(next);
    },
    [doc, put],
  );

  const updateFrame = React.useCallback(
    (frameId: string, fn: (frame: Frame) => Frame, record = true) => {
      if (!doc) return;
      commit({ ...doc, frames: doc.frames.map((f) => (f.id === frameId ? fn(f) : f)) }, record);
    },
    [doc, commit],
  );

  const patchDoc = React.useCallback(
    (d: PostDoc, frameId: string, layerId: string, patch: Partial<Layer> | Partial<Placement>): PostDoc => {
      const owner = d.frames.find((f) => f.id === frameId);
      const l = owner && findLayer(owner.layers, layerId);
      if (!l) return d;
      const keys = Object.keys(patch);
      if (!native && keys.length && keys.every((k) => PLACE_KEYS.has(k))) {
        const forFormat = { ...(d.overrides?.[format.id] ?? {}) };
        forFormat[layerId] = { ...place(l, size, d.base, forFormat[layerId], owner?.layers), ...(patch as Override) };
        return { ...d, overrides: { ...d.overrides, [format.id]: forFormat } };
      }
      return { ...d, frames: d.frames.map((f) => (f.id === frameId ? { ...f, layers: mapLayers(f.layers, (x) => (x.id === layerId ? ({ ...x, ...patch } as Layer) : x)) } : f)) };
    },
    [native, format.id, size],
  );

  const updateLayer = React.useCallback(
    (frameId: string, layerId: string, patch: Partial<Layer> | Partial<Placement>, record = true) => {
      if (!doc) return;
      const next = patchDoc(doc, frameId, layerId, patch);
      if (next !== doc) commit(next, record);
    },
    [doc, patchDoc, commit],
  );

  const updateLayers = React.useCallback(
    (frameId: string, patches: { id: string; patch: Partial<Layer> | Partial<Placement> }[], record = true) => {
      if (!doc || !patches.length) return;
      commit(patches.reduce((d, p) => patchDoc(d, frameId, p.id, p.patch), doc), record);
    },
    [doc, patchDoc, commit],
  );

  const removeLayers = (frameId: string, ids: string[]) =>
    updateFrame(frameId, (f) => ({ ...f, layers: mapLayers(f.layers, (l) => (ids.includes(l.id) ? null : l)) }));
  const removeLayer = (frameId: string, layerId: string) => removeLayers(frameId, [layerId]);

  function duplicateLayer(frameId: string, layerId: string, offset = 0): string | undefined {
    if (!doc) return;
    const target = doc.frames.find((f) => f.id === frameId);
    const source = target && target.layers.find((l) => l.id === layerId);
    if (!source) return;
    const copy = { ...cloneWithIds(source), name: `${source.name} cópia`, slot: undefined, x: source.x + offset, y: source.y + offset };
    const ov = doc.overrides?.[format.id]?.[source.id];
    const nextOverrides = !native && ov ? { ...doc.overrides, [format.id]: { ...doc.overrides?.[format.id], [copy.id]: ov } } : doc.overrides;
    const i = target.layers.indexOf(source);
    put({
      ...doc,
      overrides: nextOverrides,
      frames: doc.frames.map((f) => (f.id === frameId ? { ...f, layers: [...f.layers.slice(0, i + 1), copy, ...f.layers.slice(i + 1)] } : f)),
    });
    return copy.id;
  }

  function undo(direction: "undo" | "redo") {
    if (!doc) return;
    const from = history.current[direction];
    const to = history.current[direction === "undo" ? "redo" : "undo"];
    const target = from.pop();
    if (!target) return;
    to.push(doc);
    put(target);
  }

  function uniqueId(seed: string) {
    const taken = new Set((docs ?? []).map((d) => d.id));
    let id = slugify(seed);
    for (let n = 2; taken.has(id); n++) id = slugify(`${seed}-${n}`);
    return id;
  }

  function duplicateDoc() {
    if (!doc) return;
    const id = uniqueId(`${doc.id}-copia`);
    put({ ...structuredClone(doc), id, name: `${doc.name} (cópia)`, source: doc.id });
    onOpen(id);
  }

  async function exportDoc() {
    if (!doc) return;
    try {
      const picking = pickExportFolder();
      const dir = picking ? await picking : null;
      if (picking && !dir) return;
      setStatus("Exportando…");
      await flush();
      const { files, warnings } = await api.export(doc.id, format.id);
      const where = await saveExport(files, `${doc.id}-${format.id}`, dir);
      setStatus(`${exportSummary(files, where)}${warnings.length ? ` · ${warnings.join("; ")}` : ""}`);
    } catch (error) {
      setStatus(`Falhou: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  function frameMetrics(layerId: string) {
    const el = document.querySelector<HTMLElement>(`[data-frame-view] > [data-layer="${layerId}"]`);
    const view = el?.closest<HTMLElement>("[data-frame-view]");
    if (!el || !view) return;
    const f = view.getBoundingClientRect();
    const zoom = f.width / view.offsetWidth || 1;
    const rectOf = (node: Element) => {
      const r = node.getBoundingClientRect();
      return { x: (r.left - f.left) / zoom, y: (r.top - f.top) / zoom, w: r.width / zoom, h: r.height / zoom };
    };
    return { el, rectOf };
  }

  function groupLayers(frameId: string, layerIds: string[]) {
    const target = doc.frames.find((f) => f.id === frameId);
    if (!target) return;
    const members = target.layers.filter((l) => layerIds.includes(l.id) && !l.fill && l.type !== "screen");
    if (members.length < 2) return;
    const rects = members.map((l) => {
      const m = frameMetrics(l.id);
      const p = placeOf(l);
      return { l, p, r: m ? m.rectOf(m.el) : { x: p.x, y: p.y, w: p.w ?? 0, h: p.h ?? 0 } };
    });
    const gx = Math.floor(Math.min(...rects.map((x) => x.r.x)));
    const gy = Math.floor(Math.min(...rects.map((x) => x.r.y)));
    const gw = Math.ceil(Math.max(...rects.map((x) => x.r.x + x.r.w)) - gx);
    const gh = Math.ceil(Math.max(...rects.map((x) => x.r.y + x.r.h)) - gy);
    const children: Layer[] = rects.map(({ l, p }) => {
      const style: Record<string, string | number> = { ...l.style, position: "absolute", left: Math.round(p.x - gx), top: Math.round(p.y - gy), transformOrigin: "0 0" };
      if (l.type === "text" && p.w !== undefined) style.width = p.w;
      return { ...l, x: 0, y: 0, w: p.w, h: p.h, rotate: p.rotate, anchor: undefined, style } as Layer;
    });
    const group: Layer = { id: uid(), type: "group", name: "Grupo", x: gx, y: gy, w: gw, h: gh, anchor: members[0].anchor, children };
    const top = Math.max(...members.map((l) => target.layers.indexOf(l)));
    const layers = target.layers.flatMap((l, i) => (i === top ? [group] : layerIds.includes(l.id) && members.includes(l) ? [] : [l]));
    const overrides = doc.overrides && Object.fromEntries(Object.entries(doc.overrides).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).filter(([id]) => !layerIds.includes(id)))]));
    commit({ ...doc, overrides, frames: doc.frames.map((f) => (f.id === frameId ? { ...f, layers } : f)) });
    setSelection({ frame: frameId, layer: group.id });
  }

  const LAYOUT_KEYS = /^(position|left|top|right|bottom|width|height|minWidth|maxWidth|minHeight|maxHeight|margin.*|flex.*|alignSelf|justifySelf|order|gridArea|transformOrigin)$/;

  function ungroupLayer(frameId: string, groupId: string) {
    const target = doc.frames.find((f) => f.id === frameId);
    const group = target?.layers.find((l) => l.id === groupId);
    if (!target || !group || group.type !== "group") return;
    const gp = placeOf(group);
    const m = frameMetrics(groupId);
    const k = group.scale ?? 1;
    const fade = group.opacity ?? 1;
    const freed = group.children.map((c) => {
      const style = Object.fromEntries(Object.entries(c.style ?? {}).filter(([key]) => !LAYOUT_KEYS.test(key)));
      const absolute = c.style?.position === "absolute" && k === 1 && !group.rotate;
      const node = m?.el.querySelector(`[data-child="${c.id}"]`);
      const r = absolute
        ? { x: gp.x + Number(c.style?.left ?? 0), y: gp.y + Number(c.style?.top ?? 0), w: c.w ?? (Number.parseFloat(String(c.style?.width ?? "")) || undefined), h: c.h }
        : node && m
          ? m.rectOf(node)
          : { x: gp.x, y: gp.y, w: c.w, h: c.h };
      const base = { ...c, x: Math.round(r.x), y: Math.round(r.y), anchor: group.anchor, style: Object.keys(style).length ? style : undefined, opacity: fade * (c.opacity ?? 1) === 1 ? undefined : fade * (c.opacity ?? 1) };
      const w = r.w === undefined ? undefined : Math.round(r.w);
      const h = r.h === undefined ? undefined : Math.round(r.h);
      if (c.type === "text") return { ...base, w, size: Math.round(c.size * k * 100) / 100, leading: c.leading ? Math.round(c.leading * k * 100) / 100 : undefined } as Layer;
      if (c.type === "chip" || c.type === "group") return { ...base, scale: (c.scale ?? 1) * k === 1 ? undefined : (c.scale ?? 1) * k } as Layer;
      if (c.type === "logo") return { ...base, h } as Layer;
      if (c.type === "phone") return { ...base, w } as Layer;
      return { ...base, w, h } as Layer;
    });
    const layers = target.layers.flatMap((l) => (l.id === groupId ? freed : [l]));
    commit({ ...doc, frames: doc.frames.map((f) => (f.id === frameId ? { ...f, layers } : f)) });
    setSelection({ frame: frameId, layer: freed[0]?.id, extra: freed.length > 1 ? freed.slice(1).map((l) => l.id) : undefined });
  }

  async function exportLayers(frameId: string, layerIds: string[]) {
    try {
      const picking = pickExportFolder();
      const dir = picking ? await picking : null;
      if (picking && !dir) return;
      setStatus("Exportando camada…");
      await flush();
      const { files } = await api.exportLayers(doc.id, format.id, frameId, layerIds);
      const where = await saveExport(files, `${doc.id}-${format.id}-camadas`, dir);
      setStatus(`PNG transparente em ${where}`);
    } catch (error) {
      setStatus(`Falhou: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async function saveReference() {
    if (!doc) return;
    setStatus("Salvando referência…");
    try {
      await flush();
      const { files } = await api.export(doc.id, format.id);
      await referencesApi.create({ kind: "post", fromFile: files[0], title: doc.name, source: "studio", tags: ["post"] });
      setStatus("Salvo em Referências");
    } catch (error) {
      setStatus(`Falhou: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async function copyRef(frameId: string, layerId?: string) {
    if (!doc) return;
    const ref = `vm:${doc.id}/${frameId}${layerId ? `/${layerId}` : ""}`;
    try {
      await navigator.clipboard.writeText(ref);
      setStatus(`Copiado ${ref}`);
    } catch {
      setStatus(ref);
    }
  }

  function addLayer(made: Layer) {
    if (!frame) return;
    updateFrame(frame.id, (f) => ({ ...f, layers: [...f.layers, made] }));
    setSelection({ frame: frame.id, layer: made.id });
  }

  function addLayers(made: Layer[], aboveBackground = false) {
    if (!frame || !made.length) return;
    updateFrame(frame.id, (f) => {
      if (!aboveBackground) return { ...f, layers: [...f.layers, ...made] };
      const bg = backgroundLayer(f);
      const index = bg ? f.layers.indexOf(bg) + 1 + (f.layers[f.layers.indexOf(bg) + 1]?.type === "screen" ? 1 : 0) : 0;
      return { ...f, layers: [...f.layers.slice(0, index), ...made, ...f.layers.slice(index)] };
    });
    setSelection({ frame: frame.id, layer: made[made.length - 1].id });
  }

  function insertLayers(made: Layer[], below: boolean) {
    if (!frame || !made.length) return;
    addLayers(made, below);
    const top = made.filter((l) => l.type !== "screen");
    setSelection({ frame: frame.id, layer: top[0]?.id, extra: top.length > 1 ? top.slice(1).map((l) => l.id) : undefined });
  }

  function startSave(frameId: string, layerIds: string[]) {
    const target = doc.frames.find((f) => f.id === frameId);
    if (!target) return;
    const top = layerIds.filter((id) => target.layers.some((l) => l.id === id));
    if (!top.length) {
      setStatus("Selecione camadas soltas (fora de grupo) para salvar como elemento.");
      return;
    }
    const draft = elementFromSelection(target, top, placeOf, measure, size);
    if (!draft) return;
    const first = target.layers.find((l) => l.id === top[0]);
    setSaving({ key: `${frameId}:${top.join(",")}`, draft, name: top.length === 1 && first ? first.name : "", preview: previewFor(target.background) });
  }

  async function saveElement(meta: { name: string; group?: string; preview: Preview }) {
    if (!saving) return;
    await putElement({ id: elementId(meta.name), ...meta, ...saving.draft, createdAt: new Date().toISOString() });
    setSaving(null);
    setStatus(`Elemento “${meta.name}” salvo em Elementos › Salvos.`);
  }

  function reorderLayer(fromId: string, toId: string, pos: "above" | "below") {
    if (!frame || fromId === toId) return;
    updateFrame(frame.id, (f) => {
      const moving = f.layers.find((l) => l.id === fromId);
      if (!moving) return f;
      const rest = f.layers.filter((l) => l.id !== fromId);
      const at = rest.findIndex((l) => l.id === toId);
      if (at < 0) return f;
      const index = pos === "above" ? at + 1 : at;
      return { ...f, layers: [...rest.slice(0, index), moving, ...rest.slice(index)] };
    });
  }

  function moveLayer(dir: 1 | -1) {
    if (!frame || !layer || !topLevel) return;
    const i = frame.layers.findIndex((l) => l.id === layer.id);
    const j = i + dir;
    if (j < 0 || j >= frame.layers.length) return;
    updateFrame(frame.id, (f) => {
      const layers = [...f.layers];
      [layers[i], layers[j]] = [layers[j], layers[i]];
      return { ...f, layers };
    });
  }

  function frameAction(action: string) {
    if (!doc || !frame) return;
    const i = doc.frames.findIndex((f) => f.id === frame.id);
    if (action === "add") {
      const copy = cloneFrame(frame, `Tela ${doc.frames.length + 1}`);
      commit({ ...doc, frames: [...doc.frames.slice(0, i + 1), copy, ...doc.frames.slice(i + 1)] });
      setSelection({ frame: copy.id });
    }
    if (action === "remove" && doc.frames.length > 1) {
      commit({ ...doc, frames: doc.frames.filter((f) => f.id !== frame.id) });
      setSelection(null);
    }
    if (action === "left" || action === "right") {
      const j = i + (action === "left" ? -1 : 1);
      if (j < 0 || j >= doc.frames.length) return;
      const frames = [...doc.frames];
      [frames[i], frames[j]] = [frames[j], frames[i]];
      commit({ ...doc, frames });
    }
    if (action === "wider" || action === "narrower") {
      const width = Math.max(2160, doc.base.width + (action === "wider" ? 1080 : -1080));
      commit({ ...doc, base: { ...doc.base, width } });
    }
  }

  const ids = selectedIds(selection);
  const placeOf = (l: Layer) => place(l, size, doc.base, overrides?.[l.id], frame?.layers);
  const keyState = React.useRef({ frame, layer, doc, placement, topLevel, ids, blocked: false });
  keyState.current = { frame, layer, doc, placement, topLevel, ids, blocked: !!menu || sheet || !!reframe };

  const topIds = frame ? ids.filter((id) => isTopLevel(frame, id)) : [];
  const allTop = !!ids.length && topIds.length === ids.length;

  function placeAtView(made: Layer[], frameId: string, at?: { x: number; y: number }): Layer[] {
    const movable = made.filter((l) => !l.fill && l.type !== "screen");
    const box = boundsOf(movable);
    if (!box) return made;
    if (at) return shiftLayers(made, at.x - box.x, at.y - box.y);
    const area = visibleArea(frameId);
    if (!area || inside(area, box.x + box.w / 2, box.y + box.h / 2)) return made;
    return shiftLayers(made, area.x + area.w / 2 - (box.x + box.w / 2), area.y + area.h / 2 - (box.y + box.h / 2));
  }

  function insertType(type: Layer["type"]) {
    if (!frame) return;
    const made = newLayer(type, size, clips);
    const area = visibleArea(frame.id);
    if (!area || made.fill) return addLayer(made);
    const { w, h } = roughSize(made);
    addLayer({ ...made, x: Math.round(area.x + area.w / 2 - w / 2), y: Math.round(area.y + area.h / 2 - h / 2) } as Layer);
  }

  function pasteStash(stash: Stash, at?: { x: number; y: number }) {
    const into = frame ?? doc.frames[0];
    if (!into) return;
    const made = placeAtView(cloneForPaste(stash, { doc: doc.id, frame: into.id, base: doc.base }), into.id, at);
    updateFrame(into.id, (f) => ({ ...f, layers: [...f.layers, ...made] }));
    const top = made.filter((l) => l.type !== "screen");
    setSelection({ frame: into.id, layer: top[0]?.id, extra: top.length > 1 ? top.slice(1).map((l) => l.id) : undefined });
    setStatus(`${top.length === 1 ? "Camada colada" : `${top.length} camadas coladas`}${stash.doc === doc.id ? "" : ` de ${docs?.find((d) => d.id === stash.doc)?.name ?? stash.doc}`}`);
  }

  async function pasteFromClipboard(at?: { x: number; y: number }) {
    let stash: Stash | undefined;
    try {
      stash = resolvePaste(await navigator.clipboard.readText(), docs);
    } catch {
      stash = undefined;
    }
    stash ??= lastStash();
    if (stash) pasteStash(stash, at);
    else setStatus("Nada para colar. Copie uma camada com ⌘C primeiro.");
  }

  function copySelection(cut = false) {
    if (!frame) return;
    const ref = ids.length ? stashLayers(doc, frame.id, ids) : undefined;
    if (!ref) {
      void copyRef(frame.id, layer?.id);
      return;
    }
    void navigator.clipboard.writeText(ref).catch(() => undefined);
    if (cut) {
      removeLayers(frame.id, ids);
      setSelection({ frame: frame.id });
      setStatus(ids.length > 1 ? `${ids.length} camadas recortadas. Cole com ⌘V.` : "Camada recortada. Cole com ⌘V.");
    } else setStatus(ids.length > 1 ? `${ids.length} camadas copiadas. Cole com ⌘V em qualquer peça.` : `Copiado ${ref}. Cole com ⌘V em qualquer peça.`);
  }

  function arrange(op: Arrange) {
    if (!frame || !allTop) return;
    updateFrame(frame.id, (f) => {
      const layers = arrangeLayers(f.layers, ids, op, backgroundLayer(f)?.id);
      return layers === f.layers ? f : { ...f, layers };
    });
  }

  function toggleFlag(key: "locked" | "hidden") {
    if (!frame || !ids.length) return;
    const targets = ids.map((id) => findLayer(frame.layers, id)).filter((l): l is Layer => !!l);
    const on = targets.every((l) => (key === "hidden" ? placeOf(l).hidden ?? l.hidden : l[key]));
    updateLayers(frame.id, targets.map((l) => ({ id: l.id, patch: { [key]: on ? undefined : true } })));
    setStatus(`${targets.length > 1 ? `${targets.length} camadas` : "Camada"} ${key === "locked" ? (on ? "desbloqueada" : "bloqueada") : on ? "visível" : "oculta"}${targets.length > 1 ? "s" : ""}`);
  }

  function startReframe(frameId: string, layerId: string) {
    const owner = doc.frames.find((f) => f.id === frameId);
    const target = owner && findLayer(owner.layers, layerId);
    if (!canReframe(target)) return;
    setSelection({ frame: frameId, layer: layerId });
    setEditing(null);
    if (target.locked) return setStatus("Camada bloqueada. Desbloqueie (⌘⇧L) para reenquadrar.");
    const host = document.querySelector<HTMLElement>(`[data-frame-host="${CSS.escape(frameId)}"]`);
    const setup = host ? measureReframe(host, layerId) : "A foto não está visível.";
    if (typeof setup === "string") return setStatus(setup);
    reframePushed.current = false;
    setReframe({ frame: frameId, layer: layerId, setup });
    setStatus("Reenquadrando: arraste a foto, role para zoom. ↵ confirma, Esc desfaz.");
  }

  function reframeChange(framing: Framing) {
    if (!reframe) return;
    if (!reframePushed.current) {
      reframePushed.current = true;
      history.current.undo.push(doc);
      history.current.redo = [];
    }
    updateLayer(reframe.frame, reframe.layer, framing, false);
  }

  function reframeEnd(cancel: boolean) {
    if (cancel && reframePushed.current) {
      const before = history.current.undo.pop();
      if (before) put(before);
    }
    reframePushed.current = false;
    setReframe(null);
    setStatus(cancel ? "Enquadramento desfeito." : null);
  }

  function enter() {
    if (!frame || !layer || ids.length !== 1) return;
    if (canReframe(layer)) return startReframe(frame.id, layer.id);
    if (topLevel && (layer.type === "text" || layer.type === "chip" || layer.type === "group")) setEditing(layer.id);
  }

  function run(id: CommandId, event?: KeyboardEvent) {
    if (id === "undo" || id === "redo") return undo(id);
    if (id === "sheet") return setSheet((o) => !o);
    if (id === "insertText") return insertType("text");
    if (id === "insertRect") return insertType("rect");
    if (id === "insertImage") return insertType("image");
    if (!frame) return;
    if (id === "selectAll") {
      const all = selectableLayers(frame).map((l) => l.id);
      return setSelection(all.length ? { frame: frame.id, layer: all[0], extra: all.length > 1 ? all.slice(1) : undefined } : { frame: frame.id });
    }
    if (id === "nextLayer" || id === "prevLayer") {
      const next = cycleLayer(frame, topLevel ? layer?.id : undefined, id === "nextLayer" ? 1 : -1);
      return next ? setSelection({ frame: frame.id, layer: next }) : undefined;
    }
    if (id === "copy") return copySelection();
    if (id === "deselect") return setSelection(layer ? { frame: frame.id } : null);
    if (!layer) return;
    if (id === "cut") return allTop ? copySelection(true) : undefined;
    if (id === "remove") {
      removeLayers(frame.id, ids);
      return setSelection({ frame: frame.id });
    }
    if (id === "saveElement") return startSave(frame.id, ids);
    if (id === "group") return groupLayers(frame.id, ids);
    if (id === "ungroup") return layer.type === "group" && topLevel ? ungroupLayer(frame.id, layer.id) : undefined;
    if (id === "duplicate") {
      if (!topLevel || ids.length !== 1) return;
      const copy = duplicateLayer(frame.id, layer.id, 24);
      return copy ? setSelection({ frame: frame.id, layer: copy }) : undefined;
    }
    if (id === "forward" || id === "backward" || id === "front" || id === "back") return arrange(id);
    if (id === "lock") return toggleFlag("locked");
    if (id === "hide") return toggleFlag("hidden");
    if (id === "enter") return enter();
    if ((id === "nudge" || id === "nudgeFar") && event && placement) {
      const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const step = arrows[event.key];
      const k = id === "nudgeFar" ? 10 : 1;
      if (!step) return;
      updateLayers(
        frame.id,
        ids.flatMap((i) => {
          const l = frame.layers.find((x) => x.id === i);
          if (!l || l.locked) return [];
          const p = placeOf(l);
          return [{ id: i, patch: { x: p.x + step[0] * k, y: p.y + step[1] * k } }];
        }),
      );
    }
  }

  const runRef = React.useRef(run);
  runRef.current = run;

  React.useEffect(() => {
    loadKeyboardLayout();
    window.addEventListener("focus", loadKeyboardLayout);
    return () => window.removeEventListener("focus", loadKeyboardLayout);
  }, []);

  React.useEffect(() => {
    if (reframe && (selection?.frame !== reframe.frame || selection?.layer !== reframe.layer)) reframeEnd(false);
  });

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (event.defaultPrevented || target.isContentEditable || target.closest("input, textarea, select")) return;
      const { frame, doc, blocked } = keyState.current;
      if (blocked || !doc) return;
      const hit = matchShortcut(event);
      if (!hit) return;
      const row = !!target.closest("[data-layer-row]");
      const control = target !== document.body && !!target.closest("button, a, [role=button], [role=menuitem], [tabindex]");
      if (control && (hit.id === "enter" || ((hit.id === "nextLayer" || hit.id === "prevLayer") && !row))) return;
      if (hit.id === "copy" && window.getSelection()?.toString()) return;
      if (!frame && hit.id !== "sheet" && hit.id !== "undo" && hit.id !== "redo" && hit.id !== "deselect") return;
      event.preventDefault();
      runRef.current(hit.id, event);
    }
    function onPaste(event: ClipboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select"))) return;
      if (keyState.current.blocked) return;
      const stash = resolvePaste(event.clipboardData?.getData("text") ?? "", docs);
      if (!stash) return;
      event.preventDefault();
      pasteRef.current(stash);
    }
    function onContextMenu(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest?.('[data-slot="studio-canvas"]') || target.closest("[data-panel-id], [data-workspace-overlay]")) return;
      event.preventDefault();
      if (target.closest("[data-reframe]")) return;
      menuRef.current(event, target);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("paste", onPaste);
    window.addEventListener("contextmenu", onContextMenu);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("paste", onPaste);
      window.removeEventListener("contextmenu", onContextMenu);
    };
  }, [docs]);

  const pasteRef = React.useRef(pasteStash);
  pasteRef.current = pasteStash;

  function openMenu(event: MouseEvent, target: HTMLElement) {
    const host = target.closest<HTMLElement>("[data-frame-host]");
    const frameId = host?.dataset.frameHost ?? frame?.id ?? doc.frames[0]?.id;
    if (!frameId) return;
    const owner = doc.frames.find((f) => f.id === frameId);
    const layerId = host ? target.closest<HTMLElement>("[data-frame-view] > [data-layer]")?.dataset.layer : undefined;
    if (owner && layerId) {
      const current = selection?.frame === frameId ? ids : [];
      const hitLayer = owner.layers.find((l) => l.id === layerId);
      const keepsNested = current.length === 1 && hitLayer?.type === "group" && !!findLayer(hitLayer.children, current[0]);
      if (!current.includes(layerId) && !keepsNested) setSelection({ frame: frameId, layer: layerId });
      setEditing(null);
      return setMenu({ x: event.clientX, y: event.clientY, kind: "layer", frame: frameId });
    }
    setSelection({ frame: frameId });
    setMenu({ x: event.clientX, y: event.clientY, kind: "canvas", frame: frameId, point: framePoint(frameId, event.clientX, event.clientY) });
  }

  const menuRef = React.useRef(openMenu);
  menuRef.current = openMenu;

  function rowMenu(event: React.MouseEvent, l: Layer, depth: number) {
    if (!frame) return;
    event.preventDefault();
    if (!ids.includes(l.id) || depth > 0) setSelection({ frame: frame.id, layer: l.id });
    setMenu({ x: event.clientX, y: event.clientY, kind: "layer", frame: frame.id });
  }

  function menuEntries(): MenuEntry[] {
    if (!menu) return [];
    const common = { run, shortcutLabel, commandLabel, paste: (at?: { x: number; y: number }) => void pasteFromClipboard(at) };
    if (menu.kind === "canvas" || !layer || !frame) return canvasEntries({ ...common, point: menu.point, openElements: () => setElementsOpen(true), openSheet: () => setSheet(true) });
    const targets = ids.map((id) => findLayer(frame.layers, id)).filter((l): l is Layer => !!l);
    return layerEntries({
      ...common,
      layer,
      many: ids.length > 1,
      topLevel,
      allTop,
      locked: targets.every((l) => l.locked),
      hidden: targets.every((l) => placeOf(l).hidden ?? l.hidden),
      reframe: canReframe(layer),
      copyRef: () => void copyRef(frame.id, layer.id),
      exportPng: () => void exportLayers(frame.id, ids),
    });
  }

  const slots: Layer[] = [];
  const tree: { layer: Layer; depth: number }[] = [];
  if (frame) {
    const bgId = backgroundLayer(frame)?.id;
    walk(frame.layers, (l) => {
      if (l.slot && l.id !== bgId && !l.hidden) slots.push(l);
    });
    const visit = (layers: Layer[], depth: number) => {
      for (const l of [...layers].reverse()) {
        tree.push({ layer: l, depth });
        if (l.type === "group" && (depth > 0 || selection?.layer === l.id || (layer && findLayer(l.children, layer.id)))) visit(l.children, depth + 1);
      }
    };
    visit(frame.layers, 0);
  }

  const reframeOwner = reframe ? doc.frames.find((f) => f.id === reframe.frame) : undefined;
  const reframeLayer = reframe && reframeOwner ? findLayer(reframeOwner.layers, reframe.layer) : undefined;
  const reframeView =
    reframe && reframeLayer?.type === "image"
      ? { ...reframe, image: reframeLayer, onChange: reframeChange, onDone: () => reframeEnd(false), onCancel: () => reframeEnd(true) }
      : null;

  const closeElements = React.useCallback(() => setElementsOpen(false), []);
  const saveLabel = save === "saving" ? "Salvando…" : save === "error" ? "Erro ao salvar" : doc ? `posts/${doc.id}.json` : "";
  const insertAt = { x: Math.round(size.width * 0.12), y: Math.round(size.height * 0.45) };

  const docPanel = (
    <Panel title={KIND_LABEL[kind]} className="max-h-full w-[300px]">
      <PanelSection title={doc.name} description={doc.source ? `Base: ${doc.source}` : undefined} {...fold("doc")}>
        <TextInput name="Nome" value={doc.name} commitOnBlur onValueChange={(name) => commit({ ...doc, name })} />
        <Select
          name="Público"
          value={audienceOfDoc(doc)}
          onValueChange={(audience) => commit({ ...doc, audience: audience as DocAudience })}
          options={DOC_AUDIENCES.map((a) => ({ label: a.label, value: a.id }))}
        />
        <Select
          name="Estilo"
          value={doc.style ?? ""}
          onValueChange={(style) => commit({ ...doc, style: style || undefined })}
          options={[{ label: "Sem estilo", value: "" }, ...STYLES.map((s) => ({ label: s.id, value: s.id }))]}
        />
        <TopicPicker value={doc.topics ?? []} onChange={(topics) => commit({ ...doc, topics })} />
        <Actions
          name="Ações"
          showLabel={false}
          buttonColumns={2}
          actions={[
            { value: "export", label: "Exportar" },
            { value: "duplicate", label: "Duplicar" },
            { value: "reference", label: "Referência" },
            { value: "delete", label: "Excluir" },
          ]}
          actionStates={{ export: { loading: status === "Exportando…" } }}
          onAction={(action) => {
            if (action === "export") void exportDoc();
            if (action === "duplicate") duplicateDoc();
            if (action === "reference") void saveReference();
            if (action === "delete" && window.confirm(`Excluir "${doc.name}"? Apaga posts/${doc.id}.json.`)) {
              void remove(doc.id);
              onClose();
            }
          }}
        />
        <p className="font-mono text-[10.5px] leading-4 text-[color:color-mix(in_oklab,var(--foreground)_50%,transparent)]">
          {status ?? saveLabel}
          {!native ? ` · ajustes de posição valem só em ${format.label}` : ""}
        </p>
        {format.safe || format.circle || format.slices ? <Switch name="Guias do formato" checked={guides} onCheckedChange={setGuides} /> : null}
      </PanelSection>

      {frame ? (
        <PanelSection title={doc.frames.length > 1 ? `Fundo · ${frame.name}` : "Fundo"} {...fold("background")}>
          <BackgroundPicker frame={frame} onChange={(next) => updateFrame(frame.id, () => next)} />
        </PanelSection>
      ) : null}

      {frame && slots.length ? (
        <PanelSection title={doc.frames.length > 1 ? `Conteúdo · ${frame.name}` : "Conteúdo"} {...fold("content")}>
          {slots.map((l) => (
            <ContentFields key={l.id} layer={l} onChange={(patch) => updateLayer(frame.id, l.id, patch)} />
          ))}
        </PanelSection>
      ) : null}

      {frame ? (
        <PanelSection title="Tela" {...fold("frame")}>
          <TextInput name="Nome" value={frame.name} commitOnBlur onValueChange={(name) => updateFrame(frame.id, (f) => ({ ...f, name }))} />
          <Actions name="Referência" showLabel={false} buttonColumns={1} actions={[{ value: "ref", label: "Copiar ID do quadro  ⌘C" }]} onAction={() => void copyRef(frame.id)} />
          {(kind === "sequence" && doc.format === "carousel") || kind === "deck" ? (
            <Actions
              name="Telas"
              showLabel={false}
              buttonColumns={2}
              actions={[
                { value: "add", label: kind === "deck" ? "Duplicar slide" : "Duplicar tela" },
                { value: "remove", label: kind === "deck" ? "Remover slide" : "Remover tela" },
                { value: "left", label: "← Mover" },
                { value: "right", label: "Mover →" },
              ]}
              actionStates={{ remove: { disabled: doc.frames.length < 2 } }}
              onAction={frameAction}
            />
          ) : null}
          {format.slices ? (
            <Actions
              name="Largura"
              showLabel={false}
              buttonColumns={2}
              actions={[
                { value: "narrower", label: "− 1 tela" },
                { value: "wider", label: "+ 1 tela" },
              ]}
              onAction={frameAction}
            />
          ) : null}
        </PanelSection>
      ) : null}
    </Panel>
  );

  const saveForm = saving ? (
    <SaveElementForm key={saving.key} draft={saving.draft} name={saving.name} preview={saving.preview} onSave={saveElement} onCancel={() => setSaving(null)} />
  ) : null;
  const statusLine = status ? (
    <p className="px-3 pt-2 font-mono text-[10.5px] leading-4 text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]">{status}</p>
  ) : null;
  const multi = frame && ids.length > 1 ? ids.map((id) => frame.layers.find((l) => l.id === id)).filter((l): l is Layer => !!l) : [];
  const panel =
    frame && multi.length > 1 ? (
      <Panel title="Design" className="max-h-full w-[280px]">
        {statusLine}
        {saveForm}
        <MultiDesign
          items={multi.map((l) => ({ layer: l, placement: placeOf(l) }))}
          onPatch={(patches) => updateLayers(frame.id, patches)}
          onRemove={() => {
            removeLayers(frame.id, ids);
            setSelection({ frame: frame.id });
          }}
          onExport={() => void exportLayers(frame.id, ids)}
          onGroup={() => groupLayers(frame.id, ids)}
          size={size}
          onSaveElement={() => startSave(frame.id, ids)}
        />
      </Panel>
    ) : frame && layer ? (
      <Panel title="Design" className="max-h-full w-[280px]">
        {statusLine}
        {saveForm}
        <LayerDesign
          key={layer.id}
          layer={layer}
          placement={placement}
          nested={!topLevel}
          size={size}
          onChange={(patch) => updateLayer(frame.id, layer.id, patch)}
          onPlace={(patch) => updateLayer(frame.id, layer.id, patch)}
          actions={{
            forward: topLevel ? () => moveLayer(1) : undefined,
            backward: topLevel ? () => moveLayer(-1) : undefined,
            duplicate: topLevel
              ? () => {
                  const id = duplicateLayer(frame.id, layer.id, 24);
                  if (id) setSelection({ frame: frame.id, layer: id });
                }
              : undefined,
            remove: () => {
              removeLayer(frame.id, layer.id);
              setSelection({ frame: frame.id });
            },
            copyRef: () => void copyRef(frame.id, layer.id),
            exportPng: topLevel ? () => void exportLayers(frame.id, [layer.id]) : undefined,
            ungroup: topLevel && layer.type === "group" ? () => ungroupLayer(frame.id, layer.id) : undefined,
            saveElement: topLevel && layer.type !== "screen" ? () => startSave(frame.id, [layer.id]) : undefined,
          }}
        />
      </Panel>
    ) : (
      docPanel
    );

  const INSERT: { type: Layer["type"]; icon: React.ReactNode }[] = [
    { type: "text", icon: <TextT /> },
    { type: "image", icon: <ImageIcon /> },
    { type: "rect", icon: <Square /> },
    { type: "phone", icon: <DeviceMobile /> },
    { type: "clip", icon: <FilmStrip /> },
    { type: "chip", icon: <Cards /> },
    { type: "logo", icon: <Shapes /> },
    { type: "effect", icon: <Sparkle /> },
  ];

  const leftPanel = frame ? (
    <Panel title={doc.frames.length > 1 ? `Camadas · ${frame.name}` : "Camadas"} className="max-h-full w-[240px]">
      <div className="flex flex-col gap-2 px-2 pt-1 pb-2">
        <div className="grid grid-cols-8 justify-items-center">
          {INSERT.map((t) => (
            <IconButton key={t.type} label={`Inserir ${TYPE_LABEL[t.type].toLowerCase()}`} onClick={() => insertType(t.type)}>
              {t.icon}
            </IconButton>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setElementsOpen((o) => !o)}
          className={cn(
            "flex h-7 cursor-pointer items-center justify-between rounded-lg border px-2 text-xs transition-colors",
            "border-[color:color-mix(in_oklab,var(--border)_12%,transparent)] hover:border-[color:color-mix(in_oklab,var(--border)_20%,transparent)]",
            elementsOpen && "bg-[color:color-mix(in_oklab,var(--primary)_22%,transparent)]",
          )}
        >
          <span>+ Elementos…</span>
          <span className="opacity-50">{elementsOpen ? "fechar" : "abrir"}</span>
        </button>
      </div>
      <div
        className="flex min-h-0 flex-col gap-px overflow-y-auto border-t border-[color:color-mix(in_oklab,var(--border)_8%,transparent)] px-1.5 py-1.5"
        onDragEnd={() => {
          dragging.current = null;
          setDropHint(null);
        }}
      >
        {tree.map(({ layer: l, depth }) => (
          <div key={l.id} className="contents" data-layer-row={l.id} onContextMenu={(event) => rowMenu(event, l, depth)}>
          <LayerRow
            layer={l}
            depth={depth}
            active={ids.includes(l.id)}
            onSelect={(shift) => setSelection(shift && depth === 0 && isTopLevel(frame, selection?.layer ?? "") ? toggleSelection(selection, frame.id, l.id) : { frame: frame.id, layer: l.id })}
            onToggle={(key) => updateLayer(frame.id, l.id, { [key]: !l[key] || undefined })}
            drop={depth === 0 && dropHint?.id === l.id ? dropHint.pos : undefined}
            onDragStart={depth === 0 ? () => (dragging.current = l.id) : undefined}
            onDragOver={depth === 0 ? (pos) => dragging.current && setDropHint((h) => (h?.id === l.id && h.pos === pos ? h : { id: l.id, pos })) : undefined}
            onDrop={() => {
              if (dragging.current && dropHint) reorderLayer(dragging.current, dropHint.id, dropHint.pos);
              dragging.current = null;
              setDropHint(null);
            }}
          />
          </div>
        ))}
      </div>
    </Panel>
  ) : null;

  const frames = kind === "post" ? doc.frames.slice(0, 1) : doc.frames;
  const vertical = kind === "deck";
  const artboard = vertical
    ? { width: size.width, height: size.height * frames.length + FRAME_GAP * (frames.length - 1), label: `${doc.id}-${format.id}-${frames.length}-v` }
    : { width: size.width * frames.length + FRAME_GAP * (frames.length - 1), height: size.height, label: `${doc.id}-${format.id}-${frames.length}-${size.width}` };

  return (
    <AudienceContext.Provider value={audienceOfDoc(doc)}>
    <ClipsProvider clips={clips} mode="play">
    <Workspace
      artboard={artboard}
      panel={panel}
      bare
      leftPanel={
        <div className="relative flex max-h-full min-h-0 items-start gap-2">
          {leftPanel}
          {elementsOpen && frame ? <ElementsPanel base={doc.base} insertAt={insertAt} onInsert={insertLayers} onClose={closeElements} /> : null}
        </div>
      }
      fitMode={vertical ? "width" : "contain"}
      onBackgroundPointerDown={() => setSelection(null)}
      toolbar={<FormatBar formats={formats} current={format.id} onSelect={(id) => setViewFormat(id)} back={onClose} onHelp={() => setSheet(true)} />}
    >
      <LiveEffects.Provider value>
      <PostCanvas
          doc={{ ...doc, frames }}
          format={format}
          size={size}
          selection={selection}
          guides={guides}
          onSelect={setSelection}
          onMoveStart={() => {
            history.current.undo.push(doc);
            history.current.redo = [];
          }}
          onMove={(f, moves) => updateLayers(f, moves.map((m) => ({ id: m.id, patch: { x: m.x, y: m.y } })), false)}
          onDuplicate={(f, l) => duplicateLayer(f, l)}
          onEdit={(f, l, patch) => updateLayer(f, l, patch)}
          onTransform={(f, l, patch) => updateLayer(f, l, patch, false)}
          editing={editing}
          onEditing={setEditing}
          onReframe={startReframe}
          reframe={reframeView}
        />
      </LiveEffects.Provider>
    </Workspace>
    <CanvasMenu menu={menu ? { x: menu.x, y: menu.y, entries: menuEntries() } : null} onClose={() => setMenu(null)} />
    <ShortcutSheet open={sheet} onOpenChange={setSheet} />
    </ClipsProvider>
    </AudienceContext.Provider>
  );
}
