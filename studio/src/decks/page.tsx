import * as React from "react";
import { DownloadSimple, FilePdf, MicrosoftPowerpointLogo, PencilSimple, Play, Plus } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import { PostsEditor } from "@/posts/editor";
import { usePosts } from "@/posts/store";
import { FrameView, LiveEffects } from "@/posts/render";
import { ClipsProvider } from "@/posts/clips-context";
import { useClips } from "@/videos/api";
import { slugify, uid, type Frame, type Layer, type PostDoc } from "@/posts/model";
import { SAVED_PRESETS } from "@/toolkit/presets";

const W = 1920;
const H = 1080;

function Slide({ doc, frame, width, live = false }: { doc: PostDoc; frame: Frame; width: number; live?: boolean }) {
  const k = width / W;
  return (
    <div className="relative overflow-hidden" style={{ width, height: H * k }}>
      <div style={{ transform: `scale(${k})`, transformOrigin: "0 0", width: W, height: H }}>
        <LiveEffects.Provider value={live}>
          <FrameView frame={frame} width={W} height={H} base={doc.base} />
        </LiveEffects.Provider>
      </div>
    </div>
  );
}

function newDeck(id: string): PostDoc {
  const aurora = SAVED_PRESETS.find((p) => p.id === "fundo-aurora-violeta");
  const bg = (name: string): Layer =>
    aurora?.stack
      ? { id: uid(), type: "effect", name, effect: "stack", params: {}, stack: structuredClone(aurora.stack), x: 0, y: 0, w: W, h: H, fill: true }
      : { id: uid(), type: "rect", name, background: "{violet.950}", x: 0, y: 0, w: W, h: H, fill: true };
  const logo = (variant: "lockupWhite" | "lockupViolet"): Layer => ({ id: uid(), type: "logo", name: "Logo", variant, x: 96, y: 88, h: 44 });
  const text = (name: string, t: string, y: number, size: number, font: "display" | "body", color: string, w = 1300): Layer => ({ id: uid(), type: "text", name, text: t, font, size, color, x: 96, y, w });
  return {
    id,
    name: "Nova apresentação",
    kind: "deck",
    format: "slide",
    base: { width: W, height: H },
    audience: "empresa",
    updatedAt: "",
    frames: [
      { id: uid("f"), name: "Capa", background: "{violet.950}", layers: [bg("Fundo"), logo("lockupWhite"), text("Título", "Título da\napresentação", 380, 120, "display", "{white}"), text("Subtítulo", "Uma frase que diz pra quem é e o que muda.", 680, 36, "body", "{white}/75")] },
      {
        id: uid("f"),
        name: "Conteúdo",
        background: "{white}",
        layers: [logo("lockupViolet"), text("Sobretítulo", "SOBRETÍTULO", 230, 22, "body", "{primary}"), text("Título", "Título do slide", 280, 84, "display", "{foreground}"), text("Texto", "Texto de apoio do slide.", 420, 32, "body", "{foreground-body}")],
      },
      { id: uid("f"), name: "Encerramento", background: "{violet.950}", layers: [bg("Fundo"), logo("lockupWhite"), text("Título", "Obrigado!", 420, 140, "display", "{white}"), text("Contato", "contato@vivamais.ai", 640, 36, "body", "{white}/75")] },
    ],
  };
}

function Presenter({ doc, start, onClose }: { doc: PostDoc; start: number; onClose: () => void }) {
  const [i, setI] = React.useState(start);
  const [view, setView] = React.useState({ w: window.innerWidth, h: window.innerHeight });
  const root = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    root.current?.requestFullscreen?.().catch(() => undefined);
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) setI((n) => Math.min(doc.frames.length - 1, n + 1));
      if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) setI((n) => Math.max(0, n - 1));
    };
    const onFs = () => !document.fullscreenElement && onClose();
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement) void document.exitFullscreen();
    };
  }, []);
  const width = Math.min(view.w, (view.h * W) / H);
  return (
    <div ref={root} className="fixed inset-0 z-50 flex items-center justify-center bg-black" onClick={() => setI((n) => Math.min(doc.frames.length - 1, n + 1))}>
      <Slide doc={doc} frame={doc.frames[i]} width={width} live />
      <div className="absolute right-4 bottom-3 font-mono text-[12px] text-white/40">
        {i + 1} / {doc.frames.length}
      </div>
    </div>
  );
}

function Action({ icon, label, onClick, busy }: { icon: React.ReactNode; label: string; onClick: () => void; busy?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={cn(
        "flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium transition-colors duration-100 [&_svg]:size-4",
        "bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] hover:bg-[color:color-mix(in_oklab,var(--foreground)_12%,transparent)]",
        busy && "cursor-wait opacity-60",
      )}
    >
      {icon}
      {busy ? "Gerando…" : label}
    </button>
  );
}

