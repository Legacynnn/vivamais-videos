import type { Frame, Layer } from "./model";

export type Arrange = "forward" | "backward" | "front" | "back";

export function arrangeLayers(layers: Layer[], ids: string[], op: Arrange, floorId?: string): Layer[] {
  const present = new Set(layers.map((l) => l.id));
  const attached = new Map<string, Layer[]>();
  for (const l of layers) if (l.type === "screen" && present.has(l.photo)) attached.set(l.photo, [...(attached.get(l.photo) ?? []), l]);
  const units = layers.filter((l) => !(l.type === "screen" && present.has(l.photo))).map((l) => [l, ...(attached.get(l.id) ?? [])]);
  const picked = (u: Layer[]) => ids.includes(u[0].id);
  const floorOf = (list: Layer[][]) => {
    if (!floorId || ids.includes(floorId)) return 0;
    const i = list.findIndex((u) => u[0].id === floorId);
    return i < 0 ? 0 : i + 1;
  };
  let next = [...units];
  if (op === "forward") {
    for (let i = next.length - 2; i >= 0; i--) if (picked(next[i]) && !picked(next[i + 1])) [next[i], next[i + 1]] = [next[i + 1], next[i]];
  } else if (op === "backward") {
    const floor = floorOf(next);
    for (let i = 1; i < next.length; i++) if (picked(next[i]) && !picked(next[i - 1]) && i - 1 >= floor) [next[i], next[i - 1]] = [next[i - 1], next[i]];
  } else {
    const chosen = next.filter(picked);
    const rest = next.filter((u) => !picked(u));
    if (op === "front") next = [...rest, ...chosen];
    else {
      const floor = floorOf(rest);
      next = [...rest.slice(0, floor), ...chosen, ...rest.slice(floor)];
    }
  }
  const flat = next.flat();
  return flat.every((l, i) => l === layers[i]) ? layers : flat;
}

export function selectableLayers(frame: Frame): Layer[] {
  return frame.layers.filter((l) => !l.locked && !l.hidden && !l.fill && l.type !== "screen");
}

export function cycleLayer(frame: Frame, current: string | undefined, dir: 1 | -1): string | undefined {
  const order = [...frame.layers].reverse().filter((l) => l.type !== "screen" && !l.hidden);
  if (!order.length) return;
  const i = order.findIndex((l) => l.id === current);
  if (i < 0) return order[dir > 0 ? 0 : order.length - 1].id;
  return order[(i + dir + order.length) % order.length].id;
}

export type Area = { x: number; y: number; w: number; h: number };

export function visibleArea(frameId: string): Area | undefined {
  const view = document.querySelector<HTMLElement>(`[data-frame-host="${CSS.escape(frameId)}"] [data-frame-view]`);
  const canvas = document.querySelector<HTMLElement>('[data-slot="studio-canvas"]');
  if (!view || !canvas) return;
  const c = canvas.getBoundingClientRect();
  let left = c.left;
  let right = c.right;
  for (const panel of document.querySelectorAll<HTMLElement>("[data-workspace-overlay] [data-panel-id]")) {
    const r = panel.getBoundingClientRect();
    if (!r.width) continue;
    const mid = (r.left + r.right) / 2;
    if (mid < c.left + c.width * 0.35) left = Math.max(left, r.right);
    else if (mid > c.right - c.width * 0.35) right = Math.min(right, r.left);
  }
  const f = view.getBoundingClientRect();
  const k = f.width / view.offsetWidth || 1;
  const x0 = Math.max(left, f.left);
  const x1 = Math.min(right, f.right);
  const y0 = Math.max(c.top, f.top);
  const y1 = Math.min(c.bottom, f.bottom);
  if (x1 - x0 < 8 || y1 - y0 < 8) return { x: 0, y: 0, w: view.offsetWidth, h: view.offsetHeight };
  return { x: (x0 - f.left) / k, y: (y0 - f.top) / k, w: (x1 - x0) / k, h: (y1 - y0) / k };
}

export function framePoint(frameId: string, clientX: number, clientY: number): { x: number; y: number } | undefined {
  const view = document.querySelector<HTMLElement>(`[data-frame-host="${CSS.escape(frameId)}"] [data-frame-view]`);
  if (!view) return;
  const f = view.getBoundingClientRect();
  const k = f.width / view.offsetWidth || 1;
  return {
    x: Math.round(Math.min(view.offsetWidth, Math.max(0, (clientX - f.left) / k))),
    y: Math.round(Math.min(view.offsetHeight, Math.max(0, (clientY - f.top) / k))),
  };
}

export function roughSize(layer: Layer): { w: number; h: number } {
  const w = layer.w ?? (layer.type === "phone" ? 414 : layer.type === "logo" ? (layer.h ?? 40) * 4 : 400);
  const h =
    layer.h ??
    (layer.type === "phone" ? ((layer.w ?? 414) / 414) * 868 : layer.type === "text" ? Math.round(layer.size * 1.25) : layer.type === "chip" ? 72 : w);
  return { w, h };
}

export function boundsOf(layers: Layer[]): Area | undefined {
  if (!layers.length) return;
  const boxes = layers.map((l) => ({ x: l.x, y: l.y, ...roughSize(l) }));
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
}

export function shiftLayers(layers: Layer[], dx: number, dy: number): Layer[] {
  if (!dx && !dy) return layers;
  return layers.map((l) => (l.fill || l.type === "screen" ? l : ({ ...l, x: Math.round(l.x + dx), y: Math.round(l.y + dy) } as Layer)));
}

export function inside(area: Area, x: number, y: number): boolean {
  return x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h;
}
