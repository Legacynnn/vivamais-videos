import * as React from "react";
import { SpinnerGap } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import { AUDIENCE_LABEL, clipSeconds } from "./clips";
import { previewsApi, type Clip } from "./api";
import { faint, muted } from "./panels";
import type { CatalogEntry } from "./protocol";

export type Item =
  | { kind: "entry"; key: string; entry: CatalogEntry }
  | { kind: "clip"; key: string; clip: Clip; entry?: CatalogEntry };

export type PreviewState = { mtime: number | null; busy: boolean };

function useInView(ref: React.RefObject<Element | null>) {
  const [inView, setInView] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([hit]) => setInView(hit.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

function LoopVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = React.useRef<HTMLVideoElement>(null);
  const inView = useInView(ref);
  const [armed, setArmed] = React.useState(false);
  React.useEffect(() => {
    if (inView) setArmed(true);
  }, [inView]);
  React.useEffect(() => {
    const v = ref.current;
    if (!v || !armed) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView, armed]);
  return <video ref={ref} src={armed ? src : undefined} poster={poster} muted loop playsInline preload="metadata" className="size-full object-contain" />;
}

function Blank({ entry, text }: { entry?: CatalogEntry; text: string }) {
  const vertical = entry ? entry.height > entry.width : true;
  return (
    <div className={cn("flex flex-col items-center gap-2 text-[11px]", faint)}>
      <span className="rounded-[3px] border border-current opacity-60" style={{ width: vertical ? 27 : 48, height: vertical ? 48 : 27 }} />
      {text}
    </div>
  );
}

const pill = "absolute rounded-full bg-black/60 px-2 font-mono text-[10px] leading-5 text-white";

function Frame({ children, vertical }: { children: React.ReactNode; vertical?: boolean }) {
  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden rounded-lg bg-[#0c0b0f] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)] transition-shadow group-hover:shadow-[0_0_0_1.5px_#7C3AED]",
        vertical ? "aspect-[3/4]" : "aspect-[16/10]",
      )}
    >
      {children}
    </div>
  );
}

function Tags({ tags }: { tags?: string[] }) {
  if (!tags?.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((t) => (
        <span key={t} className="rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)] px-1.5 text-[10.5px] leading-[16px] text-[color:color-mix(in_oklab,var(--foreground)_70%,transparent)]">
          {t}
        </span>
      ))}
    </div>
  );
}

const shell = "group flex min-w-0 cursor-pointer flex-col gap-2 text-left";

export function EntryCard({ entry, state, onOpen }: { entry: CatalogEntry; state: PreviewState; onOpen: () => void }) {
  const [poster, setPoster] = React.useState(true);
  return (
    <button type="button" onClick={onOpen} className={shell}>
      <Frame vertical={entry.height > entry.width}>
        {state.mtime ? (
          <LoopVideo src={previewsApi.mp4(entry.id, state.mtime)} poster={previewsApi.poster(entry.id, state.mtime)} />
        ) : poster ? (
          <img alt="" src={`/api/video/poster?id=${encodeURIComponent(entry.id)}`} onError={() => setPoster(false)} className="size-full object-contain" />
        ) : (
          <Blank entry={entry} text="sem preview" />
        )}
        <span className={cn(pill, "top-2 left-2")}>
          {entry.width}×{entry.height}
        </span>
        {state.busy ? (
          <span className={cn(pill, "top-2 right-2 flex items-center gap-1 bg-[#7C3AED]")}>
            <SpinnerGap size={11} className="animate-spin" /> gerando
          </span>
        ) : null}
        {entry.formats?.length || entry.alpha ? (
          <span className="absolute bottom-2 left-2 flex gap-1">
            {entry.formats?.map((f) => (
              <span key={f} className="rounded-full bg-black/60 px-1.5 font-mono text-[9.5px] leading-[18px] text-white">
                {f}
              </span>
            ))}
            {entry.alpha ? <span className="rounded-full bg-[#7C3AED] px-1.5 font-mono text-[9.5px] leading-[18px] text-white">alfa</span> : null}
          </span>
        ) : null}
      </Frame>
      <div className="flex min-w-0 flex-col gap-1 px-0.5">
        <span className="truncate text-[13px] font-medium text-[color:var(--foreground)]">{entry.title}</span>
        <span className={cn("truncate text-[11.5px]", muted)} title={entry.description}>
          {entry.description ?? entry.id}
        </span>
        <Tags tags={entry.tags} />
      </div>
    </button>
  );
}

export function ClipCard({ clip, entry, onOpen }: { clip: Clip; entry?: CatalogEntry; onOpen: () => void }) {
  const fps = entry?.fps ?? 30;
  return (
    <button type="button" onClick={onOpen} className={shell}>
      <Frame vertical={entry ? entry.height > entry.width : true}>
        {clip.media.mp4 ? (
          <LoopVideo src={clip.media.mp4} poster={clip.media.poster ?? undefined} />
        ) : clip.media.poster ? (
          <img alt="" src={clip.media.poster} className="size-full object-contain" />
        ) : (
          <Blank entry={entry} text="sem render ainda" />
        )}
        <span className={cn(pill, "bottom-2 left-2")}>{clipSeconds(clip.from, clip.to, fps)}s</span>
        {clip.rendering ? (
          <span className={cn(pill, "top-2 right-2 flex items-center gap-1 bg-[#7C3AED]")}>
            <SpinnerGap size={11} className="animate-spin" /> renderizando
          </span>
        ) : clip.stale ? (
          <span className={cn(pill, "top-2 right-2 bg-black/70 text-[#fcd34d]")}>{clip.media.mp4 ? "desatualizado" : "sem render"}</span>
        ) : null}
      </Frame>
      <div className="flex min-w-0 flex-col gap-1 px-0.5">
        <span className="truncate text-[13px] font-medium text-[color:var(--foreground)]">{clip.title}</span>
        <span className={cn("truncate font-mono text-[10.5px]", faint)}>
          {clip.entry} · f{clip.from}–{clip.to}
          {clip.audience ? ` · ${AUDIENCE_LABEL[clip.audience]}` : ""}
        </span>
        <Tags tags={clip.tags} />
      </div>
    </button>
  );
}
