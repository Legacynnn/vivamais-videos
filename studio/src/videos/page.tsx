import * as React from "react";
import {
  ArrowArcLeft,
  ArrowArcRight,
  ArrowCounterClockwise,
  CaretLeft,
  CaretRight,
  ChatCircleText,
  Columns,
  FrameCorners,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  SpeakerHigh,
  SpeakerSlash,
  Plus,
  X,
} from "@phosphor-icons/react";
import { SIZE } from "@vm-talk/layout";
import { clipAt, framesOf, timeline, totalFrames, type Cut } from "@vm-talk/schema";
import { PanelSurface } from "@/ui";
import { cn } from "@/ui/lib/utils";
import { api, clipsApi, timecode, useClips, useComments, useJobs, useRenders, type Render } from "./api";
import { CommentsPanel, InfoPanel, RenderPanel } from "./panels";
import { isFromFrame, type BeatInfo, type CatalogEntry, type Meta, type Options, type ToFrame } from "./protocol";
import { Timeline } from "./timeline";
import { ClipForm, ScenesForm, clipSeconds } from "./clips";
import { Gallery } from "./gallery";
import { mapClip, moveClip, newCutId, otherFormat, useClipActions, useShots, useTalk, useTalkMedia, type SaveState } from "./talk-store";
import { Legend, talkTracks } from "./talk-timeline";
import { ClipPanel, TranscriptPanel } from "./talk-panels";

const muted = "text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]";
const faint = "text-[color:color-mix(in_oklab,var(--foreground)_40%,transparent)]";
const RATES = [0.25, 0.5, 1, 2];

function readId() {
  const [, id] = window.location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
  return id ? decodeURIComponent(id) : "";
}

function readRange(): [number, number] | null {
  const q = new URLSearchParams(window.location.hash.split("?")[1] ?? "");
  const a = Number(q.get("in"));
  const b = Number(q.get("out"));
  return q.has("in") && q.has("out") && Number.isFinite(a) && Number.isFinite(b) && b >= a ? [a, b] : null;
}

const go = (id: string | null, range?: [number, number]) => {
  window.location.hash = id ? `/videos/${encodeURIComponent(id)}${range ? `?in=${range[0]}&out=${range[1]}` : ""}` : "/videos";
};

