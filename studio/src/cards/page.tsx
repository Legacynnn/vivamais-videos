import * as React from "react";
import { ArrowDown, ArrowUp, Plus } from "@phosphor-icons/react";
import { Actions, ImagePicker, Panel, PanelSection, Segmented, Switch, TextInput } from "@/ui";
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
import { CardScene } from "./scene";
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

export function CardsPage() {
  const { docs, put, remove } = useCards();
  const [currentId, setCurrentId] = React.useState(readHash);
  const [formatId, setFormatId] = React.useState("slide");
  const [status, setStatus] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [newPattern, setNewPattern] = React.useState<Pattern>("fluxo");

  const doc = docs?.find((d) => d.id === currentId) ?? docs?.[0];
  const format = FORMAT_BY_ID[formatId];

  function open(id: string) {
    setCurrentId(id);
    setStatus(null);
    window.history.replaceState(null, "", `#/cards/${id}`);
  }

  function create() {
    const label = PATTERNS.find((p) => p.id === newPattern)!.label;
    let id = slugify(`${label}-nova`);
    let n = 2;
    while (docs?.some((d) => d.id === id)) id = slugify(`${label}-nova-${n++}`);
    put(blankDoc(id, `${label} nova`, newPattern), true);
    open(id);
  }

  async function exportNow(formats: string[]) {
    if (!doc) return;
    setBusy(true);
    setStatus("Exportando…");
    try {
      const res = await request<{ files: string[] }>(`/${doc.id}/export?formats=${formats.join(",")}`, { method: "POST" });
      setStatus(`${res.files.length} PNG em cards/export/${doc.id}/`);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const leftPanel = (
    <div className="pointer-events-none absolute top-2.5 bottom-2.5 left-[240px] flex flex-col items-start">
      <Panel title="Brand cards" className="pointer-events-auto max-h-full w-[264px]">
        <div className="flex items-center gap-1 px-2 pt-1 pb-2">
          <MiniSelect className="flex-1" label="Padrão da nova cena" value={newPattern} options={PATTERNS.map((p) => ({ value: p.id, label: `Nova · ${p.label}` }))} onChange={setNewPattern} />
          <IconButton label="Criar cena" onClick={create}>
            <Plus />
          </IconButton>
        </div>
        <div className="flex min-h-0 flex-col gap-1 overflow-y-auto border-t border-[color:color-mix(in_oklab,var(--border)_8%,transparent)] p-2">
          {docs === null ? <p className="p-2 text-[11px] opacity-55">Carregando…</p> : null}
          {docs?.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => open(d.id)}
              className={cn(
                "flex cursor-pointer flex-col gap-1.5 rounded-lg p-1.5 text-left outline-none transition-colors duration-100",
                "hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]",
                d.id === doc?.id && "bg-[color:color-mix(in_oklab,var(--foreground)_9%,transparent)]",
              )}
            >
              <Thumb doc={d} width={224} />
              <span className="flex items-baseline justify-between gap-2 px-0.5">
                <span className="truncate text-[12px] font-medium">{d.name}</span>
                <span className="shrink-0 text-[10.5px] opacity-50">{PATTERNS.find((p) => p.id === d.pattern)?.label}</span>
              </span>
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );

  if (!doc) return <div className="absolute inset-0">{leftPanel}</div>;

  const set = (patch: Partial<CardsDoc>) => put({ ...doc, ...patch });
  const setCard = (i: number, patch: Partial<Card>) => set({ cards: doc.cards.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const move = (i: number, d: number) => {
    const cards = [...doc.cards];
    const [c] = cards.splice(i, 1);
    cards.splice(i + d, 0, c);
    set({ cards });
  };

  const panel = (
    <Panel title={doc.name} className="max-h-full w-[320px]">
      <div className="min-h-0 overflow-y-auto">
        <PanelSection title="Formato">
          <Segmented name="Formato" value={formatId} onValueChange={setFormatId} options={CARD_FORMATS.map((f) => ({ label: f.label.split(" ")[1], value: f.id }))} />
          <Actions
            name="Exportar"
            showLabel={false}
            buttonColumns={2}
            actions={[
              { value: "one", label: `Exportar ${format.label.split(" ")[0]}` },
              { value: "all", label: "Exportar todos" },
            ]}
            actionStates={{ one: { loading: busy }, all: { loading: busy } }}
            onAction={(a) => void exportNow(a === "all" ? CARD_FORMATS.map((f) => f.id) : [formatId])}
          />
          {status ? <p className="text-[11px] leading-4 opacity-65">{status}</p> : null}
        </PanelSection>
        <PanelSection title="Cena">
          <TextInput name="Nome" value={doc.name} commitOnBlur onValueChange={(name) => set({ name })} />
          <div className="grid grid-cols-2 gap-1.5">
            <MiniSelect label="Padrão" value={doc.pattern} options={PATTERNS.map((p) => ({ value: p.id, label: `Padrão: ${p.label}` }))} onChange={(pattern) => set({ pattern })} />
            <MiniSelect
              label="Tema"
              value={doc.theme}
              options={[
                { value: "escuro", label: "Tema escuro" },
                { value: "claro", label: "Tema claro" },
              ]}
              onChange={(theme) => set({ theme })}
            />
          </div>
          <p className="text-[11px] leading-4 opacity-55">{PATTERNS.find((p) => p.id === doc.pattern)?.note}</p>
          <Switch name="Logo no topo" checked={doc.logo} onCheckedChange={(logo) => set({ logo })} />
          <TextField label="Sobretítulo" placeholder="Sobretítulo" value={doc.eyebrow} onCommit={(eyebrow) => set({ eyebrow })} />
          <TextAreaField name="Título" value={doc.title} onValueChange={(title) => set({ title })} />
          <TextAreaField name="Subtítulo" value={doc.subtitle} onValueChange={(subtitle) => set({ subtitle })} />
          <BackgroundField doc={doc} onChange={(background) => set({ background })} />
        </PanelSection>
        {doc.cards.map((card, i) => (
          <PanelSection key={card.id} title={`Card ${i + 1}`}>
            <div className="-mt-1 flex items-center justify-end gap-0.5">
              <IconButton label="Subir" className="size-6" onClick={() => i > 0 && move(i, -1)}>
                <ArrowUp />
              </IconButton>
              <IconButton label="Descer" className="size-6" onClick={() => i < doc.cards.length - 1 && move(i, 1)}>
                <ArrowDown />
              </IconButton>
              {doc.cards.length > 1 ? <RemoveButton label="Remover card" onClick={() => set({ cards: doc.cards.filter((_, j) => j !== i) })} /> : null}
            </div>
            <CardFields card={card} onChange={(patch) => setCard(i, patch)} />
          </PanelSection>
        ))}
        {doc.cards.length < 6 ? (
          <div className="px-3 pb-3">
            <Actions name="Cards" showLabel={false} buttonColumns={1} actions={[{ value: "add", label: "Adicionar card" }]} onAction={() => set({ cards: [...doc.cards, newCard(doc.cards.length, doc.cards[doc.cards.length - 1]?.visual.kind)] })} />
          </div>
        ) : null}
        <div className="px-3 pb-3">
          <Actions
            name="Excluir"
            showLabel={false}
            buttonColumns={1}
            actions={[{ value: "delete", label: "Excluir cena" }]}
            onAction={() => {
              if (!window.confirm(`Excluir “${doc.name}”?`)) return;
              void remove(doc.id);
              setCurrentId(undefined);
            }}
          />
        </div>
      </div>
    </Panel>
  );

  return (
    <div className="absolute inset-0">
      {leftPanel}
      <div className="absolute inset-y-0 right-0 left-[504px]">
        <Workspace artboard={{ width: format.width, height: format.height, label: `${doc.name} · ${format.label}` }} panel={panel} fitMode="contain" inset={[40, 360]}>
          <CardScene doc={doc} format={format} />
        </Workspace>
      </div>
    </div>
  );
}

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
