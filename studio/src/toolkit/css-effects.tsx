import * as React from "react";
import { logos } from "@/brand";
import { cssColor } from "@/posts/tokens";
import { EFFECT_BY_ID, type EffectParams } from "./effects";
import { effectValue } from "./effect-view";
import { GRAIN_URL } from "./grain";
import { loadImage } from "./ready";

export function CssEffect({ effect, params, radius, onDrawn }: { effect: string; params: EffectParams; radius?: string | number; onDrawn: () => void }) {
  const def = EFFECT_BY_ID[effect];
  const v = (k: string) => effectValue(def, params, k);
  const num = (k: string, d = 0) => Number(v(k) ?? d);
  const col = (k: string) => cssColor(String(v(k) ?? "#000"));
  const box: React.CSSProperties = { position: "absolute", inset: 0, borderRadius: radius, overflow: "hidden" };
  React.useEffect(() => {
    if (effect !== "logoPattern") onDrawn();
  }, [effect, onDrawn]);
  switch (effect) {
    case "solid":
      return <div style={{ ...box, background: col("color") }} />;
    case "glow": {
      const size = num("size", 70);
      const soft = num("softness", 70);
      return <div style={{ ...box, background: `radial-gradient(${size}% ${size}% at ${num("x", 50)}% ${num("y", 50)}%, ${col("color")} 0%, transparent ${Math.max(1, 100 - soft * 0.6)}%)` }} />;
    }
    case "grain":
      return <div style={{ ...box, backgroundImage: GRAIN_URL, backgroundSize: `${num("scale", 240)}px`, opacity: num("amount", 0.35) }} />;
    case "vignette":
      return <div style={{ ...box, background: `radial-gradient(ellipse at center, transparent ${num("size", 45)}%, ${col("color")} 100%)`, opacity: num("amount", 0.75) }} />;
    case "lines": {
      const w = num("width", 2);
      const gap = num("gap", 28);
      return <div style={{ ...box, background: `repeating-linear-gradient(${num("angle", 135)}deg, ${col("color")} 0 ${w}px, transparent ${w}px ${w + gap}px)` }} />;
    }
    case "logoPattern":
      return (
        <div style={box}>
          <LogoPattern
            src={logos[String(v("variant") ?? "symbolWhite") as keyof typeof logos] ?? logos.symbolWhite}
            size={num("size", 72)}
            gap={num("gap", 110)}
            rotation={num("rotation", 0)}
            stagger={!!v("stagger")}
            onDrawn={onDrawn}
          />
        </div>
      );
    default:
      return null;
  }
}

function LogoPattern({ src, size, gap, rotation, stagger, onDrawn }: { src: string; size: number; gap: number; rotation: number; stagger: boolean; onDrawn: () => void }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [box, setBox] = React.useState<{ w: number; h: number } | null>(null);
  React.useLayoutEffect(() => {
    const el = canvas.current?.parentElement;
    if (!el) return;
    const read = () => setBox((b) => (b && b.w === el.offsetWidth && b.h === el.offsetHeight ? b : { w: el.offsetWidth, h: el.offsetHeight }));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  React.useEffect(() => {
    const el = canvas.current;
    if (!el || !box || box.w < 2) return;
    let live = true;
    loadImage(src).then((img) => {
      if (!live || !img) return onDrawn();
      const dpr = 2;
      el.width = Math.round(box.w * dpr);
      el.height = Math.round(box.h * dpr);
      const ctx = el.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, box.w, box.h);
      const ratio = (img.naturalWidth || 1) / (img.naturalHeight || 1);
      const w = ratio >= 1 ? size : size * ratio;
      const h = ratio >= 1 ? size / ratio : size;
      const cell = Math.max(8, size + gap);
      const reach = Math.hypot(box.w, box.h);
      ctx.translate(box.w / 2, box.h / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      const count = Math.ceil(reach / cell) + 1;
      for (let r = -count; r <= count; r++) {
        const shift = stagger && r % 2 ? cell / 2 : 0;
        for (let q = -count; q <= count; q++) ctx.drawImage(img, q * cell + shift - w / 2, r * cell - h / 2, w, h);
      }
      onDrawn();
    });
    return () => {
      live = false;
    };
  }, [src, size, gap, rotation, stagger, box?.w, box?.h]);
  return <canvas ref={canvas} className="block size-full" />;
}
