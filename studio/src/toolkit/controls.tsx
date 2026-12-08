import { ImagePicker, Switch } from "@/ui";
import { logos } from "@/brand";
import { NumberField } from "@/posts/fields";
import { AddButton, ColorField, MiniSelect, RemoveButton, TextField } from "@/posts/props";
import { people, photos } from "@/posts/library";
import { allParams, type EffectDef, type EffectParams, type ParamDef, type ParamValue } from "./effects";
import { effectValue } from "./effect-view";
import { ADJUST_FIELDS, ADJUST_PRESETS, type Adjust } from "./adjust";

const LOGO_ITEMS = [
  { value: "logo:symbolWhite", alt: "Símbolo branco", src: logos.symbolWhite },
  { value: "logo:symbolColor", alt: "Símbolo cor", src: logos.symbolColor },
  { value: "logo:symbolViolet", alt: "Símbolo violeta", src: logos.symbolViolet },
  { value: "logo:lockupWhite", alt: "Lockup branco", src: logos.lockupWhite },
  { value: "logo:wordmarkWhite", alt: "Assinatura branca", src: logos.wordmarkWhite },
  { value: "logo:appIcon", alt: "Ícone do app", src: logos.appIcon },
];

export const IMAGE_ITEMS = [...LOGO_ITEMS, ...[...photos, ...people].map((p) => ({ value: p.value, alt: p.label, src: p.src }))];

const label = "text-[11px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]";

function chunks(defs: ParamDef[]): ParamDef[][] {
  const out: ParamDef[][] = [];
  for (const d of defs) {
    const last = out[out.length - 1];
    if (d.kind === "number" && last && last[0].kind === "number" && last.length < 2) last.push(d);
    else out.push([d]);
  }
  return out;
}

export function EffectControls({
  def,
  params,
  onChange,
  skip = [],
}: {
  def: EffectDef;
  params: EffectParams;
  onChange: (params: EffectParams) => void;
  skip?: string[];
}) {
  const set = (key: string, value: ParamValue | undefined) => {
    const next = { ...params };
    if (value === undefined) delete next[key];
    else next[key] = value;
    onChange(next);
  };
  const defs = allParams(def).filter((p) => !skip.includes(p.key));
  return (
    <div className="flex flex-col gap-1.5">
      {chunks(defs).map((row) =>
        row[0].kind === "number" ? (
          <div key={row[0].key} className="grid grid-cols-2 gap-1.5">
            {row.map((p) => (
              <Param key={p.key} def={p} value={effectValue(def, params, p.key)} onChange={(v) => set(p.key, v)} />
            ))}
          </div>
        ) : (
          <Param key={row[0].key} def={row[0]} value={effectValue(def, params, row[0].key)} onChange={(v) => set(row[0].key, v)} />
        ),
      )}
    </div>
  );
}

function Param({ def, value, onChange }: { def: ParamDef; value: ParamValue | undefined; onChange: (v: ParamValue | undefined) => void }) {
  switch (def.kind) {
    case "number":
      return <NumberField name={def.label} min={def.min} max={def.max} step={def.step ?? 0.01} value={typeof value === "number" ? value : undefined} onValueChange={onChange} />;
    case "color":
      return <ColorField label={def.label} value={String(value ?? "#000000")} onChange={onChange} />;
    case "enum":
      return <MiniSelect label={def.label} value={String(value ?? def.options[0].value)} options={def.options.map((o) => ({ ...o, label: `${def.label}: ${o.label}` }))} onChange={onChange} />;
    case "bool":
      return <Switch name={def.label} checked={!!value} onCheckedChange={(v) => onChange(v)} />;
    case "text":
      return <TextField label={def.label} placeholder={def.label} mono value={String(value ?? "")} onCommit={(v) => onChange(v || undefined)} />;
    case "image":
      return <ImagePicker name={def.label} items={IMAGE_ITEMS} value={String(value ?? "")} onValueChange={onChange} />;
    case "colors":
      return <ColorList label={def.label} max={def.max ?? 10} value={Array.isArray(value) ? value : []} onChange={onChange} />;
    case "stops":
      return <StopList label={def.label} value={Array.isArray(value) ? value : []} onChange={onChange} />;
  }
}

