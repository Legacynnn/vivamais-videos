import * as React from "react";
import type { ImageLayer } from "./model";
import { imageZoom } from "./render";

export type Framing = { position?: string; zoom?: number };

export const MAX_ZOOM = 4;

export function canReframe(layer: { type: string; fit?: string } | undefined): layer is ImageLayer {
  return !!layer && layer.type === "image" && (layer.fit ?? "cover") === "cover";
}

export function readPosition(position: string | undefined): [number, number] {
  const parts = (position ?? "50% 50%").trim().split(/\s+/);
  const word: Record<string, number> = { left: 0, top: 0, center: 0.5, right: 1, bottom: 1 };
  const read = (v: string | undefined) => (v === undefined ? 0.5 : v.endsWith("%") ? Number.parseFloat(v) / 100 : (word[v] ?? 0.5));
  if (parts.length === 1 && (parts[0] === "top" || parts[0] === "bottom")) return [0.5, read(parts[0])];
  return [read(parts[0]), read(parts[1] ?? "center")];
}

const pct = (n: number) => `${Math.round(Math.min(1, Math.max(0, n)) * 1000) / 10}%`;

export function writeFraming(px: number, py: number, zoom: number): Framing {
  const z = Math.round(Math.min(MAX_ZOOM, Math.max(1, zoom)) * 1000) / 1000;
  return { position: `${pct(px)} ${pct(py)}`, zoom: z === 1 ? undefined : z };
}

function elementTransform(el: HTMLElement): DOMMatrix {
  const cs = getComputedStyle(el);
  const [ox, oy] = cs.transformOrigin.split(" ").map((v) => Number.parseFloat(v) || 0);
  let m = new DOMMatrix().translate(ox, oy);
  if (cs.translate && cs.translate !== "none") {
    const [tx, ty] = cs.translate.split(" ").map((v) => Number.parseFloat(v) || 0);
    m = m.translate(tx, ty ?? 0);
  }
  if (cs.rotate && cs.rotate !== "none") {
    const parts = cs.rotate.trim().split(/\s+/);
    const angle = parts[parts.length - 1];
    if (parts.length > 1 && parts[0] !== "z") throw new Error("3d");
    const deg = angle.endsWith("rad") ? (Number.parseFloat(angle) * 180) / Math.PI : angle.endsWith("turn") ? Number.parseFloat(angle) * 360 : Number.parseFloat(angle);
    m = m.rotate(deg);
  }
  if (cs.scale && cs.scale !== "none") {
    const [sx, sy] = cs.scale.split(" ").map((v) => (v.endsWith("%") ? Number.parseFloat(v) / 100 : Number.parseFloat(v)));
    m = m.scale(sx, sy ?? sx);
  }
  if (cs.transform && cs.transform !== "none") m = m.multiply(new DOMMatrix(cs.transform));
  return m.translate(-ox, -oy);
}

export function boxMatrix(el: HTMLElement, root: HTMLElement): DOMMatrix | null {
  let m = new DOMMatrix();
  let node: HTMLElement | null = el;
  try {
    while (node && node !== root) {
      const parent = node.offsetParent as HTMLElement | null;
      if (!parent || !(parent === root || root.contains(parent))) return null;
      for (let up: HTMLElement | null = node.parentElement; up && up !== parent; up = up.parentElement) {
        const cs = getComputedStyle(up);
        if ((cs.transform && cs.transform !== "none") || (cs.rotate && cs.rotate !== "none") || (cs.scale && cs.scale !== "none")) return null;
      }
      m = new DOMMatrix().translate(node.offsetLeft, node.offsetTop).multiply(elementTransform(node)).multiply(m);
      node = parent;
    }
  } catch {
    return null;
  }
  return node === root ? m : null;
}

