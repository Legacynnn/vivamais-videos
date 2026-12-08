import * as React from "react";
import { ArrowDown, ArrowRight } from "@phosphor-icons/react";
import { fonts, logos } from "@/brand";
import { assetUrl, screenUrl } from "@/posts/library";
import { cssColor } from "@/posts/tokens";
import { EffectView } from "@/toolkit/effect-view";
import { AdjustOverlays, DuotoneDefs, adjustFilter, useDuoId, type Adjust } from "@/toolkit/adjust";
import { CARD_ICONS } from "./icons";
import type { Card, CardFormat, CardVisual, CardsDoc, Pattern, Theme } from "./model";

type Palette = { bg: string; card: string; strong: string; text: string; body: string; accent: string; tint: string; line: string; onStrong: string; logo: string };

const PALETTES: Record<Theme, Palette> = {
  escuro: {
    bg: "{violet.950}",
    card: "{violet.900}",
    strong: "{violet.600}",
    text: "{white}",
    body: "{white}/70",
    accent: "{violet.300}",
    tint: "{violet.800}",
    line: "{white}/12",
    onStrong: "{white}",
    logo: logos.lockupWhite,
  },
  claro: {
    bg: "{white}",
    card: "{tile}",
    strong: "{violet.600}",
    text: "{foreground}",
    body: "{foreground-body}",
    accent: "{primary}",
    tint: "{violet.100}",
    line: "{violet.950}/8",
    onStrong: "{white}",
    logo: logos.lockupViolet,
  },
};

const c = (v: string) => cssColor(v);

type Slot = { col: string; row: string; big?: boolean; horizontal?: boolean };

function layout(format: CardFormat, n: number, pattern: Pattern): { cols: string; rows: string; slots: Slot[]; flow: "row" | "column" | "grid" } {
  const wide = format.width > format.height;
  const tall = format.height / format.width > 1.5;
  const at = (col: string, row: string, extra: Partial<Slot> = {}): Slot => ({ col, row, ...extra });
  if (pattern === "bento" && n >= 3) {
    if (wide) {
      if (n === 3) return { cols: "1.35fr 1fr", rows: "1fr 1fr", flow: "grid", slots: [at("1", "1 / span 2", { big: true }), at("2", "1", { horizontal: true }), at("2", "2", { horizontal: true })] };
      return { cols: "1.3fr 1fr 1fr", rows: "1fr 1fr", flow: "grid", slots: [at("1", "1 / span 2", { big: true }), at("2", "1"), at("3", "1"), at("2 / span 2", "2", { horizontal: true })] };
    }
    if (tall) return { cols: "1fr 1fr", rows: n === 3 ? "1.5fr 1fr" : "1.4fr 1fr 1fr", flow: "grid", slots: [at("1 / span 2", "1", { big: true }), ...(n === 3 ? [at("1", "2"), at("2", "2")] : [at("1", "2"), at("2", "2"), at("1 / span 2", "3", { horizontal: true })])] };
    if (n > 3 && format.height <= format.width) return { cols: "1fr 1fr", rows: "1fr 1fr", flow: "grid", slots: [at("1", "1"), at("2", "1"), at("1", "2"), at("2", "2")] };
    return { cols: "1fr 1fr", rows: n > 3 ? "1.3fr 1fr 1fr" : "1.25fr 1fr", flow: "grid", slots: [at("1 / span 2", "1", { big: true, horizontal: true }), at("1", "2"), at("2", "2"), ...(n > 3 ? [at("1 / span 2", "3", { horizontal: true })] : [])] };
  }
  if (wide) return { cols: `repeat(${n}, minmax(0, 1fr))`, rows: "1fr", flow: "row", slots: Array.from({ length: n }, (_, i) => at(String(i + 1), "1")) };
  if (tall || (n === 3 && format.height > format.width)) return { cols: "1fr", rows: `repeat(${n}, minmax(0, 1fr))`, flow: "column", slots: Array.from({ length: n }, (_, i) => at("1", String(i + 1), { horizontal: true })) };
  if (n === 3 && (pattern === "numeros" || pattern === "pilares")) return { cols: "repeat(3, minmax(0, 1fr))", rows: "1fr", flow: "row", slots: [at("1", "1"), at("2", "1"), at("3", "1")] };
  const cols = n <= 2 ? n : 2;
  const rows = Math.ceil(n / cols);
  return {
    cols: `repeat(${cols}, minmax(0, 1fr))`,
    rows: `repeat(${rows}, minmax(0, 1fr))`,
    flow: "grid",
    slots: Array.from({ length: n }, (_, i) => (n === 3 && i === 0 ? at("1 / span 2", "1", { horizontal: true }) : at(String(n === 3 ? ((i - 1) % 2) + 1 : (i % 2) + 1), String(n === 3 ? 2 : Math.floor(i / 2) + 1)))),
  };
}

