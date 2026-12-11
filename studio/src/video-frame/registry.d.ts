declare module "@vm-remotion/registry" {
  import type { ComponentType } from "react";
  import type { Marker } from "@/videos/protocol";
  import type { TalkDoc } from "@vm-talk/schema";
  export type Loaded = { component: ComponentType<Record<string, unknown>>; durationInFrames: number; markers?: Marker[] };
  export type Entry = {
    id: string;
    title: string;
    folder: string;
    fps: number;
    width: number;
    height: number;
    description?: string;
    usage?: string;
    talk?: { doc: string; cut: string };
    formats?: ("9:16" | "16:9" | "4:5")[];
    alpha?: boolean;
    load: () => Promise<Loaded>;
  };
  export const REGISTRY: Entry[];
  export function findEntry(id: string): Entry | undefined;
  export function talkMeta(doc: TalkDoc, cutId: string): { durationInFrames: number; markers: Marker[] };
  export function talkEntryId(docId: string, cutId: string): string;
  export const TALK_FOLDER: string;
}

declare module "@vm-remotion/beats" {
  export type BeatOpt = { key: string; label: string; kind: "text" | "screen" | "select"; options?: string[] };
  export type BeatDef = { id: string; label: string; hint: string; group: string; opts?: BeatOpt[] };
  export const BEATS: BeatDef[];
}