export function matrixMatchesDom(m: DOMMatrix, el: HTMLElement, root: HTMLElement): boolean {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const pts = [new DOMPoint(0, 0), new DOMPoint(w, 0), new DOMPoint(w, h), new DOMPoint(0, h)].map((p) => m.transformPoint(p));
  const r = el.getBoundingClientRect();
  const f = root.getBoundingClientRect();
  const k = f.width / root.offsetWidth || 1;
  const box = { x: (r.left - f.left) / k, y: (r.top - f.top) / k, w: r.width / k, h: r.height / k };
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const tol = 2;
  return (
    Math.abs(Math.min(...xs) - box.x) < tol &&
    Math.abs(Math.min(...ys) - box.y) < tol &&
    Math.abs(Math.max(...xs) - Math.min(...xs) - box.w) < tol &&
    Math.abs(Math.max(...ys) - Math.min(...ys) - box.h) < tol
  );
}

export type ReframeSetup = { matrix: DOMMatrix; w: number; h: number; iw: number; ih: number; src: string };

export function measureReframe(host: HTMLElement, layerId: string): ReframeSetup | string {
  const root = host.querySelector<HTMLElement>("[data-frame-view]");
  const el = root?.querySelector<HTMLElement>(`[data-layer="${layerId}"]`) ?? root?.querySelector<HTMLElement>(`[data-child="${layerId}"]`);
  if (!root || !el) return "A foto não está visível neste formato.";
  const img = el.querySelector("img");
  if (!img || !img.naturalWidth) return "A foto ainda não carregou. Tente de novo em instantes.";
  const matrix = boxMatrix(el, root);
  if (!matrix || Math.abs(matrix.a * matrix.d - matrix.b * matrix.c) < 1e-6 || !matrixMatchesDom(matrix, el, root))
    return "Não dá para reenquadrar esta foto direto na peça (grupo com transformação). Use o campo Posição no painel.";
  return { matrix, w: el.offsetWidth, h: el.offsetHeight, iw: img.naturalWidth, ih: img.naturalHeight, src: img.currentSrc || img.src };
}

function geometry(setup: ReframeSetup, layer: ImageLayer) {
  const s = Math.max(setup.w / setup.iw, setup.h / setup.ih);
  const z = imageZoom(layer);
  const dw = setup.iw * s * z;
  const dh = setup.ih * s * z;
  const [px, py] = readPosition(layer.position);
  return { dw, dh, z, s, px, py, left: px * (setup.w - dw), top: py * (setup.h - dh) };
}

