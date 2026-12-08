import * as React from "react";
import { cn } from "@/ui/lib/utils";
import { captionWords, framesOf, type Cut, type Layout, type Source, type TalkDoc, type Timed, type Word } from "@vm-talk/schema";
import type { Track, TrackCtx } from "./timeline";
import type { BeatInfo } from "./protocol";
import { chunks, MIN_FRAMES, snap, type Peaks } from "./talk-store";

export const LAYOUT_TONE: Record<Layout, string> = {
  full: "#4c1d95",
  split: "#6d28d9",
  app: "#8b5cf6",
  pip: "#b69cfb",
};

export const LAYOUT_SHORT: Record<Layout, string> = {
  full: "Médico",
  split: "50/50",
  app: "Só app",
  pip: "Canto",
};

export function Legend() {
  return (
    <>
      {(Object.keys(LAYOUT_TONE) as Layout[]).map((l) => (
        <span key={l} className="flex items-center gap-1">
          <span className="size-2.5 rounded-[3px]" style={{ background: LAYOUT_TONE[l] }} />
          {LAYOUT_SHORT[l]}
        </span>
      ))}
      <span className="hidden xl:inline">arraste a borda = aparar (⌥ cola na palavra) · arraste o bloco = mover · ⌘ + rolar = zoom</span>
    </>
  );
}

function Wave({ peaks, a, b }: { peaks?: Peaks; a: number; b: number }) {
  const d = React.useMemo(() => {
    if (!peaks) return "";
    const i0 = Math.max(0, Math.floor(a * peaks.rate));
    const i1 = Math.min(peaks.peaks.length, Math.ceil(b * peaks.rate));
    const slice = peaks.peaks.slice(i0, i1);
    if (!slice.length) return "";
    const top = slice.map((v, i) => `${i},${(128 - v / 2).toFixed(1)}`);
    const bottom = slice.map((v, i) => `${i},${(128 + v / 2).toFixed(1)}`).reverse();
    return { path: `M0,128L${top.join("L")}L${slice.length - 1},128L${bottom.join("L")}Z`, n: slice.length };
  }, [peaks, a, b]);
  if (!d) return null;
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[30px] w-full" viewBox={`0 0 ${Math.max(1, d.n - 1)} 256`} preserveAspectRatio="none">
      <path d={d.path} fill="rgba(255,255,255,0.42)" />
    </svg>
  );
}

type Drag =
  | { kind: "trim"; id: string; edge: "in" | "out"; x0: number; in0: number; out0: number; src: string }
  | { kind: "move"; id: string; index: number; x0: number; moved: boolean };

export const clipLabel = (c: Timed, words: Word[] | undefined, fixes?: Record<string, string>) =>
  c.note?.trim() ||
  captionWords(c, words ?? [], fixes)
    .slice(0, 9)
    .map((w) => w.w)
    .join(" ") ||
  c.src;

