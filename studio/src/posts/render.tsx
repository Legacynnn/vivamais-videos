import * as React from "react";
import { fonts, logos, scales } from "@/brand";
import type { ChipLayer, EffectLayer, Frame, ImageLayer, Layer, PhoneLayer, ScreenLayer } from "./model";
import { assetUrl, isDesktopScreen, screenUrl } from "./library";
import { cssColor, isPaint } from "./tokens";
import { ClipVideo } from "./clips-context";
import { PhotoScreen, photoHasScreen, quadBounds } from "./photo-screen";
import { autoSized, frameLayout, legacyPlace, setMeasured, type Placement } from "./reflow";
import { EffectView } from "@/toolkit/effect-view";
import { CARD_ICONS } from "@/cards/icons";
import { AdjustOverlays, DuotoneDefs, adjustFilter, hasAdjust, useDuoId } from "@/toolkit/adjust";

const INK = scales.ink["900"];
const BODY = scales.ink["600"];
const DISPLAY = fonts.display;
const TEXT = fonts.text;
const SHADOW = "0 30px 60px -18px rgb(34 8 74 / 0.45)";

function Dot({ size = 14 }: { size?: number }) {
  return (
    <span
      className="shrink-0 rounded-full"
      style={{ width: size, height: size, background: scales.spark["600"], boxShadow: `0 0 0 6px ${scales.spark["100"]}` }}
    />
  );
}

export type EditHandler = (layerId: string, field: "text" | "title" | "subtitle", value: string) => void;

const EditContext = React.createContext<{ active: boolean; onEdit?: EditHandler }>({ active: false });

function Edit({ layerId, field, value }: { layerId: string; field: "text" | "title" | "subtitle"; value: string }) {
  const { active, onEdit } = React.useContext(EditContext);
  const ref = React.useRef<HTMLSpanElement>(null);
  const first = React.useRef(true);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el || !first.current || el.closest("[data-edit-focused]")) return;
    first.current = false;
    el.closest("[data-layer]")?.setAttribute("data-edit-focused", "");
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    return () => el.closest("[data-layer]")?.removeAttribute("data-edit-focused");
  }, [active]);

  if (!active || !onEdit) return <>{value}</>;
  return (
    <span
      ref={ref}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      className="cursor-text outline-none select-text"
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) e.currentTarget.blur();
      }}
      onBlur={(e) => {
        const next = e.currentTarget.innerText.replace(/\n$/, "");
        if (next !== value) onEdit(layerId, field, next);
      }}
    >
      {value}
    </span>
  );
}

const PILL_SIZE = {
  sm: { font: 20, line: 26, py: 11, pl: 12, pr: 20, gap: 10, lead: 34, dot: 11 },
  md: { font: 24, line: 30, py: 15, pl: 16, pr: 24, gap: 12, lead: 42, dot: 14 },
  lg: { font: 30, line: 36, py: 20, pl: 20, pr: 32, gap: 16, lead: 54, dot: 17 },
};

