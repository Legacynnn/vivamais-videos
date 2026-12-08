import * as React from "react";
import type { Clip } from "../videos/api";

export type ClipMode = "play" | "poster" | "export";

export type ClipsValue = { clips: Map<string, Clip>; list: Clip[]; mode: ClipMode };

export const ClipsContext = React.createContext<ClipsValue>({ clips: new Map(), list: [], mode: "poster" });

const registry = new Set<HTMLVideoElement>();

export const clipVideos = () => [...registry].filter((v) => (v.isConnected ? true : (registry.delete(v), false)));

export function ClipsProvider({ clips, mode, children }: { clips: Clip[]; mode: ClipMode; children: React.ReactNode }) {
  const value = React.useMemo(() => ({ clips: new Map(clips.map((c) => [c.id, c])), list: clips, mode }), [clips, mode]);
  return <ClipsContext.Provider value={value}>{children}</ClipsContext.Provider>;
}

export function ClipVideo({ id, className, style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const { clips, mode } = React.useContext(ClipsContext);
  const clip = clips.get(id);
  const mp4 = clip?.media.mp4 ?? undefined;
  const poster = clip?.media.poster ?? undefined;
  const ref = React.useCallback(
    (el: HTMLVideoElement | null) => {
      if (!el) return;
      el.dataset.clip = id;
      registry.add(el);
    },
    [id],
  );

  if (mp4 && mode !== "poster")
    return (
      <video
        ref={ref}
        src={mp4}
        poster={poster}
        muted
        loop
        playsInline
        autoPlay={mode === "play"}
        preload="auto"
        draggable={false}
        className={className}
        style={style}
      />
    );
  if (poster) return <img src={poster} alt="" draggable={false} className={className} style={style} />;
  return (
    <div className="flex size-full items-center justify-center p-6 text-center text-[20px]" style={{ background: "#EDEBF2", color: "#5C5868", ...style }}>
      {clip ? `Clipe “${clip.title}” sem vídeo ainda` : id ? `Clipe ${id} não encontrado` : "Escolha um clipe"}
    </div>
  );
}
