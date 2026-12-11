import { X } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import { TAG_GROUPS, presetTags, type EffectPreset, type EffectTag } from "./presets";

const chip = (on: boolean) =>
  cn(
    "h-6 cursor-pointer rounded-full border px-2 text-[11px] whitespace-nowrap transition-colors",
    on
      ? "border-[color:var(--link)] bg-[color:color-mix(in_oklab,var(--link)_14%,transparent)] text-[color:var(--foreground)]"
      : "border-[color:color-mix(in_oklab,var(--border)_14%,transparent)] text-[color:color-mix(in_oklab,var(--foreground)_65%,transparent)] hover:text-[color:var(--foreground)]",
  );

export function TagPicker({ value, onChange }: { value: EffectTag[]; onChange: (tags: EffectTag[]) => void }) {
  const toggle = (t: EffectTag) => onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t]);
  return (
    <div className="flex flex-col gap-1.5">
      {TAG_GROUPS.map((g) => (
        <div key={g.id} className="flex items-start gap-2">
          <span className="w-[52px] shrink-0 pt-[5px] text-[10.5px] opacity-50">{g.label}</span>
          <div className="flex min-w-0 flex-1 flex-wrap gap-1">
            {g.tags.map((t) => (
              <button key={t.id} type="button" title={t.hint} aria-pressed={value.includes(t.id)} onClick={() => toggle(t.id)} className={chip(value.includes(t.id))}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TagFilter({ presets, value, onChange }: { presets: EffectPreset[]; value: EffectTag[]; onChange: (tags: EffectTag[]) => void }) {
  const counts = new Map<EffectTag, number>();
  for (const p of presets) for (const t of presetTags(p)) counts.set(t, (counts.get(t) ?? 0) + 1);
  if (!counts.size) return null;
  const toggle = (t: EffectTag) => onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t]);
  return (
    <div className="flex flex-col gap-1">
      {[["tom", "uso"], ["familia"]].map((row) => {
        const groups = TAG_GROUPS.filter((g) => row.includes(g.id))
          .map((g) => ({ ...g, used: g.tags.filter((t) => counts.has(t.id) || value.includes(t.id)) }))
          .filter((g) => g.used.length);
        if (!groups.length) return null;
        return (
          <div key={row.join("-")} className="flex flex-wrap items-center gap-1">
            {groups.flatMap(({ used, ...g }, i) => [
              i > 0 ? <span key={`${g.id}-sep`} aria-hidden className="mx-0.5 h-3.5 w-px bg-[color:color-mix(in_oklab,var(--border)_14%,transparent)]" /> : null,
              ...used.map((t) => (
                <button key={t.id} type="button" title={t.hint} aria-pressed={value.includes(t.id)} onClick={() => toggle(t.id)} className={chip(value.includes(t.id))}>
                  {t.label} <span className="opacity-50">{counts.get(t.id) ?? 0}</span>
                </button>
              )),
            ])}
          </div>
        );
      })}
      {value.length ? (
        <button
          type="button"
          onClick={() => onChange([])}
          className="flex h-6 cursor-pointer items-center gap-1 rounded-full px-1.5 text-[11px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)] hover:text-[color:var(--foreground)] [&_svg]:size-3"
        >
          <X /> Limpar
        </button>
      ) : null}
    </div>
  );
}
