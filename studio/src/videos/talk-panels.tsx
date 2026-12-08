import * as React from "react";
import { ArrowLeft, ArrowRight, ArrowCounterClockwise, Copy, Pause, Play, Plus, Scissors, Swap, Trash } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import { defaultFraming } from "@vm-talk/layout";
import { ENTERS, LAYOUTS, captionWords, framesOf, type Clip, type Cut, type EnterKind, type Framing, type Layout, type TalkDoc, type Timed, type Word } from "@vm-talk/schema";
import { Btn, Seg, field } from "./panels";
import type { BeatInfo } from "./protocol";
import { clipId, insertClip, lines, mapClip, mapCut, MIN_FRAMES, seconds, snap, talkApi, type Talk } from "./talk-store";
import { LAYOUT_TONE } from "./talk-timeline";

const muted = "text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)]";
const faint = "text-[color:color-mix(in_oklab,var(--foreground)_40%,transparent)]";
const hairline = "border-[color:color-mix(in_oklab,var(--border)_10%,transparent)]";
const small = cn(field, "px-2 py-1 text-[12px]");

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2 border-b px-3 py-3", hairline)}>
      <div className="flex items-center gap-2">
        <span className={cn("text-[11px] font-medium", muted)}>{title}</span>
        <span className="ml-auto flex items-center gap-1">{aside}</span>
      </div>
      {children}
    </div>
  );
}

function Nudge({ label, value, fps, onChange }: { label: string; value: number; fps: number; onChange: (v: number) => void }) {
  const commit = (raw: string) => {
    const v = Number(raw.replace(",", "."));
    if (Number.isFinite(v)) onChange(snap(v, fps));
  };
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("w-[40px] text-[11.5px]", muted)}>{label}</span>
      <button type="button" title="−1 frame" onClick={() => onChange(snap(value - 1 / fps, fps))} className={cn("flex size-6 cursor-pointer items-center justify-center rounded-md text-[13px] hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)]", muted)}>
        −
      </button>
      <input
        key={value}
        defaultValue={value.toFixed(2)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        }}
        className={cn(small, "w-[78px] text-right font-mono tabular-nums")}
      />
      <span className={cn("text-[11px]", faint)}>s</span>
      <button type="button" title="+1 frame" onClick={() => onChange(snap(value + 1 / fps, fps))} className={cn("flex size-6 cursor-pointer items-center justify-center rounded-md text-[13px] hover:bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)]", muted)}>
        +
      </button>
    </div>
  );
}

