import { createContext, useContext, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Easing, continueRender, delayRender, type EasingFunction } from 'remotion';
import { useFilmFrame } from './film';
import { BOX, fitScale, useStage, type Stage } from './Frame';
import { useSwap } from './swap';

export const FRAME_DUR = 20;
export const PANE_SCALE_CAP = 1.7;
export const PANE_RADIUS = 16;
export const WINDOW_RADIUS = 16;
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

export type Rect = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };
export type Query = string;

export const PaneRoot = createContext<HTMLElement | null>(null);

export type CameraState = { x: number; y: number; k: number };

export type CameraApi = {
  keys?: readonly CameraKey[];
  k: number;
  state: CameraState;
  at: (frame: number) => CameraState;
  toBox: (point: Point, state?: CameraState) => Point;
  rectToBox: (rect: Rect, state?: CameraState) => Rect;
};

const IDENTITY: CameraApi = {
  k: 1,
  state: { x: BOX.w / 2, y: BOX.h / 2, k: 1 },
  at: () => ({ x: BOX.w / 2, y: BOX.h / 2, k: 1 }),
  toBox: (point) => point,
  rectToBox: (rect) => rect,
};

export const CameraContext = createContext<CameraApi>(IDENTITY);

export const useCamera = () => useContext(CameraContext);
export const useCameraScale = () => useContext(CameraContext).k;

function findText(root: HTMLElement, text: string, nth: number): Range | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let seen = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = node.textContent ?? '';
    let index = value.indexOf(text);
    while (index >= 0) {
      if (seen === nth) {
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + text.length);
        return range;
      }
      seen += 1;
      index = value.indexOf(text, index + 1);
    }
  }
  return null;
}

export function measure(root: HTMLElement, raw: Query): Rect | null {
  const frame = root.getBoundingClientRect();
  const sx = frame.width / root.offsetWidth || 1;
  const sy = frame.height / root.offsetHeight || 1;
  let rect: DOMRect | null = null;
  let scope: HTMLElement = root;
  let query = raw;
  if (raw.includes(' >> ')) {
    const [outer, inner] = raw.split(' >> ');
    const found = [...root.querySelectorAll<HTMLElement>(outer)].filter((element) => element.getClientRects().length > 0).at(-1);
    if (!found) return null;
    scope = found;
    query = inner;
  }
  if (query.startsWith('text:')) {
    const [body, nth] = query.slice(5).split('#');
    const range = findText(scope, body, nth ? Number(nth) : 0);
    rect = range ? ([...range.getClientRects()][0] ?? null) : null;
  } else {
    const found = [...scope.querySelectorAll<HTMLElement>(query)].filter((element) => element.getClientRects().length > 0);
    rect = found.at(-1)?.getBoundingClientRect() ?? null;
  }
  if (!rect || rect.width === 0) return null;
  return { x: (rect.left - frame.left) / sx, y: (rect.top - frame.top) / sy, w: rect.width / sx, h: rect.height / sy };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function useRects(queries: readonly (Query | null | undefined)[]): (Rect | null)[] {
  const root = useContext(PaneRoot);
  const frame = useFilmFrame();
  const [rects, setRects] = useState<(Rect | null)[]>(() => queries.map(() => null));
  const signature = queries.join('|');
  useLayoutEffect(() => {
    const handle = delayRender(`measure ${signature}`);
    const next = queries.map((query) => (root && query ? measure(root, query) : null));
    setRects((previous) => (same(previous, next) ? previous : next));
    continueRender(handle);
  }, [signature, root, frame]);
  return rects;
}

export function useRect(query: Query | null | undefined): Rect | null {
  return useRects([query])[0] ?? null;
}

export type FrameKey = { f: number; frame: 'wide' | (string & {}); dur?: number; ease?: EasingFunction; clip?: 'wide' | (string & {}); clipEase?: EasingFunction };

export type CameraKey = FrameKey | { f: number; k: number; at?: Query; x?: number; y?: number; dx?: number; dy?: number; move?: number; ease?: EasingFunction };

const isFrameKey = (key: CameraKey): key is FrameKey => 'frame' in key;

export const paneQuery = (frame: string): Query | null => (frame === 'wide' ? null : /^[a-z0-9-]+$/i.test(frame) ? `[data-pane="${frame}"]` : frame);

type Matte = Rect & { r: number };

const warned = new Set<string>();

function warnOnce(id: string, message: string) {
  if (warned.has(id)) return;
  warned.add(id);
  console.warn(message);
}

function measurePane(root: HTMLElement, query: Query): Matte | null {
  const found = [...root.querySelectorAll<HTMLElement>(query)].filter((element) => element.getClientRects().length > 0).at(-1);
  if (!found) return null;
  if (!found.hasAttribute('data-pane')) {
    warnOnce(`nopane:${query}`, `[camera] ${query} is not a [data-pane] element`);
    return null;
  }
  const rect = measure(root, query);
  if (!rect) return null;
  const radius = Number.parseFloat(getComputedStyle(found).borderTopLeftRadius) || 0;
  return { ...rect, r: radius > 0 ? radius : PANE_RADIUS };
}

function usePanes(root: HTMLElement | null, queries: readonly (Query | null)[]): (Matte | null)[] {
  const frame = useFilmFrame();
  const [rects, setRects] = useState<(Matte | null)[]>(() => queries.map(() => null));
  const signature = queries.join('|');
  useLayoutEffect(() => {
    const handle = delayRender(`panes ${signature}`);
    const next = queries.map((query) => (root && query ? measurePane(root, query) : null));
    setRects((previous) => (same(previous, next) ? previous : next));
    continueRender(handle);
  }, [signature, root, frame]);
  return rects;
}

const mix = (a: Matte, b: Matte, p: number): Matte => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, w: a.w + (b.w - a.w) * p, h: a.h + (b.h - a.h) * p, r: a.r + (b.r - a.r) * p });

