import * as React from "react";
import { ArrowSquareOut, ArrowsClockwise, CaretLeft, CaretRight, Check, Copy, DownloadSimple, Gif, PencilSimple, Pause, Play, Repeat, SkipBack, SkipForward, SpinnerGap, Trash, X } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import { api, clipsApi, previewsApi, timecode, useJobs, type Clip, type Job } from "./api";
import { AUDIENCE_LABEL, ClipForm, clipSeconds, download } from "./clips";
import type { Item, PreviewState } from "./kit-tile";
import { Btn, Seg, faint, hairline, muted } from "./panels";
import { isFromFrame, type CatalogEntry, type FormatId, type Marker, type Meta, type Options, type ToFrame } from "./protocol";

const MARKER_COLOR: Record<Marker["kind"], string> = { cena: "#7C3AED", transicao: "#f59e0b", texto: "#60a5fa" };

const OPTS: Options = { loop: true, inFrame: null, outFrame: null, rate: 1, muted: true, guides: false, commentMode: false, pins: [], activePin: null, draft: null };

function useCopy() {
  const [copied, setCopied] = React.useState<string | null>(null);
  const copy = (text: string, key = text) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1200);
  };
  return { copied, copy };
}

function Tool({ title, active, onClick, children }: { title: string; active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors [&_svg]:size-4",
        active ? "bg-[color:color-mix(in_oklab,#7C3AED_30%,transparent)] text-white" : cn(muted, "hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] hover:text-[color:var(--foreground)]"),
      )}
    >
      {children}
    </button>
  );
}

function Scrubber({ frame, duration, markers, onSeek }: { frame: number; duration: number; markers: Marker[]; onSeek: (f: number) => void }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef(false);
  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    onSeek(Math.round(Math.min(1, Math.max(0, (x - r.left) / r.width)) * (duration - 1)));
  };
  const span = Math.max(1, duration - 1);
  return (
    <div
      ref={ref}
      className="relative h-7 min-w-0 flex-1 cursor-pointer touch-none"
      onPointerDown={(e) => {
        drag.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        at(e.clientX);
      }}
      onPointerMove={(e) => drag.current && at(e.clientX)}
      onPointerUp={() => (drag.current = false)}
    >
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)]">
        <div className="h-full rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_35%,transparent)]" style={{ width: `${(frame / span) * 100}%` }} />
      </div>
      {markers.map((m, i) => (
        <span
          key={i}
          title={m.label}
          className="absolute top-[3px] h-[5px] rounded-full opacity-90"
          style={{ left: `${(m.frame / span) * 100}%`, width: `max(4px, ${(((m.to ?? m.frame) - m.frame) / span) * 100}%)`, background: MARKER_COLOR[m.kind] }}
        />
      ))}
      <span className="absolute top-1/2 h-4 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" style={{ left: `${(frame / span) * 100}%` }} />
    </div>
  );
}

