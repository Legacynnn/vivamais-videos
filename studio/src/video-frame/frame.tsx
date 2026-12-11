import * as React from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { REGISTRY, findEntry, talkMeta, type Entry, type Loaded } from "@vm-remotion/registry";
import { BEATS } from "@vm-remotion/beats";
import type { TalkDoc } from "@vm-talk/schema";
import { FORMAT_SIZE, isFormat, type CatalogEntry, type FromFrame, type Options, type Pin, type ToFrame } from "@/videos/protocol";

const post = (m: FromFrame) => window.parent.postMessage(m, window.location.origin);

const DEFAULT: Options = {
  loop: false,
  inFrame: null,
  outFrame: null,
  rate: 1,
  muted: false,
  guides: false,
  commentMode: false,
  pins: [],
  activePin: null,
  draft: null,
};

const PAD = 24;

function useSize() {
  const [size, setSize] = React.useState({ w: window.innerWidth, h: window.innerHeight });
  React.useEffect(() => {
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return size;
}

const visible = (p: Pin, f: number) => (p.to !== undefined ? f >= p.frame - 3 && f <= p.to + 3 : Math.abs(f - p.frame) <= 12);

function Pins({ pins, frame, active, onPick }: { pins: Pin[]; frame: number; active: string | null; onPick: (id: string) => void }) {
  return (
    <>
      {pins.filter((p) => p.id === active || visible(p, frame)).map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPick(p.id);
          }}
          style={{
            position: "absolute",
            left: `${p.x * 100}%`,
            top: `${p.y * 100}%`,
            transform: "translate(-50%, -100%)",
            width: 26,
            height: 26,
            borderRadius: "13px 13px 13px 2px",
            rotate: "-45deg",
            border: p.id === active ? "2px solid #fff" : "1.5px solid rgba(255,255,255,0.9)",
            background: p.status === "feito" ? "#6b6875" : "#7C3AED",
            boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
            cursor: "pointer",
            padding: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: p.id === active || p.frame === frame ? 1 : 0.85,
            zIndex: p.id === active ? 3 : 2,
          }}
        >
          <span style={{ rotate: "45deg", color: "#fff", font: "600 11px/1 ui-sans-serif, system-ui", fontVariantNumeric: "tabular-nums" }}>{p.n}</span>
        </button>
      ))}
    </>
  );
}

function Guides({ width, height }: { width: number; height: number }) {
  const vertical = height > width;
  const box = vertical
    ? { top: (220 / 1920) * 100, bottom: (420 / 1920) * 100, left: (60 / 1080) * 100, right: (140 / 1080) * 100 }
    : { top: 5, bottom: 5, left: 5, right: 5 };
  const line = "1px dashed rgba(255, 80, 160, 0.85)";
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: `${box.top}%`, bottom: `${box.bottom}%`, left: `${box.left}%`, right: `${box.right}%`, border: line }} />
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, borderLeft: "1px dashed rgba(255,255,255,0.25)" }} />
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, borderTop: "1px dashed rgba(255,255,255,0.25)" }} />
      {vertical ? (
        <div
          style={{
            position: "absolute",
            top: `${box.top}%`,
            left: `${box.left}%`,
            transform: "translateY(-100%)",
            padding: "2px 6px",
            font: "500 10px/1.4 ui-sans-serif, system-ui",
            color: "rgba(255, 80, 160, 0.95)",
          }}
        >
          área segura Reels
        </div>
      ) : null}
    </div>
  );
}

