import * as React from "react";
import { X } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import journeyFile from "../../../screens/journeys.json";
import { clipsApi, type Audience, type Clip, type ClipInput } from "./api";
import { Btn, Seg, field } from "./panels";
import type { CatalogEntry, Marker } from "./protocol";

const muted = "text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]";
const faint = "text-[color:color-mix(in_oklab,var(--foreground)_40%,transparent)]";
const hairline = "border-[color:color-mix(in_oklab,var(--border)_10%,transparent)]";

export const AUDIENCE_LABEL: Record<Audience, string> = { paciente: "Paciente", medico: "Médico", empresa: "Empresa" };
const JOURNEYS = Object.values(journeyFile as Record<string, { label: string }[]>).flatMap((list) => list.map((j) => j.label));
export const NO_GROUP = "Sem grupo";

const seconds = (frames: number, fps: number) => (frames / fps).toFixed(1);

export const clipSeconds = (from: number, to: number, fps: number) => seconds(to - from + 1, fps);

export function groupOrder(a: string, b: string) {
  if (a === NO_GROUP) return 1;
  if (b === NO_GROUP) return -1;
  const x = JOURNEYS.indexOf(a);
  const y = JOURNEYS.indexOf(b);
  if (x >= 0 && y >= 0) return x - y;
  if (x >= 0) return -1;
  if (y >= 0) return 1;
  return a.localeCompare(b, "pt-BR");
}

const groupNames = (clips: Clip[]) => [...new Set([...JOURNEYS, ...clips.map((c) => c.group).filter((g): g is string => !!g)])];

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  React.useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cn("flex max-h-full w-[420px] flex-col gap-3 overflow-y-auto rounded-lg border bg-[color:var(--background)] p-4 shadow-2xl", hairline)}>
        <div className="flex items-center">
          <span className="text-[14px] font-medium text-[color:var(--foreground)]">{title}</span>
          <button type="button" onClick={onClose} className={cn("ml-auto cursor-pointer hover:text-[color:var(--foreground)]", muted)}>
            <X size={14} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className={cn("text-[11px]", muted)}>{children}</span>;
}

function TagInput({ value, onChange, suggestions }: { value: string[]; onChange: (v: string[]) => void; suggestions: string[] }) {
  const [text, setText] = React.useState("");
  const add = (raw: string) => {
    const next = raw.split(",").map((t) => t.trim()).filter(Boolean);
    if (next.length) onChange([...new Set([...value, ...next])]);
    setText("");
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-1">
        {value.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChange(value.filter((x) => x !== t))}
            className="flex cursor-pointer items-center gap-1 rounded-full bg-[color:color-mix(in_oklab,#7C3AED_22%,transparent)] px-2 py-0.5 text-[11px] text-[#ddd6fe] hover:bg-[color:color-mix(in_oklab,#7C3AED_35%,transparent)]"
          >
            {t} <X size={9} />
          </button>
        ))}
      </div>
      <input
        value={text}
        list="clip-tags"
        placeholder="Tags: escreva e tecle Enter ou vírgula"
        onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(text);
          } else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => add(text)}
        className={field}
      />
      <datalist id="clip-tags">
        {suggestions.filter((s) => !value.includes(s)).map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
    </div>
  );
}

const AUDIENCE_OPTIONS: { value: Audience | ""; label: string }[] = [
  { value: "", label: "Nenhum" },
  { value: "paciente", label: "Paciente" },
  { value: "medico", label: "Médico" },
  { value: "empresa", label: "Empresa" },
];

type Draft = { title: string; audience: Audience | ""; group: string; tags: string[]; notes: string };

function Shared({ draft, set, clips }: { draft: Draft; set: (d: Draft) => void; clips: Clip[] }) {
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Label>Público</Label>
        <Seg value={draft.audience} onChange={(audience) => set({ ...draft, audience })} options={AUDIENCE_OPTIONS} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Grupo (jornada)</Label>
        <input value={draft.group} list="clip-groups" placeholder="Ex.: Plantão 24h" onChange={(e) => set({ ...draft, group: e.target.value })} className={field} />
        <datalist id="clip-groups">
          {groupNames(clips).map((g) => (
            <option key={g} value={g} />
          ))}
        </datalist>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Tags</Label>
        <TagInput value={draft.tags} onChange={(tags) => set({ ...draft, tags })} suggestions={[...new Set(clips.flatMap((c) => c.tags))]} />
      </div>
    </>
  );
}

