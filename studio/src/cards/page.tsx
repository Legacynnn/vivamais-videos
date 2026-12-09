import * as React from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Plus } from "@phosphor-icons/react";
import { Actions, ImagePicker, Panel, PanelSection, PanelSurface, Segmented, Switch, TextInput } from "@/ui";
import { useFocusMode } from "@/shell/focus";
import { cn } from "@/ui/lib/utils";
import { Workspace } from "@/shell/workspace";
import { slugify } from "@/posts/model";
import { TextAreaField } from "@/posts/fields";
import { IconButton, MiniSelect, RemoveButton, TextField } from "@/posts/props";
import { LOGO_VARIANTS } from "@/posts/inspector";
import { ScreenPicker } from "@/posts/screen-picker";
import { people, photos } from "@/posts/library";
import { EFFECTS, EFFECT_BY_ID } from "@/toolkit/effects";
import { AdjustControls, EffectControls } from "@/toolkit/controls";
import { usePresets } from "@/toolkit/presets";
import { CARD_ICONS } from "./icons";
import { CardScene, type CardEdit } from "./scene";
import { CARD_FORMATS, FORMAT_BY_ID, PATTERNS, VISUAL_KINDS, blankDoc, defaultVisual, newCard, type Card, type CardVisual, type CardsDoc, type Pattern } from "./model";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/cards${path}`, { headers: { "Content-Type": "application/json" }, ...init });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? res.statusText);
  return body as T;
}

function readHash(): string | undefined {
  return window.location.hash.split("/")[2] || undefined;
}

function useCards() {
  const [docs, setDocs] = React.useState<CardsDoc[] | null>(null);
  const timers = React.useRef(new Map<string, ReturnType<typeof setTimeout>>());
  React.useEffect(() => {
    request<CardsDoc[]>("").then(setDocs).catch(() => setDocs([]));
  }, []);
  const put = React.useCallback((doc: CardsDoc, now = false) => {
    const next = { ...doc, updatedAt: new Date().toISOString() };
    setDocs((list) => (list ? (list.some((d) => d.id === doc.id) ? list.map((d) => (d.id === doc.id ? next : d)) : [next, ...list]) : [next]));
    clearTimeout(timers.current.get(doc.id));
    const save = () => void request(`/${doc.id}`, { method: "PUT", body: JSON.stringify(next) });
    if (now) save();
    else timers.current.set(doc.id, setTimeout(save, 400));
  }, []);
  const remove = React.useCallback(async (id: string) => {
    await request(`/${id}`, { method: "DELETE" });
    setDocs((list) => list?.filter((d) => d.id !== id) ?? null);
  }, []);
  return { docs, put, remove };
}

function Thumb({ doc, width }: { doc: CardsDoc; width: number }) {
  const f = FORMAT_BY_ID.slide;
  const k = width / f.width;
  return (
    <div className="overflow-hidden rounded-md" style={{ width, height: f.height * k }}>
      <div style={{ transform: `scale(${k})`, transformOrigin: "0 0", width: f.width, height: f.height }}>
        <CardScene doc={doc} format={f} />
      </div>
    </div>
  );
}

function newId(docs: CardsDoc[] | null, pattern: Pattern) {
  const label = PATTERNS.find((p) => p.id === pattern)!.label;
  let id = slugify(`${label}-nova`);
  let n = 2;
  while (docs?.some((d) => d.id === id)) id = slugify(`${label}-nova-${n++}`);
  return { id, label };
}

export function CardsPage() {
  const store = useCards();
  const [currentId, setCurrentId] = React.useState(readHash);
  const doc = store.docs?.find((d) => d.id === currentId);

  const open = (id: string | undefined) => {
    setCurrentId(id);
    window.history.replaceState(null, "", id ? `#/cards/${id}` : "#/cards");
  };

  if (doc) return <CardsEditor key={doc.id} doc={doc} store={store} onClose={() => open(undefined)} />;
  return <CardsHub store={store} onOpen={open} />;
}

