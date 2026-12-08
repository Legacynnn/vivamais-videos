const pending = new Set<Promise<void>>();

export function trackDraw(): () => void {
  let done!: () => void;
  const p = new Promise<void>((resolve) => (done = resolve));
  const timeout = setTimeout(done, 15000);
  pending.add(p);
  p.finally(() => {
    clearTimeout(timeout);
    pending.delete(p);
  });
  return done;
}

export async function effectsSettled(): Promise<void> {
  while (pending.size) await Promise.all([...pending]);
}

export const frames = (count: number) =>
  new Promise<void>((done) => {
    const step = (left: number) => (left <= 0 ? done() : requestAnimationFrame(() => step(left - 1)));
    step(count);
  });

export function loadImage(src: string): Promise<HTMLImageElement | undefined> {
  if (!src) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(undefined);
    img.src = src;
  });
}