const toInput = (d: Draft): Omit<ClipInput, "entry" | "from" | "to"> => ({
  title: d.title.trim(),
  audience: d.audience || null,
  group: d.group.trim() || null,
  tags: d.tags,
  notes: d.notes.trim() || null,
});

export function ClipForm({
  heading,
  info,
  submit,
  initial,
  clips,
  onSubmit,
  onClose,
}: {
  heading: string;
  info?: string;
  submit: string;
  initial?: Partial<Draft>;
  clips: Clip[];
  onSubmit: (v: Omit<ClipInput, "entry" | "from" | "to">) => Promise<unknown>;
  onClose: () => void;
}) {
  const [draft, setDraft] = React.useState<Draft>({ title: "", audience: "", group: "", tags: [], notes: "", ...initial });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const go = async () => {
    if (!draft.title.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(toInput(draft));
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao salvar");
      setBusy(false);
    }
  };
  return (
    <Modal title={heading} onClose={onClose}>
      {info ? <span className={cn("font-mono text-[10.5px]", faint)}>{info}</span> : null}
      <div className="flex flex-col gap-1.5">
        <Label>Título</Label>
        <input
          autoFocus
          value={draft.title}
          placeholder="Ex.: Paciente paga o plantão"
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && go()}
          className={field}
        />
      </div>
      <Shared draft={draft} set={setDraft} clips={clips} />
      <div className="flex flex-col gap-1.5">
        <Label>Notas</Label>
        <textarea value={draft.notes} rows={2} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} className={cn(field, "resize-none")} />
      </div>
      {error ? <span className="text-[11.5px] text-[#f87171]">{error}</span> : null}
      <div className="flex justify-end gap-1.5">
        <Btn onClick={onClose}>Cancelar</Btn>
        <Btn primary disabled={!draft.title.trim() || busy} onClick={go}>
          {submit}
        </Btn>
      </div>
    </Modal>
  );
}

export function ScenesForm({ entry, markers, duration, clips, onClose, onDone }: { entry: CatalogEntry; markers: Marker[]; duration: number; clips: Clip[]; onClose: () => void; onDone: () => void }) {
  const scenes = React.useMemo(() => {
    const list = markers.filter((m) => m.kind === "cena").sort((a, b) => a.frame - b.frame);
    return list.map((m, i) => ({ from: m.frame, to: Math.max(m.frame, (m.to ?? list[i + 1]?.frame ?? duration) - 1), label: m.label }));
  }, [markers, duration]);
  const [rows, setRows] = React.useState(() => scenes.map((s) => ({ ...s, on: true, title: s.label })));
  const [draft, setDraft] = React.useState<Draft>({ title: "", audience: entry.audience ?? "", group: entry.group ?? "", tags: entry.tags ?? [], notes: "" });
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const chosen = rows.filter((r) => r.on && r.title.trim());
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      for (const r of chosen) await clipsApi.create({ ...toInput({ ...draft, title: r.title }), entry: entry.id, from: r.from, to: r.to });
      onDone();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao criar");
      setBusy(false);
    }
  };
  return (
    <Modal title="Criar clipes das cenas" onClose={onClose}>
      <div className="flex flex-col gap-1">
        {rows.map((r, i) => (
          <label key={i} className="flex items-center gap-2">
            <input type="checkbox" checked={r.on} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, on: e.target.checked } : x)))} />
            <input value={r.title} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className={cn(field, "py-1")} />
            <span className={cn("shrink-0 font-mono text-[10.5px]", faint)}>
              f{r.from}–{r.to} · {seconds(r.to - r.from + 1, entry.fps)}s
            </span>
          </label>
        ))}
      </div>
      <Shared draft={draft} set={setDraft} clips={clips} />
      {error ? <span className="text-[11.5px] text-[#f87171]">{error}</span> : null}
      <div className="flex justify-end gap-1.5">
        <Btn onClick={onClose}>Cancelar</Btn>
        <Btn primary disabled={!chosen.length || busy} onClick={go}>
          Criar {chosen.length} clipe{chosen.length === 1 ? "" : "s"}
        </Btn>
      </div>
    </Modal>
  );
}

export const download = (url: string) => {
  const a = document.createElement("a");
  a.href = `${url}${url.includes("?") ? "&" : "?"}download`;
  a.download = "";
  a.click();
};

export const chip = (on: boolean) =>
  cn(
    "h-6 cursor-pointer rounded-full px-2.5 text-[11.5px] transition-colors",
    on
      ? "bg-[color:color-mix(in_oklab,#7C3AED_30%,transparent)] text-white"
      : cn("bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] hover:text-[color:var(--foreground)]", muted),
  );