function pillTone(tone: ChipLayer["tone"]): { bg: string; fg: string; sub: string; lead: string; leadFg: string; border?: string; blur?: boolean; shadow: boolean } {
  switch (tone) {
    case "violet":
      return { bg: scales.violet["500"], fg: "#fff", sub: "rgb(255 255 255 / 0.75)", lead: "rgb(255 255 255 / 0.18)", leadFg: "#fff", shadow: true };
    case "dark":
      return { bg: scales.ink["900"], fg: "#fff", sub: "rgb(255 255 255 / 0.7)", lead: "rgb(255 255 255 / 0.1)", leadFg: scales.violet["300"], shadow: true };
    case "deep":
      return { bg: scales.violet["950"], fg: "#fff", sub: "rgb(255 255 255 / 0.7)", lead: scales.violet["800"], leadFg: scales.violet["200"], shadow: true };
    case "tint":
      return { bg: scales.violet["100"], fg: scales.violet["900"], sub: scales.violet["700"], lead: "#fff", leadFg: scales.violet["600"], shadow: false };
    case "glass":
      return { bg: "rgb(255 255 255 / 0.14)", fg: "#fff", sub: "rgb(255 255 255 / 0.75)", lead: "rgb(255 255 255 / 0.18)", leadFg: "#fff", border: "rgb(255 255 255 / 0.28)", blur: true, shadow: false };
    case "outline":
      return { bg: "transparent", fg: "#fff", sub: "rgb(255 255 255 / 0.75)", lead: "rgb(255 255 255 / 0.14)", leadFg: "#fff", border: "rgb(255 255 255 / 0.7)", shadow: false };
    case "outline-violet":
      return { bg: "transparent", fg: scales.violet["700"], sub: scales.violet["600"], lead: scales.violet["100"], leadFg: scales.violet["600"], border: scales.violet["300"], shadow: false };
    case "gradient":
      return { bg: `linear-gradient(120deg, ${scales.violet["600"]} 0%, ${scales.violet["500"]} 45%, ${scales.iris["400"]} 100%)`, fg: "#fff", sub: "rgb(255 255 255 / 0.8)", lead: "rgb(255 255 255 / 0.2)", leadFg: "#fff", shadow: true };
    case "effect":
      return { bg: scales.violet["900"], fg: "#fff", sub: "rgb(255 255 255 / 0.8)", lead: "rgb(255 255 255 / 0.2)", leadFg: "#fff", border: "rgb(255 255 255 / 0.18)", shadow: true };
    default:
      return { bg: "#fff", fg: INK, sub: BODY, lead: scales.violet["50"], leadFg: scales.violet["600"], shadow: true };
  }
}

export const EffectRenderer = React.createContext<typeof EffectView>(EffectView);

function Pill({ layer }: { layer: ChipLayer }) {
  const Effect = React.useContext(EffectRenderer);
  const s = PILL_SIZE[layer.size ?? "md"];
  const t = pillTone(layer.tone);
  const Icon = layer.icon ? CARD_ICONS[layer.icon]?.Icon : undefined;
  const dot = layer.dot ?? "spark";
  const lead = layer.image ? (
    <img src={assetUrl(layer.image)} alt="" className="shrink-0 rounded-full object-cover object-[50%_30%]" style={{ width: s.lead, height: s.lead }} />
  ) : Icon ? (
    <span className="flex shrink-0 items-center justify-center rounded-full" style={{ width: s.lead, height: s.lead, background: t.lead, color: t.leadFg }}>
      <Icon size={s.lead * 0.56} weight="duotone" />
    </span>
  ) : dot === "none" ? null : (
    <span
      className="shrink-0 rounded-full"
      style={{
        width: s.dot,
        height: s.dot,
        background: dot === "violet" ? scales.violet["500"] : dot === "white" ? "#fff" : scales.spark["600"],
        boxShadow: `0 0 0 ${Math.round(s.dot * 0.43)}px ${dot === "violet" ? scales.violet["200"] : dot === "white" ? "rgb(255 255 255 / 0.3)" : scales.spark["100"]}`,
        marginLeft: s.dot * 0.4,
      }}
    />
  );
  const padLeft = layer.image || Icon ? s.py * 0.55 : lead ? s.pl : s.pr;
  return (
    <div
      className="relative isolate flex items-center overflow-hidden rounded-full whitespace-nowrap"
      style={{
        gap: s.gap,
        padding: `${layer.image || Icon ? s.py * 0.55 : s.py}px ${s.pr}px ${layer.image || Icon ? s.py * 0.55 : s.py}px ${padLeft}px`,
        background: t.bg,
        color: t.fg,
        fontFamily: TEXT,
        boxShadow: [t.shadow ? SHADOW : "", t.border ? `inset 0 0 0 ${layer.tone === "outline" || layer.tone === "outline-violet" ? 2 : 1.5}px ${t.border}` : ""].filter(Boolean).join(", ") || undefined,
        backdropFilter: t.blur ? "blur(18px) saturate(1.4)" : undefined,
      }}
    >
      {layer.effect ? (
        <div className="pointer-events-none absolute inset-0 -z-10">
          <Effect effect={layer.effect.effect} params={layer.effect.params} stack={layer.effect.stack} />
        </div>
      ) : null}
      {lead}
      <span className="flex flex-col">
        <span className="font-medium" style={{ fontSize: s.font, lineHeight: `${s.line}px` }}>
          <Edit layerId={layer.id} field="title" value={layer.title} />
        </span>
        {layer.subtitle ? (
          <span style={{ fontSize: s.font * 0.72, lineHeight: `${s.line * 0.74}px`, color: t.sub }}>
            <Edit layerId={layer.id} field="subtitle" value={layer.subtitle} />
          </span>
        ) : null}
      </span>
    </div>
  );
}

