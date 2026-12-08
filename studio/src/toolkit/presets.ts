import * as React from "react";
import saved from "@brand/effects.json";
import { uid, type EffectLayer } from "@/posts/model";
import { EFFECTS, EFFECT_BY_ID, type EffectParams, type StackItem } from "./effects";

export type EffectPreset = { id: string; name: string; effect: string; params: EffectParams; stack?: StackItem[] };

export const SAVED_PRESETS = saved as EffectPreset[];

export function builtInPresets(): EffectPreset[] {
  return EFFECTS.filter((e) => !e.css).map((e) => ({ id: `marca-${e.id}`, name: e.label, effect: e.id, params: {} }));
}

export function usePresets() {
  const [list, setList] = React.useState<EffectPreset[]>(SAVED_PRESETS);
  const save = React.useCallback(async (preset: EffectPreset) => {
    const res = await fetch(`/api/effects/${preset.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(preset) });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? res.statusText);
    setList((l) => (l.some((p) => p.id === preset.id) ? l.map((p) => (p.id === preset.id ? body : p)) : [...l, body]));
  }, []);
  const remove = React.useCallback(async (id: string) => {
    await fetch(`/api/effects/${id}`, { method: "DELETE" });
    setList((l) => l.filter((p) => p.id !== id));
  }, []);
  return { list, save, remove };
}

export function effectLayer(preset: EffectPreset, size: { width: number; height: number }, full = true): EffectLayer {
  const def = EFFECT_BY_ID[preset.effect];
  const w = full ? size.width : Math.round(size.width * 0.6);
  const h = full ? size.height : Math.round(size.width * 0.6);
  return {
    id: uid(),
    type: "effect",
    name: preset.name || def?.label || "Efeito",
    effect: preset.effect,
    params: structuredClone(preset.params),
    ...(preset.stack ? { stack: structuredClone(preset.stack) } : {}),
    preset: preset.id.startsWith("marca-") ? undefined : preset.id,
    x: full ? 0 : Math.round((size.width - w) / 2),
    y: full ? 0 : Math.round((size.height - h) / 2),
    w,
    h,
    fill: full || undefined,
  };
}