function Slider({ label, value, fallback, min, max, step, onChange }: { label: string; value?: number; fallback: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const v = value ?? fallback;
  return (
    <label className="flex items-center gap-2">
      <span className={cn("w-[40px] text-[11.5px]", muted)}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => onChange(Number(e.target.value))} className="h-1 min-w-0 flex-1 cursor-pointer accent-[#7C3AED]" />
      <span className={cn("w-[84px] shrink-0 text-right font-mono text-[11px] whitespace-nowrap tabular-nums", value === undefined ? faint : "text-[color:var(--foreground)]")}>{value === undefined ? `padrão ${fallback}` : v.toFixed(2)}</span>
    </label>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[12px] text-[color:color-mix(in_oklab,var(--foreground)_85%,transparent)]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-[#7C3AED]" />
      {children}
    </label>
  );
}

const GROUNDS: { value: NonNullable<Cut["ground"]>; label: string }[] = [
  { value: "mesh", label: "Malha" },
  { value: "tile", label: "Lilás claro" },
  { value: "white", label: "Branco" },
];

export function CutSettings({ cut, talk }: { cut: Cut; talk: Talk }) {
  return (
    <Section title={`Corte ${cut.title} (${cut.format})`}>
      <Toggle checked={cut.captions} onChange={(v) => talk.change((d) => mapCut(d, cut.id, (c) => ({ ...c, captions: v })))}>
        Legendas no vídeo
      </Toggle>
      <div className="flex items-center gap-2">
        <span className={cn("w-[40px] text-[11.5px]", muted)}>Fundo</span>
        <div className="flex-1">
          <Seg value={cut.ground ?? "mesh"} options={GROUNDS} onChange={(v) => talk.change((d) => mapCut(d, cut.id, (c) => ({ ...c, ground: v })))} />
        </div>
      </div>
    </Section>
  );
}

export function ClipPanel({
  doc,
  cut,
  items,
  selected,
  fps,
  beats,
  shots,
  words,
  talk,
  actions,
  onSeek,
}: {
  doc: TalkDoc;
  cut: Cut;
  items: Timed[];
  selected: string | null;
  fps: number;
  beats: BeatInfo[];
  shots: string[];
  words: Record<string, Word[]>;
  talk: Talk;
  actions: { split: () => boolean; duplicate: () => void; remove: () => void; move: (dir: -1 | 1) => void };
  onSeek: (f: number) => void;
}) {
  const clip = cut.clips.find((c) => c.id === selected) ?? null;
  const timed = items.find((c) => c.id === selected) ?? null;
  const groups = React.useMemo(() => {
    const map = new Map<string, BeatInfo[]>();
    beats.forEach((b) => map.set(b.group, [...(map.get(b.group) ?? []), b]));
    return [...map.entries()];
  }, [beats]);

  if (!clip || !timed) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <p className={cn("px-4 py-6 text-[12.5px] leading-[18px]", faint)}>
          {cut.clips.length ? "Clique num trecho na linha do tempo para editar." : "Este corte ainda não tem trechos. Abra a aba Transcrição, selecione as palavras e insira o primeiro trecho."}
        </p>
        <CutSettings cut={cut} talk={talk} />
      </div>
    );
  }

  const set = (fn: (c: Clip) => Clip, key?: string) => talk.change((d) => mapClip(d, cut.id, clip.id, fn), key ? `${clip.id}:${key}` : undefined);
  const frames = framesOf(clip, fps);
  const def = defaultFraming(cut.format, clip.layout);
  const setFraming = (k: keyof Framing, v: number) => set((c) => ({ ...c, framing: { ...(c.framing ?? defaultFraming(cut.format, c.layout)), [k]: v } }), `framing-${k}`);
  const beat = beats.find((b) => b.id === clip.app?.beat);
  const auto = captionWords({ ...clip, caption: undefined }, words[clip.src] ?? [], doc.fixes)
    .map((w) => w.w)
    .join(" ");
  const src = doc.sources.find((s) => s.id === clip.src);
  const setIn = (v: number) => set((c) => ({ ...c, in: Math.max(0, Math.min(v, c.out - MIN_FRAMES / fps)) }), "in");
  const setOut = (v: number) => set((c) => ({ ...c, out: Math.min(src?.duration ?? Infinity, Math.max(v, c.in + MIN_FRAMES / fps)) }), "out");

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className={cn("flex flex-col gap-2 border-b px-3 py-3", hairline)}>
        <div className="flex items-center gap-2">
          <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: LAYOUT_TONE[clip.layout] }} />
          <span className="text-[13px] font-medium text-[color:var(--foreground)]">
            Trecho {timed.index + 1} de {cut.clips.length}
          </span>
          <button type="button" onClick={() => onSeek(timed.from)} className={cn("ml-auto cursor-pointer font-mono text-[11px] tabular-nums hover:text-[color:var(--foreground)]", muted)} title="Ir para o início do trecho">
            {frames}f · {(frames / fps).toFixed(2)}s
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Btn title="Dividir no playhead (S)" onClick={actions.split}>
            <Scissors /> Dividir
          </Btn>
          <Btn title="Duplicar trecho" onClick={actions.duplicate}>
            <Copy /> Duplicar
          </Btn>
          <Btn title="Mover para trás (⌥←)" onClick={() => actions.move(-1)} disabled={timed.index === 0}>
            <ArrowLeft />
          </Btn>
          <Btn title="Mover para frente (⌥→)" onClick={() => actions.move(1)} disabled={timed.index === cut.clips.length - 1}>
            <ArrowRight />
          </Btn>
          <Btn title="Apagar trecho (⌫)" onClick={actions.remove} className="ml-auto">
            <Trash />
          </Btn>
        </div>
      </div>

      <Section title="Take">
        <select value={clip.src} onChange={(e) => set((c) => ({ ...c, src: e.target.value }))} className={small}>
          {doc.sources.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <Nudge label="Início" value={clip.in} fps={fps} onChange={setIn} />
        <Nudge label="Fim" value={clip.out} fps={fps} onChange={setOut} />
      </Section>

      <Section title="Layout">
        <div className="grid grid-cols-2 gap-1">
          {LAYOUTS.map((l) => (
            <button
              key={l.id}
              type="button"
              title={l.hint}
              onClick={() => set((c) => ({ ...c, layout: l.id as Layout }))}
              className={cn(
                "flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-left text-[11.5px] leading-[14px]",
                clip.layout === l.id
                  ? "border-[color:color-mix(in_oklab,#7C3AED_70%,transparent)] bg-[color:color-mix(in_oklab,#7C3AED_14%,transparent)] text-[color:var(--foreground)]"
                  : cn("border-transparent bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:bg-[color:color-mix(in_oklab,var(--foreground)_9%,transparent)]", muted),
              )}
            >
              <span className="size-2 shrink-0 rounded-[2px]" style={{ background: LAYOUT_TONE[l.id] }} />
              {l.label}
            </button>
          ))}
        </div>
        <p className={cn("text-[11px] leading-[15px]", faint)}>{LAYOUTS.find((l) => l.id === clip.layout)?.hint}</p>
        {clip.layout === "split" ? <Slider label="Divisão" value={clip.split} fallback={0.5} min={0.3} max={0.7} step={0.01} onChange={(v) => set((c) => ({ ...c, split: v }), "split")} /> : null}
      </Section>

      {clip.layout !== "app" ? (
        <Section
          title="Enquadramento do médico"
          aside={
            clip.framing ? (
              <button type="button" onClick={() => set((c) => ({ ...c, framing: undefined }))} className={cn("flex cursor-pointer items-center gap-1 text-[11px] hover:text-[color:var(--foreground)]", muted)}>
                <ArrowCounterClockwise size={11} /> Padrão
              </button>
            ) : null
          }
        >
          <Slider label="X" value={clip.framing?.x} fallback={def.x} min={0} max={1} step={0.005} onChange={(v) => setFraming("x", v)} />
          <Slider label="Y" value={clip.framing?.y} fallback={def.y} min={0} max={1} step={0.005} onChange={(v) => setFraming("y", v)} />
          <Slider label="Zoom" value={clip.framing?.zoom} fallback={def.zoom} min={1} max={3} step={0.01} onChange={(v) => setFraming("zoom", v)} />
        </Section>
      ) : null}

      <Section title="Entrada (transição)">
        <select value={clip.enter ?? "auto"} onChange={(e) => set((c) => ({ ...c, enter: e.target.value as EnterKind }))} className={small}>
          {ENTERS.map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
            </option>
          ))}
        </select>
        <p className={cn("text-[11px] leading-[15px]", faint)}>{ENTERS.find((x) => x.id === (clip.enter ?? "auto"))?.hint}</p>
      </Section>

      <Section title="Animação do app">
        <select
          value={clip.app?.beat ?? ""}
          onChange={(e) => set((c) => (e.target.value ? { ...c, app: { beat: e.target.value, opts: c.app?.beat === e.target.value ? c.app.opts : {} } } : { ...c, app: undefined }))}
          className={small}
        >
          <option value="">Sem animação</option>
          {groups.map(([g, list]) => (
            <optgroup key={g} label={g}>
              {list.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </optgroup>
          ))}
          {clip.app?.beat && !beat ? <option value={clip.app.beat}>{clip.app.beat} (não encontrado)</option> : null}
        </select>
        {beat ? <p className={cn("text-[11px] leading-[15px]", faint)}>{beat.hint}</p> : null}
        {clip.layout === "full" && clip.app?.beat ? <p className="text-[11px] leading-[15px] text-[#fbbf24]">Com layout “Médico cheio” o app não aparece.</p> : null}
        {beat?.opts?.map((o) => {
          const value = String(clip.app?.opts?.[o.key] ?? "");
          const put = (v: string) => set((c) => ({ ...c, app: { beat: c.app!.beat, opts: { ...(c.app?.opts ?? {}), [o.key]: v } } }), `opt-${o.key}`);
          return (
            <label key={o.key} className="flex flex-col gap-1">
              <span className={cn("text-[11px]", muted)}>{o.label}</span>
              {o.kind === "select" ? (
                <select value={value} onChange={(e) => put(e.target.value)} className={small}>
                  <option value="">Padrão</option>
                  {o.options?.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              ) : (
                <input value={value} list={o.kind === "screen" ? "talk-shots" : undefined} placeholder={o.kind === "screen" ? "id da tela" : ""} onChange={(e) => put(e.target.value)} className={small} />
              )}
            </label>
          );
        })}
        <datalist id="talk-shots">
          {shots.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </Section>

      <Section title="Legenda">
        <Toggle checked={!clip.caption?.off} onChange={(on) => set((c) => ({ ...c, caption: on ? (c.caption?.text ? { text: c.caption.text } : undefined) : { ...c.caption, off: true } }))}>
          Mostrar legenda neste trecho
        </Toggle>
        <textarea
          rows={2}
          value={clip.caption?.text ?? ""}
          placeholder={auto || "sem palavras neste trecho"}
          disabled={!!clip.caption?.off}
          onChange={(e) => set((c) => ({ ...c, caption: e.target.value || c.caption?.off ? { ...c.caption, text: e.target.value || undefined } : undefined }), "caption")}
          className={cn(small, "resize-none leading-[17px] disabled:opacity-40")}
        />
        <p className={cn("text-[11px] leading-[15px]", faint)}>Vazio = palavras faladas. Escreva para corrigir (mesmo número de palavras mantém o tempo).</p>
      </Section>

      <Section title="Cartela de texto">
        <input
          value={clip.text?.text ?? ""}
          placeholder="Frase que aparece sobre o vídeo"
          onChange={(e) => set((c) => ({ ...c, text: e.target.value ? { ...c.text, text: e.target.value } : undefined }), "text")}
          className={small}
        />
        <input
          value={clip.text?.accent ?? ""}
          placeholder="Destaque (parte da frase em gradiente)"
          disabled={!clip.text?.text}
          onChange={(e) => set((c) => ({ ...c, text: { text: c.text?.text ?? "", accent: e.target.value || undefined } }), "accent")}
          className={cn(small, "disabled:opacity-40")}
        />
      </Section>

      <Section title="Nota">
        <input value={clip.note ?? ""} placeholder="Nome do trecho na linha do tempo" onChange={(e) => set((c) => ({ ...c, note: e.target.value || undefined }), "note")} className={small} />
      </Section>

      <CutSettings cut={cut} talk={talk} />
    </div>
  );
}

export function TranscriptPanel({
  doc,
  cut,
  items,
  selected,
  fps,
  words,
  talk,
  onSelect,
  onSeek,
}: {
  doc: TalkDoc;
  cut: Cut;
  items: Timed[];
  selected: string | null;
  fps: number;
  words: Record<string, Word[]>;
  talk: Talk;
  onSelect: (id: string) => void;
  onSeek: (f: number) => void;
}) {
  const clip = cut.clips.find((c) => c.id === selected) ?? null;
  const [src, setSrc] = React.useState(clip?.src ?? doc.sources[0]?.id ?? "");
  const [sel, setSel] = React.useState<[number, number] | null>(null);
  const [now, setNow] = React.useState<number | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const video = React.useRef<HTMLVideoElement>(null);
  const stopAt = React.useRef<number | null>(null);
  const list = words[src] ?? [];
  const rows = React.useMemo(() => lines(list), [list]);
  const box = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (clip?.src) setSrc(clip.src);
  }, [clip?.id, clip?.src]);

  React.useEffect(() => setSel(null), [src]);

  const used = React.useMemo(() => {
    const set = new Set<number>();
    const mine = new Set<number>();
    cut.clips
      .filter((c) => c.src === src)
      .forEach((c) =>
        list.forEach((w, i) => {
          if (w.s >= c.in - 0.05 && w.s < c.out - 0.04) {
            set.add(i);
            if (c.id === clip?.id) mine.add(i);
          }
        }),
      );
    return { set, mine };
  }, [cut.clips, src, list, clip?.id]);

  React.useEffect(() => {
    const first = [...used.mine].sort((a, b) => a - b)[0];
    if (first === undefined) return;
    box.current?.querySelector(`[data-w="${first}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [clip?.id, src, used.mine]);

  React.useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v) {
        setNow(v.currentTime);
        if (stopAt.current !== null && v.currentTime >= stopAt.current) {
          v.pause();
          stopAt.current = null;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const play = (from: number, to: number | null) => {
    const v = video.current;
    if (!v) return;
    stopAt.current = to;
    v.currentTime = Math.max(0, from);
    v.play().catch(() => {});
  };

  const range = sel ? { a: list[sel[0]], b: list[sel[1]] } : null;
  const span = range ? { in: snap(Math.max(0, range.a.s - 0.12), fps), out: snap(range.b.e + 0.15, fps) } : null;
  const nowIdx = now === null ? -1 : list.findIndex((w) => now >= w.s && now < w.e + 0.05);

  const click = (i: number, shift: boolean) => {
    if (shift && sel) {
      const anchor = sel[0];
      setSel([Math.min(anchor, i), Math.max(anchor, i)]);
      return;
    }
    if (sel && sel[0] !== sel[1] && i >= sel[0] && i <= sel[1]) {
      play(list[i].s - 0.05, list[sel[1]].e + 0.15);
      return;
    }
    setSel([i, i]);
    play(list[i].s - 0.05, null);
  };

  const insert = () => {
    if (!span) return;
    const i = clip ? cut.clips.findIndex((c) => c.id === clip.id) + 1 : cut.clips.length;
    const next: Clip = { id: clipId(), src, in: span.in, out: Math.max(span.out, span.in + MIN_FRAMES / fps), layout: clip?.layout ?? "full" };
    if (clip?.split !== undefined) next.split = clip.split;
    talk.change((d) => insertClip(d, cut.id, i, next));
    onSelect(next.id);
    const before = items.slice(0, i).reduce((a, c) => a + c.frames, 0);
    onSeek(before);
  };

  const replace = () => {
    if (!span || !clip) return;
    talk.change((d) => mapClip(d, cut.id, clip.id, (c) => ({ ...c, src, in: span.in, out: Math.max(span.out, span.in + MIN_FRAMES / fps) })));
    const t = items.find((c) => c.id === clip.id);
    if (t) onSeek(t.from);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={cn("flex flex-col gap-2 border-b p-3", hairline)}>
        <select value={src} onChange={(e) => setSrc(e.target.value)} className={small}>
          {doc.sources.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <div className="relative overflow-hidden rounded-md bg-black">
          <video
            ref={video}
            key={src}
            src={talkApi.proxy(doc.id, src)}
            preload="metadata"
            playsInline
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onClick={() => (video.current?.paused ? video.current.play().catch(() => {}) : video.current?.pause())}
            className="aspect-video w-full cursor-pointer object-contain"
          />
          <span className="pointer-events-none absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10.5px] text-white tabular-nums">
            {playing ? <Pause size={10} weight="fill" /> : <Play size={10} weight="fill" />}
            {seconds(now ?? 0)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11.5px]">
          {span ? (
            <span className="font-mono text-[color:var(--foreground)] tabular-nums">
              {sel![1] - sel![0] + 1} palavra{sel![0] === sel![1] ? "" : "s"} · {span.in.toFixed(2)}–{span.out.toFixed(2)}s
            </span>
          ) : (
            <span className={faint}>Clique numa palavra; ⇧ clique estende a seleção.</span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Btn disabled={!span} onClick={() => span && play(span.in, span.out)}>
            <Play /> Ouvir seleção
          </Btn>
          <Btn primary disabled={!span} onClick={insert} title={clip ? "Novo trecho logo depois do trecho selecionado" : "Novo trecho no fim do corte"}>
            <Plus /> Inserir depois do trecho selecionado
          </Btn>
          <Btn disabled={!span || !clip} onClick={replace} title="Troca o take e o início/fim do trecho selecionado">
            <Swap /> Substituir trecho selecionado
          </Btn>
        </div>
      </div>
      <div ref={box} className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {!list.length ? <p className={cn("py-6 text-center text-[12px]", faint)}>Sem transcrição para este take.</p> : null}
        {rows.map((r) => (
          <div key={r.s} className="flex gap-2 py-1">
            <button type="button" onClick={() => play(r.s - 0.05, null)} className={cn("w-[44px] shrink-0 cursor-pointer pt-px text-left font-mono text-[10.5px] tabular-nums hover:text-[color:var(--foreground)]", faint)}>
              {seconds(r.s).slice(0, -3)}
            </button>
            <p className="min-w-0 flex-1 text-[12.5px] leading-[20px]">
              {r.words.map(({ w, i }) => {
                const inSel = sel && i >= sel[0] && i <= sel[1];
                return (
                  <React.Fragment key={i}>
                    {" "}
                    <span
                      data-w={i}
                      title={`${w.s.toFixed(2)}s${w.p !== undefined ? ` · confiança ${Math.round(w.p * 100)}%` : ""}`}
                      onClick={(e) => click(i, e.shiftKey)}
                      className={cn(
                        "cursor-pointer rounded-[3px] px-px py-px select-none",
                        used.set.has(i) ? "bg-[color:color-mix(in_oklab,#7C3AED_22%,transparent)] text-[color:var(--foreground)]" : "text-[color:color-mix(in_oklab,var(--foreground)_72%,transparent)]",
                        used.mine.has(i) && "bg-[color:color-mix(in_oklab,#7C3AED_45%,transparent)]",
                        inSel && "bg-[#f43f5e]/70 text-white",
                        i === nowIdx && "underline decoration-2 underline-offset-4 decoration-[#fbbf24]",
                        w.p !== undefined && w.p < 0.5 && "opacity-45",
                        "hover:bg-[color:color-mix(in_oklab,var(--foreground)_14%,transparent)]",
                      )}
                    >
                      {w.w}
                    </span>
                  </React.Fragment>
                );
              })}
            </p>
          </div>
        ))}
      </div>
      <div className={cn("flex items-center gap-3 border-t px-3 py-2 text-[10.5px]", hairline, faint)}>
        <span className="flex items-center gap-1">
          <span className="size-2.5 rounded-[2px] bg-[color:color-mix(in_oklab,#7C3AED_22%,transparent)]" /> no corte
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2.5 rounded-[2px] bg-[color:color-mix(in_oklab,#7C3AED_45%,transparent)]" /> trecho selecionado
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2.5 rounded-[2px] bg-[#f43f5e]/70" /> seleção
        </span>
        <span className="opacity-60">apagado = pouca confiança</span>
      </div>
    </div>
  );
}