export function Chip({ layer }: { layer: ChipLayer }) {
  const dark = layer.tone === "dark" || layer.tone === "deep" || layer.tone === "glass" || layer.tone === "outline" || layer.tone === "effect";
  const violet = layer.tone === "violet" || layer.tone === "gradient";
  const surface = dark ? scales.ink["900"] : violet ? scales.violet["500"] : "#fff";
  const fg = dark || violet ? "#fff" : INK;
  const sub = dark || violet ? "rgb(255 255 255 / 0.72)" : BODY;
  const base: React.CSSProperties = { background: surface, color: fg, boxShadow: SHADOW, fontFamily: TEXT };

  if (layer.variant === "pill") return <Pill layer={layer} />;

  if (layer.variant === "cta")
    return (
      <div
        className="flex items-center justify-center rounded-full px-10 py-6 text-[30px] font-medium whitespace-nowrap"
        style={{ ...base, background: violet ? scales.violet["500"] : "#fff", color: violet ? "#fff" : INK }}
      >
        <Edit layerId={layer.id} field="title" value={layer.title} />
      </div>
    );

  if (layer.variant === "bubble")
    return (
      <div className="rounded-[30px] px-8 py-6" style={base}>
        {layer.subtitle ? (
          <div className="mb-2 flex items-center gap-2 text-[20px] font-medium" style={{ color: violet ? "#fff" : scales.violet["500"] }}>
            <img src={violet || dark ? logos.symbolWhite : logos.symbolColor} alt="" className="size-6" />
            <Edit layerId={layer.id} field="subtitle" value={layer.subtitle} />
          </div>
        ) : null}
        <div className="text-[26px] leading-[34px] whitespace-pre-line"><Edit layerId={layer.id} field="title" value={layer.title} /></div>
      </div>
    );

  if (layer.variant === "stat")
    return (
      <div className="flex flex-col gap-2.5 rounded-[30px] px-8 py-6" style={base}>
        {layer.badge ? (
          <div className="flex items-center gap-2.5 text-[22px] leading-7" style={{ color: sub }}>
            <Dot size={12} />
            {layer.badge}
          </div>
        ) : null}
        <div className="text-[68px] leading-[68px] font-medium tracking-[-0.04em] whitespace-nowrap" style={{ fontFamily: DISPLAY }}>
          <Edit layerId={layer.id} field="title" value={layer.title} />
        </div>
        {layer.subtitle ? (
          <div className="text-[22px] leading-7" style={{ color: sub }}>
            <Edit layerId={layer.id} field="subtitle" value={layer.subtitle} />
          </div>
        ) : null}
      </div>
    );

  const badge =
    layer.variant === "person" ? (
      <img src={assetUrl(layer.badge ?? "")} alt="" className="size-[60px] shrink-0 rounded-full object-cover object-[50%_30%]" />
    ) : (
      <div
        className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl"
        style={{ background: dark ? "rgb(255 255 255 / 0.1)" : scales.violet["50"] }}
      >
        <span className="text-[12px] leading-[14px] font-semibold" style={{ color: scales.violet[dark ? "300" : "500"] }}>
          {(layer.badge ?? "").split(" ")[0]}
        </span>
        <span className="text-[24px] leading-[26px] font-medium" style={{ fontFamily: DISPLAY }}>
          {(layer.badge ?? "").split(" ")[1]}
        </span>
      </div>
    );

  return (
    <div className="flex items-center gap-4 rounded-[26px] py-4 pr-7 pl-4" style={base}>
      {badge}
      <div className="flex flex-col gap-0.5">
        <span className="text-[23px] leading-[29px] font-medium"><Edit layerId={layer.id} field="title" value={layer.title} /></span>
        {layer.subtitle ? (
          <span className="flex items-center gap-2 text-[19px] leading-6 whitespace-nowrap" style={{ color: sub }}>
            {layer.variant === "person" ? <span className="size-2.5 rounded-full" style={{ background: scales.spark["500"] }} /> : null}
            <Edit layerId={layer.id} field="subtitle" value={layer.subtitle} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

const PHONE_W = 414;
const PHONE_H = 868;

function Phone({ layer }: { layer: PhoneLayer }) {
  const scale = (layer.w ?? PHONE_W) / PHONE_W;
  const src = screenUrl(layer.screen) ?? (layer.image ? assetUrl(layer.image) : undefined);
  return (
    <div style={{ width: PHONE_W * scale, height: PHONE_H * scale }}>
      <div
        className="relative flex p-3"
        style={{
          width: PHONE_W,
          height: PHONE_H,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          borderRadius: 66,
          background: "linear-gradient(160deg, #3A3746 0%, #141219 38%, #0D0C12 100%)",
          boxShadow: "inset 0 0 0 2px #55525F, 0 60px 120px -30px rgb(34 8 74 / 0.55), 0 24px 40px -16px rgb(13 12 18 / 0.45)",
        }}
      >
        <div className="size-full overflow-hidden rounded-[54px]" style={{ background: scales.ink["50"] }}>
          {layer.clip !== undefined ? (
            <ClipVideo id={layer.clip} className="size-full object-cover object-top" />
          ) : src ? (
            <img src={src} alt="" draggable={false} className="size-full object-cover object-top" />
          ) : (
            <div className="flex size-full items-center justify-center p-10 text-center text-[22px]" style={{ color: BODY, fontFamily: TEXT }}>
              Tela {layer.screen} não encontrada. Rode pnpm run screens.
            </div>
          )}
        </div>
        <div className="absolute top-6 left-[150px] h-[34px] w-[114px] rounded-[20px]" style={{ background: scales.ink["950"] }} />
      </div>
    </div>
  );
}

const FONT_STACK = { display: DISPLAY, body: TEXT, mono: '"DM Mono", ui-monospace, monospace' };

function resolveUrls(style: Record<string, string | number> | undefined): React.CSSProperties | undefined {
  if (!style) return undefined;
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(style)) {
    const resolved = typeof v === "string" && v.includes("{") ? cssColor(v) : v;
    out[k] = typeof resolved === "string" && resolved.includes("url(") ? resolved.replace(/url\((["']?)([^)"']+)\1\)/g, (_m, _q, path) => `url("${assetUrl(path)}")`) : resolved;
  }
  return out as React.CSSProperties;
}

type HoleBox = { x: number; y: number; w: number; h: number; fw: number; fh: number };

function outsidePieces({ x, y, w, h, fw, fh }: HoleBox, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  const strips = [
    { left: 0, top: 0, width: fw, height: y },
    { left: 0, top: y + h, width: fw, height: fh - y - h },
    { left: 0, top: y, width: x, height: h },
    { left: x + w, top: y, width: fw - x - w, height: h },
  ].filter((s) => s.width > 0 && s.height > 0);
  const wedge = (cx: number, cy: number) => `path("M${cx} ${cy}H${k - cx}A${k} ${k} 0 0 ${cx === cy ? 0 : 1} ${cx} ${k - cy}Z")`;
  const corners = k
    ? [
        { left: x, top: y, width: k, height: k, clipPath: wedge(0, 0) },
        { left: x + w - k, top: y, width: k, height: k, clipPath: `path("M${k} 0H0A${k} ${k} 0 0 1 ${k} ${k}Z")` },
        { left: x, top: y + h - k, width: k, height: k, clipPath: `path("M0 ${k}V0A${k} ${k} 0 0 0 ${k} ${k}Z")` },
        { left: x + w - k, top: y + h - k, width: k, height: k, clipPath: `path("M${k} ${k}H0A${k} ${k} 0 0 0 ${k} 0Z")` },
      ]
    : [];
  return [...strips, ...corners];
}

function OutsideBlur({ amount, radius }: { amount: number; radius: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState<HoleBox | null>(null);
  React.useLayoutEffect(() => {
    const el = ref.current?.parentElement;
    const frame = el?.closest<HTMLElement>("[data-frame-view]");
    if (!el || !frame) return;
    const read = () => {
      const next = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, fw: frame.offsetWidth, fh: frame.offsetHeight };
      setBox((b) => (b && Object.keys(next).every((k) => b[k as keyof HoleBox] === next[k as keyof HoleBox]) ? b : next));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    ro.observe(frame);
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["style"] });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);
  return (
    <div ref={ref} className="pointer-events-none absolute" style={{ left: box ? -box.x : 0, top: box ? -box.y : 0, width: box?.fw ?? 0, height: box?.fh ?? 0 }}>
      {box ? outsidePieces(box, radius).map((piece, i) => <div key={i} className="absolute" style={{ ...piece, backdropFilter: `blur(${amount}px)` }} />) : null}
    </div>
  );
}

function LayerContent({ layer }: { layer: Layer }) {
  switch (layer.type) {
    case "rect":
      return (
        <>
          {layer.blurOutside && layer.backdropBlur ? <OutsideBlur amount={layer.backdropBlur} radius={layer.radius ?? 0} /> : null}
          <div
            className="relative size-full"
            style={{
              background: cssColor(layer.background),
              borderRadius: cornerRadius(layer),
              backdropFilter: !layer.blurOutside && layer.backdropBlur ? `blur(${layer.backdropBlur}px)` : undefined,
            }}
          />
        </>
      );
    case "effect":
      return <EffectLayerView layer={layer} />;
    case "image": {
      if (hasAdjust(layer.adjust)) return <AdjustedImage layer={layer} />;
      const zoomed = imageZoom(layer) > 1;
      const shadow = layer.shadow ? "0 40px 80px -24px rgb(13 12 18 / 0.6)" : undefined;
      const img = (
        <img
          src={(layer.screen && isDesktopScreen(layer.screen) ? screenUrl(layer.screen) : undefined) ?? assetUrl(layer.src)}
          alt=""
          draggable={false}
          className="block size-full"
          style={{
            objectFit: layer.fit ?? "cover",
            objectPosition: layer.position ?? "50% 50%",
            borderRadius: zoomed ? undefined : cornerRadius(layer),
            boxShadow: zoomed ? undefined : shadow,
            filter: layer.blur ? `blur(${layer.blur}px)` : undefined,
            scale: layer.blur ? String(1 + (layer.blur * 4) / Math.max(200, Math.min(layer.w ?? 1080, layer.h ?? 1350))) : undefined,
          }}
        />
      );
      const body = layer.screen && photoHasScreen(layer.src) ? <ScreenedImage layer={layer} round={!zoomed}>{img}</ScreenedImage> : img;
      if (!zoomed) return body;
      return (
        <div className="relative size-full overflow-hidden" style={{ borderRadius: cornerRadius(layer), boxShadow: shadow }}>
          <ZoomBox layer={layer}>{body}</ZoomBox>
        </div>
      );
    }
    case "text":
      return (
        <div
          style={{
            whiteSpace: (layer.style?.whiteSpace as React.CSSProperties["whiteSpace"]) ?? "pre-line",
            fontFamily: FONT_STACK[layer.font],
            fontSize: layer.size,
            fontWeight: layer.weight ?? (layer.font === "display" ? 500 : 400),
            lineHeight: `${layer.leading ?? Math.round(layer.size * (layer.font === "display" ? 1 : 1.35))}px`,
            letterSpacing: `${layer.tracking ?? (layer.font === "display" ? -0.045 : 0)}em`,
            ...textPaint(layer.color),
            textAlign: layer.align,
            textTransform: layer.upper ? "uppercase" : undefined,
          }}
        >
          {layer.runs?.length ? (
            <RunsOrEdit layer={layer} />
          ) : (
            <Edit layerId={layer.id} field="text" value={layer.text} />
          )}
        </div>
      );
    case "phone":
      return <Phone layer={layer} />;
    case "clip":
      return (
        <ClipVideo
          id={layer.clip}
          className="block size-full"
          style={{ objectFit: layer.fit ?? "cover", objectPosition: layer.position ?? "50% 50%", borderRadius: cornerRadius(layer) }}
        />
      );
    case "chip":
      return <Chip layer={layer} />;
    case "logo":
      return <img src={logos[layer.variant]} alt="" draggable={false} className="block h-full w-auto max-w-none" />;
    case "svg":
      return <div className="size-full [&>svg]:block [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: layer.markup }} />;
    case "screen":
      return null;
    case "group":
      return (
        <>
          {layer.children.map((child) => (
            <NestedLayer key={child.id} layer={child} />
          ))}
        </>
      );
  }
}

export const LiveEffects = React.createContext(false);

function EffectLayerView({ layer }: { layer: EffectLayer }) {
  const live = React.useContext(LiveEffects);
  const Effect = React.useContext(EffectRenderer);
  return <Effect effect={layer.effect} params={layer.params} stack={layer.stack} radius={cornerRadius(layer)} animate={live && !!layer.params.live} />;
}

function AdjustedImage({ layer }: { layer: ImageLayer }) {
  const duoId = useDuoId();
  const adjust = layer.adjust!;
  const radius = cornerRadius(layer);
  const blur = layer.blur ? `blur(${layer.blur}px)` : "";
  const filter = [adjustFilter(adjust, duoId), blur].filter(Boolean).join(" ") || undefined;
  const img = (
    <img
      src={(layer.screen && isDesktopScreen(layer.screen) ? screenUrl(layer.screen) : undefined) ?? assetUrl(layer.src)}
      alt=""
      draggable={false}
      className="block size-full"
      style={{
        objectFit: layer.fit ?? "cover",
        objectPosition: layer.position ?? "50% 50%",
        borderRadius: imageZoom(layer) > 1 ? undefined : radius,
        filter,
        scale: layer.blur ? String(1 + (layer.blur * 4) / Math.max(200, Math.min(layer.w ?? 1080, layer.h ?? 1350))) : undefined,
      }}
    />
  );
  return (
    <div className="relative size-full overflow-hidden" style={{ borderRadius: radius, boxShadow: layer.shadow ? "0 40px 80px -24px rgb(13 12 18 / 0.6)" : undefined }}>
      {adjust.duotone ? <DuotoneDefs id={duoId} colors={adjust.duotone} /> : null}
      <ZoomBox layer={layer}>{layer.screen && photoHasScreen(layer.src) ? <ScreenedImage layer={layer} round={imageZoom(layer) === 1}>{img}</ScreenedImage> : img}</ZoomBox>
      <AdjustOverlays adjust={adjust} radius={radius} />
    </div>
  );
}

function textPaint(color: string): React.CSSProperties {
  if (!isPaint(color)) return { color: cssColor(color), WebkitTextFillColor: cssColor(color) };
  return {
    color: "transparent",
    backgroundImage: cssColor(color),
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    WebkitBoxDecorationBreak: "clone",
    boxDecorationBreak: "clone",
  };
}

function RunsOrEdit({ layer }: { layer: Extract<Layer, { type: "text" }> }) {
  const { active } = React.useContext(EditContext);
  if (active) return <Edit layerId={layer.id} field="text" value={layer.text} />;
  return (
    <>
      {layer.runs!.map((run, i) => (
        <span key={i} style={run.style?.color ? { ...resolveUrls(run.style), ...textPaint(String(run.style.color)) } : resolveUrls(run.style)}>
          {run.text}
        </span>
      ))}
    </>
  );
}

export function imageZoom(layer: { zoom?: number }): number {
  const z = layer.zoom ?? 1;
  return Number.isFinite(z) && z > 1 ? Math.min(4, z) : 1;
}

function ZoomBox({ layer, children }: { layer: ImageLayer; children: React.ReactNode }) {
  const z = imageZoom(layer);
  if (z === 1) return <>{children}</>;
  return (
    <div className="size-full" style={{ scale: String(z), transformOrigin: layer.position ?? "50% 50%" }}>
      {children}
    </div>
  );
}

function ScreenedImage({ layer, round = true, children }: { layer: ImageLayer; round?: boolean; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState<{ w: number; h: number } | null>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox((b) => (b && b.w === el.offsetWidth && b.h === el.offsetHeight ? b : { w: el.offsetWidth, h: el.offsetHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const screen: ScreenLayer = { id: `${layer.id}-screen`, type: "screen", name: "Tela", x: 0, y: 0, screen: layer.screen ?? "", photo: layer.id };
  return (
    <div ref={ref} className="relative size-full overflow-hidden" style={{ borderRadius: round ? cornerRadius(layer) : undefined }}>
      {children}
      {box && box.w > 0 ? <PhotoScreen layer={screen} photo={layer} box={{ x: 0, y: 0, ...box }} /> : null}
    </div>
  );
}

function zoomPoint(position: string | undefined, box: { x: number; y: number; w: number; h: number }): [number, number] {
  const parts = (position ?? "50% 50%").trim().split(/\s+/);
  const read = (v: string | undefined) => (v && v.endsWith("%") ? parseFloat(v) / 100 : 0.5);
  return [box.x + box.w * read(parts[0]), box.y + box.h * read(parts[1] ?? parts[0])];
}

export function cornerRadius(layer: { radius?: number; corners?: [number, number, number, number] }): string | number | undefined {
  return layer.corners ? layer.corners.map((c) => `${c}px`).join(" ") : layer.radius;
}

function layerFilter(layer: Layer): React.CSSProperties {
  const out: React.CSSProperties = {};
  const filters: string[] = [];
  if (layer.blur && layer.type !== "image") filters.push(`blur(${layer.blur}px)`);
  const s = layer.dropShadow;
  if (s && !s.hidden) filters.push(`drop-shadow(${s.x}px ${s.y}px ${s.blur / 2}px ${cssColor(s.color)})`);
  if (filters.length) out.filter = filters.join(" ");
  if (layer.backdropBlur && layer.type !== "rect") out.backdropFilter = `blur(${layer.backdropBlur}px)`;
  if (layer.blend) out.mixBlendMode = layer.blend;
  const k = layer.stroke;
  if (k && !k.hidden && k.width > 0) {
    out.outline = `${k.width}px solid ${cssColor(k.color)}`;
    out.outlineOffset = -k.width;
    const r = layer.type === "rect" || layer.type === "effect" || layer.type === "image" || layer.type === "clip" ? cornerRadius(layer) : undefined;
    if (r) out.borderRadius = r;
  }
  return out;
}

function NestedLayer({ layer }: { layer: Layer }) {
  if (layer.hidden) return null;
  const sized = layer.type === "image" || layer.type === "clip" || layer.type === "svg" || layer.type === "rect" || layer.type === "effect" || layer.type === "logo";
  return (
    <div
      data-child={layer.id}
      style={{
        width: sized ? layer.w : undefined,
        height: sized ? layer.h : undefined,
        rotate: layer.rotate ? `${layer.rotate}deg` : undefined,
        opacity: layer.opacity,
        scale: layer.scale && layer.scale !== 1 ? String(layer.scale) : undefined,
        transformOrigin: layer.scale && layer.scale !== 1 ? "0 0" : undefined,
        ...resolveUrls(layer.style),
        ...layerFilter(layer),
        ...(layer.type === "image" ? { overflow: "hidden" } : {}),
      }}
    >
      <LayerContent layer={layer} />
    </div>
  );
}

export type { Placement } from "./reflow";

export function place(
  layer: Layer,
  frame: { width: number; height: number },
  base: { width: number; height: number },
  override?: Partial<Placement>,
  layers?: Layer[],
): Placement {
  const auto = (layers && frameLayout(layers, frame, base).get(layer.id)) ?? legacyPlace(layer, frame, base);
  return { ...auto, ...override };
}

function geometryFree(style: React.CSSProperties | undefined, placement: Placement): React.CSSProperties | undefined {
  if (!style) return style;
  const out = { ...style };
  if (placement.w !== undefined) {
    delete out.width;
    delete out.minWidth;
    delete out.maxWidth;
  }
  if (placement.h !== undefined) {
    delete out.height;
    delete out.minHeight;
    delete out.maxHeight;
  }
  return out;
}

export function LayerView({
  layer,
  placement,
  editing,
  onEdit,
  ...rest
}: { layer: Layer; placement: Placement; editing?: boolean; onEdit?: EditHandler } & React.HTMLAttributes<HTMLDivElement>) {
  if (placement.hidden) return null;
  const auto = layer.type === "text" || layer.type === "chip" || layer.type === "phone";
  const group = layer.type === "group";
  return (
    <div
      data-layer={layer.id}
      style={{
        position: "absolute",
        left: placement.x,
        top: placement.y,
        width: layer.type === "phone" ? undefined : (placement.w ?? (layer.type === "chip" ? "max-content" : undefined)),
        height: auto || (group && placement.h === undefined) ? undefined : placement.h,
        rotate: placement.rotate ? `${placement.rotate}deg` : undefined,
        transformOrigin: "0 0",
        opacity: layer.type === "screen" ? undefined : layer.opacity,
        scale: (placement.scale ?? layer.scale) && (placement.scale ?? layer.scale) !== 1 ? String(placement.scale ?? layer.scale) : undefined,
        ...geometryFree(resolveUrls(layer.style), placement),
        ...layerFilter(layer),
        ...(layer.type === "image" && (layer.style?.borderRadius || layer.blur) ? { overflow: "hidden" } : {}),
      }}
      {...rest}
    >
      <EditContext.Provider value={{ active: !!editing, onEdit }}>
        <LayerContent layer={layer} />
      </EditContext.Provider>
    </div>
  );
}

export function FrameView({
  frame,
  width,
  height,
  base,
  overrides,
  renderLayer,
}: {
  frame: Frame;
  width: number;
  height: number;
  base: { width: number; height: number };
  overrides?: Record<string, Partial<Placement>>;
  renderLayer?: (layer: Layer, placement: Placement) => React.ReactNode;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const [, bump] = React.useReducer((n: number) => n + 1, 0);
  const reflows = width === base.width && height !== base.height;
  React.useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      let changed = false;
      for (const layer of frame.layers) {
        if (!autoSized(layer) || layer.hidden) continue;
        const node = el.querySelector<HTMLElement>(`:scope > [data-layer="${layer.id}"]`);
        if (node && setMeasured(layer, node.offsetHeight) && reflows) changed = true;
      }
      if (changed) bump();
    };
    measure();
    let live = true;
    document.fonts.ready.then(() => live && measure());
    return () => {
      live = false;
    };
  });
  return (
    <div
      ref={root}
      data-frame-view=""
      className="relative overflow-hidden"
      style={{ width, height, background: cssColor(frame.background), WebkitFontSmoothing: "antialiased", fontFamily: TEXT }}
    >
      {frame.layers.map((layer) => {
        if (layer.type === "screen") {
          const photo = frame.layers.find((l) => l.id === layer.photo);
          if (!photo || photo.type !== "image" || photo.hidden) return null;
          const pp = place(photo, { width, height }, base, overrides?.[photo.id], frame.layers);
          const box = { x: pp.x, y: pp.y, w: pp.w ?? width, h: pp.h ?? height, rotate: pp.rotate };
          const bounds = quadBounds(photo, box);
          if (!bounds || layer.hidden) return null;
          const z = imageZoom(photo);
          const [ox, oy] = zoomPoint(photo.position, box);
          const placement =
            z === 1 || box.rotate
              ? { x: bounds.left, y: bounds.top, w: bounds.width, h: bounds.height }
              : { x: ox + (bounds.left - ox) * z, y: oy + (bounds.top - oy) * z, w: bounds.width * z, h: bounds.height * z };
          return (
            <React.Fragment key={layer.id}>
              {z === 1 ? (
                <PhotoScreen layer={layer} photo={photo} box={box} />
              ) : (
                <div
                  className="pointer-events-none absolute overflow-hidden"
                  style={{ left: box.x, top: box.y, width: box.w, height: box.h, rotate: box.rotate ? `${box.rotate}deg` : undefined, transformOrigin: "0 0" }}
                >
                  <div className="relative size-full" style={{ scale: String(z), transformOrigin: photo.position ?? "50% 50%" }}>
                    <PhotoScreen layer={layer} photo={photo} box={{ x: 0, y: 0, w: box.w, h: box.h }} />
                  </div>
                </div>
              )}
              {renderLayer ? renderLayer(layer, placement) : null}
            </React.Fragment>
          );
        }
        const placement = place(layer, { width, height }, base, overrides?.[layer.id], frame.layers);
        return renderLayer ? renderLayer(layer, placement) : <LayerView key={layer.id} layer={layer} placement={placement} />;
      })}
    </div>
  );
}