export function Reframe({
  setup,
  layer,
  canvasZoom,
  onChange,
  onDone,
  onCancel,
}: {
  setup: ReframeSetup;
  layer: ImageLayer;
  canvasZoom: number;
  onChange: (framing: Framing) => void;
  onDone: () => void;
  onCancel: () => void;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const live = React.useRef({ layer, canvasZoom, onChange, onDone, onCancel });
  live.current = { layer, canvasZoom, onChange, onDone, onCancel };
  const inverse = React.useMemo(() => setup.matrix.inverse(), [setup.matrix]);

  const toLocal = React.useCallback(
    (dx: number, dy: number) => {
      const a = inverse.transformPoint(new DOMPoint(0, 0));
      const b = inverse.transformPoint(new DOMPoint(dx, dy));
      return [b.x - a.x, b.y - a.y] as const;
    },
    [inverse],
  );

  const emit = React.useCallback(
    (left: number, top: number, dw: number, dh: number, z: number) => {
      const { layer } = live.current;
      const [px0, py0] = readPosition(layer.position);
      const spanX = setup.w - dw;
      const spanY = setup.h - dh;
      const px = Math.abs(spanX) < 0.5 ? px0 : Math.min(1, Math.max(0, left / spanX));
      const py = Math.abs(spanY) < 0.5 ? py0 : Math.min(1, Math.max(0, top / spanY));
      live.current.onChange(writeFraming(px, py, z));
    },
    [setup.w, setup.h],
  );

  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        live.current.onCancel();
      } else if (event.key === "Enter") {
        event.preventDefault();
        event.stopImmediatePropagation();
        live.current.onDone();
      } else if (!["Shift", "Meta", "Control", "Alt", " "].includes(event.key) && event.code !== "Space") {
        event.stopImmediatePropagation();
      }
    }
    function onDown(event: PointerEvent) {
      if (root.current?.contains(event.target as Node)) return;
      if ((event.target as HTMLElement).closest?.("[data-panel-id]")) return;
      live.current.onDone();
    }
    function onWheel(event: WheelEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest?.('[data-slot="studio-canvas"]') || target.closest("[data-panel-id]")) return;
      event.preventDefault();
      event.stopPropagation();
      const { layer, canvasZoom } = live.current;
      const g = geometry(setup, layer);
      const k = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0025));
      const z = Math.min(MAX_ZOOM, Math.max(1, g.z * k));
      if (z === g.z) return;
      const host = root.current?.parentElement;
      const r = host?.getBoundingClientRect();
      const anchor = r ? inverse.transformPoint(new DOMPoint((event.clientX - r.left) / canvasZoom, (event.clientY - r.top) / canvasZoom)) : new DOMPoint(setup.w / 2, setup.h / 2);
      const mx = Math.min(setup.w, Math.max(0, anchor.x));
      const my = Math.min(setup.h, Math.max(0, anchor.y));
      const u = (mx - g.left) / g.dw;
      const v = (my - g.top) / g.dh;
      const dw = g.dw * (z / g.z);
      const dh = g.dh * (z / g.z);
      emit(mx - u * dw, my - v * dh, dw, dh, z);
    }
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("wheel", onWheel, { capture: true, passive: false });
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("wheel", onWheel, { capture: true });
    };
  }, [setup, inverse, emit]);

  const g = geometry(setup, layer);
  const hole = `M0 0H${g.dw}V${g.dh}H0Z M${-g.left} ${-g.top}h${setup.w}v${setup.h}h${-setup.w}Z`;
  const line = 1.5 / canvasZoom;
  const corners = [
    [g.left, g.top],
    [g.left + g.dw, g.top],
    [g.left + g.dw, g.top + g.dh],
    [g.left, g.top + g.dh],
    [0, 0],
    [setup.w, setup.h],
  ].map(([x, y]) => setup.matrix.transformPoint(new DOMPoint(x, y)));
  const below = Math.max(...corners.map((p) => p.y));
  const mid = setup.matrix.transformPoint(new DOMPoint(setup.w / 2, setup.h / 2)).x;

  return (
    <>
    <div
      ref={root}
      data-reframe=""
      className="absolute top-0 left-0"
      style={{ width: setup.w, height: setup.h, transform: setup.matrix.toString(), transformOrigin: "0 0", zIndex: 5 }}
    >
      <div
        className="absolute touch-none"
        style={{ left: g.left, top: g.top, width: g.dw, height: g.dh, cursor: dragging ? "grabbing" : "grab" }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.stopPropagation();
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, left: g.left, top: g.top };
          setDragging(true);
        }}
        onPointerMove={(event) => {
          const d = drag.current;
          if (!d) return;
          const [dx, dy] = toLocal((event.clientX - d.x) / canvasZoom, (event.clientY - d.y) / canvasZoom);
          const cur = geometry(setup, live.current.layer);
          emit(d.left + (event.shiftKey && Math.abs(dy) > Math.abs(dx) ? 0 : dx), d.top + (event.shiftKey && Math.abs(dx) >= Math.abs(dy) ? 0 : dy), cur.dw, cur.dh, cur.z);
        }}
        onPointerUp={() => {
          drag.current = null;
          setDragging(false);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
          setDragging(false);
        }}
        onDoubleClick={(event) => {
          event.stopPropagation();
          onDone();
        }}
      >
        <img
          src={setup.src}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 block size-full max-w-none"
          style={{ opacity: 0.38, clipPath: `path(evenodd, "${hole}")` }}
        />
        <div className="pointer-events-none absolute inset-0" style={{ outline: `${line}px dashed rgb(255 255 255 / 0.7)` }} />
      </div>
      <div className="pointer-events-none absolute inset-0" style={{ outline: `${line * 1.4}px solid #9D6BF2` }} />
    </div>
    <div
      className="pointer-events-none absolute rounded-md font-mono whitespace-nowrap text-white"
      style={{ left: mid, top: below + 12 / canvasZoom, translate: "-50% 0", fontSize: 11 / canvasZoom, padding: `${4 / canvasZoom}px ${8 / canvasZoom}px`, background: "rgb(20 16 30 / 0.88)", zIndex: 6 }}
    >
      Arraste para enquadrar · role para zoom {Math.round(g.z * 100)}% · ↵ pronto · Esc desfaz
    </div>
    </>
  );
}
