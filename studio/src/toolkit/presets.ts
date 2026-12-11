import * as React from "react";
import saved from "@brand/effects.json";
import { uid, type EffectLayer } from "@/posts/model";
import { FUNDO_TAGS } from "../../scripts/fundo-meta.mjs";
import { EFFECTS, EFFECT_BY_ID, type EffectParams, type StackItem } from "./effects";

export type EffectTag = (typeof FUNDO_TAGS)[number];

export type EffectPreset = { id: string; name: string; effect: string; params: EffectParams; stack?: StackItem[]; tags?: EffectTag[] };

export const EFFECT_TAGS = FUNDO_TAGS;

export const TAG_GROUPS: { id: string; label: string; tags: { id: EffectTag; label: string; hint: string }[] }[] = [
  {
    id: "tom",
    label: "Tom",
    tags: [
      { id: "escuro", label: "Escuro", hint: "Fundo escuro, pede texto claro" },
      { id: "claro", label: "Claro", hint: "Fundo claro, pede texto escuro" },
    ],
  },
  {
    id: "uso",
    label: "Uso",
    tags: [
      { id: "calmo", label: "Calmo", hint: "Discreto, fica bem atrás de texto" },
      { id: "forte", label: "Forte", hint: "Chama atenção: capa ou divisória" },
    ],
  },
  {
    id: "familia",
    label: "Família",
    tags: [
      { id: "gradiente", label: "Gradiente", hint: "Degradês e malhas de cor" },
      { id: "textura", label: "Textura", hint: "Grão, ruído, papel" },
      { id: "dither", label: "Dither", hint: "Pontilhado em pixels" },
      { id: "simbolo", label: "Símbolo", hint: "Com o símbolo da marca" },
      { id: "luz", label: "Luz", hint: "Brilhos, halos e feixes" },
      { id: "linhas", label: "Linhas", hint: "Linhas, grades e ondas" },
    ],
  },
];

export const TAG_LABEL = Object.fromEntries(TAG_GROUPS.flatMap((g) => g.tags.map((t) => [t.id, t.label]))) as Record<EffectTag, string>;

export function presetTags(p: EffectPreset): EffectTag[] {
  return (p.tags ?? []).filter((t): t is EffectTag => (EFFECT_TAGS as readonly string[]).includes(t));
}

export function matchesTags(p: EffectPreset, wanted: EffectTag[]): boolean {
  if (!wanted.length) return true;
  const own = presetTags(p);
  return TAG_GROUPS.every((g) => {
    const inGroup = wanted.filter((t) => g.tags.some((x) => x.id === t));
    return !inGroup.length || inGroup.some((t) => own.includes(t));
  });
}

const signature = (stack: StackItem[]) =>
  JSON.stringify(stack.filter((s) => !s.hidden).map((s) => [s.effect, s.params, s.blend ?? null, s.opacity ?? 1]));

export function presetStackOf(p: { effect: string; params: EffectParams; stack?: StackItem[] }): StackItem[] {
  return p.stack?.length ? p.stack : [{ id: "s", effect: p.effect, params: p.params }];
}

export function findPreset(list: EffectPreset[], layer: { preset?: string; effect: string; params: EffectParams; stack?: StackItem[] }): EffectPreset | undefined {
  const byId = layer.preset ? list.find((p) => p.id === layer.preset) : undefined;
  if (byId) return byId;
  const sig = signature(presetStackOf(layer));
  return list.find((p) => signature(presetStackOf(p)) === sig);
}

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
