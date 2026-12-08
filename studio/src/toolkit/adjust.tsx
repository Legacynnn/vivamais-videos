import * as React from "react";
import { parseColor } from "@/posts/color";
import { cssColor } from "@/posts/tokens";
import { GRAIN_URL } from "./grain";

export type Adjust = {
  brightness?: number;
  contrast?: number;
  saturate?: number;
  hue?: number;
  grayscale?: number;
  sepia?: number;
  invert?: number;
  blur?: number;
  duotone?: [string, string];
  tint?: string;
  tintAmount?: number;
  grain?: number;
  vignette?: number;
};

export const ADJUST_FIELDS: { key: keyof Adjust; label: string; min: number; max: number; step: number; neutral: number; unit?: string }[] = [
  { key: "brightness", label: "Brilho", min: 0, max: 200, step: 1, neutral: 100, unit: "%" },
  { key: "contrast", label: "Contraste", min: 0, max: 200, step: 1, neutral: 100, unit: "%" },
  { key: "saturate", label: "Saturação", min: 0, max: 300, step: 1, neutral: 100, unit: "%" },
  { key: "hue", label: "Matiz", min: -180, max: 180, step: 1, neutral: 0, unit: "°" },
  { key: "grayscale", label: "P&B", min: 0, max: 100, step: 1, neutral: 0, unit: "%" },
  { key: "sepia", label: "Sépia", min: 0, max: 100, step: 1, neutral: 0, unit: "%" },
  { key: "invert", label: "Inverter", min: 0, max: 100, step: 1, neutral: 0, unit: "%" },
  { key: "grain", label: "Grão", min: 0, max: 100, step: 1, neutral: 0, unit: "%" },
  { key: "vignette", label: "Vinheta", min: 0, max: 100, step: 1, neutral: 0, unit: "%" },
];

export const ADJUST_PRESETS: { label: string; adjust: Adjust }[] = [
  { label: "Original", adjust: {} },
  { label: "Duotone violeta", adjust: { duotone: ["{violet.950}", "{violet.200}"], contrast: 110 } },
  { label: "Duotone noite", adjust: { duotone: ["{ink.900}", "{iris.300}"], contrast: 115 } },
  { label: "Lavanda", adjust: { saturate: 70, tint: "{violet.400}", tintAmount: 35, brightness: 105 } },
  { label: "P&B contraste", adjust: { grayscale: 100, contrast: 130, grain: 25 } },
  { label: "Filme", adjust: { saturate: 85, contrast: 108, sepia: 12, grain: 35, vignette: 35 } },
  { label: "Vibrante", adjust: { saturate: 150, contrast: 110 } },
  { label: "Apagado", adjust: { saturate: 55, brightness: 108, contrast: 90 } },
];

export function hasAdjust(a: Adjust | undefined): boolean {
  return !!a && Object.values(a).some((v) => v !== undefined);
}

export function adjustFilter(a: Adjust | undefined, duoId?: string): string | undefined {
  if (!a) return;
  const parts: string[] = [];
  if (a.duotone && duoId) parts.push(`url(#${duoId})`);
  if (a.brightness !== undefined) parts.push(`brightness(${a.brightness}%)`);
  if (a.contrast !== undefined) parts.push(`contrast(${a.contrast}%)`);
  if (a.saturate !== undefined) parts.push(`saturate(${a.saturate}%)`);
  if (a.hue) parts.push(`hue-rotate(${a.hue}deg)`);
  if (a.grayscale) parts.push(`grayscale(${a.grayscale}%)`);
  if (a.sepia) parts.push(`sepia(${a.sepia}%)`);
  if (a.invert) parts.push(`invert(${a.invert}%)`);
  if (a.blur) parts.push(`blur(${a.blur}px)`);
  return parts.length ? parts.join(" ") : undefined;
}

function channels(color: string): [number, number, number] {
  const c = parseColor(cssColor(color)) ?? { r: 0, g: 0, b: 0, a: 1 };
  return [c.r / 255, c.g / 255, c.b / 255];
}

export function DuotoneDefs({ id, colors }: { id: string; colors: [string, string] }) {
  const [dark, light] = colors.map(channels);
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <filter id={id} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={`${dark[0]} ${light[0]}`} />
          <feFuncG type="table" tableValues={`${dark[1]} ${light[1]}`} />
          <feFuncB type="table" tableValues={`${dark[2]} ${light[2]}`} />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

export function AdjustOverlays({ adjust, radius }: { adjust: Adjust; radius?: string | number }) {
  return (
    <>
      {adjust.tint && adjust.tintAmount ? (
        <div className="pointer-events-none absolute inset-0" style={{ background: cssColor(adjust.tint), mixBlendMode: "color", opacity: adjust.tintAmount / 100, borderRadius: radius }} />
      ) : null}
      {adjust.grain ? (
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN_URL, backgroundSize: "240px", mixBlendMode: "overlay", opacity: adjust.grain / 100, borderRadius: radius }} />
      ) : null}
      {adjust.vignette ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(ellipse at center, transparent 45%, rgb(0 0 0 / ${adjust.vignette / 100}) 100%)`, borderRadius: radius }}
        />
      ) : null}
    </>
  );
}

export function useDuoId(): string {
  return `duo${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
}
