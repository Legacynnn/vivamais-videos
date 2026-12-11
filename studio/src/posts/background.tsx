import * as React from "react";
import { CaretRight } from "@phosphor-icons/react";
import { Field, selectedImageOutlineClassName } from "@/ui";
import { cn } from "@/ui/lib/utils";
import { gradients } from "@/brand";
import { effectLayer, findPreset, matchesTags, usePresets, type EffectPreset, type EffectTag } from "@/toolkit/presets";
import { PresetThumb } from "@/toolkit/thumb";
import { TagFilter } from "@/toolkit/tags";
import { audienceLabel, people, photoFits, photos, screens, type LibraryItem } from "./library";
import { AudienceContext } from "./audience-context";
import { SCREEN_PHOTOS, photoHasScreen } from "./photo-screen";
import { cssColor, tokenRef, tokenValue, isPaint } from "./tokens";
import { parseColor } from "./color";
import { ColorField, TextField } from "./props";
import { uid, type EffectLayer, type Frame, type ImageLayer, type Layer, type ScreenLayer } from "./model";

type Swatch = { value: string; label: string; src?: string };
type PhotoGroup = { id: string; label: string; items: Swatch[] };
type Tab = "salvos" | "gradientes" | "cores" | "fotos";

export type BackgroundPick = { type: "paint"; value: string } | { type: "photo"; src: string } | { type: "saved"; preset: EffectPreset };

const asSwatch = (i: LibraryItem): Swatch => ({ value: i.value, label: i.label, src: i.src });
const pool = [...photos, ...people];
const byPath = (paths: string[]) => pool.filter((p) => paths.includes(p.value)).map(asSwatch);
const inFolder = (...prefixes: string[]) => pool.filter((p) => prefixes.some((x) => p.value.startsWith(x))).map(asSwatch);

const celular = byPath(SCREEN_PHOTOS);
const comUi = inFolder("assets/posts/ui-photos/");
const seen = new Set([...celular, ...comUi].map((s) => s.value));
const pessoas = [...inFolder("assets/people/"), ...inFolder("assets/posts/photos/retrato-")].filter((s) => !seen.has(s.value));
const taken = new Set([...seen, ...pessoas.map((s) => s.value)]);
const outras = pool.filter((p) => !taken.has(p.value) && !p.value.includes("avatar-")).map(asSwatch);

const PHOTO_GROUPS: PhotoGroup[] = [
  { id: "celular", label: "Celular na mão", items: celular },
  { id: "pessoas", label: "Pessoas", items: pessoas },
  { id: "outras", label: "Outras", items: outras },
].filter((c) => c.items.length);

const ALL_PHOTOS = new Set(PHOTO_GROUPS.flatMap((g) => g.items.map((i) => i.value)));

const GRADIENTS: Swatch[] = Object.entries(gradients).map(([name, css]) => ({ value: css, label: name }));

const STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

const SCALES: { label: string; refs: string[] }[] = [
  { label: "Violeta", scale: "violet" },
  { label: "Ink", scale: "ink" },
  { label: "Íris", scale: "iris" },
  { label: "Azure", scale: "azure" },
].map(({ label, scale }) => ({ label, refs: STEPS.map((s) => `{${scale}.${s}}`).filter((r) => tokenValue(r.slice(1, -1))) }));

const SOLIDS = [...SCALES.flatMap((s) => s.refs), "{white}"];

const isPhoto = (l: Layer): l is ImageLayer => l.type === "image" && !!l.fill && !l.blend && (l.opacity ?? 1) >= 1;

function backgroundPhoto(frame: Frame): ImageLayer | undefined {
  return frame.layers.find(isPhoto);
}

export function backgroundEffect(frame: Frame): EffectLayer | undefined {
  for (const l of frame.layers) {
    if (l.type === "effect" && l.fill) return l;
    if ((l.type === "image" && l.fill) || (l.type === "screen" && l.photo)) continue;
    return undefined;
  }
  return undefined;
}

export function backgroundLayer(frame: Frame): ImageLayer | EffectLayer | undefined {
  const photo = backgroundPhoto(frame);
  const effect = backgroundEffect(frame);
  if (!photo || !effect) return photo ?? effect;
  return frame.layers.indexOf(effect) > frame.layers.indexOf(photo) ? effect : photo;
}

