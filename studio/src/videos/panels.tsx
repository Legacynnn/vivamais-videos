import * as React from "react";
import { Check, Copy, DownloadSimple, FolderOpen, Play, Trash, X } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import { ago, api, bytes, timecode, type Comment, type Job, type Render } from "./api";
import { PRESETS, SCALES } from "./presets";
import type { CatalogEntry, Meta } from "./protocol";

export const muted = "text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]";
export const faint = "text-[color:color-mix(in_oklab,var(--foreground)_40%,transparent)]";
export const hairline = "border-[color:color-mix(in_oklab,var(--border)_10%,transparent)]";
export const field =
  "w-full rounded-md border border-[color:color-mix(in_oklab,var(--border)_14%,transparent)] bg-[color:color-mix(in_oklab,var(--foreground)_4%,transparent)] px-2.5 py-2 text-[12.5px] leading-[18px] text-[color:var(--foreground)] outline-none placeholder:text-[color:color-mix(in_oklab,var(--foreground)_35%,transparent)] focus:border-[color:var(--link)]";

export function Btn({
  children,
  onClick,
  primary,
  disabled,
  title,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  primary?: boolean;
  disabled?: boolean;
  title?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors disabled:cursor-default disabled:opacity-40 [&_svg]:size-3.5",
        primary
          ? "bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
          : "bg-[color:color-mix(in_oklab,var(--foreground)_7%,transparent)] text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)] hover:bg-[color:color-mix(in_oklab,var(--foreground)_12%,transparent)] hover:text-[color:var(--foreground)]",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string; disabled?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-md bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          disabled={o.disabled}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-6 flex-1 cursor-pointer rounded-[5px] px-2 text-[11.5px] whitespace-nowrap disabled:cursor-default disabled:opacity-35",
            value === o.value ? "bg-[color:color-mix(in_oklab,var(--foreground)_14%,transparent)] text-[color:var(--foreground)]" : muted,
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const copy = (text: string) => navigator.clipboard?.writeText(text);

function describeComment(c: Comment, n: number, fps: number, meta: Meta | null) {
  const span = c.to !== undefined ? `${timecode(c.frame, fps)} → ${timecode(c.to, fps)} (frames ${c.frame}–${c.to})` : `${timecode(c.frame, fps)} (frame ${c.frame})`;
  const point =
    c.x !== undefined && c.y !== undefined
      ? meta
        ? ` · ponto ${Math.round(c.x * meta.width)}, ${Math.round(c.y * meta.height)} px (${Math.round(c.x * 100)}%, ${Math.round(c.y * 100)}%)`
        : ` · ponto ${Math.round(c.x * 100)}%, ${Math.round(c.y * 100)}%`
      : "";
  return [`#${n} ${c.id} · ${span}${point}`, ...c.text.split("\n").map((l) => `  ${l}`), ...(c.replies ?? []).map((r) => `  ↳ ${r.author}: ${r.text}`)].join("\n");
}

function commentsPrompt(id: string, picked: { c: Comment; n: number }[], fps: number, meta: Meta | null) {
  const size = meta ? ` · ${meta.width}×${meta.height} · ${meta.fps} fps · ${meta.durationInFrames} frames` : "";
  return [
    `Aplica ${picked.length === 1 ? "este comentário" : `estes ${picked.length} comentários`} do vídeo ${id} (vm:video/${id})${size}.`,
    `Antes de mexer, rode pnpm run video:comentarios ${id} --stills para ver o arquivo-fonte e os frames.`,
    "",
    ...picked.map(({ c, n }) => describeComment(c, n, fps, meta)).flatMap((b) => [b, ""]),
    `Mude só o que os comentários pedem. Depois de cada um: pnpm run video:comentarios ${id} feito <id> "o que mudou".`,
  ].join("\n");
}

export function CommentsPanel({
  id,
  fps,
  meta,
  comments,
  active,
  draft,
  range,
  onActive,
  onSeek,
  onReload,
  onCancelDraft,
  onDraftHere,
}: {
  id: string;
  fps: number;
  meta: Meta | null;
  comments: Comment[];
  active: string | null;
  draft: { frame: number; x?: number; y?: number } | null;
  range: [number, number] | null;
  onActive: (id: string | null) => void;
  onSeek: (frame: number) => void;
  onReload: () => void;
  onCancelDraft: () => void;
  onDraftHere: () => void;
}) {
  const [skip, setSkip] = React.useState<string[]>([]);
  const [filter, setFilter] = React.useState<"aberto" | "feito" | "todos">("aberto");
  const [text, setText] = React.useState("");
  const [useRange, setUseRange] = React.useState(false);
  const [reply, setReply] = React.useState<Record<string, string>>({});
  const list = comments.map((c, i) => ({ c, n: i + 1 })).filter(({ c }) => filter === "todos" || c.status === filter);
  const open = comments.filter((c) => c.status === "aberto").length;
  const picked = comments.map((c, i) => ({ c, n: i + 1 })).filter(({ c }) => c.status === "aberto" && !skip.includes(c.id));
  const [copied, setCopied] = React.useState<string | null>(null);
  const copyPrompt = (key: string, items: { c: Comment; n: number }[]) => {
    copy(commentsPrompt(id, items, fps, meta));
    setCopied(key);
    window.setTimeout(() => setCopied((k) => (k === key ? null : k)), 1600);
  };
  const box = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (draft) requestAnimationFrame(() => box.current?.focus());
  }, [draft]);

  React.useEffect(() => {
    if (!active) return;
    document.getElementById(`comment-${active}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active]);

  const save = async () => {
    if (!draft || !text.trim()) return;
    await api.addComment(id, {
      frame: useRange && range ? range[0] : draft.frame,
      ...(useRange && range ? { to: range[1] } : {}),
      ...(draft.x !== undefined ? { x: draft.x, y: draft.y } : {}),
      text,
      ...(meta ? { meta: { fps: meta.fps, width: meta.width, height: meta.height, durationInFrames: meta.durationInFrames } } : {}),
    });
    setText("");
    onCancelDraft();
    onReload();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {draft ? (
        <div className={cn("flex flex-col gap-2 border-b p-3", hairline)}>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="font-medium text-[color:var(--foreground)]">Novo comentário</span>
            <span className={cn("font-mono tabular-nums", muted)}>
              {useRange && range ? `${timecode(range[0], fps)} → ${timecode(range[1], fps)}` : `${timecode(draft.frame, fps)} · f ${draft.frame}`}
            </span>
            {draft.x !== undefined ? <span className={faint}>· ponto marcado</span> : null}
          </div>
          <textarea
            ref={box}
            value={text}
            rows={3}
            placeholder="O que mudar aqui? Ex.: a transição corta seco, segurar o card mais 10 frames"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
              if (e.key === "Escape") onCancelDraft();
            }}
            className={cn(field, "resize-none")}
          />
          <div className="flex items-center gap-2">
            {range ? (
              <label className={cn("flex cursor-pointer items-center gap-1.5 text-[11.5px]", muted)}>
                <input type="checkbox" checked={useRange} onChange={(e) => setUseRange(e.target.checked)} className="accent-[#7C3AED]" />
                Usar intervalo in/out
              </label>
            ) : null}
            <span className="ml-auto" />
            <Btn onClick={onCancelDraft}>Cancelar</Btn>
            <Btn primary disabled={!text.trim()} onClick={save} title="⌘↵">
              Salvar
            </Btn>
          </div>
        </div>
      ) : (
        <div className={cn("flex items-center gap-2 border-b p-3", hairline)}>
          <Btn primary onClick={onDraftHere} title="C">
            Comentar neste frame
          </Btn>
          <span className={cn("text-[11px] leading-4", faint)}>ou aperte C e clique no vídeo para marcar o ponto</span>
        </div>
      )}

      <div className="flex items-center gap-2 px-3 pt-3 pb-2">
        <Seg
          value={filter}
          onChange={setFilter}
          options={[
            { value: "aberto", label: `Abertos ${open}` },
            { value: "feito", label: `Feitos ${comments.length - open}` },
            { value: "todos", label: "Todos" },
          ]}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {list.length === 0 ? (
          <p className={cn("px-2 py-6 text-center text-[12px]", faint)}>{filter === "aberto" ? "Nenhum comentário aberto." : "Nada aqui."}</p>
        ) : null}
        {list.map(({ c, n }) => (
          <div
            key={c.id}
            id={`comment-${c.id}`}
            onClick={() => {
              onActive(c.id);
              onSeek(c.frame);
            }}
            className={cn(
              "mb-1.5 cursor-pointer rounded-lg border p-2.5 transition-colors",
              c.id === active
                ? "border-[color:color-mix(in_oklab,#7C3AED_70%,transparent)] bg-[color:color-mix(in_oklab,#7C3AED_10%,transparent)]"
                : "border-transparent hover:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)]",
            )}
          >
            <div className="flex items-center gap-2 text-[11px]">
              <span className={cn("flex size-5 items-center justify-center rounded-full font-mono text-[10px] text-white", c.status === "feito" ? "bg-[#5d5a66]" : "bg-[#7C3AED]")}>{n}</span>
              <span className="font-mono text-[color:var(--foreground)] tabular-nums">
                {timecode(c.frame, fps)}
                {c.to !== undefined ? ` → ${timecode(c.to, fps)}` : ""}
              </span>
              <span className={faint}>
                {c.author} · {ago(Date.parse(c.createdAt))}
              </span>
              {c.status === "aberto" ? (
                <input
                  type="checkbox"
                  title="Incluir no texto copiado"
                  checked={!skip.includes(c.id)}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setSkip((s) => (e.target.checked ? s.filter((x) => x !== c.id) : [...s, c.id]))}
                  className="ml-auto accent-[#7C3AED]"
                />
              ) : null}
            </div>
            <p className={cn("mt-1.5 text-[12.5px] leading-[18px] whitespace-pre-wrap text-[color:var(--foreground)]", c.status === "feito" && "opacity-60")}>{c.text}</p>
            {c.replies?.map((r, i) => (
              <div key={i} className={cn("mt-2 border-l-2 pl-2 text-[12px] leading-[17px]", "border-[color:color-mix(in_oklab,var(--foreground)_15%,transparent)]")}>
                <span className={faint}>{r.author}: </span>
                <span className="whitespace-pre-wrap text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]">{r.text}</span>
              </div>
            ))}
            {c.id === active ? (
              <div className="mt-2.5 flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                <input
                  value={reply[c.id] ?? ""}
                  placeholder="Responder…"
                  onChange={(e) => setReply((r) => ({ ...r, [c.id]: e.target.value }))}
                  onKeyDown={async (e) => {
                    e.stopPropagation();
                    if (e.key === "Enter" && reply[c.id]?.trim()) {
                      await api.patchComment(id, c.id, { reply: reply[c.id] });
                      setReply((r) => ({ ...r, [c.id]: "" }));
                      onReload();
                    }
                  }}
                  className={field}
                />
                <div className="flex flex-wrap gap-1.5">
                  <Btn
                    onClick={async () => {
                      await api.patchComment(id, c.id, { status: c.status === "feito" ? "aberto" : "feito" });
                      onReload();
                    }}
                  >
                    <Check /> {c.status === "feito" ? "Reabrir" : "Marcar feito"}
                  </Btn>
                  <Btn title="Copia o comentário com frames e ponto para colar no Claude Code" onClick={() => copyPrompt(c.id, [{ c, n }])}>
                    {copied === c.id ? <Check /> : <Copy />} {copied === c.id ? "Copiado" : "Copiar para o Claude"}
                  </Btn>
                  <Btn
                    onClick={async () => {
                      if (!window.confirm("Apagar este comentário?")) return;
                      await api.deleteComment(id, c.id);
                      onActive(null);
                      onReload();
                    }}
                  >
                    <Trash />
                  </Btn>
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {open ? (
        <div className={cn("flex flex-col gap-2 border-t p-3", hairline)}>
          <Btn primary disabled={!picked.length} onClick={() => copyPrompt("all", picked)}>
            {copied === "all" ? <Check /> : <Copy />} {copied === "all" ? "Copiado, cole no Claude Code" : `Copiar ${picked.length} para o Claude`}
          </Btn>
          <span className={cn("text-[11px] leading-[15px]", faint)}>Copia os comentários marcados com timecode, frames e ponto, prontos para colar no Claude Code.</span>
        </div>
      ) : null}
    </div>
  );
}

function Progress({ value }: { value: number }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)]">
      <div className="h-full rounded-full bg-[#7C3AED] transition-[width] duration-300" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

export function RenderPanel({
  meta,
  frame,
  range,
  jobs,
  renders,
  onJob,
  onPreview,
}: {
  meta: Meta;
  frame: number;
  range: [number, number] | null;
  jobs: Job[];
  renders: Render[];
  onJob: () => void;
  onPreview: (r: Render) => void;
}) {
  const [preset, setPreset] = React.useState("revisao");
  const [scale, setScale] = React.useState<number | null>(null);
  const [part, setPart] = React.useState<"tudo" | "trecho">("tudo");
  const p = PRESETS.find((x) => x.id === preset)!;
  const s = scale ?? p.scale;
  const mine = jobs.filter((j) => j.spec.id === meta.id);
  const frames = part === "trecho" && range ? range[1] - range[0] + 1 : meta.durationInFrames;

  const start = async () => {
    await api.render({
      id: meta.id,
      kind: "video",
      preset: p.id,
      codec: p.codec,
      crf: p.crf,
      x264Preset: p.x264Preset,
      jpegQuality: p.jpegQuality,
      proResProfile: p.proResProfile,
      scale: s,
      ...(part === "trecho" && range ? { range } : {}),
    });
    onJob();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className={cn("flex flex-col gap-3 border-b p-3", hairline)}>
        <div className="flex flex-col gap-1">
          {PRESETS.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => {
                setPreset(x.id);
                setScale(null);
              }}
              className={cn(
                "flex cursor-pointer flex-col rounded-md border px-2.5 py-1.5 text-left",
                preset === x.id
                  ? "border-[color:color-mix(in_oklab,#7C3AED_70%,transparent)] bg-[color:color-mix(in_oklab,#7C3AED_10%,transparent)]"
                  : "border-transparent hover:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)]",
              )}
            >
              <span className="text-[12.5px] font-medium text-[color:var(--foreground)]">{x.label}</span>
              <span className={cn("text-[11px] leading-[15px]", faint)}>{x.hint}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className={cn("text-[11px]", muted)}>Escala</span>
          <Seg value={String(s)} onChange={(v) => setScale(Number(v))} options={SCALES.map((v) => ({ value: String(v), label: `${v}×` }))} />
          <span className={cn("font-mono text-[10.5px]", faint)}>
            {Math.round(meta.width * s)}×{Math.round(meta.height * s)} · {p.codec === "prores" ? "ProRes HQ .mov" : `${p.codec} CRF ${p.crf}`}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className={cn("text-[11px]", muted)}>Trecho</span>
          <Seg
            value={part}
            onChange={setPart}
            options={[
              { value: "tudo", label: "Vídeo todo" },
              { value: "trecho", label: range ? `In → out (${range[1] - range[0] + 1}f)` : "In → out", disabled: !range },
            ]}
          />
        </div>
        <div className="flex gap-1.5">
          <Btn primary className="flex-1" onClick={start}>
            Renderizar {(frames / meta.fps).toFixed(1)}s
          </Btn>
          <Btn
            title="Salvar o frame atual como PNG"
            onClick={async () => {
              await api.render({ id: meta.id, kind: "still", preset: "frame", frame, scale: 1 });
              onJob();
            }}
          >
            PNG f {frame}
          </Btn>
        </div>
        <p className={cn("text-[10.5px] leading-[14px]", faint)}>Um render por vez. Não rode preview pesado e render juntos.</p>
      </div>

      {mine.length ? (
        <div className={cn("flex flex-col gap-2 border-b p-3", hairline)}>
          {mine.slice(0, 6).map((j) => (
            <div key={j.jid} className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-[11.5px]">
                <span className="truncate text-[color:var(--foreground)]">{j.output.split("/").pop()}</span>
                <span className={cn("ml-auto shrink-0", j.status === "erro" ? "text-[#f87171]" : muted)}>{j.status === "rodando" ? j.stage : j.status}</span>
                {j.status === "rodando" || j.status === "fila" ? (
                  <button type="button" title="Cancelar" className={cn("cursor-pointer hover:text-[color:var(--foreground)]", muted)} onClick={() => api.cancel(j.jid).then(onJob)}>
                    <X size={12} />
                  </button>
                ) : null}
              </div>
              {j.status === "rodando" ? <Progress value={j.progress} /> : null}
              {j.status === "erro" ? (
                <pre className="max-h-28 overflow-auto rounded bg-black/30 p-1.5 font-mono text-[10px] leading-[13px] whitespace-pre-wrap text-[#fca5a5]">{j.log.slice(-8).join("\n")}</pre>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col p-2">
        <span className={cn("px-1 pb-1.5 text-[11px]", muted)}>Renders deste vídeo</span>
        {renders.length === 0 ? <p className={cn("px-1 text-[12px]", faint)}>Nenhum ainda.</p> : null}
        {renders.map((r) => (
          <div key={r.path} className="group flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)]">
            <button type="button" className="flex min-w-0 flex-1 cursor-pointer flex-col text-left" onClick={() => onPreview(r)}>
              <span className="truncate text-[12px] text-[color:var(--foreground)]">{r.name}</span>
              <span className={cn("font-mono text-[10.5px]", faint)}>
                {bytes(r.size)} · {ago(r.at)}
              </span>
            </button>
            <span className="flex shrink-0 gap-0.5 opacity-60 group-hover:opacity-100">
              <IconBtn title="Assistir" onClick={() => onPreview(r)}>
                <Play />
              </IconBtn>
              <IconBtn title="Mostrar no Finder" onClick={() => api.reveal(r.path)}>
                <FolderOpen />
              </IconBtn>
              <a href={api.fileUrl(r.path, true)} title="Baixar" className={cn("flex size-6 items-center justify-center rounded hover:text-[color:var(--foreground)] [&_svg]:size-3.5", muted)}>
                <DownloadSimple />
              </a>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function IconBtn({ children, title, onClick }: { children: React.ReactNode; title: string; onClick: () => void }) {
  return (
    <button type="button" title={title} onClick={onClick} className={cn("flex size-6 cursor-pointer items-center justify-center rounded hover:text-[color:var(--foreground)] [&_svg]:size-3.5", muted)}>
      {children}
    </button>
  );
}

const KEYS: [string, string][] = [
  ["Espaço", "tocar / pausar"],
  ["← →", "1 frame"],
  ["⇧ ← →", "10 frames"],
  ["↑ ↓", "marcador anterior / próximo"],
  ["Home End", "início / fim"],
  ["I O X", "marcar in, out, limpar"],
  ["L", "repetir"],
  ["C", "comentar (clique no vídeo)"],
  ["G", "guias de área segura"],
  ["M", "mudo"],
  ["Esc", "cancelar"],
];

const TALK_KEYS: [string, string][] = [
  ["S", "dividir o trecho no playhead"],
  ["⌫", "apagar o trecho selecionado"],
  ["⌥ ← →", "mover o trecho"],
  ["⌘Z ⇧⌘Z", "desfazer / refazer"],
  ["⌥ arrastar", "aparar colando na palavra"],
];

export function InfoPanel({ entry, meta, frame, onScenes }: { entry: CatalogEntry; meta: Meta | null; frame: number; onScenes?: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
      <div className="flex flex-col gap-1">
        <span className="text-[14px] font-medium text-[color:var(--foreground)]">{entry.title}</span>
        <span className={cn("font-mono text-[11px]", faint)}>
          {entry.id} · {entry.width}×{entry.height} · {entry.fps} fps{meta ? ` · ${(meta.durationInFrames / meta.fps).toFixed(1)}s (${meta.durationInFrames}f)` : ""}
        </span>
        {entry.description ? <p className="mt-1.5 text-[12.5px] leading-[18px] text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]">{entry.description}</p> : null}
      </div>
      {entry.usage ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center">
            <span className={cn("text-[11px]", muted)}>Como usar</span>
            <button type="button" title="Copiar" onClick={() => copy(entry.usage!)} className={cn("ml-auto cursor-pointer hover:text-[color:var(--foreground)]", muted)}>
              <Copy size={13} />
            </button>
          </div>
          <pre className="overflow-x-auto rounded-md bg-black/30 p-2.5 font-mono text-[11px] leading-[16px] text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]">{entry.usage}</pre>
        </div>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <span className={cn("text-[11px]", muted)}>Referência para o Claude Code</span>
        <div className="flex gap-1.5">
          <Btn onClick={() => copy(`vm:video/${entry.id}@${frame}`)}>
            <Copy /> vm:video/{entry.id}@{frame}
          </Btn>
        </div>
        {onScenes && meta?.markers.some((m) => m.kind === "cena") ? (
          <div className="mt-1 flex">
            <Btn onClick={onScenes} title="Uma entrada na biblioteca de clipes para cada marcador de cena">
              Criar clipes das cenas ({meta.markers.filter((m) => m.kind === "cena").length})
            </Btn>
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <span className={cn("text-[11px]", muted)}>Atalhos</span>
        {[...(entry.talk ? TALK_KEYS : []), ...KEYS].map(([k, v]) => (
          <div key={k} className="flex text-[11.5px] leading-[19px]">
            <span className="w-[86px] shrink-0 font-mono text-[color:var(--foreground)]">{k}</span>
            <span className={muted}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
