import * as React from "react";
import { logos } from "@/brand";
import { assetUrl, photos } from "@/posts/library";
import { cssColor } from "@/posts/tokens";
import { ASCII_SETS, EFFECT_BY_ID, defaultValue, needsImage, type EffectDef, type EffectParams, type ParamValue, type StackItem } from "./effects";
import { CssEffect } from "./css-effects";
import { GRAIN_URL } from "./grain";
import { frames, loadImage, trackDraw } from "./ready";

export function imageUrl(value: string | undefined): string {
  if (!value) return "";
  if (value.startsWith("logo:")) return logos[value.slice(5) as keyof typeof logos] ?? "";
  return assetUrl(value);
}

export function effectValue(def: EffectDef, params: EffectParams, key: string): ParamValue | undefined {
  return key in params ? params[key] : defaultValue(def, key);
}

function shaderProps(def: EffectDef, params: EffectParams, animate: boolean): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...(def.presets?.[0]?.params ?? {}), ...def.brand, ...params };
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(merged)) {
    if (key === "image") continue;
    if (typeof value === "string" && value.includes("{")) out[key] = cssColor(value);
    else if (Array.isArray(value)) out[key] = value.map((v) => cssColor(String(v)));
    else out[key] = value;
  }
  if (needsImage(def)) out.image = imageUrl(String(merged.image ?? "") || photos[0]?.value || "");
  out.speed = animate ? Number(merged.speed ?? 1) : 0;
  out.frame = Number(merged.frame ?? 0);
  if (def.id === "liquidMetal" || def.id === "heatmap" || def.id === "gemSmoke") out.suspendWhenProcessingImage = true;
  return out;
}

export function gradientCss(params: EffectParams, def = EFFECT_BY_ID.gradient): string {
  const v = (k: string) => effectValue(def, params, k);
  const stops = ((v("stops") as string[] | undefined) ?? [])
    .map((s) => {
      const m = /^(.*?)\s+(-?[\d.]+%)$/.exec(s.trim());
      return m ? `${cssColor(m[1])} ${m[2]}` : cssColor(s);
    })
    .join(", ");
  const angle = Number(v("angle") ?? 180);
  const at = `${Number(v("cx") ?? 50)}% ${Number(v("cy") ?? 50)}%`;
  switch (v("type")) {
    case "radial":
      return `radial-gradient(circle at ${at}, ${stops})`;
    case "conic":
      return `conic-gradient(from ${angle}deg at ${at}, ${stops})`;
    default:
      return `linear-gradient(${angle}deg, ${stops})`;
  }
}

function useDrawSignal(key: string) {
  const done = React.useRef<(() => void) | null>(null);
  React.useLayoutEffect(() => {
    done.current = trackDraw();
    return () => done.current?.();
  }, [key]);
  return React.useCallback(() => {
    const finish = done.current;
    done.current = null;
    finish?.();
  }, []);
}

function Drawn({ onDrawn, image }: { onDrawn: () => void; image?: string }) {
  React.useEffect(() => {
    let live = true;
    Promise.all([image ? loadImage(image) : undefined, frames(4)])
      .then(() => new Promise((r) => setTimeout(r, 120)))
      .then(() => live && onDrawn());
    return () => {
      live = false;
    };
  }, [onDrawn, image]);
  return null;
}

function GradientEffect({ params, radius }: { params: EffectParams; radius?: string | number }) {
  const grain = Number(effectValue(EFFECT_BY_ID.gradient, params, "grain") ?? 0);
  return (
    <div className="relative size-full overflow-hidden" style={{ background: gradientCss(params), borderRadius: radius }}>
      {grain > 0 ? <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN_URL, backgroundSize: "240px", mixBlendMode: "overlay", opacity: grain }} /> : null}
    </div>
  );
}