export function matteAt(keys: readonly CameraKey[], mattes: readonly Matte[], frame: number): Matte {
  const order = keys.map((key, index) => ({ key, matte: mattes[index] })).sort((a, b) => a.key.f - b.key.f);
  if (order.length === 0) return mattes[0];
  let current = order[0].matte;
  for (let index = 1; index < order.length; index += 1) {
    const { key, matte } = order[index];
    const dur = isFrameKey(key) ? (key.dur ?? FRAME_DUR) : FRAME_DUR;
    const start = Math.max(order[index - 1].key.f, key.f - dur);
    if (frame >= key.f) {
      current = matte;
      continue;
    }
    if (frame > start) {
      const ease = (isFrameKey(key) ? key.ease : undefined) ?? EASE_IN_OUT;
      current = mix(current, matte, ease((frame - start) / Math.max(1, key.f - start)));
    }
    break;
  }
  return current;
}

const stateOf = (matte: Matte, wideK: number, stage: Stage): CameraState => ({ x: matte.x + matte.w / 2, y: matte.y + matte.h / 2, k: Math.min(fitScale(matte.w, matte.h, stage.safe), wideK * PANE_SCALE_CAP) });

const centre = (stage: Stage) => ({ x: stage.safe.x + stage.safe.w / 2, y: stage.safe.y + stage.safe.h / 2 });

function api(state: CameraState, at: (frame: number) => CameraState, stage: Stage): CameraApi {
  const c = centre(stage);
  const toBox = (point: Point, s: CameraState = state) => ({ x: c.x + s.k * (point.x - s.x), y: c.y + s.k * (point.y - s.y) });
  return {
    k: state.k,
    state,
    at,
    toBox,
    rectToBox: (rect, s = state) => {
      const a = toBox({ x: rect.x, y: rect.y }, s);
      return { x: a.x, y: a.y, w: rect.w * s.k, h: rect.h * s.k };
    },
  };
}

const SHADOW = 'drop-shadow(0 40px 70px rgb(23 21 30 / 0.32)) drop-shadow(0 6px 14px rgb(23 21 30 / 0.16))';

const clipKeysOf = (keys: readonly CameraKey[]): CameraKey[] => keys.map((key) => (isFrameKey(key) ? { ...key, frame: key.clip ?? key.frame, ease: key.clipEase ?? key.ease } : key));

function bounded(matte: Matte, state: CameraState, stage: Stage, pad: number): Matte {
  const c = centre(stage);
  const lx = state.x + (stage.safe.x - pad - c.x) / state.k;
  const ly = state.y + (stage.safe.y - pad - c.y) / state.k;
  const rx = state.x + (stage.safe.x + stage.safe.w + pad - c.x) / state.k;
  const ry = state.y + (stage.safe.y + stage.safe.h + pad - c.y) / state.k;
  const x = Math.max(matte.x, lx);
  const y = Math.max(matte.y, ly);
  return { x, y, w: Math.max(0, Math.min(matte.x + matte.w, rx) - x), h: Math.max(0, Math.min(matte.y + matte.h, ry) - y), r: matte.r };
}