function ColorList({ label: name, value, max, onChange }: { label: string; value: string[]; max: number; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex h-6 items-center justify-between">
        <span className={label}>{name}</span>
        {value.length < max ? <AddButton label="Adicionar cor" onClick={() => onChange([...value, value[value.length - 1] ?? "{violet.500}"])} /> : null}
      </div>
      {value.map((color, i) => (
        <div key={i} className="flex items-center gap-1">
          <div className="min-w-0 flex-1">
            <ColorField label={`${name} ${i + 1}`} value={color} onChange={(c) => onChange(value.map((x, j) => (j === i ? c : x)))} />
          </div>
          {value.length > 1 ? <RemoveButton label="Remover cor" onClick={() => onChange(value.filter((_, j) => j !== i))} /> : null}
        </div>
      ))}
    </div>
  );
}

function splitStop(stop: string): [string, number] {
  const m = /^(.*?)\s+(-?[\d.]+)%$/.exec(stop.trim());
  return m ? [m[1], Number(m[2])] : [stop, 0];
}

function StopList({ label: name, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const stops = value.map(splitStop);
  const write = (next: [string, number][]) => onChange(next.map(([c, p]) => `${c} ${p}%`));
  return (
    <div className="flex flex-col gap-1">
      <div className="flex h-6 items-center justify-between">
        <span className={label}>{name}</span>
        <AddButton
          label="Adicionar parada"
          onClick={() => {
            const sorted = [...stops].sort((a, b) => a[1] - b[1]);
            write([...sorted, [sorted[sorted.length - 1]?.[0] ?? "{violet.500}", 100]]);
          }}
        />
      </div>
      {stops.map(([color, pos], i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_72px_24px] items-center gap-1">
          <ColorField label={`Parada ${i + 1}`} value={color} onChange={(c) => write(stops.map((s, j) => (j === i ? [c, s[1]] : s)))} />
          <NumberField name="Posição" label="@" fill={false} min={0} max={100} unit="%" value={pos} onValueChange={(p) => write(stops.map((s, j) => (j === i ? [s[0], p] : s)))} />
          {stops.length > 2 ? <RemoveButton label="Remover parada" onClick={() => write(stops.filter((_, j) => j !== i))} /> : <span />}
        </div>
      ))}
    </div>
  );
}

export function AdjustControls({ value, onChange }: { value: Adjust | undefined; onChange: (adjust: Adjust | undefined) => void }) {
  const a = value ?? {};
  const set = (patch: Partial<Adjust>) => {
    const next = { ...a, ...patch };
    for (const k of Object.keys(next) as (keyof Adjust)[]) if (next[k] === undefined) delete next[k];
    onChange(Object.keys(next).length ? next : undefined);
  };
  return (
    <div className="flex flex-col gap-1.5">
      <MiniSelect
        label="Predefinição"
        value=""
        options={[{ label: "Aplicar predefinição…", value: "" }, ...ADJUST_PRESETS.map((p) => ({ label: p.label, value: p.label }))]}
        onChange={(name) => {
          const preset = ADJUST_PRESETS.find((p) => p.label === name);
          if (preset) onChange(Object.keys(preset.adjust).length ? structuredClone(preset.adjust) : undefined);
        }}
      />
      <div className="grid grid-cols-2 gap-1.5">
        {ADJUST_FIELDS.map((f) => (
          <NumberField
            key={f.key}
            name={f.label}
            min={f.min}
            max={f.max}
            step={f.step}
            unit={f.unit}
            value={(a[f.key] as number | undefined) ?? f.neutral}
            onValueChange={(v) => set({ [f.key]: v === f.neutral ? undefined : v })}
          />
        ))}
      </div>
      <Switch name="Duotone" checked={!!a.duotone} onCheckedChange={(on) => set({ duotone: on ? ["{violet.950}", "{violet.200}"] : undefined })} />
      {a.duotone ? (
        <div className="grid grid-cols-2 gap-1.5">
          <ColorField label="Sombras" value={a.duotone[0]} onChange={(c) => set({ duotone: [c, a.duotone![1]] })} />
          <ColorField label="Luzes" value={a.duotone[1]} onChange={(c) => set({ duotone: [a.duotone![0], c] })} />
        </div>
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-1.5">
        <ColorField label="Tingir" value={a.tint ?? "{violet.500}"} onChange={(tint) => set({ tint, tintAmount: a.tintAmount ?? 40 })} />
        <NumberField name="Tinta" min={0} max={100} unit="%" value={a.tintAmount ?? 0} onValueChange={(v) => set({ tintAmount: v || undefined, tint: v ? (a.tint ?? "{violet.500}") : undefined })} />
      </div>
    </div>
  );
}