function LivePlayer({ entry, format, onKey }: { entry: CatalogEntry; format: FormatId | null; onKey: (key: string) => boolean }) {
  const iframe = React.useRef<HTMLIFrameElement>(null);
  const [meta, setMeta] = React.useState<Meta | null>(null);
  const [frame, setFrame] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [loop, setLoop] = React.useState(true);
  const [rate, setRate] = React.useState(1);
  const [error, setError] = React.useState<string | null>(null);
  const duration = meta?.durationInFrames ?? 1;
  const fps = meta?.fps ?? entry.fps;
  const opts = React.useMemo(() => ({ ...OPTS, loop, rate }), [loop, rate]);
  const send = React.useCallback((m: ToFrame) => iframe.current?.contentWindow?.postMessage(m, window.location.origin), []);
  const seek = (f: number) => {
    const next = Math.min(duration - 1, Math.max(0, Math.round(f)));
    setFrame(next);
    send({ type: "v:seek", frame: next });
  };
  const step = (d: number) => {
    send({ type: "v:cmd", cmd: "pause" });
    seek(frame + d);
  };

  React.useEffect(() => send({ type: "v:opts", opts }), [opts, send, meta]);

  const handle = React.useCallback(
    (key: string) => {
      if (key === " ") send({ type: "v:cmd", cmd: "toggle" });
      else if (key === ",") step(-1);
      else if (key === ".") step(1);
      else if (key === "l" || key === "L") setLoop((v) => !v);
      else return onKey(key);
      return true;
    },
    [send, onKey, frame, duration],
  );

  React.useEffect(() => {
    const on = (event: MessageEvent) => {
      if (event.source !== iframe.current?.contentWindow || !isFromFrame(event.data)) return;
      const m = event.data;
      if (m.type === "v:meta") {
        setMeta(m.meta);
        window.setTimeout(() => {
          send({ type: "v:opts", opts });
          send({ type: "v:cmd", cmd: "play" });
        }, 250);
      } else if (m.type === "v:frame") setFrame(m.frame);
      else if (m.type === "v:playing") setPlaying(m.playing);
      else if (m.type === "v:error") setError(m.message);
      else if (m.type === "v:key") handle(m.key);
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [send, opts, handle]);

  React.useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || e.metaKey || e.ctrlKey) return;
      if (handle(e.key)) e.preventDefault();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [handle]);

  return (
    <>
      <div className="relative min-h-0 flex-1 bg-[#111014]">
        <iframe ref={iframe} title="player" src={`/video.html?id=${encodeURIComponent(entry.id)}${format ? `&format=${encodeURIComponent(format)}` : ""}`} className="absolute inset-0 size-full border-0" />
        {error && !meta ? <div className="absolute inset-x-3 top-3 rounded-md bg-[#7f1d1d]/90 p-2.5 font-mono text-[11px] whitespace-pre-wrap text-white">{error.slice(0, 400)}</div> : null}
      </div>
      <div className={cn("flex h-12 shrink-0 items-center gap-1 border-t px-3", hairline)}>
        <Tool title="Início" onClick={() => seek(0)}>
          <SkipBack />
        </Tool>
        <Tool title="Frame anterior (,)" onClick={() => step(-1)}>
          <CaretLeft />
        </Tool>
        <button
          type="button"
          title="Tocar / pausar (espaço)"
          onClick={() => send({ type: "v:cmd", cmd: "toggle" })}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] [&_svg]:size-4"
        >
          {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
        </button>
        <Tool title="Próximo frame (.)" onClick={() => step(1)}>
          <CaretRight />
        </Tool>
        <Tool title="Fim" onClick={() => seek(duration - 1)}>
          <SkipForward />
        </Tool>
        <span className="mx-2 w-[132px] shrink-0 font-mono text-[11.5px] tabular-nums text-[color:var(--foreground)]">
          {timecode(frame, fps)} <span className={faint}>· {frame}/{duration - 1}f</span>
        </span>
        <Scrubber
          frame={frame}
          duration={duration}
          markers={meta?.markers ?? []}
          onSeek={(f) => {
            send({ type: "v:cmd", cmd: "pause" });
            seek(f);
          }}
        />
        <div className="mx-2 w-[92px] shrink-0">
          <Seg
            value={String(rate)}
            onChange={(v) => setRate(Number(v))}
            options={[
              { value: "0.5", label: "0.5×" },
              { value: "1", label: "1×" },
            ]}
          />
        </div>
        <Tool title="Repetir (L)" active={loop} onClick={() => setLoop((v) => !v)}>
          <Repeat />
        </Tool>
      </div>
    </>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className={cn("text-[11px]", muted)}>{children}</span>;
}

function Chips({ tags }: { tags?: string[] }) {
  if (!tags?.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((t) => (
        <span key={t} className="rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] px-2 text-[11px] leading-[18px] text-[color:color-mix(in_oklab,var(--foreground)_70%,transparent)]">
          {t}
        </span>
      ))}
    </div>
  );
}

function CopyBtn({ text, label, k }: { text: string; label: React.ReactNode; k: ReturnType<typeof useCopy> }) {
  return (
    <Btn onClick={() => k.copy(text)}>
      {k.copied === text ? <Check /> : <Copy />} {label}
    </Btn>
  );
}

const codeBox = "overflow-auto rounded-md bg-black/30 p-2.5 font-mono text-[11px] leading-[16px] text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]";

function SourceView({ path, k }: { path: string; k: ReturnType<typeof useCopy> }) {
  const [text, setText] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  React.useEffect(() => {
    setText(null);
    setError(null);
    previewsApi.source(path).then((d) => setText(d.text)).catch((e: Error) => setError(e.message));
  }, [path]);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
      <div className="flex items-center gap-2">
        <span className={cn("min-w-0 flex-1 truncate font-mono text-[10.5px]", faint)} title={path}>
          {path}
        </span>
        {text ? <CopyBtn text={text} label="Copiar código" k={k} /> : null}
      </div>
      {error ? <span className="text-[12px] text-[#f87171]">{error}</span> : null}
      {text === null && !error ? <span className={cn("text-[12px]", faint)}>Carregando…</span> : null}
      {text !== null ? <pre className={cn(codeBox, "min-h-0 flex-1 whitespace-pre")}>{text}</pre> : null}
    </div>
  );
}