function CardsHub({ store, onOpen }: { store: ReturnType<typeof useCards>; onOpen: (id: string) => void }) {
  const { docs, put } = store;
  const [pattern, setPattern] = React.useState<Pattern>("pilares");
  function create() {
    const { id, label } = newId(docs, pattern);
    put({ ...blankDoc(id, `${label} nova`, pattern), canvas: "tema" }, true);
    onOpen(id);
  }
  return (
    <div className="absolute inset-0 overflow-y-auto">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-8 py-10 pr-10 pl-[264px]">
        <header className="flex items-end justify-between gap-6">
          <div>
            <p className="text-[12px] opacity-55">Conjuntos de 3 ou 4 cards num padrão, para slides, posts e stories</p>
            <h1 className="text-[34px] font-semibold tracking-[-0.03em]">Brand cards</h1>
          </div>
          <div className="flex items-center gap-2">
            <MiniSelect className="w-[200px]" label="Padrão" value={pattern} options={PATTERNS.map((p) => ({ value: p.id, label: `Padrão: ${p.label}` }))} onChange={setPattern} />
            <button
              type="button"
              onClick={create}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[color:var(--primary)] px-4 text-[14px] font-medium text-white hover:brightness-110 [&_svg]:size-4"
            >
              <Plus weight="bold" /> Nova cena
            </button>
          </div>
        </header>
        {docs === null ? <p className="opacity-55">Carregando…</p> : null}
        <div className="grid grid-cols-[repeat(auto-fill,444px)] gap-6">
          {docs?.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onOpen(d.id)}
              className="group flex cursor-pointer flex-col gap-3 rounded-2xl bg-[color:color-mix(in_oklab,var(--foreground)_4%,transparent)] p-3 text-left outline-none transition-colors hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
            >
              <Thumb doc={d} width={420} />
              <span className="flex items-baseline justify-between gap-2 px-1">
                <span className="truncate text-[14px] font-medium">{d.name}</span>
                <span className="shrink-0 text-[11.5px] opacity-50">
                  {PATTERNS.find((p) => p.id === d.pattern)?.label} · {d.cards.length} cards
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CardsEditor({ doc, store, onClose }: { doc: CardsDoc; store: ReturnType<typeof useCards>; onClose: () => void }) {
  const { put, remove } = store;
  useFocusMode();
  const [formatId, setFormatId] = React.useState("slide");
  const [selected, setSelected] = React.useState<string | undefined>();
  const [status, setStatus] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const format = FORMAT_BY_ID[formatId];
  const transparent = doc.canvas === "transparente";

  const set = (patch: Partial<CardsDoc>) => put({ ...doc, ...patch });
  const setCard = (id: string, patch: Partial<Card>) => set({ cards: doc.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const index = doc.cards.findIndex((c) => c.id === selected);
  const card = index >= 0 ? doc.cards[index] : undefined;

  const move = (d: number) => {
    if (index < 0 || index + d < 0 || index + d >= doc.cards.length) return;
    const cards = [...doc.cards];
    const [c] = cards.splice(index, 1);
    cards.splice(index + d, 0, c);
    set({ cards });
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "Escape") setSelected(undefined);
      if ((e.key === "Backspace" || e.key === "Delete") && selected && doc.cards.length > 1) {
        set({ cards: doc.cards.filter((c) => c.id !== selected) });
        setSelected(undefined);
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(-1);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") move(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  async function exportNow(formats: string[]) {
    setBusy(true);
    setStatus("Exportando…");
    try {
      const res = await request<{ files: string[] }>(`/${doc.id}/export?formats=${formats.join(",")}`, { method: "POST" });
      setStatus(`${res.files.length} PNG${transparent ? " com fundo transparente" : ""} em cards/export/${doc.id}/`);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const edit: CardEdit = {
    selected,
    onSelect: setSelected,
    onText: (id, field, value) => {
      const c = doc.cards.find((x) => x.id === id);
      if (!c) return;
      if (field === "number") setCard(id, { visual: { kind: "number", value } });
      else setCard(id, { [field]: value } as Partial<Card>);
    },
  };

  const panel = (
    <Panel title={card ? `Card ${index + 1} de ${doc.cards.length}` : doc.name} className="max-h-full w-[320px]">
      <div className="min-h-0 overflow-y-auto">
        {card ? (
          <PanelSection title="Card">
            <div className="-mt-1 flex items-center gap-0.5">
              <button type="button" className="mr-auto cursor-pointer text-[11.5px] opacity-60 hover:opacity-100" onClick={() => setSelected(undefined)}>
                ← Cena
              </button>
              <IconButton label="Mover para trás" className="size-6" onClick={() => move(-1)}>
                <ArrowUp />
              </IconButton>
              <IconButton label="Mover para frente" className="size-6" onClick={() => move(1)}>
                <ArrowDown />
              </IconButton>
              {doc.cards.length > 1 ? (
                <RemoveButton
                  label="Remover card"
                  onClick={() => {
                    set({ cards: doc.cards.filter((c) => c.id !== card.id) });
                    setSelected(undefined);
                  }}
                />
              ) : null}
            </div>
            <p className="text-[11px] leading-4 opacity-50">Clique num texto do card para editar direto no canvas.</p>
            <CardFields card={card} onChange={(patch) => setCard(card.id, patch)} />
          </PanelSection>
        ) : (
          <>
            <PanelSection title="Cena">
              <TextInput name="Nome" value={doc.name} commitOnBlur onValueChange={(name) => set({ name })} />
              <div className="grid grid-cols-2 gap-1.5">
                <MiniSelect label="Padrão" value={doc.pattern} options={PATTERNS.map((p) => ({ value: p.id, label: `Padrão: ${p.label}` }))} onChange={(pattern) => set({ pattern })} />
                <MiniSelect
                  label="Tema"
                  value={doc.theme}
                  options={[
                    { value: "escuro", label: "Cards escuros" },
                    { value: "claro", label: "Cards claros" },
                  ]}
                  onChange={(theme) => set({ theme })}
                />
              </div>
              <p className="text-[11px] leading-4 opacity-55">{PATTERNS.find((p) => p.id === doc.pattern)?.note}</p>
            </PanelSection>
            <PanelSection title="Fundo">
              <Segmented
                name="Fundo"
                value={transparent ? "transparente" : "tema"}
                onValueChange={(v) => set({ canvas: v as CardsDoc["canvas"] })}
                options={[
                  { label: "Cor ou efeito", value: "tema" },
                  { label: "Transparente", value: "transparente" },
                ]}
              />
              {transparent ? <p className="text-[11px] leading-4 opacity-55">O PNG sai só com os cards, pronto para colocar em slides e posts.</p> : <BackgroundField doc={doc} onChange={(background) => set({ background })} />}
            </PanelSection>
            <PanelSection title={`Cards · ${doc.cards.length}`}>
              <div className="flex flex-col gap-px">
                {doc.cards.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelected(c.id)}
                    className="flex h-8 cursor-pointer items-center gap-2 rounded-md px-1.5 text-left text-[12.5px] hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)]"
                  >
                    <span className="w-5 shrink-0 font-mono text-[11px] opacity-45">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate">{c.title.replace(/\n/g, " ")}</span>
                    <span className="shrink-0 text-[10.5px] opacity-45">{VISUAL_KINDS.find((v) => v.id === c.visual.kind)?.label}</span>
                  </button>
                ))}
              </div>
              {doc.cards.length < 6 ? (
                <Actions
                  name="Cards"
                  showLabel={false}
                  buttonColumns={1}
                  actions={[{ value: "add", label: "Adicionar card" }]}
                  onAction={() => {
                    const c = newCard(doc.cards.length, doc.cards[doc.cards.length - 1]?.visual.kind);
                    set({ cards: [...doc.cards, c] });
                    setSelected(c.id);
                  }}
                />
              ) : null}
            </PanelSection>
            <PanelSection title="Exportar">
              <Actions
                name="Exportar"
                showLabel={false}
                buttonColumns={2}
                actions={[
                  { value: "one", label: `PNG ${format.label.split(" ")[1]}` },
                  { value: "all", label: "Todos os formatos" },
                  { value: "delete", label: "Excluir cena" },
                ]}
                actionStates={{ one: { loading: busy }, all: { loading: busy } }}
                onAction={(a) => {
                  if (a === "delete") {
                    if (!window.confirm(`Excluir “${doc.name}”?`)) return;
                    void remove(doc.id);
                    onClose();
                    return;
                  }
                  void exportNow(a === "all" ? CARD_FORMATS.map((f) => f.id) : [formatId]);
                }}
              />
              {status ? <p className="text-[11px] leading-4 opacity-65">{status}</p> : null}
            </PanelSection>
          </>
        )}
      </div>
    </Panel>
  );

  const toolbar = (
    <PanelSurface className="pointer-events-auto flex items-center gap-1 rounded-lg p-1" data-panel-id="cards-bar">
      <IconButton label="Voltar às cenas" onClick={onClose}>
        <ArrowLeft />
      </IconButton>
      <span className="mx-1 block h-5 w-px bg-[color:color-mix(in_oklab,var(--border)_8%,transparent)]" />
      <Segmented name="Formato" value={formatId} onValueChange={setFormatId} options={CARD_FORMATS.map((f) => ({ label: f.label.split(" ")[1], value: f.id }))} />
    </PanelSurface>
  );

  return (
    <Workspace
      artboard={{ width: format.width, height: format.height, label: `${doc.name} · ${format.label}` }}
      panel={panel}
      toolbar={toolbar}
      fitMode="contain"
      onBackgroundPointerDown={() => setSelected(undefined)}
    >
      <div className="relative size-full" style={transparent ? { backgroundImage: CHECKER, backgroundSize: "48px 48px" } : undefined}>
        <CardScene doc={doc} format={format} edit={edit} />
      </div>
    </Workspace>
  );
}

const CHECKER = "conic-gradient(#2a2833 25%, #1f1d26 0 50%, #2a2833 0 75%, #1f1d26 0)";

function BackgroundField({ doc, onChange }: { doc: CardsDoc; onChange: (bg: CardsDoc["background"]) => void }) {
  const presets = usePresets();
  const options = [
    { value: "", label: "Fundo: cor do tema" },
    ...presets.list.map((p) => ({ value: `preset:${p.id}`, label: `Fundo: ★ ${p.name}` })),
    ...EFFECTS.filter((e) => e.group !== "imagem").map((e) => ({ value: e.id, label: `Fundo: ${e.label}` })),
  ];
  const value = doc.background ? doc.background.effect : "";
  return (
    <MiniSelect
      label="Fundo"
      value={options.some((o) => o.value === value) ? value : ""}
      options={options}
      onChange={(v) => {
        if (!v) return onChange(undefined);
        const preset = v.startsWith("preset:") ? presets.list.find((p) => `preset:${p.id}` === v) : undefined;
        onChange(preset ? { effect: preset.effect, params: structuredClone(preset.params), ...(preset.stack ? { stack: structuredClone(preset.stack) } : {}) } : { effect: v, params: {} });
      }}
    />
  );
}

function CardFields({ card, onChange }: { card: Card; onChange: (patch: Partial<Card>) => void }) {
  return (
    <>
      <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-1.5">
        <TextField label="Sobretítulo" placeholder="01" value={card.eyebrow ?? ""} onCommit={(eyebrow) => onChange({ eyebrow })} />
        <MiniSelect label="Visual" value={card.visual.kind} options={VISUAL_KINDS.map((v) => ({ value: v.id, label: `Visual: ${v.label}` }))} onChange={(kind) => onChange({ visual: defaultVisual(kind) })} />
      </div>
      <TextAreaField name="Título" value={card.title} onValueChange={(title) => onChange({ title })} />
      <TextAreaField name="Texto" value={card.text} onValueChange={(text) => onChange({ text })} />
      <Switch name="Card em destaque (violeta)" checked={card.tone === "destaque"} onCheckedChange={(on) => onChange({ tone: on ? "destaque" : undefined })} />
      <VisualFields visual={card.visual} onChange={(visual) => onChange({ visual })} />
    </>
  );
}

function VisualFields({ visual, onChange }: { visual: CardVisual; onChange: (v: CardVisual) => void }) {
  const [open, setOpen] = React.useState(false);
  switch (visual.kind) {
    case "screen":
      return <ScreenPicker name="Tela do app" device="mobile" value={visual.screen} onChange={(screen) => onChange({ ...visual, screen })} />;
    case "effect": {
      const def = EFFECT_BY_ID[visual.effect];
      return (
        <>
          <MiniSelect label="Efeito" value={visual.effect} options={EFFECTS.map((e) => ({ value: e.id, label: `Efeito: ${e.label}` }))} onChange={(effect) => onChange({ kind: "effect", effect, params: {} })} />
          <button type="button" className="cursor-pointer self-start text-[11px] opacity-60 hover:opacity-100" onClick={() => setOpen((o) => !o)}>
            {open ? "Fechar ajustes do efeito" : "Ajustar efeito…"}
          </button>
          {open && def ? <EffectControls def={def} params={visual.params} onChange={(params) => onChange({ ...visual, params })} skip={["speed", "live"]} /> : null}
        </>
      );
    }
    case "photo":
      return (
        <>
          <ImagePicker name="Foto" items={[...photos, ...people].map((p) => ({ alt: p.label, src: p.src, value: p.value }))} value={visual.src} onValueChange={(src) => onChange({ ...visual, src })} />
          <button type="button" className="cursor-pointer self-start text-[11px] opacity-60 hover:opacity-100" onClick={() => setOpen((o) => !o)}>
            {open ? "Fechar ajustes da foto" : "Ajustar foto (duotone, grão…)"}
          </button>
          {open ? <AdjustControls value={visual.adjust} onChange={(adjust) => onChange({ ...visual, adjust })} /> : null}
        </>
      );
    case "icon":
      return (
        <div className="grid grid-cols-8 gap-0.5">
          {Object.entries(CARD_ICONS).map(([name, { label, Icon }]) => (
            <IconButton key={name} label={label} active={visual.icon === name} onClick={() => onChange({ kind: "icon", icon: name })}>
              <Icon weight="duotone" />
            </IconButton>
          ))}
        </div>
      );
    case "logo":
      return <MiniSelect label="Logo" value={visual.variant} options={LOGO_VARIANTS.map((v) => ({ value: v.value, label: `Logo: ${v.label}` }))} onChange={(variant) => onChange({ kind: "logo", variant })} />;
    case "number":
      return <TextField label="Número" placeholder="24h" value={visual.value} onCommit={(value) => onChange({ kind: "number", value })} />;
    default:
      return null;
  }
}