function AsciiEffect({ params, onDrawn }: { params: EffectParams; onDrawn: () => void }) {
  const def = EFFECT_BY_ID.ascii;
  const v = (k: string) => effectValue(def, params, k);
  const box = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null);

  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize((s) => (s && s.w === el.offsetWidth && s.h === el.offsetHeight ? s : { w: el.offsetWidth, h: el.offsetHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const key = JSON.stringify(params);
  React.useEffect(() => {
    const el = canvas.current;
    if (!el || !size || size.w < 2 || size.h < 2) return;
    let live = true;
    const raw = String(v("image") ?? "");
    const src = imageUrl(raw);
    loadImage(src).then(async (image) => {
      await document.fonts.ready;
      if (!live) return;
      draw(el, size, image, {
        back: cssColor(String(v("colorBack") ?? "#000")),
        front: cssColor(String(v("colorFront") ?? "#fff")),
        chars: String(v("custom") || "") || ASCII_SETS[String(v("charset") ?? "classico")]?.chars || ASCII_SETS.classico.chars,
        cell: Number(v("cell") ?? 14),
        contrast: Number(v("contrast") ?? 1),
        brightness: Number(v("brightness") ?? 0),
        original: !!v("originalColors"),
        inverted: !!v("inverted"),
        contain: raw.startsWith("logo:"),
      });
      onDrawn();
    });
    return () => {
      live = false;
    };
  }, [key, size?.w, size?.h]);

  return (
    <div ref={box} className="size-full">
      <canvas ref={canvas} className="block size-full" />
    </div>
  );
}

type AsciiOpts = { back: string; front: string; chars: string; cell: number; contrast: number; brightness: number; original: boolean; inverted: boolean; contain: boolean };

function draw(el: HTMLCanvasElement, size: { w: number; h: number }, image: HTMLImageElement | undefined, o: AsciiOpts) {
  const dpr = 2;
  el.width = Math.round(size.w * dpr);
  el.height = Math.round(size.h * dpr);
  const ctx = el.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = o.back;
  ctx.fillRect(0, 0, size.w, size.h);
  const cw = Math.max(2, o.cell);
  const ch = Math.round(cw * 1.6);
  const cols = Math.max(1, Math.floor(size.w / cw));
  const rows = Math.max(1, Math.floor(size.h / ch));
  const sample = document.createElement("canvas");
  sample.width = cols;
  sample.height = rows;
  const sctx = sample.getContext("2d", { willReadFrequently: true })!;
  if (image && o.contain) {
    const iw = image.naturalWidth || 1000;
    const ih = image.naturalHeight || 1000;
    const k = Math.min(cols / iw, (rows * 1.6) / ih) * 0.8;
    const dw = iw * k;
    const dh = (ih * k) / 1.6;
    sctx.drawImage(image, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
  } else if (image) {
    const ratio = Math.max(size.w / image.naturalWidth, size.h / image.naturalHeight);
    const sw = size.w / ratio;
    const sh = size.h / ratio;
    sctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, cols, rows);
  } else {
    const g = sctx.createRadialGradient(cols * 0.5, rows * 0.45, 0, cols * 0.5, rows * 0.45, Math.max(cols, rows) * 0.6);
    g.addColorStop(0, "#fff");
    g.addColorStop(1, "#000");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, cols, rows);
  }
  const data = sctx.getImageData(0, 0, cols, rows).data;
  const chars = [...o.chars];
  ctx.font = `${ch * 0.95}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const ox = (size.w - cols * cw) / 2;
  const oy = (size.h - rows * ch) / 2;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const a = data[i + 3] / 255;
      let l = ((0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255) * a;
      l = Math.min(1, Math.max(0, (l - 0.5) * o.contrast + 0.5 + o.brightness));
      if (o.inverted) l = 1 - l;
      const char = chars[Math.round(l * (chars.length - 1))];
      if (!char || char === " ") continue;
      ctx.fillStyle = o.original ? `rgb(${data[i]} ${data[i + 1]} ${data[i + 2]})` : o.front;
      ctx.fillText(char, ox + x * cw + cw / 2, oy + y * ch + ch / 2);
    }
  }
}

class Boundary extends React.Component<{ children: React.ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? <div className="flex size-full items-center justify-center bg-black/40 text-xs text-white/60">efeito indisponível</div> : this.props.children;
  }
}

export function EffectView({
  effect,
  params,
  stack,
  animate = false,
  capture = false,
  radius,
  className,
  style,
  onDrawn,
}: {
  effect: string;
  params: EffectParams;
  stack?: StackItem[];
  animate?: boolean;
  capture?: boolean;
  radius?: string | number;
  className?: string;
  style?: React.CSSProperties;
  onDrawn?: () => void;
}) {
  if (effect === "stack" || stack?.length) return <StackView stack={stack ?? []} animate={animate} capture={capture} radius={radius} className={className} style={style} onDrawn={onDrawn} />;
  return <SingleEffect effect={effect} params={params} animate={animate} capture={capture} radius={radius} className={className} style={style} onDrawn={onDrawn} />;
}

function SingleEffect({
  effect,
  params,
  animate = false,
  capture = false,
  radius,
  className,
  style,
  onDrawn,
}: {
  effect: string;
  params: EffectParams;
  animate?: boolean;
  capture?: boolean;
  radius?: string | number;
  className?: string;
  style?: React.CSSProperties;
  onDrawn?: () => void;
}) {
  const def = EFFECT_BY_ID[effect];
  const key = `${effect}:${JSON.stringify(params)}`;
  const tracked = useDrawSignal(key);
  const notify = React.useRef(onDrawn);
  notify.current = onDrawn;
  const drawn = React.useCallback(() => {
    tracked();
    notify.current?.();
  }, [tracked]);
  React.useEffect(() => {
    if (!def || def.id === "gradient") drawn();
  }, [def, drawn]);
  if (!def) return null;
  if (def.id === "gradient") return <GradientEffect params={params} radius={radius} />;
  if (def.css)
    return (
      <div className={className ?? "relative size-full overflow-hidden"} style={{ borderRadius: radius, ...style }}>
        <CssEffect effect={def.id} params={params} radius={radius} onDrawn={drawn} />
      </div>
    );
  const content =
    def.id === "ascii" ? (
      <AsciiEffect params={params} onDrawn={drawn} />
    ) : (
      <Shader def={def} params={params} animate={animate} capture={capture} onDrawn={drawn} />
    );
  return (
    <div className={className ?? "relative size-full overflow-hidden"} style={{ borderRadius: radius, ...style }}>
      <Boundary onError={drawn}>
        <React.Suspense fallback={null}>{content}</React.Suspense>
      </Boundary>
    </div>
  );
}

export function StackView({
  stack,
  animate,
  capture,
  radius,
  className,
  style,
  onDrawn,
}: {
  stack: StackItem[];
  animate?: boolean;
  capture?: boolean;
  radius?: string | number;
  className?: string;
  style?: React.CSSProperties;
  onDrawn?: () => void;
}) {
  const visible = stack.filter((s) => !s.hidden && EFFECT_BY_ID[s.effect]);
  const left = React.useRef(0);
  left.current = visible.length;
  const key = visible.map((s) => s.id).join(",");
  const count = React.useRef(0);
  React.useEffect(() => {
    count.current = 0;
    if (!visible.length) onDrawn?.();
  }, [key]);
  const one = React.useCallback(() => {
    count.current += 1;
    if (count.current === left.current) onDrawn?.();
  }, [onDrawn]);
  return (
    <div className={className ?? "relative size-full overflow-hidden"} style={{ borderRadius: radius, isolation: "isolate", ...style }}>
      {visible.map((item) => (
        <div key={item.id} className="absolute inset-0" style={{ opacity: item.opacity ?? 1, mixBlendMode: item.blend }}>
          <SingleEffect effect={item.effect} params={item.params} animate={animate} capture={capture} onDrawn={one} />
        </div>
      ))}
    </div>
  );
}

function Shader({ def, params, animate, capture, onDrawn }: { def: EffectDef; params: EffectParams; animate: boolean; capture: boolean; onDrawn: () => void }) {
  const Component = def.Component!;
  const props = shaderProps(def, params, animate);
  return (
    <>
      <Component {...props} style={{ width: "100%", height: "100%" }} webGlContextAttributes={capture ? { preserveDrawingBuffer: true } : undefined} />
      <Drawn onDrawn={onDrawn} image={typeof props.image === "string" ? props.image : undefined} />
    </>
  );
}