export function Shot({ w, h, keys, radius = WINDOW_RADIUS, bound, clipKeys: clipOverride, children, className, style }: { w: number; h: number; keys: readonly CameraKey[]; radius?: number; bound?: number; clipKeys?: readonly CameraKey[]; children: ReactNode; className?: string; style?: CSSProperties }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const frame = useFilmFrame();
  const stage = useStage();
  const c = centre(stage);
  const swap = useSwap();
  const shadow = swap && swap.role === 'entering' && swap.kind !== 'film' ? 'none' : SHADOW;
  const queries = keys.map((key) => {
    if (!isFrameKey(key)) {
      warnOnce(`legacy:${String(key.f)}`, `[camera] key f${String(key.f)} uses k/at; v3 keys are { f, frame }`);
      return null;
    }
    return paneQuery(key.frame);
  });
  const clipKeys = clipKeysOf(clipOverride ?? keys);
  const clipQueries = clipKeys.map((key) => (isFrameKey(key) ? paneQuery(key.frame) : null));
  const panes = usePanes(el, [...queries, ...clipQueries]);
  const wide: Matte = { x: 0, y: 0, w, h, r: radius };
  const mattes = panes.slice(0, keys.length).map((pane) => pane ?? wide);
  const clipMattes = panes.slice(keys.length).map((pane) => pane ?? wide);
  const wideK = fitScale(w, h, stage.safe);
  const at = (f: number) => stateOf(matteAt(keys, mattes, f), wideK, stage);
  const matte = matteAt(keys, mattes, frame);
  const state = stateOf(matte, wideK, stage);
  const tx = c.x - state.k * state.x;
  const ty = c.y - state.k * state.y;
  const free = matteAt(clipKeys, clipMattes, frame);
  const cut = bound === undefined ? free : bounded(free, state, stage, bound);
  const clip = `inset(${cut.y.toFixed(2)}px ${(w - cut.x - cut.w).toFixed(2)}px ${(h - cut.y - cut.h).toFixed(2)}px ${cut.x.toFixed(2)}px round ${cut.r.toFixed(2)}px)`;
  return (
    <PaneRoot.Provider value={el}>
      <CameraContext.Provider value={{ ...api(state, at, stage), keys }}>
        <div style={{ position: 'absolute', left: 0, top: 0, filter: shadow }}>
          <div
            ref={setEl}
            className={className}
            style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${state.k.toFixed(5)})`, clipPath: clip, ...style }}
          >
            {children}
          </div>
        </div>
      </CameraContext.Provider>
    </PaneRoot.Provider>
  );
}

export function ScreenLayer({ children, z = 70 }: { children: ReactNode; z?: number }) {
  const { state } = useCamera();
  const stage = useStage();
  const c = centre(stage);
  const tx = state.x - c.x / state.k;
  const ty = state.y - c.y / state.k;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: stage.w, height: stage.h, transformOrigin: '0 0', transform: `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${(1 / state.k).toFixed(6)})`, pointerEvents: 'none', zIndex: z }}>
      {children}
    </div>
  );
}

export function Pin({ x, y, children, origin = '0 0', style }: { x: number; y: number; children: ReactNode; origin?: string; style?: CSSProperties }) {
  const k = useCameraScale();
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 60, pointerEvents: 'none', ...style }}>
      <div style={{ transformOrigin: origin, transform: `scale(${(1 / k).toFixed(4)})` }}>{children}</div>
    </div>
  );
}

export function tap(f: number, target: { x?: number; y?: number; at?: Query; dx?: number; dy?: number }, k: number, lead = 12, release = 20): CameraKey[] {
  return [
    { f: f - 1, ...target, k, move: lead },
    { f: f + release, ...target, k, move: release },
  ];
}

export function useScreenRect(query: Query | null | undefined): Rect | null {
  const rect = useRect(query);
  const camera = useCamera();
  if (!rect) return null;
  const box = camera.rectToBox(rect);
  return { x: box.x + BOX.x, y: box.y + BOX.y, w: box.w, h: box.h };
}

export function Probe({ name, at, f }: { name: string; at: Query; f: number }) {
  const frame = useFilmFrame();
  const rect = useScreenRect(frame === f ? at : null);
  const pane = useRect(frame === f ? at : null);
  useLayoutEffect(() => {
    if (frame === f && rect && pane) console.log(`[ledger] ${name} pane ${JSON.stringify({ x: Math.round(pane.x), y: Math.round(pane.y), w: Math.round(pane.w), h: Math.round(pane.h) })} screen ${JSON.stringify({ x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.w), h: Math.round(rect.h) })}`);
  }, [frame, f, rect, pane, name]);
  return null;
}