export function VideosPage() {
  const [id, setId] = React.useState(readId);
  const [catalog, setCatalog] = React.useState<CatalogEntry[]>([]);
  React.useEffect(() => {
    const on = () => setId(readId());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return id ? <Editor key="editor" id={id} catalog={catalog} onCatalog={setCatalog} /> : <Gallery catalog={catalog} onCatalog={setCatalog} onOpen={go} />;
}

export function useNavBottom() {
  const [bottom, setBottom] = React.useState(0);
  React.useEffect(() => {
    const nav = document.querySelector<HTMLElement>('[data-panel-id="nav"]');
    if (!nav) return;
    const ro = new ResizeObserver(() => setBottom(nav.getBoundingClientRect().bottom));
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);
  return bottom;
}

function Tool({ title, active, onClick, children }: { title: string; active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "flex size-7 cursor-pointer items-center justify-center rounded-md transition-colors [&_svg]:size-4",
        active
          ? "bg-[color:color-mix(in_oklab,#7C3AED_30%,transparent)] text-white"
          : cn(muted, "hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] hover:text-[color:var(--foreground)]"),
      )}
    >
      {children}
    </button>
  );
}

const SAVE_LABEL: Record<SaveState, string> = { idle: "", saving: "Salvando…", saved: "Salvo", error: "Erro ao salvar" };

const talkId = (doc: string, cut: string) => `${doc}--${cut}`;

function Editor({ id, catalog, onCatalog }: { id: string; catalog: CatalogEntry[]; onCatalog: (c: CatalogEntry[]) => void }) {
  const [meta, setMeta] = React.useState<Meta | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [frame, setFrame] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [loop, setLoop] = React.useState(true);
  const [rate, setRate] = React.useState(1);
  const [mute, setMute] = React.useState(false);
  const [guides, setGuides] = React.useState(false);
  const [commentMode, setCommentMode] = React.useState(false);
  const [inFrame, setIn] = React.useState<number | null>(null);
  const [outFrame, setOut] = React.useState<number | null>(null);
  const [saveClip, setSaveClip] = React.useState(false);
  const [scenesForm, setScenesForm] = React.useState(false);
  const startAt = React.useRef<number | null>(null);
  const [tab, setTab] = React.useState<"trecho" | "transcricao" | "comentarios" | "render" | "sobre">("comentarios");
  const [active, setActive] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<{ frame: number; x?: number; y?: number } | null>(null);
  const [preview, setPreview] = React.useState<Render | null>(null);
  const [frameInput, setFrameInput] = React.useState<string | null>(null);
  const iframe = React.useRef<HTMLIFrameElement>(null);
  const compareFrame = React.useRef<HTMLIFrameElement>(null);
  const navBottom = useNavBottom();
  const [ready, setReady] = React.useState(false);
  const [reloadKey, setReloadKey] = React.useState(0);
  const retries = React.useRef(0);
  const [beats, setBeats] = React.useState<BeatInfo[]>([]);
  const [sel, setSel] = React.useState<string | null>(null);
  const [compare, setCompare] = React.useState(false);
  const [compareMeta, setCompareMeta] = React.useState<Meta | null>(null);
  const compareAt = React.useRef(0);
  const playingRef = React.useRef(false);
  const pendingSeek = React.useRef<number | null>(null);

  const { clips: allClips, reload: reloadClips } = useClips();
  const { comments, reload: reloadComments } = useComments(id || null);
  const { renders, reload: reloadRenders } = useRenders(id || null);
  const { jobs, reload: reloadJobs } = useJobs(reloadRenders);

  const entry = catalog.find((e) => e.id === id) ?? null;
  const talkRef = entry?.talk ?? null;
  const talkMode = !!talkRef;
  const talk = useTalk(talkRef?.doc ?? null);
  const doc = talk.doc;
  const cut: Cut | null = (talkRef && doc?.cuts.find((c) => c.id === talkRef.cut)) || null;
  const sibling = (cut && doc ? (doc.cuts.find((c) => c.id !== cut.id && c.format !== cut.format) ?? doc.cuts.find((c) => c.id !== cut.id)) : null) ?? null;
  const items = React.useMemo(() => (cut && doc ? timeline(cut, doc.fps) : []), [cut, doc]);
  const media = useTalkMedia(talkRef?.doc ?? null, React.useMemo(() => doc?.sources.map((s) => s.id) ?? [], [doc?.sources]));
  const shots = useShots(talkMode);
  const duration = cut && doc ? totalFrames(cut, doc.fps) : (meta?.durationInFrames ?? 1);
  const fps = meta?.fps ?? entry?.fps ?? 30;
  const selected = cut?.clips.some((c) => c.id === sel) ? sel : null;
  const range: [number, number] | null = inFrame !== null || outFrame !== null ? [inFrame ?? 0, outFrame ?? duration - 1] : null;

  const send = React.useCallback((m: ToFrame) => iframe.current?.contentWindow?.postMessage(m, window.location.origin), []);
  const sendCompare = React.useCallback((m: ToFrame) => compareFrame.current?.contentWindow?.postMessage(m, window.location.origin), []);
  const compareLast = (compareMeta?.durationInFrames ?? 1) - 1;
  const seek = React.useCallback(
    (f: number) => {
      const next = Math.min(duration - 1, Math.max(0, Math.round(f)));
      setFrame(next);
      send({ type: "v:seek", frame: next });
      if (compare) sendCompare({ type: "v:seek", frame: Math.min(next, compareLast) });
    },
    [duration, send, compare, sendCompare, compareLast],
  );

  const actions = useClipActions({ talk, cut, items, fps, frame, selected, select: setSel, seek });

  const pins = React.useMemo(
    () =>
      comments
        .map((c, i) => ({ c, n: i + 1 }))
        .filter(({ c }) => c.x !== undefined && c.y !== undefined)
        .map(({ c, n }) => ({ id: c.id, n, frame: c.frame, to: c.to, x: c.x!, y: c.y!, status: c.status })),
    [comments],
  );

  const opts: Options = React.useMemo(
    () => ({
      loop,
      inFrame,
      outFrame,
      rate,
      muted: mute,
      guides,
      commentMode,
      pins,
      activePin: active,
      draft: draft?.x !== undefined ? { x: draft.x, y: draft.y! } : null,
    }),
    [loop, inFrame, outFrame, rate, mute, guides, commentMode, pins, active, draft],
  );

  React.useEffect(() => send({ type: "v:opts", opts }), [opts, send, meta]);

  React.useEffect(() => {
    if (!compare) return;
    sendCompare({ type: "v:opts", opts: { ...opts, loop: false, muted: true, commentMode: false, pins: [], activePin: null, draft: null, inFrame: null, outFrame: null } });
  }, [compare, opts, sendCompare, compareMeta]);

  React.useEffect(() => {
    if (!ready || !doc) return;
    send({ type: "v:doc", doc });
    if (compare) sendCompare({ type: "v:doc", doc });
    if (pendingSeek.current !== null) {
      seek(pendingSeek.current);
      pendingSeek.current = null;
    }
  }, [ready, doc, send, compare, sendCompare, seek]);

  React.useEffect(() => {
    if (talkMode && !selected && items.length) setSel(clipAt(items, frame).id);
  }, [talkMode, selected, items, frame]);

  React.useEffect(() => {
    setTab(talkMode ? "trecho" : "comentarios");
  }, [id, talkMode]);

  React.useEffect(() => {
    setCompareMeta(null);
  }, [compare, sibling?.id]);

  React.useEffect(() => {
    setMeta(null);
    setError(null);
    setFrame(0);
    setPlaying(false);
    const fromHash = readRange();
    setIn(fromHash?.[0] ?? null);
    setOut(fromHash?.[1] ?? null);
    startAt.current = fromHash?.[0] ?? null;
    setActive(null);
    setDraft(null);
    setCommentMode(false);
    setReady(false);
    retries.current = 0;
  }, [id]);

  React.useEffect(() => {
    if (!ready || startAt.current === null) return;
    seek(startAt.current);
    startAt.current = null;
  }, [ready, seek]);

  const markerStops = React.useMemo(() => {
    const s = new Set<number>([0]);
    meta?.markers.forEach((m) => {
      s.add(m.frame);
      if (m.to !== undefined) s.add(m.to);
    });
    comments.forEach((c) => s.add(c.frame));
    return [...s].sort((a, b) => a - b);
  }, [meta, comments]);

  const onKey = React.useCallback(
    (k: { key: string; shift: boolean; meta: boolean; alt: boolean }) => {
      if (k.meta) {
        if (!talkMode || k.key.toLowerCase() !== "z") return false;
        if (k.shift) talk.redo();
        else talk.undo();
        return true;
      }
      if (talkMode) {
        if (k.alt && (k.key === "ArrowLeft" || k.key === "ArrowRight")) {
          actions.move(k.key === "ArrowLeft" ? -1 : 1);
          return true;
        }
        if (k.key === "s" || k.key === "S") {
          actions.split();
          return true;
        }
        if (k.key === "Delete" || k.key === "Backspace") {
          actions.remove();
          return true;
        }
      }
      const big = k.shift ? 10 : 1;
      switch (k.key) {
        case " ":
          send({ type: "v:cmd", cmd: "toggle" });
          return true;
        case "ArrowLeft":
          send({ type: "v:cmd", cmd: "pause" });
          seek(frame - big);
          return true;
        case "ArrowRight":
          send({ type: "v:cmd", cmd: "pause" });
          seek(frame + big);
          return true;
        case "ArrowUp":
          seek([...markerStops].reverse().find((f) => f < frame) ?? 0);
          return true;
        case "ArrowDown":
          seek(markerStops.find((f) => f > frame) ?? duration - 1);
          return true;
        case "Home":
          seek(0);
          return true;
        case "End":
          seek(duration - 1);
          return true;
        case "i":
        case "I":
          setIn(frame);
          if (outFrame !== null && outFrame <= frame) setOut(null);
          return true;
        case "o":
        case "O":
          setOut(frame);
          if (inFrame !== null && inFrame >= frame) setIn(null);
          return true;
        case "x":
        case "X":
          setIn(null);
          setOut(null);
          return true;
        case "l":
        case "L":
          setLoop((v) => !v);
          return true;
        case "c":
        case "C":
          setTab("comentarios");
          setCommentMode((v) => !v);
          return true;
        case "g":
        case "G":
          setGuides((v) => !v);
          return true;
        case "m":
        case "M":
          setMute((v) => !v);
          return true;
        case "Escape":
          setCommentMode(false);
          setDraft(null);
          setPreview(null);
          return true;
      }
      return false;
    },
    [send, seek, frame, duration, markerStops, inFrame, outFrame, talkMode, talk, actions],
  );

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isFromFrame(event.data)) return;
      if (compareFrame.current && event.source === compareFrame.current.contentWindow) {
        const m = event.data;
        if (m.type === "v:meta") setCompareMeta(m.meta);
        else if (m.type === "v:frame") compareAt.current = m.frame;
        else if (m.type === "v:key") onKey(m);
        return;
      }
      if (event.source !== iframe.current?.contentWindow) return;
      const m = event.data;
      if (m.type === "v:catalog") onCatalog(m.entries);
      else if (m.type === "v:beats") setBeats(m.beats);
      else if (m.type === "v:meta") {
        setMeta(m.meta);
        setReady(true);
        send({ type: "v:opts", opts });
      } else if (m.type === "v:frame") {
        setFrame(m.frame);
        if (compare) {
          const target = Math.min(m.frame, compareLast);
          if (!playingRef.current || Math.abs(compareAt.current - target) > 8 || (target === compareLast && compareAt.current !== target)) sendCompare({ type: "v:seek", frame: target });
        }
      } else if (m.type === "v:playing") {
        setPlaying(m.playing);
        playingRef.current = m.playing;
        if (compare) sendCompare({ type: "v:cmd", cmd: m.playing ? "play" : "pause" });
      } else if (m.type === "v:error") {
        setError(m.message);
        if (m.message.includes("não existe") && id.includes("--") && retries.current < 4) {
          retries.current += 1;
          window.setTimeout(() => setReloadKey((k) => k + 1), 600);
        }
      }
      else if (m.type === "v:pick") {
        send({ type: "v:cmd", cmd: "pause" });
        setDraft({ frame: m.frame, x: m.x, y: m.y });
        setCommentMode(false);
        setTab("comentarios");
      } else if (m.type === "v:pin") {
        setActive(m.id);
        setTab("comentarios");
      } else if (m.type === "v:key") onKey(m);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onKey, opts, send, onCatalog, compare, compareLast, sendCompare, id]);

  React.useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable) return;
      if (onKey({ key: e.key, shift: e.shiftKey, meta: e.metaKey || e.ctrlKey, alt: e.altKey })) e.preventDefault();
    };
    window.addEventListener("keydown", onDown);
    return () => window.removeEventListener("keydown", onDown);
  }, [onKey]);

  const folders = React.useMemo(() => {
    const map = new Map<string, CatalogEntry[]>();
    catalog.forEach((e) => map.set(e.folder, [...(map.get(e.folder) ?? []), e]));
    return [...map.entries()];
  }, [catalog]);

  const open = comments.filter((c) => c.status === "aberto").length;
  const running = jobs.filter((j) => j.status === "rodando").length;
  const left = 244;
  const panelW = talkMode ? 392 : 324;

  const addCut = async () => {
    if (!doc || !cut || !entry) return;
    const format = otherFormat(cut.format);
    const cid = newCutId(doc, format);
    const next: Cut = { ...structuredClone(cut), id: cid, title: format, format, clips: cut.clips.map(({ framing: _f, ...c }) => structuredClone(c)) };
    talk.change((d) => ({ ...d, cuts: [...d.cuts, next] }));
    await talk.flush();
    onCatalog([...catalog, { ...entry, id: talkId(doc.id, cid), title: `${doc.title} · ${format}`, width: SIZE[format].w, height: SIZE[format].h, talk: { doc: doc.id, cut: cid } }]);
    window.setTimeout(() => go(talkId(doc.id, cid)), 400);
  };

  const onTrim = (cid: string, edge: "in" | "out", v: number) => {
    if (!cut) return;
    const t = items.find((c) => c.id === cid);
    talk.change((d) => mapClip(d, cut.id, cid, (c) => ({ ...c, [edge]: v })), `trim:${cid}:${edge}`);
    if (t) pendingSeek.current = edge === "in" ? t.from : t.from + framesOf({ in: t.in, out: v }, fps) - 1;
  };

  const player = (ref: React.RefObject<HTMLIFrameElement | null>, vid: string, key: string) => (
    <iframe key={key} ref={ref} title="player" src={`/video.html?id=${encodeURIComponent(vid)}`} className="absolute inset-0 size-full border-0" />
  );

  return (
    <div className="absolute inset-0 overflow-hidden bg-[color:var(--background)]">
      <div className="pointer-events-auto absolute bottom-2.5 left-2.5 flex w-[220px] flex-col" style={{ top: navBottom ? navBottom + 10 : 380 }}>
        <PanelSurface className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg">
          <button
            type="button"
            onClick={() => go(null)}
            className={cn("flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border-b border-[color:color-mix(in_oklab,var(--border)_10%,transparent)] px-3 text-[12px] hover:text-[color:var(--foreground)]", muted)}
          >
            <CaretLeft size={12} /> Todos os vídeos
          </button>
          <div className="min-h-0 flex-1 overflow-y-auto px-1.5 py-2">
            {folders.map(([folder, items]) => (
              <div key={folder} className="mb-2.5 flex flex-col gap-px">
                <div className="px-1.5 pb-1 text-[11px] font-medium text-[color:color-mix(in_oklab,var(--foreground)_45%,transparent)]">{folder}</div>
                {items.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => go(e.id)}
                    className={cn(
                      "flex h-7 cursor-pointer items-center gap-2 rounded-md px-1.5 text-left text-[12.5px] transition-colors",
                      e.id === id
                        ? "bg-[color:color-mix(in_oklab,var(--foreground)_9%,transparent)] text-[color:var(--foreground)]"
                        : "text-[color:color-mix(in_oklab,var(--foreground)_75%,transparent)] hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] hover:text-[color:var(--foreground)]",
                    )}
                  >
                    <span
                      className="shrink-0 rounded-[2px] border border-current opacity-50"
                      style={{ width: e.width > e.height ? 14 : (14 * e.width) / e.height, height: e.width > e.height ? (14 * e.height) / e.width : 14 }}
                    />
                    <span className="truncate">{e.title}</span>
                  </button>
                ))}
              </div>
            ))}
            {!catalog.length ? <p className={cn("px-2 py-4 text-[12px]", faint)}>Carregando composições…</p> : null}
          </div>
        </PanelSurface>
      </div>

      <div className="absolute top-2.5 bottom-2.5 flex flex-col gap-2.5" style={{ left: left, right: panelW + 20 }}>
        {talkMode && doc && cut ? (
          <PanelSurface className="flex h-10 shrink-0 items-center gap-1 overflow-x-auto rounded-lg px-2">
            <span className={cn("mr-1.5 max-w-[220px] truncate pl-1 text-[12.5px]", muted)}>{doc.title}</span>
            {doc.cuts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => c.id !== cut.id && go(talkId(doc.id, c.id))}
                className={cn(
                  "flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium",
                  c.id === cut.id ? "bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)] text-[color:var(--foreground)]" : cn(muted, "hover:text-[color:var(--foreground)]"),
                )}
              >
                <span
                  className="shrink-0 rounded-[2px] border border-current opacity-60"
                  style={{ width: c.format === "16:9" ? 14 : 8, height: c.format === "16:9" ? 8 : 14 }}
                />
                {c.title}
                {c.title !== c.format ? <span className={cn("font-mono text-[10.5px]", faint)}>{c.format}</span> : null}
              </button>
            ))}
            <button
              type="button"
              title={`Cria um corte ${otherFormat(cut.format)} copiando os trechos deste. Cada corte tem a sua própria lista de trechos.`}
              onClick={addCut}
              className={cn("flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 text-[12px] hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] hover:text-[color:var(--foreground)]", muted)}
            >
              <Plus size={12} /> Corte {otherFormat(cut.format)}
            </button>
            <span className="flex-1" />
            <Tool title="Desfazer (⌘Z)" onClick={talk.undo}>
              <ArrowArcLeft />
            </Tool>
            <Tool title="Refazer (⇧⌘Z)" onClick={talk.redo}>
              <ArrowArcRight />
            </Tool>
            <button
              type="button"
              disabled={!sibling}
              title={sibling ? `Mostra o corte ${sibling.title} ao lado, no mesmo frame` : "Crie outro corte para comparar"}
              onClick={() => setCompare((v) => !v)}
              className={cn(
                "flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[12px] disabled:cursor-default disabled:opacity-40 [&_svg]:size-3.5",
                compare && sibling ? "bg-[color:color-mix(in_oklab,#7C3AED_30%,transparent)] text-white" : cn(muted, "hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] hover:text-[color:var(--foreground)]"),
              )}
            >
              <Columns /> Comparar
            </button>
            <span title={talk.error ?? undefined} className={cn("w-[92px] shrink-0 text-right text-[11.5px]", talk.save === "error" ? "text-[#f87171]" : faint)}>
              {SAVE_LABEL[talk.save]}
            </span>
          </PanelSurface>
        ) : null}
        <div className="flex min-h-0 flex-1 gap-2.5">
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg bg-[#111014]">
            {id ? player(iframe, id, `${id}:${reloadKey}`) : null}
            {compare && sibling && cut ? (
              <span className="pointer-events-none absolute top-2 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white/80">
                {cut.title === cut.format ? cut.title : `${cut.title} · ${cut.format}`} · este corte
              </span>
            ) : null}
            {error && !meta ? null : error ? (
              <div className="absolute inset-x-3 top-3 rounded-md bg-[#7f1d1d]/90 p-2.5 font-mono text-[11px] leading-[15px] whitespace-pre-wrap text-white">
                {error.slice(0, 600)}
                <button type="button" className="absolute top-1.5 right-1.5 cursor-pointer" onClick={() => setError(null)}>
                  <X size={12} />
                </button>
              </div>
            ) : null}
            {commentMode ? (
              <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#7C3AED] px-3 py-1 text-[12px] text-white shadow-lg">
                Clique no vídeo onde quer comentar · Esc cancela
              </div>
            ) : null}
            {preview ? (
              <div className="absolute inset-0 z-10 flex flex-col bg-black/85 p-4">
                <div className="mb-2 flex items-center gap-2 text-[12px] text-white/80">
                  <span className="truncate">{preview.name}</span>
                  <button type="button" className="ml-auto cursor-pointer text-white/70 hover:text-white" onClick={() => setPreview(null)}>
                    <X size={16} />
                  </button>
                </div>
                {preview.kind === "still" ? (
                  <img alt="" src={api.fileUrl(preview.path)} className="min-h-0 flex-1 object-contain" />
                ) : (
                  <video src={api.fileUrl(preview.path)} controls autoPlay className="min-h-0 flex-1" />
                )}
              </div>
            ) : null}
          </div>
          {compare && sibling && doc ? (
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg bg-[#111014]">
              {player(compareFrame, talkId(doc.id, sibling.id), `cmp-${sibling.id}`)}
              <span className="pointer-events-none absolute top-2 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white/80">
                {sibling.title === sibling.format ? sibling.title : `${sibling.title} · ${sibling.format}`} · só para comparar, sem som
                {compareMeta && frame > compareMeta.durationInFrames - 1 ? " · já acabou" : ""}
              </span>
            </div>
          ) : null}
        </div>

        <PanelSurface className="flex shrink-0 flex-col overflow-hidden rounded-lg">
          <div className="flex h-11 items-center gap-1 border-b border-[color:color-mix(in_oklab,var(--border)_10%,transparent)] px-2">
            <Tool title="Início (Home)" onClick={() => seek(0)}>
              <SkipBack />
            </Tool>
            <Tool title="Frame anterior (←)" onClick={() => seek(frame - 1)}>
              <CaretLeft />
            </Tool>
            <button
              type="button"
              title="Tocar / pausar (espaço)"
              onClick={() => send({ type: "v:cmd", cmd: "toggle" })}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] [&_svg]:size-4"
            >
              {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
            </button>
            <Tool title="Próximo frame (→)" onClick={() => seek(frame + 1)}>
              <CaretRight />
            </Tool>
            <Tool title="Fim (End)" onClick={() => seek(duration - 1)}>
              <SkipForward />
            </Tool>

            <div className="mx-2 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-[13px] text-[color:var(--foreground)]">{timecode(frame, fps)}</span>
              <span className={cn("text-[11px]", faint)}>/ {timecode(duration - 1, fps)}</span>
              <input
                value={frameInput ?? String(frame)}
                onFocus={() => setFrameInput(String(frame))}
                onChange={(e) => setFrameInput(e.target.value.replace(/\D/g, ""))}
                onBlur={() => setFrameInput(null)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    seek(Number(frameInput || 0));
                    (e.target as HTMLInputElement).blur();
                  }
                  if (e.key === "Escape") (e.target as HTMLInputElement).blur();
                }}
                title="Ir para o frame"
                className="ml-1 h-6 w-[7ch] rounded bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] px-1.5 text-right text-[11.5px] text-[color:var(--foreground)] outline-none focus:ring-1 focus:ring-[color:var(--link)]"
              />
              <span className={cn("text-[11px]", faint)}>/ {duration}f</span>
            </div>

            <div className="mx-1 h-5 w-px bg-[color:color-mix(in_oklab,var(--border)_12%,transparent)]" />
            <button
              type="button"
              title="Marcar in (I)"
              onClick={() => setIn(frame)}
              className={cn("h-7 cursor-pointer rounded-md px-2 font-mono text-[11px] hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)]", inFrame !== null ? "text-[#c4b5fd]" : muted)}
            >
              in {inFrame ?? "–"}
            </button>
            <button
              type="button"
              title="Marcar out (O)"
              onClick={() => setOut(frame)}
              className={cn("h-7 cursor-pointer rounded-md px-2 font-mono text-[11px] hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)]", outFrame !== null ? "text-[#c4b5fd]" : muted)}
            >
              out {outFrame ?? "–"}
            </button>
            {range ? (
              <Tool
                title="Limpar in/out (X)"
                onClick={() => {
                  setIn(null);
                  setOut(null);
                }}
              >
                <ArrowCounterClockwise />
              </Tool>
            ) : null}
            {range && entry ? (
              <button
                type="button"
                title="Salva este trecho (in → out) na biblioteca de clipes"
                onClick={() => setSaveClip(true)}
                className="h-7 cursor-pointer rounded-md bg-[color:color-mix(in_oklab,#7C3AED_30%,transparent)] px-2.5 text-[11.5px] font-medium text-white hover:bg-[color:color-mix(in_oklab,#7C3AED_45%,transparent)]"
              >
                Salvar clipe
              </button>
            ) : null}

            <span className="flex-1" />
            <div className="flex rounded-md bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] p-0.5">
              {RATES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRate(r)}
                  className={cn("h-6 cursor-pointer rounded-[5px] px-1.5 font-mono text-[11px]", rate === r ? "bg-[color:color-mix(in_oklab,var(--foreground)_14%,transparent)] text-[color:var(--foreground)]" : muted)}
                >
                  {r}×
                </button>
              ))}
            </div>
            <Tool title="Repetir (L)" active={loop} onClick={() => setLoop((v) => !v)}>
              <Repeat />
            </Tool>
            <Tool title="Guias de área segura (G)" active={guides} onClick={() => setGuides((v) => !v)}>
              <FrameCorners />
            </Tool>
            <Tool title="Mudo (M)" active={mute} onClick={() => setMute((v) => !v)}>
              {mute ? <SpeakerSlash /> : <SpeakerHigh />}
            </Tool>
            <Tool
              title="Comentar no vídeo (C)"
              active={commentMode}
              onClick={() => {
                setTab("comentarios");
                setCommentMode((v) => !v);
              }}
            >
              <ChatCircleText />
            </Tool>
          </div>
          <div className={talkMode ? "h-[200px]" : "h-[168px]"}>
            {meta ? (
              <Timeline
                duration={duration}
                fps={fps}
                frame={frame}
                playing={playing}
                markers={talkMode ? [] : meta.markers}
                legend={talkMode ? <Legend /> : undefined}
                tracks={
                  talkMode && cut && doc
                    ? talkTracks({
                        items,
                        cut,
                        doc,
                        fps,
                        selected,
                        peaks: media.peaks,
                        words: media.words,
                        beats,
                        onSelect: (cid, f) => {
                          setSel(cid);
                          if (f !== undefined) {
                            send({ type: "v:cmd", cmd: "pause" });
                            seek(f);
                          }
                        },
                        onTrim,
                        onMove: (a, b) => {
                          talk.change((d) => moveClip(d, cut.id, a, b));
                        },
                      })
                    : undefined
                }
                comments={comments}
                inFrame={inFrame}
                outFrame={outFrame}
                activeComment={active}
                onSeek={(f) => {
                  send({ type: "v:cmd", cmd: "pause" });
                  seek(f);
                }}
                onRange={(a, b) => {
                  setIn(a);
                  setOut(b);
                  seek(a);
                }}
                onComment={(cid) => {
                  setActive(cid);
                  setTab("comentarios");
                  const c = comments.find((x) => x.id === cid);
                  if (c) seek(c.frame);
                }}
              />
            ) : (
              <div className={cn("flex h-full items-center justify-center text-[12px]", faint)}>{error ? "A composição não carregou." : "Carregando…"}</div>
            )}
          </div>
        </PanelSurface>
      </div>

      <PanelSurface className="absolute top-2.5 right-2.5 bottom-2.5 flex flex-col overflow-hidden rounded-lg" style={{ width: panelW }}>
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-[color:color-mix(in_oklab,var(--border)_10%,transparent)] px-2">
          {(
            [
              ...(talkMode
                ? ([
                    ["trecho", "Trecho"],
                    ["transcricao", "Transcrição"],
                  ] as const)
                : []),
              ["comentarios", `Comentários${open ? ` ${open}` : ""}`],
              ["render", `Render${running ? " ●" : ""}`],
              ["sobre", "Sobre"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              className={cn(
                "h-7 cursor-pointer rounded-md px-2.5 text-[12.5px] font-medium",
                tab === value ? "bg-[color:color-mix(in_oklab,var(--foreground)_9%,transparent)] text-[color:var(--foreground)]" : cn(muted, "hover:text-[color:var(--foreground)]"),
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {!entry ? null : tab === "trecho" || tab === "transcricao" ? (
          !talkMode ? null : !doc || !cut ? (
            <p className={cn("px-4 py-6 text-[12px]", faint)}>{talk.error ?? "Carregando o documento…"}</p>
          ) : tab === "trecho" ? (
            <ClipPanel
              doc={doc}
              cut={cut}
              items={items}
              selected={selected}
              fps={fps}
              beats={beats}
              shots={shots}
              words={media.words}
              talk={talk}
              actions={actions}
              onSeek={(f) => {
                send({ type: "v:cmd", cmd: "pause" });
                seek(f);
              }}
            />
          ) : (
            <TranscriptPanel
              doc={doc}
              cut={cut}
              items={items}
              selected={selected}
              fps={fps}
              words={media.words}
              talk={talk}
              onSelect={setSel}
              onSeek={(f) => {
                send({ type: "v:cmd", cmd: "pause" });
                pendingSeek.current = f;
              }}
            />
          )
        ) : tab === "comentarios" ? (
          <CommentsPanel
            id={entry.id}
            fps={fps}
            meta={meta}
            comments={comments}
            active={active}
            draft={draft}
            range={range}
            onActive={setActive}
            onSeek={(f) => {
              send({ type: "v:cmd", cmd: "pause" });
              seek(f);
            }}
            onReload={reloadComments}
            onCancelDraft={() => setDraft(null)}
            onDraftHere={() => {
              send({ type: "v:cmd", cmd: "pause" });
              setDraft({ frame });
            }}
          />
        ) : tab === "render" ? (
          meta ? (
            <RenderPanel meta={meta} frame={frame} range={range} jobs={jobs} renders={renders} onJob={reloadJobs} onPreview={setPreview} />
          ) : null
        ) : (
          <InfoPanel entry={entry} meta={meta} frame={frame} onScenes={() => setScenesForm(true)} />
        )}
      </PanelSurface>
      {saveClip && entry && range ? (
        <ClipForm
          heading="Salvar clipe"
          info={`${entry.title} · f${range[0]}–${range[1]} · ${clipSeconds(range[0], range[1], fps)}s`}
          submit="Salvar e renderizar"
          clips={allClips}
          initial={{ audience: entry.audience ?? "", group: entry.group ?? "", tags: entry.tags ?? [] }}
          onSubmit={async (v) => {
            await clipsApi.create({ ...v, entry: entry.id, from: range[0], to: range[1] });
            reloadClips();
            reloadJobs();
          }}
          onClose={() => setSaveClip(false)}
        />
      ) : null}
      {scenesForm && entry && meta ? (
        <ScenesForm
          entry={entry}
          markers={meta.markers}
          duration={meta.durationInFrames}
          clips={allClips}
          onDone={() => {
            reloadClips();
            reloadJobs();
          }}
          onClose={() => setScenesForm(false)}
        />
      ) : null}
    </div>
  );
}
