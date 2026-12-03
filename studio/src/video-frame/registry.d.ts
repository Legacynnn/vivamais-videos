declare module "@vm-remotion/registry" {
  import type { ComponentType } from "react";
  import type { Marker } from "@/videos/protocol";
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
    load: () => Promise<Loaded>;
  };
  export const REGISTRY: Entry[];
  export function findEntry(id: string): Entry | undefined;
}