export function CardScene({ doc, format }: { doc: CardsDoc; format: CardFormat }) {
  const k = Math.min(format.width, format.height) / 1080;
  const p = PALETTES[doc.theme];
  const story = format.height / format.width > 1.6;
  const wide = format.width > format.height;
  const pad = { top: (story ? 230 : wide ? 80 : 72) * k, side: (wide ? 88 : 72) * k, bottom: (story ? 320 : wide ? 80 : 72) * k };
  const grid = layout(format, doc.cards.length, doc.pattern);
  const gap = (doc.pattern === "fluxo" && grid.flow !== "grid" ? 44 : 20) * k;
  return (
    <div
      data-card-scene=""
      className="relative overflow-hidden"
      style={{ width: format.width, height: format.height, background: c(p.bg), fontFamily: fonts.text, WebkitFontSmoothing: "antialiased" }}
    >
      {doc.background ? (
        <div className="absolute inset-0">
          <EffectView effect={doc.background.effect} params={doc.background.params} stack={doc.background.stack} />
        </div>
      ) : null}
      <div className="relative flex h-full flex-col" style={{ padding: `${pad.top}px ${pad.side}px ${pad.bottom}px` }}>
        <header className="flex shrink-0 flex-col" style={{ gap: 18 * k, marginBottom: (wide ? 52 : 48) * k }}>
          {doc.logo ? <img src={p.logo} alt="" style={{ height: 34 * k, width: "auto", alignSelf: "flex-start", marginBottom: 30 * k }} /> : null}
          {doc.eyebrow ? (
            <span style={{ color: c(p.accent), fontSize: 19 * k, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase" }}>{doc.eyebrow}</span>
          ) : null}
          <h1 style={{ margin: 0, color: c(p.text), fontFamily: fonts.display, fontWeight: 500, fontSize: (wide ? 76 : 72) * k, lineHeight: 1.02, letterSpacing: "-0.045em", maxWidth: wide ? "72%" : "100%", whiteSpace: "pre-line" }}>
            {doc.title}
          </h1>
          {doc.subtitle ? <p style={{ margin: 0, color: c(p.body), fontSize: 26 * k, lineHeight: 1.4, maxWidth: wide ? "56%" : "92%" }}>{doc.subtitle}</p> : null}
        </header>
        <div className="grid min-h-0 flex-1" style={{ gridTemplateColumns: grid.cols, gridTemplateRows: grid.rows, gap }}>
          {doc.cards.map((card, i) => {
            const slot = grid.slots[i] ?? { col: "auto", row: "auto" };
            const arrow = doc.pattern === "fluxo" && grid.flow !== "grid" && i < doc.cards.length - 1 ? grid.flow : null;
            return (
              <div key={card.id} className="relative min-h-0 min-w-0" style={{ gridColumn: slot.col, gridRow: slot.row }}>
                <CardView card={card} index={i} pattern={doc.pattern} palette={p} k={k} horizontal={!!slot.horizontal} big={!!slot.big} />
                {arrow ? <Connector dir={arrow} k={k} gap={gap} palette={p} /> : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Connector({ dir, k, gap, palette }: { dir: "row" | "column"; k: number; gap: number; palette: Palette }) {
  const size = 40 * k;
  const pos: React.CSSProperties = dir === "row" ? { right: -(gap + size) / 2, top: "34%" } : { bottom: -(gap + size) / 2, left: "50%", marginLeft: -size / 2 };
  return (
    <span
      className="absolute z-10 flex items-center justify-center rounded-full"
      style={{ ...pos, width: size, height: size, background: c(palette.strong), color: c(palette.onStrong), boxShadow: `0 0 0 ${6 * k}px ${c(palette.bg)}` }}
    >
      {dir === "row" ? <ArrowRight size={20 * k} weight="bold" /> : <ArrowDown size={20 * k} weight="bold" />}
    </span>
  );
}

function CardView({ card, index, pattern, palette: p, k, horizontal, big }: { card: Card; index: number; pattern: Pattern; palette: Palette; k: number; horizontal: boolean; big: boolean }) {
  const strong = card.tone === "destaque";
  const radius = 36 * k;
  const inner = 16 * k;
  const text = strong ? p.onStrong : p.text;
  const body = strong ? "{white}/78" : p.body;
  const eyebrow = card.eyebrow ?? String(index + 1).padStart(2, "0");

  if (pattern === "pilares" && (card.visual.kind === "effect" || card.visual.kind === "photo")) {
    return (
      <article className="relative size-full overflow-hidden" style={{ borderRadius: radius, background: c(p.card) }}>
        <div className="absolute inset-0">
          <Visual visual={card.visual} palette={p} k={k} radius={0} strong={strong} />
        </div>
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 35%, ${c("{violet.950}/85")} 100%)` }} />
        <div className="relative flex size-full flex-col justify-between" style={{ padding: 36 * k }}>
          {eyebrow ? (
            <span
              className="self-start rounded-full"
              style={{ padding: `${8 * k}px ${16 * k}px`, fontSize: 17 * k, fontWeight: 500, color: c("{white}"), background: c("{white}/14"), backdropFilter: `blur(${12 * k}px)`, letterSpacing: "0.04em" }}
            >
              {eyebrow}
            </span>
          ) : (
            <span />
          )}
          <TextBlock title={card.title} text={card.text} k={k} color="{white}" body="{white}/78" size={big ? 52 : 40} />
        </div>
      </article>
    );
  }

  const numberFirst = pattern === "numeros" && card.visual.kind === "number";
  const hasVisual = card.visual.kind !== "none" && !numberFirst;
  const tracks = !hasVisual ? { gridTemplateRows: "1fr" } : horizontal ? { gridTemplateColumns: "42% minmax(0, 1fr)" } : { gridTemplateRows: `minmax(${84 * k}px, 1fr) auto` };
  return (
    <article
      className="relative grid size-full overflow-hidden"
      style={{ borderRadius: radius, background: c(strong ? p.strong : p.card), padding: inner, gap: inner, ...tracks }}
    >
      {numberFirst ? (
        <div className="flex flex-col justify-between" style={{ padding: 22 * k }}>
          <span style={{ fontFamily: fonts.display, fontWeight: 500, fontSize: (big ? 220 : horizontal ? 130 : 200) * k, lineHeight: 0.9, letterSpacing: "-0.06em", color: c(strong ? p.onStrong : p.accent) }}>
            {card.visual.kind === "number" ? card.visual.value : null}
          </span>
          <TextBlock title={card.title} text={card.text} k={k} color={text} body={body} size={big ? 44 : 34} />
        </div>
      ) : (
        <>
          {hasVisual ? (
            <div className="relative min-h-0 min-w-0 overflow-hidden" style={{ borderRadius: radius - inner, background: c(strong ? "{white}/12" : p.tint) }}>
              <Visual visual={card.visual} palette={p} k={k} radius={radius - inner} strong={strong} />
              {pattern === "fluxo" ? (
                <span
                  className="absolute rounded-full"
                  style={{ top: 18 * k, left: 18 * k, padding: `${7 * k}px ${14 * k}px`, fontSize: 17 * k, fontWeight: 600, letterSpacing: "0.04em", background: c(p.strong), color: c(p.onStrong) }}
                >
                  {eyebrow}
                </span>
              ) : null}
            </div>
          ) : null}
          <div className="flex min-w-0 flex-col justify-end" style={{ padding: `${(horizontal ? 22 : 14) * k}px ${22 * k}px ${22 * k}px` }}>
            {pattern !== "fluxo" && card.eyebrow ? (
              <span style={{ fontSize: 16 * k, fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", color: c(strong ? "{white}/70" : p.accent), marginBottom: 12 * k }}>{card.eyebrow}</span>
            ) : null}
            <TextBlock title={card.title} text={card.text} k={k} color={text} body={body} size={big ? 46 : 32} />
          </div>
        </>
      )}
    </article>
  );
}

function TextBlock({ title, text, k, color, body, size }: { title: string; text: string; k: number; color: string; body: string; size: number }) {
  return (
    <div className="flex flex-col" style={{ gap: 10 * k }}>
      <h3 style={{ margin: 0, fontFamily: fonts.display, fontWeight: 500, fontSize: size * k, lineHeight: 1.08, letterSpacing: "-0.035em", color: c(color), whiteSpace: "pre-line" }}>{title}</h3>
      {text ? <p style={{ margin: 0, fontSize: Math.max(20, size * 0.62) * k, lineHeight: 1.4, color: c(body), whiteSpace: "pre-line" }}>{text}</p> : null}
    </div>
  );
}

function Visual({ visual, palette: p, k, strong }: { visual: CardVisual; palette: Palette; k: number; radius: number; strong: boolean }) {
  switch (visual.kind) {
    case "effect":
      return <EffectView effect={visual.effect} params={visual.params} />;
    case "photo":
      return <Photo src={visual.src} adjust={visual.adjust} />;
    case "screen":
      return <ScreenShot screen={visual.screen} k={k} palette={p} />;
    case "icon": {
      const entry = CARD_ICONS[visual.icon] ?? CARD_ICONS.Heartbeat;
      return (
        <div className="flex size-full items-center justify-center">
          <span className="flex items-center justify-center rounded-full" style={{ height: `min(${150 * k}px, 72%)`, aspectRatio: "1", background: c(strong ? "{white}/16" : p.strong), color: c("{white}") }}>
            <entry.Icon size="48%" weight="duotone" />
          </span>
        </div>
      );
    }
    case "logo":
      return (
        <div className="flex size-full items-center justify-center" style={{ padding: 40 * k }}>
          <img src={logos[visual.variant]} alt="" style={{ maxHeight: "60%", maxWidth: "70%" }} />
        </div>
      );
    case "number":
      return (
        <div className="flex size-full items-center justify-center" style={{ fontFamily: fonts.display, fontWeight: 500, fontSize: 140 * k, letterSpacing: "-0.06em", color: c(strong ? "{white}" : p.accent) }}>
          {visual.value}
        </div>
      );
    default:
      return null;
  }
}

function Photo({ src, adjust }: { src: string; adjust?: Adjust }) {
  const duoId = useDuoId();
  return (
    <div className="relative size-full">
      {adjust?.duotone ? <DuotoneDefs id={duoId} colors={adjust.duotone} /> : null}
      <img src={assetUrl(src)} alt="" className="block size-full object-cover" style={{ filter: adjustFilter(adjust, duoId) }} />
      {adjust ? <AdjustOverlays adjust={adjust} /> : null}
    </div>
  );
}

function ScreenShot({ screen, k, palette: p }: { screen: string; k: number; palette: Palette }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null);
  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const src = screenUrl(screen);
  const width = size ? Math.min(size.w * 0.74, size.h * 0.78) : 0;
  return (
    <div ref={box} className="relative size-full" style={{ background: `radial-gradient(70% 60% at 50% 100%, ${c("{violet.500}/45")} 0%, transparent 70%)` }}>
      {src && size ? (
        <div
          className="absolute overflow-hidden"
          style={{
            left: (size.w - width) / 2,
            top: Math.max(24 * k, size.h * 0.1),
            width,
            height: width * 2.17,
            borderRadius: `${width * 0.13}px ${width * 0.13}px 0 0`,
            border: `${Math.max(4, width * 0.022)}px solid ${c("{ink.900}")}`,
            borderBottom: "none",
            boxShadow: `0 ${24 * k}px ${60 * k}px -${12 * k}px ${c("{violet.950}/60")}`,
            background: c(p.bg),
          }}
        >
          <img src={src} alt="" className="block w-full" />
        </div>
      ) : null}
    </div>
  );
}