function ExportSection({ entry, format }: { entry: CatalogEntry; format: FormatId }) {
  const [props, setProps] = React.useState("{}");
  const [error, setError] = React.useState<string | null>(null);
  const [mine, setMine] = React.useState<string | null>(null);
  const { jobs } = useJobs(() => {});
  const job: Job | undefined = mine ? jobs.find((j) => j.jid === mine) : undefined;
  const running = job?.status === "fila" || job?.status === "rodando";
  React.useEffect(() => {
    setMine(null);
    setError(null);
    setProps("{}");
  }, [entry.id]);
  const start = async (alpha: boolean) => {
    setError(null);
    let parsed: unknown;
    try {
      parsed = props.trim() ? JSON.parse(props) : {};
    } catch {
      setError("JSON inválido nas props");
      return;
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      setError("As props precisam ser um objeto JSON");
      return;
    }
    try {
      const j = await api.kitExport({ id: entry.id, format, alpha, props: parsed as Record<string, unknown> });
      setMine(j.jid);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro");
    }
  };
  return (
    <div className="flex flex-col gap-2">
      <Label>Exportar · {format}</Label>
      <textarea
        value={props}
        onChange={(e) => setProps(e.target.value)}
        spellCheck={false}
        rows={3}
        placeholder="{}"
        title="Props da peça (JSON)"
        className={cn(codeBox, "resize-y bg-black/30 outline-none focus:ring-1 focus:ring-[#7C3AED]")}
      />
      <div className="flex flex-wrap gap-1.5">
        <Btn disabled={running} onClick={() => start(false)}>
          <DownloadSimple /> MP4
        </Btn>
        {entry.alpha ? (
          <Btn disabled={running} onClick={() => start(true)}>
            <DownloadSimple /> MOV transparente
          </Btn>
        ) : null}
      </div>
      {error ? <span className="text-[11.5px] text-[#f87171]">{error}</span> : null}
      {job && running ? (
        <div className="flex flex-col gap-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)]">
            <div className="h-full rounded-full bg-[#7C3AED] transition-[width]" style={{ width: `${Math.round(job.progress * 100)}%` }} />
          </div>
          <span className={cn("text-[11px]", muted)}>{job.status === "fila" ? "Na fila" : job.stage}</span>
        </div>
      ) : null}
      {job?.status === "erro" ? <span className="text-[11.5px] whitespace-pre-wrap text-[#f87171]">{job.log.slice(-3).join("\n") || "Falhou"}</span> : null}
      {job?.status === "pronto" ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cn("min-w-0 flex-1 truncate font-mono text-[10.5px]", faint)} title={job.output}>
            {job.output.split("/").pop()}
          </span>
          <Btn onClick={() => download(api.fileUrl(job.output, true))}>
            <DownloadSimple /> Baixar
          </Btn>
          <Btn onClick={() => api.reveal(job.output)}>
            <ArrowSquareOut /> Mostrar no Finder
          </Btn>
        </div>
      ) : null}
    </div>
  );
}

