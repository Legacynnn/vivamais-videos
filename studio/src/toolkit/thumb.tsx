import * as React from "react";
import { EFFECT_BY_ID, type EffectParams } from "./effects";
import { EffectView } from "./effect-view";

const cache = new Map<string, string>();
let queue: Promise<void> = Promise.resolve();

export function EffectThumb({ effect, params, className }: { effect: string; params: EffectParams; className?: string }) {
  const key = `${effect}:${JSON.stringify(params)}`;
  const def = EFFECT_BY_ID[effect];
  const live = !def || def.css || def.id === "gradient";
  const [src, setSrc] = React.useState(() => cache.get(key));
  const [mounted, setMounted] = React.useState(false);
  const release = React.useRef<(() => void) | null>(null);
  const box = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (live) return;
    const hit = cache.get(key);
    if (hit) {
      setSrc(hit);
      return;
    }
    setSrc(undefined);
    let cancelled = false;
    queue = queue.then(
      () =>
        new Promise<void>((done) => {
          if (cancelled) return done();
          const timer = setTimeout(() => finish(), 5000);
          const finish = () => {
            clearTimeout(timer);
            release.current = null;
            setMounted(false);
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

  if (live) return <EffectView effect={effect} params={params} className={className} />;
  return (
    <div ref={box} className={className ?? "relative size-full overflow-hidden"}>
      {src ? <img src={src} alt="" className="block size-full object-cover" /> : null}
      {mounted && !src ? (
        <div className="absolute inset-0">
          <EffectView effect={effect} params={params} capture onDrawn={onDrawn} />
        </div>
      ) : null}
    </div>
  );
}