function DeckCard({ doc, onEdit, onPresent }: { doc: PostDoc; onEdit: () => void; onPresent: (i: number) => void }) {
  const [busy, setBusy] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<React.ReactNode>(null);

  async function run(kind: "pdf" | "pptx" | "png") {
    setBusy(kind);
    setResult(null);
    try {
      const res = await fetch(`/api/decks/${doc.id}/${kind}`, { method: "POST" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? res.statusText);
      const file: string = kind === "png" ? `posts/export/${doc.id}/slide/` : body.file;
      if (kind !== "png") {
        const a = document.createElement("a");
        a.href = `/repo-export/${file.replace(/^posts\/export\//, "")}`;
        a.download = file.split("/").pop() ?? "";
        a.click();
      }
      setResult(kind === "png" ? `${body.files.length} PNG em ${file}` : `Baixado · ${file}`);
    } catch (e) {
      setResult(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <article className="flex flex-col gap-4 rounded-2xl bg-[color:color-mix(in_oklab,var(--foreground)_4%,transparent)] p-4">
      <button type="button" onClick={() => onPresent(0)} className="group relative cursor-pointer overflow-hidden rounded-xl text-left">
        <Slide doc={doc} frame={doc.frames[0]} width={640} />
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/35 group-hover:opacity-100">
          <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-black [&_svg]:size-6">
            <Play weight="fill" />
          </span>
        </span>
      </button>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {doc.frames.map((f, i) => (
          <button key={f.id} type="button" title={f.name} onClick={() => onPresent(i)} className="shrink-0 cursor-pointer overflow-hidden rounded-md opacity-80 hover:opacity-100">
            <Slide doc={doc} frame={f} width={112} />
          </button>
        ))}
      </div>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-[17px] font-semibold tracking-[-0.01em]">{doc.name}</h2>
          <p className="text-[12px] opacity-55">
            {doc.frames.length} slides{doc.source ? ` · importado de ${doc.source}` : ""}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Action icon={<PencilSimple />} label="Editar" onClick={onEdit} />
        <Action icon={<Play />} label="Apresentar" onClick={() => onPresent(0)} />
        <Action icon={<FilePdf />} label="PDF" onClick={() => void run("pdf")} busy={busy === "pdf"} />
        <Action icon={<MicrosoftPowerpointLogo />} label="PowerPoint" onClick={() => void run("pptx")} busy={busy === "pptx"} />
        <Action icon={<DownloadSimple />} label="PNGs" onClick={() => void run("png")} busy={busy === "png"} />
      </div>
      {result ? <p className="text-[11.5px] opacity-65">{result}</p> : null}
    </article>
  );
}

export function DecksPage() {
  const store = usePosts();
  const { clips } = useClips();
  const [openId, setOpenId] = React.useState(() => window.location.hash.split("/")[2] ?? "");
  const [presenting, setPresenting] = React.useState<{ id: string; at: number } | null>(null);
  const decks = (store.docs ?? []).filter((d) => d.kind === "deck").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const open = decks.find((d) => d.id === openId);
  const shown = presenting ? decks.find((d) => d.id === presenting.id) : undefined;

  const go = (id: string) => {
    setOpenId(id);
    window.history.replaceState(null, "", id ? `#/deck/${id}` : "#/deck");
  };

  if (open) return <PostsEditor key={open.id} store={store} doc={open} onOpen={go} onClose={() => go("")} />;

  function create() {
    let id = "deck-nova-apresentacao";
    let n = 2;
    while (store.docs?.some((d) => d.id === id)) id = slugify(`deck-nova-apresentacao-${n++}`);
    store.put(newDeck(id));
    go(id);
  }

  return (
    <ClipsProvider clips={clips} mode="play">
      <div className="absolute inset-0 overflow-y-auto">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-8 py-10 pr-10 pl-[264px]">
          <header className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[12px] opacity-55">{decks.length} apresentações · editáveis no Studio, exportam PDF e PowerPoint</p>
              <h1 className="text-[34px] font-semibold tracking-[-0.03em]">Pitch deck</h1>
            </div>
            <button
              type="button"
              onClick={create}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[color:var(--primary)] px-4 text-[14px] font-medium text-white hover:brightness-110 [&_svg]:size-4"
            >
              <Plus weight="bold" /> Nova apresentação
            </button>
          </header>
          {store.docs === null ? <p className="opacity-55">Carregando…</p> : null}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(672px,1fr))] gap-6">
            {decks.map((d) => (
              <DeckCard key={d.id} doc={d} onEdit={() => go(d.id)} onPresent={(at) => setPresenting({ id: d.id, at })} />
            ))}
          </div>
        </div>
      </div>
      {shown && presenting ? <Presenter doc={shown} start={presenting.at} onClose={() => setPresenting(null)} /> : null}
    </ClipsProvider>
  );
}