export function VideoFrame() {
  const id = new URLSearchParams(window.location.search).get("id") ?? "";
  const base = findEntry(id);
  const formatParam = new URLSearchParams(window.location.search).get("format");
  const format = isFormat(formatParam) && base?.formats?.includes(formatParam) ? formatParam : null;
  const entry = React.useMemo(() => (base && format ? { ...base, width: FORMAT_SIZE[format].w, height: FORMAT_SIZE[format].h } : base), [base, format]);
  const player = React.useRef<PlayerRef>(null);
  const [loaded, setLoaded] = React.useState<Loaded | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [opts, setOpts] = React.useState<Options>(DEFAULT);
  const [frame, setFrame] = React.useState(0);
  const [doc, setDoc] = React.useState<TalkDoc | null>(null);
  const [liveDuration, setLiveDuration] = React.useState<number | null>(null);
  const size = useSize();
  const entryRef = React.useRef<Entry | undefined>(entry);
  entryRef.current = entry;
  const docRef = React.useRef<TalkDoc | null>(null);

  const postMeta = React.useCallback((e: Entry, l: Loaded, live: TalkDoc | null) => {
    const m = live && e.talk ? talkMeta(live, e.talk.cut) : { durationInFrames: l.durationInFrames, markers: l.markers ?? [] };
    if (live && e.talk) setLiveDuration(m.durationInFrames);
    post({ type: "v:meta", meta: { id: e.id, durationInFrames: m.durationInFrames, fps: e.fps, width: e.width, height: e.height, markers: m.markers } });
    return m.durationInFrames;
  }, []);

  React.useEffect(() => {
    post({
      type: "v:catalog",
      entries: REGISTRY.map((e: Entry & Pick<CatalogEntry, "tags" | "audience" | "group" | "source" | "formats" | "alpha">) => ({
        id: e.id,
        title: e.title,
        folder: e.folder,
        fps: e.fps,
        width: e.width,
        height: e.height,
        description: e.description,
        usage: e.usage,
        talk: e.talk,
        tags: e.tags,
        audience: e.audience,
        group: e.group,
        source: e.source,
        formats: e.formats,
        alpha: e.alpha,
      })),
    });
  }, []);

  React.useEffect(() => {
    if (id && !entry) post({ type: "v:error", message: `Composição "${id}" não existe no registry.` });
  }, [id, entry]);

  React.useEffect(() => {
    if (!entry?.talk) return;
    post({ type: "v:beats", beats: BEATS.map(({ id, label, hint, group, opts }) => ({ id, label, hint, group, opts })) });
  }, [entry]);

  React.useEffect(() => {
    if (!entry) return;
    entry
      .load()
      .then((l) => {
        setLoaded(l);
        postMeta(entry, l, docRef.current);
      })
      .catch((e: unknown) => {
        const message = e instanceof Error ? `${e.message}\n${e.stack ?? ""}` : String(e);
        setError(message);
        post({ type: "v:error", message });
      });
  }, [entry, postMeta]);

  React.useEffect(() => {
    if (!loaded || !doc) return;
    const e = entryRef.current;
    if (!e?.talk) return;
    const total = postMeta(e, loaded, doc);
    const p = player.current;
    if (p && p.getCurrentFrame() > total - 1) p.seekTo(total - 1);
  }, [doc, loaded, postMeta]);

  React.useEffect(() => {
    const onMessage = (event: MessageEvent<ToFrame>) => {
      if (event.source !== window.parent) return;
      const m = event.data;
      const p = player.current;
      if (m?.type === "v:opts") setOpts(m.opts);
      if (m?.type === "v:doc" && entryRef.current?.talk) {
        docRef.current = m.doc;
        setDoc(m.doc);
      }
      if (!p) return;
      if (m?.type === "v:seek") p.seekTo(m.frame);
      if (m?.type === "v:cmd") {
        if (m.cmd === "play") p.play();
        else if (m.cmd === "pause") p.pause();
        else p.toggle();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        post({ type: "v:key", key: e.key, code: e.code, shift: e.shiftKey, meta: true, alt: e.altKey });
        return;
      }
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      post({ type: "v:key", key: e.key, code: e.code, shift: e.shiftKey, meta: e.metaKey || e.ctrlKey, alt: e.altKey });
    };
    const onError = (e: ErrorEvent) => post({ type: "v:error", message: e.message });
    window.addEventListener("message", onMessage);
    window.addEventListener("keydown", onKey);
    window.addEventListener("error", onError);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("error", onError);
    };
  }, []);

  React.useEffect(() => {
    const p = player.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => {
      setFrame(e.detail.frame);
      post({ type: "v:frame", frame: e.detail.frame });
    };
    const onPlay = () => post({ type: "v:playing", playing: true });
    const onPause = () => post({ type: "v:playing", playing: false });
    const onErr = (e: { detail: { error: Error } }) => post({ type: "v:error", message: e.detail.error.message });
    p.addEventListener("frameupdate", onFrame);
    p.addEventListener("seeked", onFrame);
    p.addEventListener("play", onPlay);
    p.addEventListener("pause", onPause);
    p.addEventListener("ended", onPause);
    p.addEventListener("error", onErr);
    return () => {
      p.removeEventListener("frameupdate", onFrame);
      p.removeEventListener("seeked", onFrame);
      p.removeEventListener("play", onPlay);
      p.removeEventListener("pause", onPause);
      p.removeEventListener("ended", onPause);
      p.removeEventListener("error", onErr);
    };
  }, [loaded]);

  React.useEffect(() => {
    if (opts.muted) player.current?.mute();
    else player.current?.unmute();
  }, [opts.muted, loaded]);

  const inputProps = React.useMemo(() => (doc ? { doc } : {}), [doc]);
  const lazy = React.useMemo(() => (loaded ? () => Promise.resolve({ default: loaded.component }) : null), [loaded]);

  if (!id) return null;
  if (!entry) return <Message text={`Composição "${id}" não existe no registry.`} />;
  if (error) return <Message text={error} mono />;
  if (!loaded || !lazy) return <Message text="Carregando composição…" />;

  const scale = Math.min((size.w - PAD * 2) / entry.width, (size.h - PAD * 2) / entry.height);
  const w = entry.width * scale;
  const h = entry.height * scale;
  const durationInFrames = entry.talk && liveDuration !== null ? liveDuration : loaded.durationInFrames;
  const last = durationInFrames - 1;
  const inFrame = opts.inFrame !== null ? Math.min(opts.inFrame, last) : undefined;
  const outFrame = opts.outFrame !== null ? Math.min(opts.outFrame, last) : undefined;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: w, height: h, boxShadow: "0 0 0 1px rgba(255,255,255,0.08), 0 24px 80px -24px rgba(0,0,0,0.7)" }}>
        <Player
          ref={player}
          lazyComponent={lazy}
          durationInFrames={durationInFrames}
          fps={entry.fps}
          compositionWidth={entry.width}
          compositionHeight={entry.height}
          style={{ width: w, height: h }}
          inputProps={inputProps}
          loop={opts.loop}
          inFrame={inFrame !== undefined && outFrame !== undefined && inFrame >= outFrame ? undefined : inFrame}
          outFrame={inFrame !== undefined && outFrame !== undefined && inFrame >= outFrame ? undefined : outFrame}
          playbackRate={opts.rate}
          clickToPlay={false}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={false}
          moveToBeginningWhenEnded={false}
          initiallyMuted={opts.muted}
          numberOfSharedAudioTags={8}
          acknowledgeRemotionLicense
          errorFallback={({ error }) => <Message text={error.message} mono />}
        />
        <div
          style={{ position: "absolute", inset: 0, cursor: opts.commentMode ? "crosshair" : "default" }}
          onClick={(e) => {
            if (!opts.commentMode) {
              player.current?.toggle();
              return;
            }
            const r = e.currentTarget.getBoundingClientRect();
            post({ type: "v:pick", frame, x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
          }}
        >
          {opts.guides ? <Guides width={entry.width} height={entry.height} /> : null}
          <Pins pins={opts.pins} frame={frame} active={opts.activePin} onPick={(pid) => post({ type: "v:pin", id: pid })} />
          {opts.draft ? (
            <div
              style={{
                position: "absolute",
                left: `${opts.draft.x * 100}%`,
                top: `${opts.draft.y * 100}%`,
                width: 18,
                height: 18,
                marginLeft: -9,
                marginTop: -9,
                borderRadius: 9,
                border: "2px solid #fff",
                background: "rgba(124,58,237,0.6)",
                boxShadow: "0 0 0 6px rgba(124,58,237,0.25)",
                pointerEvents: "none",
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Message({ text, mono }: { text: string; mono?: boolean }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 32,
        color: "rgba(255,255,255,0.7)",
        font: mono ? "12px/1.5 ui-monospace, Menlo, monospace" : "13px/1.5 ui-sans-serif, system-ui",
        whiteSpace: mono ? "pre-wrap" : "normal",
        overflow: "auto",
      }}
    >
      {text}
    </div>
  );
}