function ClipTrack({
  t,
  items,
  fps,
  doc,
  selected,
  peaks,
  words,
  onSelect,
  onTrim,
  onMove,
}: {
  t: TrackCtx;
  items: Timed[];
  fps: number;
  doc: TalkDoc;
  selected: string | null;
  peaks: Record<string, Peaks>;
  words: Record<string, Word[]>;
  onSelect: (id: string, frame?: number) => void;
  onTrim: (id: string, edge: "in" | "out", value: number) => void;
  onMove: (from: number, to: number) => void;
}) {
  const drag = React.useRef<Drag | null>(null);
  const [dropAt, setDropAt] = React.useState<number | null>(null);
  const [tip, setTip] = React.useState<{ id: string; text: string } | null>(null);
  const sources = React.useMemo(() => new Map<string, Source>(doc.sources.map((s) => [s.id, s])), [doc.sources]);

  const slotAt = (clientX: number) => {
    const f = t.frameAt(clientX);
    const k = items.findIndex((it) => f < it.from + it.frames / 2);
    return k < 0 ? items.length : k;
  };

  const down = (e: React.PointerEvent, c: Timed, kind: "in" | "out" | "move") => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = kind === "move" ? { kind: "move", id: c.id, index: c.index, x0: e.clientX, moved: false } : { kind: "trim", id: c.id, edge: kind, x0: e.clientX, in0: c.in, out0: c.out, src: c.src };
    if (kind !== "move") onSelect(c.id);
  };

  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    e.stopPropagation();
    if (d.kind === "move") {
      if (!d.moved && Math.abs(e.clientX - d.x0) < 5) return;
      d.moved = true;
      setDropAt(slotAt(e.clientX));
      return;
    }
    const df = Math.round((e.clientX - d.x0) / t.ppf);
    const list = words[d.src] ?? [];
    const dur = sources.get(d.src)?.duration ?? Infinity;
    if (d.edge === "out") {
      let v = d.out0 + df / fps;
      if (e.altKey && list.length) v = Math.ceil(list.reduce((best, w) => (Math.abs(w.e - v) < Math.abs(best - v) ? w.e : best), list[0].e) * fps) / fps;
      v = snap(Math.min(dur, Math.max(d.in0 + MIN_FRAMES / fps, v)), fps);
      onTrim(d.id, "out", v);
      setTip({ id: d.id, text: `fim ${v.toFixed(2)}s · ${framesOf({ in: d.in0, out: v }, fps)}f` });
    } else {
      let v = d.in0 + df / fps;
      if (e.altKey && list.length) v = Math.floor(list.reduce((best, w) => (Math.abs(w.s - v) < Math.abs(best - v) ? w.s : best), list[0].s) * fps) / fps;
      v = snap(Math.max(0, Math.min(d.out0 - MIN_FRAMES / fps, v)), fps);
      onTrim(d.id, "in", v);
      setTip({ id: d.id, text: `início ${v.toFixed(2)}s · ${framesOf({ in: v, out: d.out0 }, fps)}f` });
    }
  };

  const up = (e: React.PointerEvent) => {
    e.stopPropagation();
    const d = drag.current;
    drag.current = null;
    setTip(null);
    setDropAt(null);
    if (!d || d.kind !== "move") return;
    if (!d.moved) return onSelect(d.id, t.frameAt(e.clientX));
    const k = slotAt(e.clientX);
    const to = k > d.index ? k - 1 : k;
    if (to !== d.index) onMove(d.index, to);
  };

  return (
    <>
      {items.map((c) => {
        const left = t.x(c.from);
        const w = Math.max(2, t.x(c.frames));
        const on = c.id === selected;
        return (
          <div
            key={c.id}
            title={`${clipLabel(c, words[c.src], doc.fixes)} · ${c.src} ${c.in.toFixed(2)}–${c.out.toFixed(2)}s`}
            onPointerDown={(e) => down(e, c, "move")}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            className={cn("group absolute top-1 cursor-grab overflow-hidden rounded-[5px] active:cursor-grabbing", on ? "z-[2] ring-2 ring-white" : "ring-1 ring-black/30")}
            style={{ left, width: w, bottom: 4, background: `color-mix(in oklab, ${LAYOUT_TONE[c.layout]} ${on ? 92 : 72}%, transparent)` }}
          >
            <Wave peaks={peaks[c.src]} a={c.in} b={c.out} />
            {w > 26 ? <span className="pointer-events-none absolute top-0.5 right-2 left-2 truncate text-[10.5px] leading-[15px] text-white/95">{clipLabel(c, words[c.src], doc.fixes)}</span> : null}
            {w > 10 ? (
              <>
                <span
                  onPointerDown={(e) => down(e, c, "in")}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                  title="Arraste para aparar o início (⌥ cola na palavra)"
                  className={cn("absolute inset-y-0 left-0 w-[7px] cursor-ew-resize bg-white/0 hover:bg-white/60", on && "bg-white/35")}
                />
                <span
                  onPointerDown={(e) => down(e, c, "out")}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
                  title="Arraste para aparar o fim (⌥ cola na palavra)"
                  className={cn("absolute inset-y-0 right-0 w-[7px] cursor-ew-resize bg-white/0 hover:bg-white/60", on && "bg-white/35")}
                />
              </>
            ) : null}
          </div>
        );
      })}
      {tip ? (
        <div
          className="pointer-events-none absolute -top-6 z-30 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[10.5px] whitespace-nowrap text-white"
          style={{ left: t.x(items.find((c) => c.id === tip.id)?.from ?? 0) }}
        >
          {tip.text}
        </div>
      ) : null}
      {dropAt !== null ? (
        <div className="pointer-events-none absolute top-0 bottom-0 z-30 w-[3px] -translate-x-1/2 rounded bg-white" style={{ left: t.x(dropAt < items.length ? items[dropAt].from : (items.at(-1)?.from ?? 0) + (items.at(-1)?.frames ?? 0)) }} />
      ) : null}
    </>
  );
}

