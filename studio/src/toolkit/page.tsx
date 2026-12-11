import * as React from "react";
import { ArrowClockwise, ArrowCounterClockwise, ArrowDown, ArrowUp, DiceFive, Eye, EyeSlash, Pause, Play, Plus, Trash } from "@phosphor-icons/react";
import { Actions, Panel, PanelSection, PanelSurface, Segmented, TextInput } from "@/ui";
import { cn } from "@/ui/lib/utils";
import { Workspace } from "@/shell/workspace";
import { slugify, uid, type BlendMode } from "@/posts/model";
import { NumberField } from "@/posts/fields";
import { IconButton, MiniSelect } from "@/posts/props";
import { cssColor } from "@/posts/tokens";
import { EFFECTS, EFFECT_BY_ID, GROUPS, PALETTES, applyPalette, vary, type EffectGroup, type StackItem } from "./effects";
import { EffectView, gradientCss } from "./effect-view";
import { EffectControls } from "./controls";
import { EffectThumb, PresetThumb } from "./thumb";
import { matchesTags, presetTags, usePresets, type EffectPreset, type EffectTag } from "./presets";
import { TagFilter, TagPicker } from "./tags";

const SIZES = [
  { id: "slide", label: "16:9", width: 1920, height: 1080 },
  { id: "feed", label: "4:5", width: 1080, height: 1350 },
  { id: "story", label: "9:16", width: 1080, height: 1920 },
  { id: "square", label: "1:1", width: 1080, height: 1080 },
  { id: "banner", label: "Banner", width: 1584, height: 396 },
];

const EXPORT_SCALES = [
  { value: "1", label: "Tamanho do formato" },
  { value: "2", label: "2× (alta resolução)" },
  { value: "4k", label: "4K 3840 de largura" },
];

const BLENDS: { value: string; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "screen", label: "Clarear (screen)" },
  { value: "overlay", label: "Sobrepor (overlay)" },
  { value: "soft-light", label: "Luz suave" },
  { value: "multiply", label: "Multiplicar" },
  { value: "color-dodge", label: "Subexposição" },
  { value: "lighten", label: "Clarear cor" },
  { value: "darken", label: "Escurecer" },
  { value: "luminosity", label: "Luminosidade" },
];

type Tab = EffectGroup | "salvos";
type State = { name: string; preset?: string; stack: StackItem[]; tags: EffectTag[] };

const item = (effect: string, params = {}): StackItem => ({ id: uid("s"), effect, params, blend: EFFECT_BY_ID[effect]?.blend });

const STARTER: StackItem[] = [item("meshGradient", { frame: 6000 }), { ...item("grain"), opacity: 0.8 }];

function presetStack(p: EffectPreset): StackItem[] {
  return p.stack?.length ? structuredClone(p.stack) : [item(p.effect, structuredClone(p.params))];
}

function readHashEffect(): string | undefined {
  const id = window.location.hash.split("/")[2];
  return id && EFFECT_BY_ID[id] ? id : undefined;
}

function useHistory(initial: State) {
  const [state, setState] = React.useState(initial);
  const past = React.useRef<State[]>([]);
  const future = React.useRef<State[]>([]);
  const commit = React.useCallback((next: State | ((s: State) => State), record = true) => {
    setState((s) => {
      const value = typeof next === "function" ? next(s) : next;
      if (record) {
        past.current = [...past.current.slice(-40), s];
        future.current = [];
      }
      return value;
    });
  }, []);
  const undo = () => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current.push(state);
    setState(prev);
  };
  const redo = () => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(state);
    setState(next);
  };
  return { state, commit, undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0 };
}

