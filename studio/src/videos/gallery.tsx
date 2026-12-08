import * as React from "react";
import { ChatCircleText, FilmSlate } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import { ago, api, type Render } from "./api";
import { isFromFrame, type CatalogEntry } from "./protocol";

const muted = "text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]";
const faint = "text-[color:color-mix(in_oklab,var(--foreground)_40%,transparent)]";

type Info = { main: Render | null; count: number; open: number };

function pickMain(id: string, renders: Render[]) {
  const videos = renders.filter((r) => r.kind === "video");
  return videos.find((r) => r.name === `${id}.mp4`) ?? videos[0] ?? null;
}

function useInfo(entries: CatalogEntry[]) {
  const [info, setInfo] = React.useState<Record<string, Info>>({});
  const ids = entries.map((e) => e.id).join(",");
  React.useEffect(() => {
    let alive = true;
    for (const id of ids.split(",").filter(Boolean)) {
      Promise.all([api.renders(id).catch(() => []), api.comments(id).catch(() => ({ comments: [] }))]).then(([renders, doc]) => {
        if (!alive) return;
        setInfo((s) => ({
          ...s,
          [id]: { main: pickMain(id, renders), count: renders.filter((r) => r.kind === "video").length, open: doc.comments.filter((c) => c.status === "aberto").length },
        }));
      });
    }
    return () => {
      alive = false;
    };
  }, [ids]);
  return info;
}

const fmt = (e: CatalogEntry) => (e.width > e.height ? "16:9" : e.width === e.height ? "1:1" : e.height / e.width > 1.5 ? "9:16" : "4:5");

function Card({ entry, info, big, onOpen }: { entry: CatalogEntry; info?: Info; big: boolean; onOpen: () => void }) {
  const video = React.useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = React.useState<number | null>(null);
  const [poster, setPoster] = React.useState(true);
  const vertical = entry.height > entry.width;
  const h = big ? 300 : 190;
  const w = Math.round((h * entry.width) / entry.height);
  const src = info?.main ? `${api.fileUrl(info.main.path)}#t=1.5` : null;

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => video.current?.play().catch(() => {})}
      onMouseLeave={() => {
        if (!video.current) return;
        video.current.pause();
        video.current.currentTime = 1.5;
      }}
      className="group flex cursor-pointer flex-col gap-2 text-left"
    >
      <div
        className="relative flex items-center justify-center overflow-hidden rounded-lg bg-[#0c0b0f] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)] transition-shadow group-hover:shadow-[0_0_0_1.5px_#7C3AED]"
        style={{ height: h, width: w }}
      >
        {src ? (
          <video
            ref={video}
            src={src}
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            className="size-full object-contain"
          />
        ) : poster ? (
          <img alt="" src={`/api/video/poster?id=${encodeURIComponent(entry.id)}`} onError={() => setPoster(false)} className="size-full object-contain" />
        ) : (
          <div className={cn("flex flex-col items-center gap-2 text-[11px]", faint)}>
            <span className="rounded-[3px] border border-current opacity-60" style={{ width: vertical ? 27 : 48, height: vertical ? 48 : 27 }} />
            sem render ainda
          </div>
        )}
        <span className="absolute top-2 left-2 rounded-full bg-black/60 px-2 font-mono text-[10px] leading-5 text-white">{fmt(entry)}</span>
        {info?.open ? (
          <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-[#7C3AED] px-2 font-mono text-[10px] leading-5 text-white">
            <ChatCircleText size={11} /> {info.open}
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-0.5 px-0.5" style={{ width: Math.max(w, 180) }}>
        <span className="truncate text-[13.5px] font-medium text-[color:var(--foreground)]">{entry.title}</span>
        <span className={cn("truncate font-mono text-[10.5px]", faint)}>
          {entry.width}×{entry.height}
          {duration ? ` · ${duration.toFixed(1)}s` : ""}
        </span>
        {info?.main ? (
          <span className={cn("truncate font-mono text-[10.5px]", faint)}>
            {info.count} render{info.count === 1 ? "" : "s"} · {ago(info.main.at)}
          </span>
        ) : null}
      </div>
    </button>
  );
}

function Section({ title, note, entries, info, big, onOpen }: { title: string; note: string; entries: CatalogEntry[]; info: Record<string, Info>; big: boolean; onOpen: (id: string) => void }) {
  if (!entries.length) return null;
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-baseline gap-3">
        <h2 className="text-[15px] font-medium text-[color:var(--foreground)]">{title}</h2>
        <span className={cn("text-[12px]", faint)}>{note}</span>
      </div>
      <div className="flex flex-wrap items-start gap-x-6 gap-y-8">
        {entries.map((e) => (
          <Card key={e.id} entry={e} info={info[e.id]} big={big} onOpen={() => onOpen(e.id)} />
        ))}
      </div>
    </section>
  );
}

export function Gallery({ catalog, onCatalog, onOpen }: { catalog: CatalogEntry[]; onCatalog: (c: CatalogEntry[]) => void; onOpen: (id: string, range?: [number, number]) => void }) {
  const probe = React.useRef<HTMLIFrameElement>(null);

  React.useEffect(() => {
    const on = (event: MessageEvent) => {
      if (event.source === probe.current?.contentWindow && isFromFrame(event.data) && event.data.type === "v:catalog") onCatalog(event.data.entries);
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [onCatalog]);

  const talks = catalog.filter((e) => e.talk);
  const videos = catalog.filter((e) => e.folder === "Vídeos");
  const pilots = catalog.filter((e) => e.folder === "Pilotos");
  const info = useInfo(catalog);

  return (
    <div className="absolute inset-0 overflow-y-auto bg-[color:var(--background)]">
      <iframe ref={probe} title="catálogo" src="/video.html" className="hidden" />
      <div className="flex min-h-full flex-col gap-10" style={{ padding: "36px 32px 48px 260px" }}>
        <header className="flex flex-col gap-1">
          <h1 className="flex items-center gap-2 text-[20px] font-medium tracking-[-0.01em] text-[color:var(--foreground)]">
            <FilmSlate size={20} /> Vídeos
          </h1>
          <p className={cn("text-[13px]", muted)}>
            Tudo que já foi feito em Remotion. Passe o mouse para ver o último render; clique para abrir no editor, comentar e renderizar.{" "}
            <a href="#/kit" className="text-[color:var(--foreground)] underline underline-offset-2 hover:text-[#c4b5fd]">
              Clipes, transições e componentes ficam em Kit
            </a>
            .
          </p>
        </header>
        {!catalog.length ? <p className={cn("text-[13px]", faint)}>Carregando…</p> : null}
        <Section title="Médico real" note="médico gravado + animações do app; edite trechos, layout e legendas no editor" entries={talks} info={info} big onOpen={onOpen} />
        <Section title="Prontos" note="vídeos entregues e em revisão" entries={videos} info={info} big onOpen={onOpen} />
        <Section title="Pilotos" note="testes que levaram ao Remotion" entries={pilots} info={info} big={false} onOpen={onOpen} />
      </div>
    </div>
  );
}
