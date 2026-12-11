import * as React from "react";
import { ArrowCounterClockwise, CaretDown, Check } from "@phosphor-icons/react";
import { fonts } from "@/brand";
import { cn } from "@/ui/lib/utils";
import type { TextLayer } from "./model";
import { DIFF_LABEL, TEXT_STYLES, TEXT_STYLE_BY_ID, closestStyle, styleDiff, styleValues, type TextStyle } from "./text-styles";

const FAMILY: Record<TextLayer["font"], string> = { display: fonts.display, body: fonts.text, mono: '"DM Mono", ui-monospace, monospace' };

const surface = "border border-[color:color-mix(in_oklab,var(--border)_12%,transparent)] bg-[color:color-mix(in_oklab,var(--input)_5%,transparent)]";
const faint = "text-[color:color-mix(in_oklab,var(--foreground)_50%,transparent)]";

const previewSize = (size: number) => Math.round(Math.min(21, Math.max(12, 5.5 + Math.sqrt(size) * 1.35)));

function sample(style: TextStyle, px: number): React.CSSProperties {
  return {
    fontFamily: FAMILY[style.font],
    fontWeight: style.weight,
    fontSize: px,
    lineHeight: 1.15,
    letterSpacing: `${style.upper ? Math.min(style.tracking, 0.1) : style.tracking}em`,
    textTransform: style.upper ? "uppercase" : undefined,
  };
}

type State = { kind: "applied"; style: TextStyle; diff: string[] } | { kind: "suggested"; style: TextStyle } | { kind: "none" } | { kind: "mixed" };

function stateOf(layers: TextLayer[], unit: number): State {
  if (layers.length > 1) {
    const ids = new Set(layers.map((l) => l.textStyle ?? ""));
    const only = ids.size === 1 ? TEXT_STYLE_BY_ID[[...ids][0]] : undefined;
    if (!only) return { kind: "mixed" };
    const diff = [...new Set(layers.flatMap((l) => styleDiff(l, only, unit)))].map((d) => DIFF_LABEL[d]);
    return { kind: "applied", style: only, diff };
  }
  const layer = layers[0];
  const applied = layer.textStyle ? TEXT_STYLE_BY_ID[layer.textStyle] : undefined;
  if (applied) return { kind: "applied", style: applied, diff: styleDiff(layer, applied, unit).map((d) => DIFF_LABEL[d]) };
  const near = closestStyle(layer, unit);
  return near ? { kind: "suggested", style: near } : { kind: "none" };
}

export function TextStylePicker({ layers, unit, onApply }: { layers: TextLayer[]; unit: number; onApply: (style: TextStyle) => void }) {
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const state = stateOf(layers, unit);
  const current = state.kind === "applied" ? state.style.id : undefined;
  const suggested = state.kind === "suggested" ? state.style.id : undefined;

  React.useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  const apply = (style: TextStyle) => {
    onApply(style);
    setOpen(false);
  };

  const modified = state.kind === "applied" && state.diff.length > 0;

  return (
    <div ref={root} className="flex min-w-0 flex-col gap-1.5">
      <button
        type="button"
        aria-expanded={open}
        title="Estilo de texto"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left outline-none",
          surface,
          "hover:border-[color:color-mix(in_oklab,var(--border)_20%,transparent)] focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]",
          open && "border-[color:color-mix(in_oklab,var(--border)_30%,transparent)]",
        )}
      >
        {state.kind === "applied" ? (
          <span className="min-w-0 flex-1 truncate" style={sample(state.style, 14)}>
            {state.style.name}
          </span>
        ) : (
          <span className={cn("min-w-0 flex-1 truncate text-xs", faint)}>{state.kind === "mixed" ? "Estilos variados" : "Sem estilo"}</span>
        )}
        {modified ? <span className="shrink-0 rounded-full bg-[color:color-mix(in_oklab,var(--accent)_22%,transparent)] px-1.5 py-px text-[10.5px] text-[color:var(--foreground)]">modificado</span> : null}
        <CaretDown className={cn("size-3 shrink-0 opacity-60 transition-transform duration-100", open && "rotate-180")} />
      </button>

      {modified ? (
        <div className="flex min-h-6 items-center gap-2 text-[11px] leading-4">
          <span className={cn("min-w-0 flex-1", faint)}>Mudou {state.diff.join(", ")}.</span>
          <button
            type="button"
            onClick={() => onApply(state.style)}
            className="flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] [&_svg]:size-3"
          >
            <ArrowCounterClockwise />
            Voltar ao estilo
          </button>
        </div>
      ) : null}

      {state.kind === "suggested" ? (
        <div className="flex min-h-6 items-center gap-2 text-[11px] leading-4">
          <span className={cn("min-w-0 flex-1", faint)}>
            Parece <span className="text-[color:var(--foreground)]">{state.style.name}</span>
          </span>
          <button
            type="button"
            onClick={() => onApply(state.style)}
            className="shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 text-[11px] hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)]"
          >
            Aplicar
          </button>
        </div>
      ) : null}

      {open ? (
        <div role="listbox" aria-label="Estilos de texto" className={cn("flex flex-col gap-px rounded-lg p-1", surface)}>
          {TEXT_STYLES.map((style) => {
            const v = styleValues(style, unit);
            const active = style.id === current;
            return (
              <button
                key={style.id}
                type="button"
                role="option"
                aria-selected={active}
                title={style.use}
                onClick={() => apply(style)}
                className={cn(
                  "group flex min-h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left outline-none",
                  "hover:bg-[color:color-mix(in_oklab,var(--foreground)_7%,transparent)] focus-visible:bg-[color:color-mix(in_oklab,var(--foreground)_7%,transparent)]",
                  active && "bg-[color:color-mix(in_oklab,var(--primary)_24%,transparent)] hover:bg-[color:color-mix(in_oklab,var(--primary)_30%,transparent)]",
                )}
              >
                <span className="flex size-3 shrink-0 items-center justify-center [&_svg]:size-3">
                  {active ? <Check weight="bold" /> : style.id === suggested ? <span className="size-1.5 rounded-full bg-[color:var(--accent)]" title="Mais parecido com o texto atual" /> : null}
                </span>
                <span className="min-w-0 flex-1 truncate" style={sample(style, previewSize(style.size))}>
                  {style.name}
                </span>
                <span className={cn("shrink-0 font-mono text-[10.5px] tabular-nums", faint)}>
                  {v.size}·{v.weight}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