export function ToolkitPage() {
  const presets = usePresets();
  const hashEffect = readHashEffect();
  const { state, commit, undo, redo, canUndo, canRedo } = useHistory({ name: "Fundo da marca", stack: hashEffect ? [item(hashEffect)] : STARTER, tags: [] });
  const [selId, setSelId] = React.useState<string>(state.stack[0].id);
  const [tab, setTab] = React.useState<Tab>(hashEffect ? EFFECT_BY_ID[hashEffect].group : "gradiente");
  const [sizeId, setSizeId] = React.useState("slide");
  const [playing, setPlaying] = React.useState(true);
  const [status, setStatus] = React.useState<React.ReactNode>(null);
  const [scale, setScale] = React.useState("1");
  const [busy, setBusy] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<EffectTag[]>([]);
  const size = SIZES.find((s) => s.id === sizeId) ?? SIZES[0];
  const sel = state.stack.find((s) => s.id === selId) ?? state.stack[state.stack.length - 1];
  const def = sel ? EFFECT_BY_ID[sel.effect] : undefined;
  const animated = state.stack.some((s) => !s.hidden && EFFECT_BY_ID[s.effect]?.animated);

  const setItem = (id: string, patch: Partial<StackItem>, record = true) => commit((s) => ({ ...s, stack: s.stack.map((x) => (x.id === id ? { ...x, ...patch } : x)) }), record);

  function pickEffect(effect: string, asLayer: boolean) {
    if (asLayer || !sel) {
      const next = item(effect);
      commit((s) => ({ ...s, stack: [...s.stack, next] }));
      setSelId(next.id);
      return;
    }
    setItem(sel.id, { effect, params: {}, blend: EFFECT_BY_ID[effect]?.blend ?? sel.blend });
  }

  function loadPreset(p: EffectPreset) {
    const stack = presetStack(p);
    commit({ name: p.name, preset: p.id, stack, tags: presetTags(p) });
    setSelId(stack[0].id);
  }

  function move(dir: 1 | -1) {
    if (!sel) return;
    commit((s) => {
      const i = s.stack.findIndex((x) => x.id === sel.id);
      const j = i + dir;
      if (j < 0 || j >= s.stack.length) return s;
      const stack = [...s.stack];
      [stack[i], stack[j]] = [stack[j], stack[i]];
      return { ...s, stack };
    });
  }

  function remove(id: string) {
    commit((s) => (s.stack.length > 1 ? { ...s, stack: s.stack.filter((x) => x.id !== id) } : s));
    if (id === selId) setSelId(state.stack.find((x) => x.id !== id)?.id ?? "");
  }

  function palette(id: string) {
    const p = PALETTES.find((x) => x.id === id)!;
    commit((s) => ({ ...s, stack: s.stack.map((x) => (EFFECT_BY_ID[x.effect] ? { ...x, params: applyPalette(EFFECT_BY_ID[x.effect], x.params, p) } : x)) }));
  }

  function shuffle() {
    commit((s) => ({ ...s, stack: s.stack.map((x) => (EFFECT_BY_ID[x.effect] && !EFFECT_BY_ID[x.effect].css ? { ...x, params: vary(EFFECT_BY_ID[x.effect], x.params) } : x)) }));
  }

  async function save() {
    const name = state.name.trim() || "Fundo";
    const id = state.preset ?? slugify(`fundo-${name}`);
    const single = state.stack.length === 1 && !state.stack[0].hidden && !state.stack[0].blend && (state.stack[0].opacity ?? 1) === 1;
    const tags = state.tags.length ? { tags: state.tags } : {};
    const preset: EffectPreset = single ? { id, name, effect: state.stack[0].effect, params: state.stack[0].params, ...tags } : { id, name, effect: "stack", params: {}, stack: state.stack, ...tags };
    try {
      await presets.save(preset);
      commit((s) => ({ ...s, preset: id, name }), false);
      setStatus(`Salvo como “${name}”. Já aparece em peças, cards e slides. A capa do fundo é gerada em alguns segundos.`);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    }
  }

  async function exportFile(seconds?: number) {
    const k = scale === "4k" ? 3840 / size.width : Number(scale);
    setBusy(seconds ? "video" : "png");
    setStatus(seconds ? "Gerando vídeo (leva ~1 min)…" : "Gerando PNG…");
    try {
      const res = await fetch("/api/effects/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: state.name, stack: state.stack, width: Math.round(size.width * k), height: Math.round(size.height * k), seconds }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? res.statusText);
      const url = `/repo-export/${body.file}`;
      setStatus(
        <>
          Pronto:{" "}
          <a href={url} download className="underline" target="_blank" rel="noreferrer">
            {body.file.split("/").pop()}
          </a>{" "}
          (posts/export/fundos)
        </>,
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = body.file.split("/").pop();
      a.click();
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  const gallery =
    tab === "salvos"
      ? presets.list.filter((p) => matchesTags(p, filter)).map((p) => ({ key: p.id, label: p.name, effect: p.effect, params: p.params, preset: p }))
      : EFFECTS.filter((e) => e.group === tab).map((e) => ({ key: e.id, label: e.label, effect: e.id, params: {}, preset: undefined as EffectPreset | undefined }));

  const leftPanel = (
    <div className="pointer-events-none absolute top-2.5 bottom-2.5 left-[240px] flex flex-col items-start">
      <Panel title="Toolkit da marca" className="pointer-events-auto max-h-full w-[264px]">
        <div className="flex flex-wrap gap-1 px-2 pt-1 pb-2">
          {[...GROUPS.map((g) => ({ id: g.id as Tab, label: g.label })), { id: "salvos" as Tab, label: `Salvos · ${presets.list.length}` }].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setTab(g.id)}
              className={cn(
                "h-6 cursor-pointer rounded-full px-2.5 text-[11px] transition-colors duration-100",
                tab === g.id
                  ? "bg-[color:color-mix(in_oklab,var(--accent)_22%,transparent)] text-[color:var(--foreground)]"
                  : "bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] text-[color:color-mix(in_oklab,var(--foreground)_60%,transparent)] hover:text-[color:var(--foreground)]",
              )}
            >
              {g.label}
            </button>
          ))}
        </div>
        {tab === "salvos" ? (
          <div className="px-2 pb-2">
            <TagFilter presets={presets.list} value={filter} onChange={setFilter} />
          </div>
        ) : null}
        <p className="px-3 pb-2 text-[10.5px] leading-4 opacity-50">
          {tab === "salvos" ? "Clique pra abrir o fundo salvo." : "Clique troca a camada selecionada. O + empilha como camada nova."}
        </p>
        <div className="grid min-h-0 grid-cols-2 gap-2 overflow-y-auto border-t border-[color:color-mix(in_oklab,var(--border)_8%,transparent)] p-2">
          {gallery.length === 0 ? (
            <p className="col-span-2 p-2 text-[11px] opacity-55">{filter.length ? "Nenhum fundo salvo com essas etiquetas." : "Nenhum fundo salvo ainda. Monte um e clique em “Salvar”."}</p>
          ) : null}
          {gallery.map((g) => (
            <div key={g.key} className="group relative">
              <button
                type="button"
                onClick={() => (g.preset ? loadPreset(g.preset) : pickEffect(g.effect, false))}
                className={cn(
                  "flex w-full cursor-pointer flex-col gap-1 rounded-lg p-1 text-left outline-none transition-colors duration-100",
                  "hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]",
                  (g.preset ? state.preset === g.preset.id : sel?.effect === g.effect) && "bg-[color:color-mix(in_oklab,var(--foreground)_9%,transparent)]",
                )}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md bg-[color:var(--background)]">
                  {g.preset ? <PresetThumb preset={g.preset} /> : <EffectThumb effect={g.effect} params={g.params} />}
                </div>
                <span className="truncate px-0.5 text-[11.5px] font-medium">{g.label}</span>
              </button>
              {g.preset ? null : (
                <button
                  type="button"
                  title="Empilhar como camada nova"
                  onClick={() => pickEffect(g.effect, true)}
                  className="absolute top-2 right-2 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 [&_svg]:size-3.5"
                >
                  <Plus weight="bold" />
                </button>
              )}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );

  const layers = [...state.stack].reverse();

  const panel = (
    <Panel title={state.name || "Fundo"} className="max-h-full w-[320px]">
      <div className="min-h-0 overflow-y-auto">
        <PanelSection title="Camadas">
          <div className="flex flex-col gap-px">
            {layers.map((s) => {
              const d = EFFECT_BY_ID[s.effect];
              const active = s.id === sel?.id;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelId(s.id)}
                  className={cn(
                    "flex h-9 cursor-pointer items-center gap-2 rounded-md px-1.5 text-[12.5px]",
                    active ? "bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)]" : "hover:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)]",
                  )}
                >
                  <span className="size-6 shrink-0 overflow-hidden rounded">
                    <EffectThumb effect={s.effect} params={s.params} />
                  </span>
                  <span className={cn("min-w-0 flex-1 truncate", s.hidden && "opacity-45")}>{d?.label ?? s.effect}</span>
                  <span className="shrink-0 font-mono text-[10px] opacity-45">{s.blend && s.blend !== ("normal" as BlendMode) ? s.blend : ""}</span>
                  <IconButton label={s.hidden ? "Mostrar" : "Ocultar"} className="size-6" onClick={() => setItem(s.id, { hidden: !s.hidden || undefined })}>
                    {s.hidden ? <EyeSlash /> : <Eye />}
                  </IconButton>
                  {state.stack.length > 1 ? (
                    <IconButton label="Remover camada" className="size-6" onClick={() => remove(s.id)}>
                      <Trash />
                    </IconButton>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-1">
            <MiniSelect
              className="flex-1"
              label="Adicionar camada"
              value=""
              options={[
                { value: "", label: "+ Adicionar camada…" },
                ...EFFECTS.filter((e) => e.css).map((e) => ({ value: e.id, label: `${e.label}` })),
                ...EFFECTS.filter((e) => !e.css).map((e) => ({ value: e.id, label: `${GROUPS.find((g) => g.id === e.group)?.label} · ${e.label}` })),
              ]}
              onChange={(effect) => effect && pickEffect(effect, true)}
            />
            <IconButton label="Subir camada" className="size-7" onClick={() => move(1)}>
              <ArrowUp />
            </IconButton>
            <IconButton label="Descer camada" className="size-7" onClick={() => move(-1)}>
              <ArrowDown />
            </IconButton>
          </div>
        </PanelSection>
        <PanelSection title="Paleta da marca">
          <div className="grid grid-cols-4 gap-1.5">
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                title={`Aplicar paleta ${p.label} em todas as camadas`}
                onClick={() => palette(p.id)}
                className="flex cursor-pointer flex-col items-center gap-1 rounded-md p-1 hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)]"
              >
                <span className="flex h-5 w-full overflow-hidden rounded">
                  {p.colors.map((c, i) => (
                    <span key={i} className="flex-1" style={{ background: cssColor(c) }} />
                  ))}
                </span>
                <span className="text-[10.5px] opacity-70">{p.label}</span>
              </button>
            ))}
          </div>
        </PanelSection>
        {sel && def ? (
          <PanelSection title={`Camada · ${def.label}`}>
            <p className="text-[11px] leading-4 opacity-55">{def.note}</p>
            <div className="grid grid-cols-2 gap-1.5">
              <MiniSelect label="Mistura" value={sel.blend ?? "normal"} options={BLENDS} onChange={(v) => setItem(sel.id, { blend: v === "normal" ? undefined : (v as BlendMode) })} />
              <NumberField name="Opacidade" min={0} max={100} unit="%" value={Math.round((sel.opacity ?? 1) * 100)} onValueChange={(v) => setItem(sel.id, { opacity: v >= 100 ? undefined : v / 100 })} />
            </div>
            <EffectControls def={def} params={sel.params} onChange={(params) => setItem(sel.id, { params }, false)} skip={["live"]} />
          </PanelSection>
        ) : null}
        <PanelSection title="Salvar e exportar">
          <TextInput name="Nome" value={state.name} onValueChange={(name) => commit((s) => ({ ...s, name }), false)} />
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] opacity-60">Etiquetas (ajudam a achar o fundo nas peças)</span>
            <TagPicker value={state.tags} onChange={(tags) => commit((s) => ({ ...s, tags }), false)} />
          </div>
          <MiniSelect label="Resolução" value={scale} options={EXPORT_SCALES.map((o) => ({ ...o, label: `Resolução: ${o.label}` }))} onChange={setScale} />
          <Actions
            name="Ações"
            showLabel={false}
            buttonColumns={2}
            actions={[
              { value: "save", label: state.preset ? "Atualizar fundo" : "Salvar fundo" },
              { value: "png", label: "Baixar PNG" },
              ...(animated ? [{ value: "video", label: "Vídeo 6s (MP4)" }] : []),
              ...(state.stack.length === 1 && state.stack[0].effect === "gradient" ? [{ value: "css", label: "Copiar CSS" }] : []),
              ...(state.preset ? [{ value: "delete", label: "Excluir salvo" }] : []),
            ]}
            actionStates={{ png: { loading: busy === "png" }, video: { loading: busy === "video" } }}
            onAction={(a) => {
              if (a === "save") void save();
              if (a === "png") void exportFile();
              if (a === "video") void exportFile(6);
              if (a === "css") {
                void navigator.clipboard.writeText(`background: ${gradientCss(state.stack[0].params)};`);
                setStatus("CSS copiado (cores resolvidas dos tokens)");
              }
              if (a === "delete" && state.preset) {
                void presets.remove(state.preset);
                commit((s) => ({ ...s, preset: undefined }), false);
                setStatus("Fundo excluído");
              }
            }}
          />
          {status ? <p className="text-[11px] leading-4 opacity-70">{status}</p> : null}
        </PanelSection>
      </div>
    </Panel>
  );

  const toolbar = (
    <PanelSurface className="pointer-events-auto flex items-center gap-1 rounded-lg p-1" data-panel-id="toolkit-bar">
      <Segmented name="Formato" value={sizeId} onValueChange={setSizeId} options={SIZES.map((s) => ({ label: s.label, value: s.id }))} />
      <span className="mx-1 block h-5 w-px bg-[color:color-mix(in_oklab,var(--border)_8%,transparent)]" />
      <button
        type="button"
        onClick={shuffle}
        className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] [&_svg]:size-4"
        title="Variar: sorteia parâmetros, quadro e às vezes a paleta"
      >
        <DiceFive /> Variar
      </button>
      <IconButton label="Desfazer" onClick={undo} className={cn(!canUndo && "opacity-35")}>
        <ArrowCounterClockwise />
      </IconButton>
      <IconButton label="Refazer" onClick={redo} className={cn(!canRedo && "opacity-35")}>
        <ArrowClockwise />
      </IconButton>
      {animated ? (
        <IconButton label={playing ? "Pausar" : "Animar"} onClick={() => setPlaying((p) => !p)} active={playing}>
          {playing ? <Pause /> : <Play />}
        </IconButton>
      ) : null}
    </PanelSurface>
  );

  return (
    <div className="absolute inset-0">
      {leftPanel}
      <div className="absolute inset-y-0 right-0 left-[504px]">
        <Workspace artboard={{ width: size.width, height: size.height, label: `${state.name} · ${size.label}` }} panel={panel} toolbar={toolbar} fitMode="contain" inset={[40, 360]}>
          <EffectView key={sizeId} effect="stack" params={{}} stack={state.stack} animate={playing} capture />
        </Workspace>
      </div>
    </div>
  );
}
