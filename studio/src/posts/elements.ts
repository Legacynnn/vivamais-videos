import * as React from "react";
import { cssColor } from "./tokens";
import { slugify, uid, walk, type Frame, type Layer } from "./model";
import type { Placement } from "./render";

export type Preview = "dark" | "light";

export type SavedElement = {
  id: string;
  name: string;
  group?: string;
  base: { width: number; height: number };
  size: { w: number; h: number };
  preview: Preview;
  layers: Layer[];
  createdAt: string;
};

let cache: SavedElement[] | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: SavedElement[]) {
  cache = next;
  for (const fn of listeners) fn();
}

export function refreshElements(): Promise<void> {
  loading ??= fetch("/api/elements")
    .then((r) => (r.ok ? r.json() : []))
    .then((list: SavedElement[]) => emit(Array.isArray(list) ? list : []))
    .catch(() => emit(cache ?? []))
    .finally(() => {
      loading = null;
    });
  return loading;
}

export async function putElement(element: SavedElement): Promise<SavedElement> {
  const res = await fetch(`/api/elements/${element.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(element) });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? res.statusText);
  const list = cache ?? [];
  emit(list.some((e) => e.id === body.id) ? list.map((e) => (e.id === body.id ? body : e)) : [body, ...list]);
  return body;
}

export async function deleteElement(id: string): Promise<void> {
  const res = await fetch(`/api/elements/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? res.statusText);
  emit((cache ?? []).filter((e) => e.id !== id));
}

export function useElements(): SavedElement[] | null {
  const list = React.useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => cache,
  );
  React.useEffect(() => {
    void refreshElements();
  }, []);
  return list;
}

export function elementId(name: string): string {
  return `${slugify(name).slice(0, 40) || "elemento"}-${uid("").slice(0, 4)}`;
}

export function previewFor(background: string): Preview {
  const css = cssColor(background) ?? "";
  const hex = /#([0-9a-f]{6}|[0-9a-f]{3})\b/i.exec(css)?.[1];
  const rgb = /rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(css);
  const channels = hex
    ? (hex.length === 3 ? [...hex].map((c) => c + c) : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)]).map((c) => Number.parseInt(c, 16))
    : rgb
      ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]
      : undefined;
  if (!channels) return "dark";
  const [r, g, b] = channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150 ? "light" : "dark";
}

export function elementFromSelection(
  frame: Frame,
  ids: string[],
  placeOf: (layer: Layer) => Placement,
  measure: (id: string) => { w: number; h: number } | undefined,
  base: { width: number; height: number },
): Omit<SavedElement, "id" | "name" | "createdAt" | "preview"> | undefined {
  const picked = frame.layers.filter((l) => (ids.includes(l.id) && l.type !== "screen") || (l.type === "screen" && ids.includes(l.photo)));
  const main = picked.filter((l) => l.type !== "screen");
  if (!main.length) return;
  const boxes = main.map((l) => {
    const p = placeOf(l);
    const m = measure(l.id);
    return { l, p, x: p.x, y: p.y, w: m?.w ?? p.w ?? 0, h: m?.h ?? p.h ?? 0 };
  });
  const sized = boxes.filter((b) => !b.l.fill);
  const ref = sized.length ? sized : boxes.map((b) => ({ ...b, x: 0, y: 0, w: base.width, h: base.height }));
  const minX = Math.floor(Math.min(...ref.map((b) => b.x)));
  const minY = Math.floor(Math.min(...ref.map((b) => b.y)));
  const maxX = Math.ceil(Math.max(...ref.map((b) => b.x + b.w)));
  const maxY = Math.ceil(Math.max(...ref.map((b) => b.y + b.h)));
  const layers = picked.map((l) => {
    const copy = structuredClone(l);
    delete copy.slot;
    if (copy.type === "screen" || copy.fill) return copy;
    const box = boxes.find((b) => b.l === l)!;
    const { p } = box;
    return {
      ...copy,
      x: Math.round(p.x - minX),
      y: Math.round(p.y - minY),
      w: l.w === undefined ? undefined : (p.w ?? l.w),
      h: l.h === undefined ? undefined : (p.h ?? l.h),
      rotate: p.rotate ?? l.rotate,
      scale: p.scale ?? l.scale,
      hidden: undefined,
    } as Layer;
  });
  return { base, size: { w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) }, layers };
}

export function freshIds(layers: Layer[]): Layer[] {
  const ids = new Map<string, string>();
  const copy = structuredClone(layers);
  walk(copy, (l) => {
    const next = uid();
    ids.set(l.id, next);
    l.id = next;
  });
  for (const l of copy) if (l.type === "screen") l.photo = ids.get(l.photo) ?? l.photo;
  return copy;
}

export function placeElement(element: SavedElement, target: { width: number; height: number }): Layer[] {
  const ox = Math.max(0, Math.round((target.width - element.size.w) / 2));
  const oy = Math.max(0, Math.round((target.height - element.size.h) / 2));
  return freshIds(element.layers).map((l) => (l.type === "screen" || l.fill ? l : ({ ...l, x: l.x + ox, y: l.y + oy } as Layer)));
}

export function layerText(layers: Layer[]): string {
  const parts: string[] = [];
  walk(layers, (l) => {
    if (l.type === "text") parts.push(l.text);
    if (l.type === "chip") parts.push(l.title, l.subtitle ?? "", l.badge ?? "");
  });
  return parts.join(" ");
}

function readList(key: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function writeList(key: string, value: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

export function useStoredList(key: string, max = 200): [string[], (fn: (list: string[]) => string[]) => void] {
  const [list, setList] = React.useState(() => readList(key));
  const update = React.useCallback(
    (fn: (list: string[]) => string[]) =>
      setList((prev) => {
        const next = fn(prev).slice(0, max);
        writeList(key, next);
        return next;
      }),
    [key, max],
  );
  return [list, update];
}
