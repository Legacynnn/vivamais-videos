import * as React from "react";
import { cn } from "@/ui/lib/utils";
import type { Marker, MarkerKind } from "./protocol";
import type { Comment } from "./api";
import { timecode } from "./api";

const STEPS = [1, 2, 5, 10, 15, 30, 60, 90, 150, 300, 600, 900, 1800, 3600];
const LABEL_W = 84;
const ROW = 24;

export type TrackCtx = { ppf: number; x: (f: number) => number; frameAt: (clientX: number) => number };

export type Track = { key: string; label: React.ReactNode; height: number; render: (t: TrackCtx) => React.ReactNode };

const ROWS: { kind: MarkerKind; label: string; tone: string }[] = [
  { kind: "cena", label: "Cenas", tone: "bg-[color:color-mix(in_oklab,var(--foreground)_10%,transparent)] text-[color:color-mix(in_oklab,var(--foreground)_80%,transparent)]" },
  { kind: "transicao", label: "Transições", tone: "bg-[color:color-mix(in_oklab,#a78bfa_38%,transparent)] text-white" },
  { kind: "texto", label: "Texto", tone: "bg-[color:color-mix(in_oklab,#60a5fa_30%,transparent)] text-white" },
];

export function Timeline({
  duration,
  fps,
  frame,
  playing,
  markers,
  comments,
  inFrame,
  outFrame,
  activeComment,
  onSeek,
  onRange,
  onComment,
  tracks,
  legend,
}: {
  duration: number;
  fps: number;
  frame: number;
  playing: boolean;
  markers: Marker[];
  comments: Comment[];
  inFrame: number | null;
  outFrame: number | null;
  activeComment: string | null;
  onSeek: (frame: number) => void;
  onRange: (from: number, to: number) => void;
  onComment: (id: string) => void;
  tracks?: Track[];
  legend?: React.ReactNode;
}) {
  const scroller = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(800);
  const [zoom, setZoom] = React.useState(1);
  const dragging = React.useRef(false);

  React.useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth - LABEL_W - 16));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ppf = (Math.max(200, width) / Math.max(1, duration)) * zoom;
  const total = duration * ppf;
  const x = (f: number) => f * ppf;

  React.useEffect(() => {
    const el = scroller.current;
    if (!el || zoom === 1) return;
    const px = LABEL_W + x(frame);
    const view = el.clientWidth;
    if (px < el.scrollLeft + LABEL_W + 20 || px > el.scrollLeft + view - 40) {
      el.scrollLeft = Math.max(0, px - LABEL_W - (playing ? view * 0.1 : view * 0.5));
    }
  }, [frame, playing, zoom]);

  React.useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cursor = e.clientX - rect.left - LABEL_W + el.scrollLeft;
      const anchor = cursor / ppf;
      setZoom((z) => {
        const next = Math.min(64, Math.max(1, z * Math.exp(-e.deltaY * 0.01)));
        requestAnimationFrame(() => {
          const nppf = (Math.max(200, width) / Math.max(1, duration)) * next;
          el.scrollLeft = Math.max(0, anchor * nppf - (e.clientX - rect.left - LABEL_W));
        });
        return next;
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [ppf, width, duration]);

  const step = STEPS.find((s) => s * ppf >= 72) ?? 3600;
  const minor = ppf >= 5 ? 1 : STEPS.find((s) => s * ppf >= 9) ?? step;
  const ruler = React.useMemo(() => {
    const out: React.ReactNode[] = [];
    for (let f = 0; f <= duration; f += minor) {
      const major = f % step === 0;
      out.push(
        <div key={f} className="absolute bottom-0" style={{ left: f * ppf }}>
          <div className={cn("w-px", major ? "h-2.5 bg-[color:color-mix(in_oklab,var(--foreground)_35%,transparent)]" : "h-1 bg-[color:color-mix(in_oklab,var(--foreground)_18%,transparent)]")} />
          {major ? (
            <span className="absolute bottom-3 left-1 font-mono text-[10px] whitespace-nowrap text-[color:color-mix(in_oklab,var(--foreground)_50%,transparent)] tabular-nums">
              {step < fps ? `${f}f` : timecode(f, fps).slice(0, 5)}
            </span>
          ) : null}
        </div>,
      );
    }
    return out;
  }, [duration, minor, step, ppf, fps]);

  const frameAt = (clientX: number) => {
    const el = scroller.current!;
    const rect = el.getBoundingClientRect();
    return Math.round(Math.min(duration - 1, Math.max(0, (clientX - rect.left - LABEL_W + el.scrollLeft) / ppf)));
  };

  const scrub = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      dragging.current = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      onSeek(frameAt(e.clientX));
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (dragging.current) onSeek(frameAt(e.clientX));
    },
    onPointerUp: () => {
      dragging.current = false;
    },
  };

  const rows = ROWS.filter((r) => markers.some((m) => m.kind === r.kind));
  const hasRange = inFrame !== null || outFrame !== null;
  const rIn = inFrame ?? 0;
  const rOut = outFrame ?? duration - 1;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-7 shrink-0 items-center gap-3 px-3 font-mono text-[10.5px] text-[color:color-mix(in_oklab,var(--foreground)_50%,transparent)]">
        {legend ?? (
          <>
            <span>⌘ + rolar para zoom</span>
            <span>duplo clique num bloco = in/out</span>
          </>
        )}
        <span className="ml-auto flex items-center gap-1.5">
          <button type="button" className="cursor-pointer px-1 hover:text-[color:var(--foreground)]" onClick={() => setZoom((z) => Math.max(1, z / 1.6))}>
            −
          </button>
          <span className="w-[5ch] text-center tabular-nums">{zoom.toFixed(zoom < 10 ? 1 : 0)}×</span>
          <button type="button" className="cursor-pointer px-1 hover:text-[color:var(--foreground)]" onClick={() => setZoom((z) => Math.min(64, z * 1.6))}>
            +
          </button>
          <button type="button" className="cursor-pointer px-1 hover:text-[color:var(--foreground)]" onClick={() => setZoom(1)}>
            ajustar
          </button>
        </span>
      </div>
      <div ref={scroller} className="relative min-h-0 flex-1 overflow-x-auto overflow-y-hidden select-none">
        <div className="relative" style={{ width: LABEL_W + total + 16, height: "100%" }}>
          <div className="sticky left-0 z-20 float-left h-full bg-[color:var(--background)]" style={{ width: LABEL_W }}>
            <div className="h-[26px]" />
            {tracks
              ? tracks.map((t) => (
                  <div key={t.key} className="flex items-center px-3 text-[11px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]" style={{ height: t.height }}>
                    {t.label}
                  </div>
                ))
              : rows.map((r) => (
                  <div key={r.kind} className="flex items-center px-3 text-[11px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]" style={{ height: ROW + 4 }}>
                    {r.label}
                  </div>
                ))}
            <div className="flex items-center px-3 text-[11px] text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]" style={{ height: ROW + 4 }}>
              Comentários
            </div>
          </div>

          <div className="absolute top-0 bottom-0" style={{ left: LABEL_W, width: total }}>
            <div className="relative h-[26px] cursor-ew-resize border-b border-[color:color-mix(in_oklab,var(--border)_10%,transparent)]" {...scrub}>
              {ruler}
            </div>

            {tracks?.map((t) => (
              <div key={t.key} className="relative" style={{ height: t.height }} {...scrub}>
                {t.render({ ppf, x, frameAt })}
              </div>
            ))}

            {(tracks ? [] : rows).map((r) => (
              <div key={r.kind} className="relative" style={{ height: ROW + 4 }} {...scrub}>
                {markers
                  .filter((m) => m.kind === r.kind)
                  .map((m, i) => {
                    const w = Math.max(3, x((m.to ?? m.frame + 1) - m.frame));
                    return (
                      <button
                        key={`${m.frame}-${i}`}
                        type="button"
                        title={`${m.label} · ${timecode(m.frame, fps)}${m.to ? `–${timecode(m.to, fps)}` : ""}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => onSeek(m.frame)}
                        onDoubleClick={() => onRange(m.frame, Math.max(m.frame, (m.to ?? m.frame + 1) - 1))}
                        className={cn("absolute top-0.5 cursor-pointer overflow-hidden rounded-[5px] px-1.5 text-left text-[10.5px] leading-[24px] whitespace-nowrap", r.tone)}
                        style={{ left: x(m.frame), width: w, height: ROW }}
                      >
                        {w > 28 ? m.label : ""}
                      </button>
                    );
                  })}
              </div>
            ))}

            <div className="relative" style={{ height: ROW + 4 }} {...scrub}>
              {comments.map((c, i) => {
                const active = c.id === activeComment;
                const span = c.to !== undefined ? Math.max(6, x(c.to - c.frame)) : 0;
                return (
                  <button
                    key={c.id}
                    type="button"
                    title={c.text}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onComment(c.id)}
                    className={cn(
                      "absolute top-[3px] flex h-[22px] min-w-[22px] cursor-pointer items-center justify-center rounded-full font-mono text-[10px] text-white tabular-nums",
                      c.status === "feito" ? "bg-[#5d5a66]" : "bg-[#7C3AED]",
                      active && "ring-2 ring-white",
                    )}
                    style={{ left: x(c.frame) - 11, width: span ? span + 22 : 22 }}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            {hasRange ? (
              <>
                <div className="pointer-events-none absolute top-0 bottom-0 left-0 bg-black/45" style={{ width: x(rIn) }} />
                <div className="pointer-events-none absolute top-0 bottom-0 bg-black/45" style={{ left: x(rOut + 1), right: 0 }} />
                <div className="pointer-events-none absolute top-0 h-[3px] bg-[#a78bfa]" style={{ left: x(rIn), width: x(rOut + 1 - rIn) }} />
              </>
            ) : null}

            <div className="pointer-events-none absolute top-0 bottom-0 z-10" style={{ left: x(frame) }}>
              <div className="absolute top-0 -left-[5px] h-2.5 w-[11px] rounded-b-[3px] bg-[#f43f5e]" />
              <div className="absolute top-0 bottom-0 w-px bg-[#f43f5e]" />
              {ppf >= 3 ? <div className="absolute top-0 bottom-0 bg-[#f43f5e]/12" style={{ width: ppf }} /> : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
