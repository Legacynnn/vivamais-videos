import type { Layer } from "./model";

export type Placement = { x: number; y: number; w?: number; h?: number; rotate?: number; hidden?: boolean; scale?: number };

type Size = { width: number; height: number };
type Item = { layer: Layer; top: number; bottom: number; left: number; right: number };
type Band = { items: Item[]; top: number; bottom: number; left: number; right: number; touchTop: boolean; touchBottom: boolean; media: boolean };

const PHONE_W = 414;
const PHONE_H = 868;
const STORY_SAFE = { top: 250, bottom: 340 };
const EDGE = 2;
const DECOR = 140;
const MIN_GAP = 28;
const CHIP_H: Record<string, number> = { pill: 72, cta: 88, date: 100, person: 104, stat: 150, bubble: 96 };

function num(v: unknown): number | undefined {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number.parseFloat(v) : Number.NaN;
  return Number.isFinite(n) ? n : undefined;
}

function textHeight(layer: Extract<Layer, { type: "text" }>, frame: Size): number {
  const lead = layer.leading ?? Math.round(layer.size * (layer.font === "display" ? 1 : 1.35));
  const wrap = layer.w ?? num(layer.style?.width) ?? frame.width - layer.x;
  const nowrap = layer.style?.whiteSpace === "nowrap" || layer.style?.whiteSpace === "pre";
  const glyph = layer.size * (layer.upper ? 0.62 : layer.font === "display" ? 0.53 : 0.5) * (1 + (layer.tracking ?? 0));
  const text = layer.runs?.length ? layer.runs.map((r) => r.text).join("") : layer.text;
  const lines = text
    .split("\n")
    .reduce((n, line) => n + (nowrap ? 1 : Math.max(1, Math.ceil((line.length * glyph) / Math.max(40, wrap)))), 0);
  return lines * lead;
}

const measured = new WeakMap<Layer, number>();

export const autoSized = (layer: Layer) => layer.type === "text" || layer.type === "chip" || (layer.type === "group" && layer.h === undefined);

export function setMeasured(layer: Layer, height: number): boolean {
  const prev = measured.get(layer);
  if (prev !== undefined && Math.abs(prev - height) < 1) return false;
  measured.set(layer, height);
  return true;
}

export function layerHeight(layer: Layer, frame: Size): number {
  const known = autoSized(layer) ? measured.get(layer) : undefined;
  if (known !== undefined) return known * (layer.scale ?? 1);
  if (layer.h !== undefined) return layer.h * (layer.type === "group" || layer.type === "chip" || layer.type === "text" ? (layer.scale ?? 1) : 1);
  const k = layer.scale ?? 1;
  switch (layer.type) {
    case "text":
      return textHeight(layer, frame) * k;
    case "chip":
      return (CHIP_H[layer.variant] ?? 90) * k + (layer.variant === "bubble" ? Math.max(0, layer.title.split("\n").length - 1) * 34 : 0);
    case "phone":
      return PHONE_H * ((layer.w ?? PHONE_W) / PHONE_W);
    case "logo":
      return 44;
    case "svg":
      return layer.w ?? 60;
    case "group":
      return layer.children.length ? Math.max(...layer.children.map((c) => c.y + layerHeight(c, frame))) * k : 0;
    default:
      return num(layer.style?.height) ?? 100;
  }
}

function layerWidth(layer: Layer, frame: Size): number {
  if (layer.w !== undefined) return layer.w * (layer.type === "chip" || layer.type === "group" || layer.type === "text" ? (layer.scale ?? 1) : 1);
  if (layer.type === "phone") return PHONE_W;
  if (layer.type === "chip") return 320 * (layer.scale ?? 1);
  return Math.max(0, frame.width - layer.x - 80);
}

