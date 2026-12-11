import * as React from "react";
import { assetUrl } from "@/posts/library";
import { fundoKey } from "../../scripts/fundo-meta.mjs";
import { EFFECT_BY_ID, type EffectParams, type StackItem } from "./effects";
import { EffectView } from "./effect-view";
import type { EffectPreset } from "./presets";

const cache = new Map<string, string>();
let queue: Promise<void> = Promise.resolve();

const needsGl = (effect: string) => {
  const def = EFFECT_BY_ID[effect];
  return !!def && !def.css && def.id !== "gradient";
};

function freeze(box: HTMLElement | null) {
  for (const canvas of box?.querySelectorAll("canvas") ?? []) {
    try {
      const url = canvas.toDataURL("image/png");
      if (url.length > 64) {
        canvas.style.backgroundImage = `url(${url})`;
        canvas.style.backgroundSize = "100% 100%";
      }
    } catch {
      continue;
    }
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

export function EffectThumb({ effect, params, stack, className }: { effect: string; params: EffectParams; stack?: StackItem[]; className?: string }) {
  const layers = stack?.length ? stack.filter((s) => !s.hidden) : undefined;
  const key = layers ? `stack:${JSON.stringify(layers)}` : `${effect}:${JSON.stringify(params)}`;
  const live = layers ? !layers.some((s) => needsGl(s.effect)) : !needsGl(effect);
  const [src, setSrc] = React.useState(() => (layers ? undefined : cache.get(key)));
  const [mounted, setMounted] = React.useState(false);
  const release = React.useRef<(() => void) | null>(null);
  const box = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (live) return;
    const hit = layers ? undefined : cache.get(key);
    if (hit) {
      setSrc(hit);
      return;
    }
    setSrc(undefined);
    setMounted(false);
    let cancelled = false;
    queue = queue.then(
      () =>
        new Promise<void>((done) => {
          if (cancelled) return done();
          const timer = setTimeout(() => finish(), 5000);
          const finish = () => {
            clearTimeout(timer);
            release.current = null;
            if (!layers) setMounted(false);
            done();
          };
          release.current = finish;
          setMounted(true);
        }),
    );
    return () => {
      cancelled = true;
      release.current?.();
    };
  }, [key, live]);

  const onDrawn = React.useCallback(() => {
    requestAnimationFrame(() => {
      if (layers) {
        freeze(box.current);
        release.current?.();
        return;
      }
      const canvas = box.current?.querySelector("canvas");
      try {
        const url = canvas?.toDataURL("image/jpeg", 0.82);
        if (url && url.length > 64) {
          cache.set(key, url);
          setSrc(url);
        }
      } catch {
        return;
      } finally {
        const gl = canvas?.getContext("webgl2") ?? canvas?.getContext("webgl");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        release.current?.();
      }
    });
  }, [key]);

  if (live) return <EffectView effect={layers ? "stack" : effect} params={params} stack={layers} className={className} />;
  return (
    <div ref={box} className={className ?? "relative size-full overflow-hidden"}>
      {src ? <img src={src} alt="" className="block size-full object-cover" /> : null}
      {mounted && !src ? (
        <div className="absolute inset-0">
          <EffectView effect={layers ? "stack" : effect} params={params} stack={layers} capture onDrawn={onDrawn} />
        </div>
      ) : null}
    </div>
  );
}

type Manifest = Record<string, string>;

let manifest: Manifest = {};
let requested = false;
const listeners = new Set<() => void>();

function setManifest(next: Manifest) {
  manifest = next && typeof next === "object" ? next : {};
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!requested) {
    requested = true;
    fetch("/api/effects/thumbs")
      .then((r) => (r.ok ? r.json() : {}))
      .then(setManifest)
      .catch(() => undefined);
  }
  return () => listeners.delete(listener);
}

if (import.meta.hot) import.meta.hot.on("studio:fundo-thumbs", setManifest);

export function useFundoThumbs(): Manifest {
  return React.useSyncExternalStore(subscribe, () => manifest);
}

export function fundoThumbUrl(preset: EffectPreset, thumbs: Manifest): string | undefined {
  const key = fundoKey(preset);
  return thumbs[preset.id] === key ? `${assetUrl(`assets/posts/fundos/${preset.id}.jpg`)}?k=${key}` : undefined;
}

export function PresetThumb({ preset, className }: { preset: EffectPreset; className?: string }) {
  const thumbs = useFundoThumbs();
  const url = fundoThumbUrl(preset, thumbs);
  const [broken, setBroken] = React.useState<string>();
  if (url && broken !== url) return <img src={url} alt="" draggable={false} loading="lazy" onError={() => setBroken(url)} className={className ?? "block size-full object-cover"} />;
  return <EffectThumb effect={preset.effect} params={preset.params} stack={preset.stack} className={className} />;
}