function AppTrack({ t, items, beats }: { t: TrackCtx; items: Timed[]; beats: BeatInfo[] }) {
  const runs = React.useMemo(() => {
    const out: { from: number; to: number; beat?: string; visible: boolean }[] = [];
    items.forEach((c, i) => {
      const prev = items[i - 1];
      const shows = c.layout !== "full";
      if (prev && prev.run === c.run && out.length) {
        const r = out[out.length - 1];
        r.to = c.from + c.frames;
        r.visible ||= shows;
      } else out.push({ from: c.from, to: c.from + c.frames, beat: c.app?.beat, visible: shows });
    });
    return out.filter((r) => r.beat);
  }, [items]);
  return (
    <>
      {runs.map((r, i) => {
        const label = beats.find((b) => b.id === r.beat)?.label ?? r.beat;
        const w = Math.max(2, t.x(r.to - r.from));
        return (
          <div
            key={`${r.from}-${i}`}
            title={label}
            className={cn("pointer-events-none absolute top-[3px] bottom-[3px] overflow-hidden rounded-[4px] px-1.5 text-[10px] leading-[16px] whitespace-nowrap text-white/90", !r.visible && "opacity-45")}
            style={{ left: t.x(r.from), width: w, background: "color-mix(in oklab, #a78bfa 34%, transparent)" }}
          >
            {w > 24 ? label : ""}
          </div>
        );
      })}
    </>
  );
}

function CaptionTrack({ t, items, cut, words, fixes, fps }: { t: TrackCtx; items: Timed[]; cut: Cut; words: Record<string, Word[]>; fixes?: Record<string, string>; fps: number }) {
  const blocks = React.useMemo(
    () =>
      items.flatMap((c) =>
        c.caption?.off
          ? []
          : chunks(captionWords(c, words[c.src] ?? [], fixes)).map((ch) => {
              const a = Math.max(c.from, c.from + Math.round((ch.s - c.in) * fps));
              const b = Math.min(c.from + c.frames, c.from + Math.round((ch.e - c.in) * fps));
              return { a, b: Math.max(a + 1, b), text: ch.words.map((w) => w.w).join(" "), key: `${c.id}-${ch.s}` };
            }),
      ),
    [items, words, fixes, fps],
  );
  return (
    <>
      {blocks.map((b) => {
        const w = Math.max(2, t.x(b.b - b.a));
        return (
          <div
            key={b.key}
            title={b.text}
            className={cn("pointer-events-none absolute top-[3px] bottom-[3px] overflow-hidden rounded-[4px] px-1 text-[10px] leading-[16px] whitespace-nowrap text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]", !cut.captions && "opacity-35")}
            style={{ left: t.x(b.a), width: w, background: "color-mix(in oklab, var(--foreground) 9%, transparent)" }}
          >
            {w > 20 ? b.text : ""}
          </div>
        );
      })}
      {!cut.captions ? <span className="pointer-events-none sticky left-2 text-[10px] leading-[22px] text-[color:color-mix(in_oklab,var(--foreground)_45%,transparent)]">legendas desligadas neste corte</span> : null}
    </>
  );
}

export function talkTracks(p: {
  items: Timed[];
  cut: Cut;
  doc: TalkDoc;
  fps: number;
  selected: string | null;
  peaks: Record<string, Peaks>;
  words: Record<string, Word[]>;
  beats: BeatInfo[];
  onSelect: (id: string, frame?: number) => void;
  onTrim: (id: string, edge: "in" | "out", value: number) => void;
  onMove: (from: number, to: number) => void;
}): Track[] {
  return [
    {
      key: "trechos",
      label: "Trechos",
      height: 52,
      render: (t) => <ClipTrack t={t} items={p.items} fps={p.fps} doc={p.doc} selected={p.selected} peaks={p.peaks} words={p.words} onSelect={p.onSelect} onTrim={p.onTrim} onMove={p.onMove} />,
    },
    { key: "app", label: "App", height: 22, render: (t) => <AppTrack t={t} items={p.items} beats={p.beats} /> },
    { key: "legendas", label: "Legendas", height: 22, render: (t) => <CaptionTrack t={t} items={p.items} cut={p.cut} words={p.words} fixes={p.doc.fixes} fps={p.fps} /> },
  ];
}