function legacy(layer: Layer, frame: Size, base: Size): Placement {
  if (layer.fill) return { x: 0, y: 0, w: frame.width, h: frame.height, rotate: layer.rotate, hidden: layer.hidden };
  const delta = frame.height - base.height;
  const dx = frame.width === base.width ? 0 : (frame.width - base.width) / 2;
  if (delta > 0) {
    const lift = Math.round(delta * 0.43);
    const top = layer.y <= 0;
    const bottom = layer.h !== undefined && layer.y + layer.h >= base.height - EDGE;
    const h = layer.h === undefined ? undefined : layer.h + (top ? lift : 0) + (bottom ? delta - lift : 0);
    return { x: layer.x + dx, y: top ? layer.y : layer.y + lift, w: layer.w, h, rotate: layer.rotate, hidden: layer.hidden };
  }
  const anchor = layer.anchor ?? "top";
  const touchesBottom = layer.h !== undefined && layer.y + layer.h >= base.height - EDGE;
  const touchesTop = layer.y <= 0;
  const shift = touchesBottom && !touchesTop ? delta : touchesTop ? 0 : anchor === "top" ? 0 : anchor === "bottom" ? delta : delta / 2;
  const h = touchesTop && touchesBottom && layer.h !== undefined ? layer.h + delta : layer.h;
  return { x: layer.x + dx, y: Math.round(layer.y + shift), w: layer.w, h, rotate: layer.rotate, hidden: layer.hidden };
}

function scaled(item: Item, s: number, ax: number, top: number, bandTop: number, width = Number.POSITIVE_INFINITY): Placement {
  const l = item.layer;
  const y = Math.round(top + (l.y - bandTop) * s);
  const x = Math.round(ax + (l.x - ax) * s);
  if (s === 1) return { x, y, w: l.w, h: l.h, rotate: l.rotate, hidden: l.hidden };
  if (l.adapt === "keep") return { x: Math.round(ax + (l.x - ax) * s + (item.right - item.left) * (s - 1) * (ax <= item.left ? 0 : ax >= item.right ? 1 : 0.5)), y, w: l.w, h: l.h, rotate: l.rotate, hidden: l.hidden };
  const full = (l.type === "rect" || l.type === "effect" || l.type === "image") && item.left <= EDGE && item.right >= width - EDGE;
  if (full) return { x: l.x, y, w: l.w, h: l.h === undefined ? undefined : Math.round(l.h * s), rotate: l.rotate, hidden: l.hidden };
  const css = l.type === "text" || l.type === "chip" || l.type === "group";
  if (css) return { x, y, w: l.w, h: l.h, rotate: l.rotate, hidden: l.hidden, scale: (l.scale ?? 1) * s };
  if (l.type === "phone") return { x, y, w: Math.round((l.w ?? PHONE_W) * s), h: l.h, rotate: l.rotate, hidden: l.hidden };
  return { x, y, w: l.w === undefined ? undefined : Math.round(l.w * s), h: l.h === undefined ? undefined : Math.round(l.h * s), rotate: l.rotate, hidden: l.hidden };
}

function bandsOf(items: Item[]): Band[] {
  const sorted = [...items].sort((a, b) => a.top - b.top);
  const bands: Band[] = [];
  for (const item of sorted) {
    const last = bands[bands.length - 1];
    if (last && item.top < last.bottom - 1) {
      last.items.push(item);
      last.bottom = Math.max(last.bottom, item.bottom);
      last.left = Math.min(last.left, item.left);
      last.right = Math.max(last.right, item.right);
    } else bands.push({ items: [item], top: item.top, bottom: item.bottom, left: item.left, right: item.right, touchTop: false, touchBottom: false, media: false });
  }
  return bands;
}

function hAnchor(band: Band, width: number): number {
  const nearLeft = band.left <= 160;
  const nearRight = band.right >= width - 160;
  if (nearLeft && !nearRight) return band.left;
  if (nearRight && !nearLeft) return band.right;
  return (band.left + band.right) / 2;
}

