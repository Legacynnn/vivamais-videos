import * as React from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";
import { clipsApi } from "../videos/api";
import { ClipsProvider, clipVideos } from "./clips-context";
import { FORMAT_BY_ID, frameSize, sliceCount } from "./formats";
import type { Override, PostDoc } from "./model";
import { FrameView } from "./render";
import { effectsSettled } from "@/toolkit/ready";

declare global {
  interface Window {
    __postReady?: boolean;
    __postSeek?: (t: number) => Promise<void>;
    __postClips?: { id: string; duration: number }[];
  }
}

function RenderPage({ doc, formatId, frameId, layerIds, slice, noText }: { doc: PostDoc; formatId: string; frameId?: string; layerIds?: string[]; slice?: number; noText?: boolean }) {
  const format = FORMAT_BY_ID[formatId] ?? FORMAT_BY_ID[doc.format];
  const size = frameSize(format, doc.base);
  const overrides = format.id === doc.format ? undefined : (doc.overrides?.[format.id] as Record<string, Override> | undefined);
  const all = ((doc.kind ?? "post") === "post" ? doc.frames.slice(0, 1) : doc.frames).map((f) => (noText ? { ...f, layers: f.layers.filter((l) => l.type !== "text") } : f));
  const frames = layerIds
    ? all
        .filter((f) => f.id === frameId)
        .map((f) => ({ ...f, background: "transparent", layers: f.layers.filter((l) => layerIds.includes(l.id) || (l.type === "screen" && layerIds.includes(l.photo))) }))
    : frameId
      ? all.filter((f) => f.id === frameId)
      : all;
  const slices = sliceCount(format, size.width);
  const sliceWidth = size.width / slices;

  React.useEffect(() => {
    const images = [...document.images].map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined)));
    const videos = clipVideos().map(
      (v) =>
        new Promise<void>((done) => {
          if (v.readyState >= 2 || v.error) return done();
          v.addEventListener("loadeddata", () => done(), { once: true });
          v.addEventListener("error", () => done(), { once: true });
        }),
    );
    const settle = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    Promise.all([document.fonts.ready, ...images, ...videos, effectsSettled()])
      .then(settle)
      .then(settle)
      .then(() => {
        const list = clipVideos().filter((v) => v.readyState >= 2 && Number.isFinite(v.duration) && v.duration > 0);
        window.__postClips = list.map((v) => ({ id: v.dataset.clip ?? "", duration: v.duration }));
        window.__postSeek = async (t) => {
          await Promise.all(
            list.map((v) => {
              const at = t % v.duration;
              if (Math.abs(v.currentTime - at) < 0.0005) return undefined;
              return new Promise<void>((done) => {
                v.addEventListener("seeked", () => done(), { once: true });
                v.currentTime = at;
              });
            }),
          );
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        };
        window.__postReady = true;
      });
  }, []);

  return (
    <div className="flex flex-col items-start">
      {frames.map((frame) =>
        slice === undefined ? (
          <div key={frame.id} data-frame={frame.id} data-slices={slices}>
            <FrameView frame={frame} width={size.width} height={size.height} base={doc.base} overrides={overrides} />
          </div>
        ) : (
          <div key={frame.id} data-frame={frame.id} data-slices={1} style={{ width: sliceWidth, height: size.height, overflow: "hidden" }}>
            <div style={{ marginLeft: -slice * sliceWidth }}>
              <FrameView frame={frame} width={size.width} height={size.height} base={doc.base} overrides={overrides} />
            </div>
          </div>
        ),
      )}
    </div>
  );
}

const params = new URLSearchParams(window.location.search);
const id = params.get("id") ?? "";
const layerIds = params.get("layers")?.split(",").filter(Boolean);
if (layerIds) {
  document.documentElement.style.background = "transparent";
  document.body.style.background = "transparent";
}
const doc = (await fetch(`/api/posts/${encodeURIComponent(id)}`).then((r) => r.json())) as PostDoc;
const clips = await clipsApi.list().catch(() => []);
createRoot(document.getElementById("root")!).render(
  <ClipsProvider clips={clips} mode="export">
    <RenderPage doc={doc} formatId={params.get("format") ?? doc.format} frameId={params.get("frame") ?? undefined} layerIds={layerIds} slice={params.has("slice") ? Number(params.get("slice")) : undefined} noText={params.has("notext")} />
  </ClipsProvider>,
);
