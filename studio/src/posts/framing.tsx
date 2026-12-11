import * as React from "react";
import { ArrowCounterClockwise, MagnifyingGlassPlus } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";
import { NumberField } from "./fields";
import { IconButton } from "./props";
import { assetUrl, isDesktopScreen, screenUrl } from "./library";
import type { ImageLayer } from "./model";

const KEYWORD: Record<string, number> = { left: 0, top: 0, center: 50, right: 100, bottom: 100 };

export function parsePosition(position: string | undefined): [number, number] {
  const parts = (position ?? "").trim().split(/\s+/).filter(Boolean);
  const read = (t: string | undefined) => (t === undefined ? 50 : t in KEYWORD ? KEYWORD[t] : Number.parseFloat(t));
  let x = read(parts[0]);
  let y = read(parts[1] ?? (parts[0] === "top" || parts[0] === "bottom" ? undefined : "center"));
  if (parts[0] === "top" || parts[0] === "bottom" || parts[1] === "left" || parts[1] === "right") [x, y] = [read(parts[1]), read(parts[0])];
  return [Number.isFinite(x) ? x : 50, Number.isFinite(y) ? y : 50];
}

const pct = (v: number) => `${Number((Math.round(v * 10) / 10).toFixed(1))}%`;

export const formatPosition = (x: number, y: number) => `${pct(x)} ${pct(y)}`;

export function imageSrc(layer: ImageLayer): string {
  return (layer.screen && isDesktopScreen(layer.screen) ? screenUrl(layer.screen) : undefined) ?? assetUrl(layer.src);
}

export function cropWindow(natural: { w: number; h: number }, box: { w: number; h: number }, position: [number, number], zoom = 1) {
  const cover = Math.max(box.w / natural.w, box.h / natural.h) * zoom;
  const fw = Math.min(1, box.w / (natural.w * cover));
  const fh = Math.min(1, box.h / (natural.h * cover));
  return { x: (position[0] / 100) * (1 - fw), y: (position[1] / 100) * (1 - fh), w: fw, h: fh };
}

function useNatural(src: string) {
  const [size, setSize] = React.useState<{ src: string; w: number; h: number } | null>(null);
  React.useEffect(() => {
    let live = true;
    const img = new Image();
    img.onload = () => live && setSize({ src, w: img.naturalWidth, h: img.naturalHeight });
    img.src = src;
    return () => {
      live = false;
    };
  }, [src]);
  return size?.src === src ? size : null;
}

export function FramingControl({ layer, box, onChange }: { layer: ImageLayer; box: { w: number; h: number }; onChange: (patch: Partial<ImageLayer>) => void }) {
  const src = imageSrc(layer);
  const natural = useNatural(src);
  const zoom = layer.zoom ?? 1;
  const position = parsePosition(layer.position);
  const drag = React.useRef<{ dx: number; dy: number } | null>(null);
  const area = React.useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = React.useState(false);

  const crop = natural && box.w > 0 && box.h > 0 ? cropWindow(natural, box, position, zoom) : null;
  const aspect = natural ? natural.w / natural.h : 4 / 3;
  const maxH = 168;
  const fullW = 256;
  const previewW = Math.min(fullW, maxH * aspect);
  const previewH = previewW / aspect;

  function moveTo(clientX: number, clientY: number) {
    const r = area.current?.getBoundingClientRect();
    const d = drag.current;
    if (!r || !crop || !d) return;
    const left = (clientX - r.left) / r.width - d.dx;
    const top = (clientY - r.top) / r.height - d.dy;
    const x = crop.w < 0.999 ? Math.min(100, Math.max(0, (left / (1 - crop.w)) * 100)) : position[0];
    const y = crop.h < 0.999 ? Math.min(100, Math.max(0, (top / (1 - crop.h)) * 100)) : position[1];
    const next = formatPosition(x, y);
    if (next !== (layer.position ?? "50% 50%")) onChange({ position: next === "50% 50%" ? undefined : next });
  }

  const locked = !!crop && crop.w >= 0.999 && crop.h >= 0.999;
  const changed = layer.position !== undefined || layer.zoom !== undefined;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex justify-center rounded-lg bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] p-1.5">
        <div
          ref={area}
          role="slider"
          aria-label="Enquadramento"
          aria-valuetext={layer.position ?? "50% 50%"}
          tabIndex={0}
          className={cn("relative overflow-hidden rounded-[5px] outline-none select-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]", crop && !locked ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default")}
          style={{ width: previewW, height: previewH }}
          onPointerDown={(e) => {
            if (e.button !== 0 || !crop || locked) return;
            const r = e.currentTarget.getBoundingClientRect();
            const u = (e.clientX - r.left) / r.width;
            const v = (e.clientY - r.top) / r.height;
            const inside = u >= crop.x && u <= crop.x + crop.w && v >= crop.y && v <= crop.y + crop.h;
            drag.current = inside ? { dx: u - crop.x, dy: v - crop.y } : { dx: crop.w / 2, dy: crop.h / 2 };
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            if (!inside) moveTo(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => drag.current && moveTo(e.clientX, e.clientY)}
          onPointerUp={() => {
            drag.current = null;
            setDragging(false);
          }}
          onLostPointerCapture={() => {
            drag.current = null;
            setDragging(false);
          }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 1;
            const dir = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
            if (!dir) return;
            e.preventDefault();
            e.stopPropagation();
            const x = Math.min(100, Math.max(0, position[0] + dir[0]));
            const y = Math.min(100, Math.max(0, position[1] + dir[1]));
            onChange({ position: x === 50 && y === 50 ? undefined : formatPosition(x, y) });
          }}
        >
          {natural ? <img src={src} alt="" draggable={false} className="pointer-events-none block size-full" /> : <div className="size-full animate-pulse bg-[color:color-mix(in_oklab,var(--foreground)_8%,transparent)]" />}
          {crop ? (
            <div
              className="pointer-events-none absolute rounded-[3px] shadow-[0_0_0_1.5px_rgb(255_255_255),0_0_0_9999px_rgb(8_7_12/0.58)]"
              style={{ left: `${crop.x * 100}%`, top: `${crop.y * 100}%`, width: `${crop.w * 100}%`, height: `${crop.h * 100}%` }}
            >
              {[1, 2].map((i) => (
                <React.Fragment key={i}>
                  <span className="absolute inset-y-0 w-px bg-white/30" style={{ left: `${(i * 100) / 3}%` }} />
                  <span className="absolute inset-x-0 h-px bg-white/30" style={{ top: `${(i * 100) / 3}%` }} />
                </React.Fragment>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="flex-1">
          <NumberField name="Zoom" label={<MagnifyingGlassPlus />} min={100} max={400} step={5} unit="%" value={Math.round(zoom * 100)} onValueChange={(v) => onChange({ zoom: v <= 100 ? undefined : v / 100 })} />
        </div>
        <IconButton label="Voltar ao centro, sem zoom" onClick={() => changed && onChange({ position: undefined, zoom: undefined })}>
          <ArrowCounterClockwise />
        </IconButton>
      </div>
      <p className="text-[11px] leading-4 opacity-50">{locked ? "A imagem inteira já aparece. Aumente o zoom pra escolher um recorte." : "Arraste o quadro pra escolher o que aparece."}</p>
    </div>
  );
}