function EntryPanel({ entry, format, state, onRegen }: { entry: CatalogEntry; format: FormatId | null; state: PreviewState; onRegen: () => void }) {
  const [tab, setTab] = React.useState<"uso" | "codigo">("uso");
  const k = useCopy();
  React.useEffect(() => setTab("uso"), [entry.id]);
  return (
    <>
      <div className={cn("flex h-11 shrink-0 items-center gap-1 border-b px-2", hairline)}>
        {(
          [
            ["uso", "Uso"],
            ...(entry.source ? ([["codigo", "Código"]] as const) : []),
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={cn("h-7 cursor-pointer rounded-md px-2.5 text-[12.5px] font-medium", tab === value ? "bg-[color:color-mix(in_oklab,var(--foreground)_9%,transparent)] text-[color:var(--foreground)]" : cn(muted, "hover:text-[color:var(--foreground)]"))}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "codigo" && entry.source ? (
        <SourceView path={entry.source} k={k} />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-[14px] font-medium text-[color:var(--foreground)]">{entry.title}</span>
            <span className={cn("font-mono text-[11px]", faint)}>
              {entry.id} · {entry.width}×{entry.height} · {entry.fps} fps
            </span>
            {entry.description ? <p className="mt-1 text-[12.5px] leading-[18px] text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]">{entry.description}</p> : null}
          </div>
          <Chips tags={entry.tags} />
          {entry.usage ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center">
                <Label>Como usar</Label>
                <button type="button" title="Copiar" onClick={() => k.copy(entry.usage!)} className={cn("ml-auto cursor-pointer hover:text-[color:var(--foreground)]", muted)}>
                  {k.copied === entry.usage ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
              <pre className={cn(codeBox, "whitespace-pre-wrap")}>{entry.usage}</pre>
            </div>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <Label>Referência para o Claude Code</Label>
            <div className="flex">
              <CopyBtn text={`vm:video/${entry.id}`} label={`vm:video/${entry.id}`} k={k} />
            </div>
          </div>
          {entry.formats?.length ? <ExportSection entry={entry} format={format ?? entry.formats[0]} /> : null}
          <div className="flex flex-wrap gap-1.5">
            <Btn onClick={() => (window.location.hash = `/videos/${encodeURIComponent(entry.id)}`)}>
              <ArrowSquareOut /> Abrir no editor
            </Btn>
            <Btn disabled={state.busy} onClick={onRegen}>
              {state.busy ? <SpinnerGap className="animate-spin" /> : <ArrowsClockwise />} {state.mtime ? "Re-gerar preview" : "Gerar preview"}
            </Btn>
          </div>
        </div>
      )}
    </>
  );
}

function ClipStage({ clip, onChange }: { clip: Clip; onChange: () => void }) {
  return (
    <div className="relative min-h-0 flex-1 bg-[#111014]">
      {clip.media.mp4 ? (
        <video key={clip.media.mp4} src={clip.media.mp4} poster={clip.media.poster ?? undefined} controls autoPlay loop muted playsInline className="absolute inset-0 size-full object-contain" />
      ) : (
        <div className={cn("flex size-full flex-col items-center justify-center gap-3 text-[12px]", faint)}>
          {clip.rendering ? "Renderizando…" : "Sem render ainda"}
          {clip.rendering ? null : (
            <Btn onClick={() => clipsApi.render(clip.id).then(onChange)}>
              <ArrowsClockwise /> Renderizar
            </Btn>
          )}
        </div>
      )}
    </div>
  );
}

function ClipPanel({ clip, entry, clips, onChange, onDeleted, onEditing }: { clip: Clip; entry?: CatalogEntry; clips: Clip[]; onChange: () => void; onDeleted: () => void; onEditing: (v: boolean) => void }) {
  const k = useCopy();
  const [gif, setGif] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fps = entry?.fps ?? 30;
  const missing = !clip.media.mp4;
  const act = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro");
    }
    onChange();
  };
  const edit = (v: boolean) => {
    setEditing(v);
    onEditing(v);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
      <div className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-[color:var(--foreground)]">{clip.title}</span>
        <span className={cn("font-mono text-[11px]", faint)}>
          {clip.entry} · f{clip.from}–{clip.to} · {clipSeconds(clip.from, clip.to, fps)}s
        </span>
        <span className={cn("text-[12px]", muted)}>
          {[clip.audience ? AUDIENCE_LABEL[clip.audience] : null, clip.group].filter(Boolean).join(" · ") || "Sem público nem grupo"}
        </span>
        {clip.notes ? <p className="mt-1 text-[12.5px] leading-[18px] text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]">{clip.notes}</p> : null}
      </div>
      <Chips tags={clip.tags} />
      <div className="flex flex-col gap-1.5">
        <Label>Referência para o Claude Code</Label>
        <div className="flex">
          <CopyBtn text={`vm:clip/${clip.id}`} label={`vm:clip/${clip.id}`} k={k} />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Btn disabled={missing} onClick={() => clip.media.mp4 && download(clip.media.mp4)}>
          <DownloadSimple /> Baixar MP4
        </Btn>
        <Btn
          disabled={missing || gif}
          title="Gera o GIF na hora"
          onClick={() =>
            act(async () => {
              setGif(true);
              try {
                const { gif: url } = await clipsApi.gif(clip.id);
                download(url);
              } finally {
                setGif(false);
              }
            })
          }
        >
          {gif ? <SpinnerGap className="animate-spin" /> : <Gif />} Baixar GIF
        </Btn>
        <Btn onClick={() => (window.location.hash = `/videos/${encodeURIComponent(clip.entry)}?in=${clip.from}&out=${clip.to}`)}>
          <ArrowSquareOut /> Abrir no trecho
        </Btn>
        <Btn onClick={() => edit(true)}>
          <PencilSimple /> Editar
        </Btn>
        <Btn disabled={clip.rendering} onClick={() => act(() => clipsApi.render(clip.id))}>
          <ArrowsClockwise /> Re-renderizar
        </Btn>
        <Btn
          onClick={() => {
            if (window.confirm(`Apagar o clipe "${clip.title}"? O MP4 e a capa também somem.`)) clipsApi.remove(clip.id).then(onDeleted).catch((e: Error) => setError(e.message));
          }}
        >
          <Trash /> Apagar
        </Btn>
      </div>
      {error ? <span className="text-[11.5px] text-[#f87171]">{error}</span> : null}
      {editing ? (
        <ClipForm
          heading="Editar clipe"
          submit="Salvar"
          clips={clips}
          initial={{ title: clip.title, audience: clip.audience ?? "", group: clip.group ?? "", tags: clip.tags, notes: clip.notes ?? "" }}
          onSubmit={(v) => clipsApi.patch(clip.id, v).then(onChange)}
          onClose={() => edit(false)}
        />
      ) : null}
    </div>
  );
}

export function Detail({
  item,
  list,
  category,
  clips,
  previewState,
  onRegen,
  onClose,
  onGo,
  onClipsChange,
}: {
  item: Item;
  list: Item[];
  category: string;
  clips: Clip[];
  previewState: (id: string) => PreviewState;
  onRegen: (id: string) => void;
  onClose: () => void;
  onGo: (key: string) => void;
  onClipsChange: () => void;
}) {
  const editing = React.useRef(false);
  const index = list.findIndex((i) => i.key === item.key);
  const move = (d: number) => {
    const next = list[index + d];
    if (next) onGo(next.key);
  };

  const onKey = React.useCallback(
    (key: string) => {
      if (editing.current) return false;
      if (key === "Escape") onClose();
      else if (key === "ArrowLeft") move(-1);
      else if (key === "ArrowRight") move(1);
      else return false;
      return true;
    },
    [onClose, index, list],
  );

  React.useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (item.kind !== "clip") return;
      const t = e.target as HTMLElement;
      if (e.key !== "Escape" && ["INPUT", "TEXTAREA", "SELECT", "VIDEO"].includes(t.tagName)) return;
      if (onKey(e.key)) e.preventDefault();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [onKey, item.kind]);

  const title = item.kind === "entry" ? item.entry.title : item.clip.title;
  const entry = item.kind === "entry" ? item.entry : null;
  const [picked, setPicked] = React.useState<FormatId | null>(null);
  React.useEffect(() => setPicked(null), [item.key]);
  const formats = entry?.formats ?? [];
  const format = entry && formats.length ? (picked && formats.includes(picked) ? picked : formats[0]) : null;

  return (
    <div className="fixed inset-0 z-40 bg-black/65 p-5 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cn("flex h-full overflow-hidden rounded-xl border bg-[color:var(--background)] shadow-2xl", hairline)}>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className={cn("flex h-11 shrink-0 items-center gap-2 border-b px-3", hairline)}>
            <span className="rounded-full bg-[color:color-mix(in_oklab,#7C3AED_22%,transparent)] px-2 text-[11px] leading-[18px] text-[#ddd6fe]">{category}</span>
            <span className="min-w-0 truncate text-[13.5px] font-medium text-[color:var(--foreground)]">{title}</span>
            <span className="flex-1" />
            {format ? (
              <div className="w-[170px] shrink-0">
                <Seg value={format} onChange={setPicked} options={formats.map((f) => ({ value: f, label: f }))} />
              </div>
            ) : null}
            <span className={cn("font-mono text-[11px] tabular-nums", faint)}>
              {index + 1} / {list.length}
            </span>
            <Tool title="Anterior (←)" onClick={() => move(-1)}>
              <CaretLeft />
            </Tool>
            <Tool title="Próximo (→)" onClick={() => move(1)}>
              <CaretRight />
            </Tool>
            <Tool title="Fechar (Esc)" onClick={onClose}>
              <X />
            </Tool>
          </div>
          {item.kind === "entry" ? <LivePlayer key={`${item.key}:${format ?? ""}`} entry={item.entry} format={format} onKey={onKey} /> : <ClipStage clip={item.clip} onChange={onClipsChange} />}
        </div>
        <aside className={cn("flex w-[400px] shrink-0 flex-col border-l", hairline)}>
          {entry ? (
            <EntryPanel key={item.key} entry={entry} format={format} state={previewState(entry.id)} onRegen={() => onRegen(entry.id)} />
          ) : item.kind === "clip" ? (
            <ClipPanel
              key={item.key}
              clip={item.clip}
              entry={item.entry}
              clips={clips}
              onChange={onClipsChange}
              onDeleted={() => {
                onClipsChange();
                onClose();
              }}
              onEditing={(v) => (editing.current = v)}
            />
          ) : null}
        </aside>
      </div>
    </div>
  );
}
