import type { TalkDoc } from "@vm-talk/schema";

export type FormatId = "9:16" | "16:9" | "4:5";

export const FORMAT_SIZE: Record<FormatId, { w: number; h: number }> = {
  "9:16": { w: 1080, h: 1920 },
  "16:9": { w: 1920, h: 1080 },
  "4:5": { w: 1080, h: 1350 },
};

export const isFormat = (v: unknown): v is FormatId => typeof v === "string" && v in FORMAT_SIZE;

export type MarkerKind = "cena" | "transicao" | "texto";

export type Marker = { frame: number; to?: number; label: string; kind: MarkerKind };

export type CatalogEntry = {
  id: string;
  title: string;
  folder: string;
  fps: number;
  width: number;
  height: number;
  description?: string;
  usage?: string;
  talk?: { doc: string; cut: string };
  tags?: string[];
  audience?: "paciente" | "medico" | "empresa";
  group?: string;
  source?: string;
  formats?: FormatId[];
  alpha?: boolean;
};

export type BeatOpt = { key: string; label: string; kind: "text" | "screen" | "select"; options?: string[] };

export type BeatInfo = { id: string; label: string; hint: string; group: string; opts?: BeatOpt[] };

export type Meta = { id: string; durationInFrames: number; fps: number; width: number; height: number; markers: Marker[] };

export type Pin = { id: string; n: number; frame: number; to?: number; x: number; y: number; status: "aberto" | "feito" };

export type Options = {
  loop: boolean;
  inFrame: number | null;
  outFrame: number | null;
  rate: number;
  muted: boolean;
  guides: boolean;
  commentMode: boolean;
  pins: Pin[];
  activePin: string | null;
  draft: { x: number; y: number } | null;
};

export type ToFrame =
  | { type: "v:cmd"; cmd: "play" | "pause" | "toggle" }
  | { type: "v:seek"; frame: number }
  | { type: "v:opts"; opts: Options }
  | { type: "v:doc"; doc: TalkDoc };

export type FromFrame =
  | { type: "v:catalog"; entries: CatalogEntry[] }
  | { type: "v:meta"; meta: Meta }
  | { type: "v:beats"; beats: BeatInfo[] }
  | { type: "v:frame"; frame: number }
  | { type: "v:playing"; playing: boolean }
  | { type: "v:error"; message: string }
  | { type: "v:pick"; frame: number; x: number; y: number }
  | { type: "v:pin"; id: string }
  | { type: "v:key"; key: string; code: string; shift: boolean; meta: boolean; alt: boolean };

export const isFromFrame = (d: unknown): d is FromFrame => typeof d === "object" && d !== null && String((d as { type?: string }).type).startsWith("v:");
