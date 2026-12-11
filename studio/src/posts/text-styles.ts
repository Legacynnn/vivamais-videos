import raw from "@brand/text-styles.json";
import type { TextLayer } from "./model";

export type TextStyle = {
  id: string;
  name: string;
  use: string;
  font: TextLayer["font"];
  size: number;
  weight: number;
  leading: number;
  tracking: number;
  upper?: boolean;
};

export const TEXT_STYLES = raw as TextStyle[];

export const TEXT_STYLE_BY_ID: Record<string, TextStyle> = Object.fromEntries(TEXT_STYLES.map((s) => [s.id, s]));

export type TextValues = Pick<TextLayer, "font" | "size" | "weight" | "leading" | "tracking" | "upper">;

export function styleUnit(frame: { width: number; height: number }): number {
  return Math.min(frame.width, frame.height) / 1080;
}

export function styleValues(style: TextStyle, unit: number): Required<Omit<TextValues, "upper">> & { upper: boolean } {
  const size = Math.round(style.size * unit);
  return { font: style.font, size, weight: style.weight, leading: Math.round(size * style.leading), tracking: style.tracking, upper: !!style.upper };
}

export function stylePatch(style: TextStyle, unit: number): Partial<TextLayer> {
  const v = styleValues(style, unit);
  return { textStyle: style.id, font: v.font, size: v.size, weight: v.weight, leading: v.leading, tracking: v.tracking, upper: v.upper || undefined };
}

function resolved(layer: TextValues) {
  const display = layer.font === "display";
  return {
    font: layer.font,
    size: layer.size,
    weight: layer.weight ?? (display ? 500 : 400),
    leading: layer.leading ?? Math.round(layer.size * (display ? 1 : 1.35)),
    tracking: layer.tracking ?? (display ? -0.045 : 0),
    upper: !!layer.upper,
  };
}

export type StyleDiff = "font" | "size" | "weight" | "leading" | "tracking" | "upper";

export const DIFF_LABEL: Record<StyleDiff, string> = {
  font: "fonte",
  size: "tamanho",
  weight: "peso",
  leading: "entrelinha",
  tracking: "espaçamento",
  upper: "caixa alta",
};

export function styleDiff(layer: TextValues, style: TextStyle, unit: number): StyleDiff[] {
  const a = resolved(layer);
  const b = styleValues(style, unit);
  const out: StyleDiff[] = [];
  if (a.font !== b.font) out.push("font");
  if (Math.abs(a.size - b.size) > 0.5) out.push("size");
  if (a.weight !== b.weight) out.push("weight");
  if (Math.abs(a.leading - b.leading) > 1) out.push("leading");
  if (Math.abs(a.tracking - b.tracking) > 0.0015) out.push("tracking");
  if (a.upper !== b.upper) out.push("upper");
  return out;
}

export function closestStyle(layer: TextValues, unit: number): TextStyle | undefined {
  const a = resolved(layer);
  const size = a.size / unit;
  let best: { style: TextStyle; score: number } | undefined;
  for (const style of TEXT_STYLES) {
    if ((style.font === "display") !== (a.font === "display") || !!style.upper !== a.upper) continue;
    const ratio = Math.abs(Math.log(size / style.size));
    if (ratio > Math.log(1.22)) continue;
    const score = ratio + Math.abs(a.weight - style.weight) / 400 + Math.abs(a.leading / a.size - style.leading) * 0.5 + Math.abs(a.tracking - style.tracking) * 2;
    if (!best || score < best.score) best = { style, score };
  }
  return best?.style;
}

export function frameOfLayer(id: string): { width: number; height: number } | undefined {
  const view = document.querySelector<HTMLElement>(`[data-frame-view] [data-layer="${id}"]`)?.closest<HTMLElement>("[data-frame-view]");
  const width = Number.parseFloat(view?.style.width ?? "");
  const height = Number.parseFloat(view?.style.height ?? "");
  return width && height ? { width, height } : undefined;
}