export function currentBackground(frame: Frame, presets: EffectPreset[] = []): string {
  const photo = backgroundPhoto(frame);
  if (photo && !photo.hidden) return photo.src;
  const effect = backgroundEffect(frame);
  if (effect && !effect.hidden) return `salvo:${findPreset(presets, effect)?.id ?? ""}`;
  return frame.background;
}

function hidePhoto(frame: Frame, layers: Layer[]): Layer[] {
  const photo = backgroundPhoto(frame);
  if (!photo) return layers;
  return layers.map((l) => (l.id === photo.id || (l.type === "screen" && l.photo === photo.id) ? { ...l, hidden: true } : l));
}

function hideEffect(frame: Frame, layers: Layer[]): Layer[] {
  const effect = backgroundEffect(frame);
  return effect ? layers.map((l) => (l.id === effect.id ? { ...l, hidden: true } : l)) : layers;
}

function withPhoto(frame: Frame, value: string): Frame {
  const bg = backgroundPhoto(frame);
  const screen = photoHasScreen(value);
  const layers = hideEffect(frame, frame.layers);
  if (!bg) {
    const photo: ImageLayer = { id: uid(), type: "image", name: "Foto", slot: "Foto", fill: true, x: 0, y: 0, src: value, fit: "cover", position: "50%" };
    const added: Layer[] = [photo];
    if (screen) added.push({ id: uid(), type: "screen", name: "Tela no celular", slot: "Tela", x: 0, y: 0, screen: screens[0]?.value ?? "", photo: photo.id });
    return { ...frame, layers: [...added, ...layers] };
  }
  const linked = layers.some((l) => l.type === "screen" && l.photo === bg.id);
  let next = layers.map((l): Layer => {
    if (l.id === bg.id) return { ...bg, src: value, hidden: undefined };
    if (l.type === "screen" && l.photo === bg.id) return { ...l, hidden: screen ? undefined : true };
    return l;
  });
  if (screen && !linked) {
    const at = next.findIndex((l) => l.id === bg.id) + 1;
    const made: ScreenLayer = { id: uid(), type: "screen", name: "Tela no celular", slot: "Tela", x: 0, y: 0, screen: screens[0]?.value ?? "", photo: bg.id };
    next = [...next.slice(0, at), made, ...next.slice(at)];
  }
  return { ...frame, layers: next };
}

function withSaved(frame: Frame, preset: EffectPreset): Frame {
  const made = effectLayer(preset, { width: 1080, height: 1350 });
  const layers = hidePhoto(frame, frame.layers);
  const current = backgroundEffect(frame);
  if (!current) return { ...frame, layers: [made, ...layers] };
  const replaced: EffectLayer = { ...current, name: made.name, effect: made.effect, params: made.params, stack: made.stack, preset: made.preset, fill: true, hidden: undefined };
  return { ...frame, layers: layers.map((l) => (l.id === current.id ? replaced : l)) };
}

export function applyBackground(frame: Frame, pick: BackgroundPick): Frame {
  if (pick.type === "photo") return withPhoto(frame, pick.src);
  if (pick.type === "saved") return withSaved(frame, pick.preset);
  return { ...frame, background: pick.value, layers: hideEffect(frame, hidePhoto(frame, frame.layers)) };
}

function Chips({ options, value, onChange }: { options: { value: string; label: string; count?: number }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-6 cursor-pointer rounded-full border px-2.5 text-[11px] whitespace-nowrap transition-colors",
            o.value === value
              ? "border-[color:var(--link)] bg-[color:color-mix(in_oklab,var(--link)_14%,transparent)] text-[color:var(--foreground)]"
              : "border-[color:color-mix(in_oklab,var(--border)_14%,transparent)] text-[color:color-mix(in_oklab,var(--foreground)_65%,transparent)] hover:text-[color:var(--foreground)]",
          )}
        >
          {o.label}
          {o.count !== undefined ? <span className="ml-1 opacity-50">{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

const tile = cn(
  "relative min-w-0 cursor-pointer overflow-hidden rounded-md border border-[color:color-mix(in_oklab,var(--border)_10%,transparent)] bg-[color:var(--muted)] p-0",
  selectedImageOutlineClassName,
);

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid max-h-[520px] min-w-0 grid-cols-3 gap-2 overflow-y-auto p-1">{children}</div>;
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-1 py-2 text-[11.5px] leading-4 text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]">{children}</p>;
}

