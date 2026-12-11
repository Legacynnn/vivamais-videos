import { uid, walk, type Layer, type PostDoc } from "./model";

type Stash = { ref: string; doc: string; frame: string; base: { width: number; height: number }; layers: Layer[] };

const KEY = "studio:posts:clipboard";
const REF = /^vm:([a-z0-9][a-z0-9-]*)\/([^/\s]+)(?:\/(\S+))?$/;

export function stashLayers(doc: PostDoc, frameId: string, ids: string[]): string | undefined {
  const frame = doc.frames.find((f) => f.id === frameId);
  if (!frame || !ids.length) return;
  const picked = frame.layers.filter((l) => ids.includes(l.id) || (l.type === "screen" && ids.includes(l.photo)));
  if (!picked.length) return;
  const ref = `vm:${doc.id}/${frameId}/${ids[0]}`;
  const stash: Stash = { ref, doc: doc.id, frame: frameId, base: doc.base, layers: structuredClone(picked) };
  try {
    localStorage.setItem(KEY, JSON.stringify(stash));
  } catch {
    return ref;
  }
  return ref;
}

export function lastStash(): Stash | undefined {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? "null") as Stash | null) ?? undefined;
  } catch {
    return;
  }
}

export type { Stash };

export function resolvePaste(text: string, docs: PostDoc[] | null): Stash | undefined {
  const trimmed = text.trim();
  try {
    const stash = JSON.parse(localStorage.getItem(KEY) ?? "null") as Stash | null;
    if (stash && stash.ref === trimmed) return stash;
  } catch {
    return;
  }
  const m = REF.exec(trimmed);
  if (!m || !m[3]) return;
  const doc = docs?.find((d) => d.id === m[1]);
  const frame = doc?.frames.find((f) => f.id === m[2]);
  const layer = frame?.layers.find((l) => l.id === m[3]);
  if (!doc || !frame || !layer) return;
  const layers = frame.layers.filter((l) => l.id === layer.id || (l.type === "screen" && l.photo === layer.id));
  return { ref: trimmed, doc: doc.id, frame: frame.id, base: doc.base, layers: structuredClone(layers) };
}

export function cloneForPaste(stash: Stash, target: { doc: string; frame: string; base: { width: number; height: number } }): Layer[] {
  const ids = new Map<string, string>();
  const layers = structuredClone(stash.layers);
  walk(layers, (l) => {
    const next = uid();
    ids.set(l.id, next);
    l.id = next;
  });
  const same = stash.doc === target.doc && stash.frame === target.frame;
  const kx = target.base.width / stash.base.width;
  const ky = target.base.height / stash.base.height;
  return layers.map((l) => {
    const out = { ...l } as Layer;
    if (out.type === "screen") out.photo = ids.get(out.photo) ?? out.photo;
    if (out.fill) return out;
    if (same) return { ...out, x: out.x + 24, y: out.y + 24 };
    if (kx !== 1 || ky !== 1) {
      const w = out.w ?? 0;
      const x = Math.round(Math.min(Math.max(0, out.x * kx), Math.max(0, target.base.width - w)));
      const y = Math.round(Math.min(Math.max(0, out.y * ky), Math.max(0, target.base.height - (out.h ?? 0))));
      return { ...out, x, y };
    }
    return out;
  });
}
