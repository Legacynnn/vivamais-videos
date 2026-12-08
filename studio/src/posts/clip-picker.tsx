import * as React from "react";
import { createPortal } from "react-dom";
import { FilmStrip, MagnifyingGlass, X } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import type { Clip } from "../videos/api";
import { AudienceContext } from "./audience-context";
import { ClipsContext } from "./clips-context";

const muted = "text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]";
const hover = "hover:bg-[color:color-mix(in_oklab,var(--foreground)_7%,transparent)]";
const AUDIENCE_LABEL = { paciente: "Paciente", medico: "Médico", empresa: "Empresa" };

export const isFlowClip = (clip: Clip) => clip.entry.startsWith("flow-");

function Poster({ clip, className }: { clip?: Clip; className?: string }) {
  const flow = clip ? isFlowClip(clip) : true;
  return (
    <span
      className={cn("flex items-center justify-center overflow-hidden bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)]", className)}
      style={{ aspectRatio: flow ? "402 / 874" : "16 / 10" }}
    >
      {clip?.media.poster ? <img src={clip.media.poster} alt="" loading="lazy" draggable={false} className="size-full object-cover" /> : <FilmStrip className={cn("size-5", muted)} />}
    </span>
  );
}

function Browser({ value, prefer, onPick, onClose, anchor }: { value: string; prefer: "flow" | "other"; onPick: (id: string) => void; onClose: () => void; anchor: DOMRect }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { list: clips } = React.useContext(ClipsContext);
  const docAudience = React.useContext(AudienceContext);
  const [query, setQuery] = React.useState("");
  const [allAudiences, setAllAudiences] = React.useState(!docAudience);
  const [allKinds, setAllKinds] = React.useState(false);

  React.useEffect(() => {
    const down = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const visible = clips.filter((c) => {
    if (c.id === value) return true;
    if (!allAudiences && docAudience && c.audience && c.audience !== docAudience) return false;
    if (!allKinds && isFlowClip(c) !== (prefer === "flow")) return false;
    return !q || `${c.title} ${c.group ?? ""} ${c.entry} ${c.tags.join(" ")}`.toLowerCase().includes(q);
  });
  const groups = [...visible.reduce((map, c) => map.set(c.group ?? "Sem grupo", [...(map.get(c.group ?? "Sem grupo") ?? []), c]), new Map<string, Clip[]>())];
  const width = Math.min(640, anchor.left - 24);
  const left = Math.max(12, anchor.left - width - 10);

  const toggle = (on: boolean, set: (v: boolean) => void, label: string) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => set(!on)}
      className={cn(
        "flex h-7 cursor-pointer items-center rounded-full px-3 text-[12px] whitespace-nowrap outline-none",
        on ? "bg-[color:var(--foreground)] text-[color:var(--background)]" : cn("bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)]", muted),
      )}
    >
      {label}
    </button>
  );

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label="Escolher clipe"
      className="fixed top-2.5 bottom-2.5 z-[1000] flex flex-col overflow-hidden rounded-xl border border-[color:color-mix(in_oklab,var(--border)_14%,transparent)] bg-[color:var(--popover,var(--background))] text-[color:var(--foreground)] shadow-[0_24px_80px_-16px_rgb(0_0_0/0.7)]"
      style={{ left, width }}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header className="flex items-center gap-2 border-b border-[color:color-mix(in_oklab,var(--border)_10%,transparent)] px-3 py-2.5">
        <MagnifyingGlass className={cn("size-4 shrink-0", muted)} />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar clipe, grupo ou etiqueta…"
          className="h-7 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[color:color-mix(in_oklab,var(--foreground)_40%,transparent)]"
        />
        <button type="button" aria-label="Fechar" onClick={onClose} className={cn("flex size-7 cursor-pointer items-center justify-center rounded-md", hover, muted)}>
          <X className="size-4" />
        </button>
      </header>
      <div className="flex flex-wrap gap-1.5 px-3 pt-2.5">
        {docAudience ? toggle(allAudiences, setAllAudiences, allAudiences ? "Todos os públicos" : `Só ${AUDIENCE_LABEL[docAudience].toLowerCase()}`) : null}
        {toggle(allKinds, setAllKinds, allKinds ? "Todos os tipos" : prefer === "flow" ? "Só fluxos do app" : "Só cortes de vídeo")}
      </div>
      <section className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
        {groups.length ? (
          groups.map(([group, list]) => (
            <div key={group} className="flex flex-col gap-2">
              <h3 className={cn("text-[10.5px] font-medium tracking-[0.04em] uppercase", muted)}>{group}</h3>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] items-start gap-x-3 gap-y-4">
                {list.map((c) => (
                  <button key={c.id} type="button" title={c.title} onClick={() => onPick(c.id)} className="group flex min-w-0 cursor-pointer flex-col gap-1.5 text-left outline-none">
                    <Poster
                      clip={c}
                      className={cn(
                        "w-full rounded-[10px] transition-transform duration-150 group-hover:-translate-y-0.5",
                        c.id === value ? "shadow-[0_0_0_2px_var(--accent)]" : "shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_10%,transparent)]",
                      )}
                    />
                    <span className={cn("truncate px-0.5 text-[11.5px]", c.id === value ? "text-[color:var(--foreground)]" : muted)}>{c.title}</span>
                    {!c.media.mp4 ? <span className={cn("px-0.5 text-[10.5px]", muted)}>sem vídeo ainda</span> : null}
                  </button>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className={cn("text-[12px]", muted)}>Nenhum clipe com esses filtros. Mostre todos os públicos ou tipos, ou crie clipes em Motion › Clipes.</p>
        )}
      </section>
      <footer className={cn("border-t border-[color:color-mix(in_oklab,var(--border)_10%,transparent)] px-3 py-2 text-[11px]", muted)}>Clique aplica na hora. Esc fecha.</footer>
    </div>,
    document.body,
  );
}

export function ClipPicker({ name, value, prefer, onChange }: { name: string; value: string; prefer: "flow" | "other"; onChange: (clip: string) => void }) {
  const { list: clips } = React.useContext(ClipsContext);
  const clip = clips.find((c) => c.id === value);
  const [anchor, setAnchor] = React.useState<DOMRect | null>(null);
  const box = React.useRef<HTMLDivElement>(null);
  const close = React.useCallback(() => setAnchor(null), []);
  const open = () => {
    const panel = box.current?.closest("[data-workspace-overlay]") ?? box.current;
    if (panel) setAnchor(panel.getBoundingClientRect());
  };

  return (
    <div ref={box} className="flex min-w-0 flex-col gap-2">
      <span className="text-[12px] text-[color:color-mix(in_oklab,var(--foreground)_70%,transparent)]">{name}</span>
      <div className="flex gap-3">
        <button type="button" onClick={open} title="Trocar clipe" className={cn("shrink-0 cursor-pointer self-start outline-none", clip && !isFlowClip(clip) ? "w-[112px]" : "w-[72px]")}>
          <Poster clip={clip} className="w-full rounded-[10px] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_12%,transparent)]" />
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1 py-0.5">
          <span className={cn("truncate text-[10.5px] tracking-[0.04em] uppercase", muted)}>{clip ? [clip.audience ? AUDIENCE_LABEL[clip.audience] : null, clip.group].filter(Boolean).join(" · ") || "Clipe" : "Sem clipe"}</span>
          <span className="truncate text-[13px] font-medium">{clip?.title ?? (value || "Nenhum")}</span>
          <span className={cn("truncate text-[12px]", muted)}>{!clip && value ? "clipe removido" : clip && !clip.media.mp4 ? "sem vídeo ainda" : clip?.stale ? "desatualizado" : ""}</span>
          <button
            type="button"
            onClick={open}
            className="mt-auto ml-auto flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[color:color-mix(in_oklab,var(--border)_14%,transparent)] px-2 text-[12px] whitespace-nowrap hover:border-[color:color-mix(in_oklab,var(--border)_30%,transparent)]"
          >
            <FilmStrip className="size-3.5" />
            Trocar
          </button>
        </div>
      </div>
      {anchor ? (
        <Browser
          value={value}
          prefer={prefer}
          anchor={anchor}
          onPick={(id) => {
            onChange(id);
            close();
          }}
          onClose={close}
        />
      ) : null}
    </div>
  );
}