function SavedTab({ presets, value, onPick }: { presets: EffectPreset[]; value: string; onPick: (p: EffectPreset) => void }) {
  const [filter, setFilter] = React.useState<EffectTag[]>([]);
  const shown = presets.filter((p) => matchesTags(p, filter));
  return (
    <>
      <TagFilter presets={presets} value={filter} onChange={setFilter} />
      {!presets.length ? (
        <Empty>Nenhum fundo salvo ainda. Monte um em Marca › Toolkit e clique em “Salvar fundo”.</Empty>
      ) : !shown.length ? (
        <Empty>Nenhum fundo com essas etiquetas.</Empty>
      ) : (
        <Grid>
          {shown.map((p) => (
            <button key={p.id} type="button" title={p.name} data-selected={value === `salvo:${p.id}`} onClick={() => onPick(p)} className={cn(tile, "flex flex-col")} style={{ aspectRatio: "4 / 5" }}>
              <PresetThumb preset={p} />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/60 to-transparent px-1.5 pt-3 pb-1 text-left text-[10px] font-medium text-white">
                {p.name}
              </span>
            </button>
          ))}
        </Grid>
      )}
    </>
  );
}

function SwatchGrid({ items, value, onPick }: { items: Swatch[]; value: string; onPick: (s: Swatch) => void }) {
  return (
    <Grid>
      {items.map((s) => (
        <button key={s.value} type="button" title={s.label} data-selected={s.value === value} onClick={() => onPick(s)} className={tile} style={{ aspectRatio: "4 / 5" }}>
          {s.src ? (
            <img alt="" src={s.src} draggable={false} loading="lazy" className="size-full object-cover" />
          ) : (
            <span className="block size-full" style={{ background: cssColor(s.value) }} />
          )}
        </button>
      ))}
    </Grid>
  );
}