export function layoutFrame(layers: Layer[], frame: Size, base: Size): Map<string, Placement> {
  const out = new Map<string, Placement>();
  if (frame.width !== base.width || frame.height === base.height) {
    for (const l of layers) out.set(l.id, legacy(l, frame, base));
    return out;
  }
  const delta = frame.height - base.height;
  const story = frame.height / frame.width >= 1.7;
  const safe = story ? STORY_SAFE : { top: 0, bottom: 0 };
  const grow = delta > 0;

  const flow: Item[] = [];
  const loose: Item[] = [];
  const decor: Item[] = [];
  for (const l of layers) {
    if (l.fill) {
      out.set(l.id, legacy(l, frame, base));
      continue;
    }
    if (l.type === "screen") continue;
    if (l.adapt === "top" || l.adapt === "bottom") {
      out.set(l.id, { x: l.x, y: l.adapt === "top" ? l.y : l.y + delta, w: l.w, h: l.h, rotate: l.rotate, hidden: l.hidden });
      continue;
    }
    const top = l.y;
    const bottom = l.y + layerHeight(l, frame);
    const left = l.x;
    const right = l.x + layerWidth(l, frame);
    const item = { layer: l, top, bottom, left, right };
    const touchTop = top <= EDGE;
    const touchBottom = bottom >= base.height - EDGE;
    if (touchTop && touchBottom) {
      out.set(l.id, { x: l.x, y: l.y, w: l.w, h: l.h === undefined ? undefined : l.h + delta, rotate: l.rotate, hidden: l.hidden });
      continue;
    }
    const bleeds = top < -EDGE || bottom > base.height + EDGE || left < -EDGE || right > frame.width + EDGE;
    const glow = (l.type === "rect" || l.type === "svg") && (bleeds || (l.blur ?? 0) > 0 || /blur/.test(String(l.style?.filter ?? "")));
    const small = (l.type === "svg" || l.type === "rect") && right - left <= DECOR && bottom - top <= DECOR;
    if (glow && !small) decor.push(item);
    else if (l.hidden || small) loose.push(item);
    else flow.push(item);
  }

  const bands = bandsOf(flow);
  for (const b of bands) {
    b.touchTop = b.top <= EDGE;
    b.touchBottom = b.bottom >= base.height - EDGE;
    b.media = b.items.some((i) => i.layer.type !== "text" && i.layer.type !== "chip" && i.layer.type !== "logo" && i.bottom - i.top > 160);
  }
  const nearest = (c: number) =>
    bands.find((b) => c >= b.top && c <= b.bottom) ??
    [...bands].sort((a, b) => Math.min(Math.abs(c - a.top), Math.abs(c - a.bottom)) - Math.min(Math.abs(c - b.top), Math.abs(c - b.bottom)))[0];
  for (const item of loose) {
    const home = nearest((item.top + item.bottom) / 2);
    if (home) home.items.push(item);
    else out.set(item.layer.id, legacy(item.layer, frame, base));
  }
  if (bands.some((b) => b.touchTop && b.touchBottom)) {
    for (const b of bands) for (const i of b.items) out.set(i.layer.id, legacy(i.layer, frame, base));
    for (const i of decor) out.set(i.layer.id, legacy(i.layer, frame, base));
    return out;
  }

  const first = bands[0];
  const last = bands[bands.length - 1];
  const head = first?.touchTop ? first : undefined;
  const wide = (b: Band) => b.items.some((i) => i.bottom >= base.height - EDGE && i.right - i.left >= frame.width * 0.8);
  const tail = last?.touchBottom && (!story || wide(last)) ? last : undefined;

  const start = head ? head.top : Math.max((first ? first.top : 0) * (grow ? 1 : 0.8), safe.top + 24);
  const end = tail ? frame.height + (tail.bottom - base.height) : frame.height - Math.max((base.height - (last ? last.bottom : base.height)) * (grow ? 1 : 0.8), safe.bottom + 24);
  const gaps = bands.slice(1).map((b, i) => b.top - bands[i].bottom);
  const heights = bands.map((b) => b.bottom - b.top);
  const scales = bands.map(() => 1);
  const panels = tail && grow ? tail.items.filter((i) => (i.layer.type === "rect" || i.layer.type === "effect" || i.layer.type === "image") && i.bottom >= base.height - EDGE && i.right - i.left >= frame.width * 0.8) : [];
  const stretch = panels.length ? Math.max(0, (end - start - (heights.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0))) * 0.5) : 0;
  const room = end - start - stretch;
  const used = () => heights.reduce((s, h, i) => s + h * scales[i], 0) + gaps.reduce((s, g) => s + g, 0);

  let lead = 0;
  if (room >= used()) {
    let extra = room - used();
    const total = gaps.reduce((s, g) => s + g, 0);
    const ends = (head ? 0 : 1) + (tail ? 0 : 1);
    const spread = ends ? Math.min(extra * 0.6, total * 0.8) : extra;
    if (total > 0) for (let i = 0; i < gaps.length; i++) gaps[i] += (spread * gaps[i]) / total;
    extra -= total > 0 ? spread : 0;
    const above = Math.max(0, first ? first.top : 0);
    const below = Math.max(0, base.height - (last ? last.bottom : base.height));
    if (!head) lead = tail ? extra : extra * (above + below > 0 ? above / (above + below) : 0.43);
  } else {
    let need = used() - room;
    for (let i = 0; i < gaps.length && need > 0; i++) {
      const cut = Math.min(need, Math.max(0, gaps[i] - Math.max(MIN_GAP, gaps[i] * 0.45)));
      gaps[i] -= cut;
      need -= cut;
    }
    for (const pass of [{ media: true, min: 0.55 }, { media: false, min: 0.85 }]) {
      if (need <= 0) break;
      const pick = bands.map((b, i) => (b.media === pass.media && heights[i] > 120 ? i : -1)).filter((i) => i >= 0);
      const pool = pick.reduce((s, i) => s + heights[i] * scales[i], 0);
      if (!pool) continue;
      const s = Math.max(pass.min, 1 - need / pool);
      for (const i of pick) {
        need -= heights[i] * scales[i] * (1 - s);
        scales[i] *= s;
      }
    }
    for (let i = 0; i < gaps.length && need > 0; i++) {
      const cut = Math.min(need, Math.max(0, gaps[i] - 12));
      gaps[i] -= cut;
      need -= cut;
    }
    if (need > 0 && !head) lead = -Math.min(need, Math.max(0, start - 24));
  }

  const moved = new Map<Band, number>();
  let cursor = start + lead;
  bands.forEach((b, i) => {
    const s = scales[i];
    const ax = hAnchor(b, frame.width);
    moved.set(b, cursor - b.top);
    for (const item of b.items) {
      const p = scaled(item, s, ax, cursor, b.top, frame.width);
      out.set(item.layer.id, panels.includes(item) && p.h !== undefined ? { ...p, h: p.h + stretch } : p);
    }
    cursor += heights[i] * s + (gaps[i] ?? 0);
  });

  for (const item of decor) {
    const l = item.layer;
    if (item.bottom >= base.height - EDGE && item.top > EDGE) out.set(l.id, { x: l.x, y: l.y + delta, w: l.w, h: l.h, rotate: l.rotate, hidden: l.hidden });
    else if (item.top <= EDGE) out.set(l.id, { x: l.x, y: l.y, w: l.w, h: l.h, rotate: l.rotate, hidden: l.hidden });
    else {
      const home = nearest((item.top + item.bottom) / 2);
      out.set(l.id, { x: l.x, y: Math.round(l.y + (home ? (moved.get(home) ?? 0) : delta / 2)), w: l.w, h: l.h, rotate: l.rotate, hidden: l.hidden });
    }
  }
  return out;
}

const cache = new WeakMap<Layer[], Map<string, Map<string, Placement>>>();

export function frameLayout(layers: Layer[], frame: Size, base: Size): Map<string, Placement> {
  const key = `${frame.width}x${frame.height}/${base.width}x${base.height}/${layers.map((l) => (autoSized(l) ? Math.round(measured.get(l) ?? -1) : "")).join(",")}`;
  let byKey = cache.get(layers);
  if (!byKey) cache.set(layers, (byKey = new Map()));
  let hit = byKey.get(key);
  if (!hit) byKey.set(key, (hit = layoutFrame(layers, frame, base)));
  return hit;
}

export function legacyPlace(layer: Layer, frame: Size, base: Size): Placement {
  return legacy(layer, frame, base);
}