function ColorsTab({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  const custom = tokenRef(value) || parseColor(value) ? value : "{violet.600}";
  const swatch = (ref: string, label: string) => (
    <button
      key={ref}
      type="button"
      title={label}
      data-selected={ref === value}
      onClick={() => onPick(ref)}
      className={cn(
        "aspect-square min-w-0 cursor-pointer rounded-[5px] p-0 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--border)_14%,transparent)] transition-transform duration-75 hover:scale-110",
        selectedImageOutlineClassName,
      )}
      style={{ background: cssColor(ref) }}
    />
  );
  return (
    <div className="flex flex-col gap-2.5 p-1">
      {SCALES.map((s) => (
        <div key={s.label} className="flex flex-col gap-1">
          <span className="text-[10.5px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]">{s.label}</span>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${s.refs.length}, minmax(0, 1fr))` }}>
            {s.refs.map((r) => swatch(r, `${s.label} ${r.slice(1, -1).split(".")[1]}`))}
          </div>
        </div>
      ))}
      <div className="flex flex-col gap-1">
        <span className="text-[10.5px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]">Branco ou outra cor</span>
        <div className="flex items-center gap-2">
          <div className="size-7 shrink-0">{swatch("{white}", "Branco")}</div>
          <div className="min-w-0 flex-1">
            <ColorField label="Outra cor" value={custom} onChange={onPick} />
          </div>
        </div>
      </div>
    </div>
  );
}

function PhotosTab({ value, onPick }: { value: string; onPick: (src: string) => void }) {
  const audience = React.useContext(AudienceContext);
  const narrow = !!audience && audience !== "paciente";
  const [all, setAll] = React.useState(false);
  const groups = narrow && !all ? PHOTO_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => photoFits(i.value, audience)) })).filter((g) => g.items.length) : PHOTO_GROUPS;
  const owner = groups.find((g) => g.items.some((i) => i.value === value))?.id ?? groups[0]?.id ?? "";
  const [group, setGroup] = React.useState(owner);
  const current = groups.find((g) => g.id === group) ?? groups[0];
  return (
    <>
      <Chips options={groups.map((g) => ({ value: g.id, label: g.label, count: g.items.length }))} value={current?.id ?? ""} onChange={setGroup} />
      {narrow ? (
        <button
          type="button"
          onClick={() => setAll((v) => !v)}
          className="w-fit cursor-pointer text-[11.5px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)] underline-offset-2 hover:text-[color:var(--foreground)] hover:underline"
        >
          {all ? `Só fotos de ${audienceLabel(audience).toLowerCase()}` : "Ver todas as fotos"}
        </button>
      ) : null}
      {current ? <SwatchGrid items={current.items} value={value} onPick={(s) => onPick(s.value)} /> : <Empty>Nenhuma foto pra esse público.</Empty>}
    </>
  );
}

function ownerTab(value: string): Tab {
  if (value.startsWith("salvo:")) return "salvos";
  if (ALL_PHOTOS.has(value)) return "fotos";
  if (isPaint(value)) return "gradientes";
  return "cores";
}

function AdvancedCss({ frame, onChange }: { frame: Frame; onChange: (frame: Frame) => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-fit cursor-pointer items-center gap-1 text-[11.5px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)] hover:text-[color:var(--foreground)] [&_svg]:size-3"
      >
        <CaretRight className={cn("transition-transform duration-100", open && "rotate-90")} />
        CSS avançado
      </button>
      {open ? (
        <>
          <TextField label="Fundo da tela (CSS)" mono placeholder="ex.: {violet.900} ou linear-gradient(…)" value={frame.background} onCommit={(background) => onChange({ ...frame, background })} />
          <span className="text-[10.5px] leading-4 text-[color:color-mix(in_oklab,var(--foreground)_45%,transparent)]">Fica atrás de foto e de fundo salvo. Use tokens entre chaves, não hex.</span>
        </>
      ) : null}
    </div>
  );
}

function Tabs({ options, value, onChange }: { options: { value: Tab; label: string; count: number }[]; value: Tab; onChange: (v: Tab) => void }) {
  return (
    <div role="tablist" className="flex gap-0.5 rounded-lg bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex h-7 min-w-0 flex-auto cursor-pointer items-center justify-center gap-1 rounded-md px-1.5 text-[11.5px] whitespace-nowrap transition-colors",
            o.value === value
              ? "bg-[color:color-mix(in_oklab,var(--foreground)_12%,transparent)] font-medium text-[color:var(--foreground)]"
              : "text-[color:color-mix(in_oklab,var(--foreground)_60%,transparent)] hover:text-[color:var(--foreground)]",
          )}
        >
          {o.label}
          <span className="text-[10px] font-normal opacity-50">{o.count}</span>
        </button>
      ))}
    </div>
  );
}

export function BackgroundPicker({ frame, onChange }: { frame: Frame; onChange: (frame: Frame) => void }) {
  const { list: presets } = usePresets();
  const value = currentBackground(frame, presets);
  const [tab, setTab] = React.useState<Tab>(() => ownerTab(value));
  React.useEffect(() => setTab(ownerTab(value)), [frame.id]);
  const pick = (p: BackgroundPick) => onChange(applyBackground(frame, p));
  const tabs: { value: Tab; label: string; count: number }[] = [
    { value: "salvos", label: "Salvos", count: presets.length },
    { value: "gradientes", label: "Gradientes", count: GRADIENTS.length },
    { value: "cores", label: "Cores", count: SOLIDS.length },
    { value: "fotos", label: "Fotos", count: ALL_PHOTOS.size },
  ];
  return (
    <Field className="min-w-0 !gap-[10px]">
      <Tabs options={tabs} value={tab} onChange={setTab} />
      {tab === "salvos" ? <SavedTab presets={presets} value={value} onPick={(preset) => pick({ type: "saved", preset })} /> : null}
      {tab === "gradientes" ? <SwatchGrid items={GRADIENTS} value={value} onPick={(s) => pick({ type: "paint", value: s.value })} /> : null}
      {tab === "cores" ? <ColorsTab value={value} onPick={(v) => pick({ type: "paint", value: v })} /> : null}
      {tab === "fotos" ? <PhotosTab key={frame.id} value={value} onPick={(src) => pick({ type: "photo", src })} /> : null}
      <AdvancedCss frame={frame} onChange={onChange} />
    </Field>
  );
}
