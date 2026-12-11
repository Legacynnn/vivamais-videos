import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import * as S from '@paper-design/shaders-react';
import { continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import brand from '../../../../brand/tokens.json';
import saved from '../../../../brand/effects.json';
import catalog from './catalog.gen.json';

export type FxParams = Record<string, unknown>;
export type FxLayer = { id: string; effect: string; params: FxParams; opacity?: number; blend?: string; hidden?: boolean };
export type FxSaved = { id: string; name: string; effect: string; params: FxParams; stack?: FxLayer[]; tags?: string[] };

type Def = { brand: FxParams; animated: boolean; sizing: boolean; css: boolean; image: boolean };
const DEFS = catalog as unknown as Record<string, Def>;
export const SAVED = saved as unknown as FxSaved[];

const palette = brand.color as unknown as Record<string, string | Record<string, string>>;
const REF = /\{([\w-]+(?:\.[\w-]+)?)\}(?:\/(\d{1,3}))?/g;

const tokenHex = (path: string, depth = 0): string | undefined => {
  if (depth > 6) return undefined;
  const [head, step] = path.split('.');
  const entry = palette[head];
  const raw = step ? (typeof entry === 'object' ? entry[step] : undefined) : typeof entry === 'string' ? entry : undefined;
  if (!raw) return undefined;
  const inner = /^\{([\w-]+(?:\.[\w-]+)?)\}$/.exec(raw);
  return inner ? tokenHex(inner[1], depth + 1) : raw;
};

const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0');

export const fxColor = (value: string): string =>
  value.includes('{')
    ? value.replace(REF, (m, path: string, alpha?: string) => {
        const hex = tokenHex(path);
        if (!hex) return m;
        const a = alpha ? Math.min(100, Number(alpha)) / 100 : 1;
        return a >= 1 || !/^#[0-9a-f]{6}$/i.test(hex) ? hex : `${hex}${hex2(a * 255)}`;
      })
    : value;

const LOGOS: Record<string, string> = { symbolViolet: 'simbolo-violeta.svg', symbolWhite: 'simbolo-branco.svg', symbolColor: 'simbolo-cor.svg' };
const logoUrl = (key: string) => (LOGOS[key] ? staticFile(`kit/logos/${LOGOS[key]}`) : '');

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

export const GRAIN_TILE = GRAIN;

const nextFrames = (n: number) =>
  new Promise<void>((done) => {
    const step = (left: number) => (left <= 0 ? done() : requestAnimationFrame(() => step(left - 1)));
    step(n);
  });

function useSettled(key: string, extra?: Promise<unknown>) {
  const [handle] = useState(() => delayRender('fx draw'));
  const first = useRef(true);
  useLayoutEffect(() => {
    if (!first.current) {
      const h = delayRender('fx redraw');
      Promise.all([nextFrames(3), extra]).then(() => setTimeout(() => continueRender(h), 40));
    }
  }, [key]);
  useEffect(() => {
    Promise.all([nextFrames(4), extra])
      .then(() => new Promise((r) => setTimeout(r, 120)))
      .then(() => {
        first.current = false;
        continueRender(handle);
      });
  }, []);
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | undefined>((resolve) => {
    if (!src) return resolve(undefined);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(undefined);
    img.src = src;
  });

const merged = (effect: string, params: FxParams): FxParams => {
  const def = DEFS[effect];
  const presets = (S as unknown as Record<string, { params?: FxParams }[] | undefined>)[`${effect}Presets`];
  return { ...(presets?.[0]?.params ?? {}), ...(def?.brand ?? {}), ...params };
};

const num = (p: FxParams, k: string, d: number) => Number(p[k] ?? d);
const col = (p: FxParams, k: string, d = '#000') => fxColor(String(p[k] ?? d));

const FILL: CSSProperties = { position: 'absolute', inset: 0, overflow: 'hidden' };

function gradientCss(p: FxParams): string {
  const stops = ((p.stops as string[] | undefined) ?? [])
    .map((s) => {
      const m = /^(.*?)\s+(-?[\d.]+%)$/.exec(s.trim());
      return m ? `${fxColor(m[1])} ${m[2]}` : fxColor(s);
    })
    .join(', ');
  const angle = num(p, 'angle', 180);
  const at = `${num(p, 'cx', 50)}% ${num(p, 'cy', 50)}%`;
  if (p.type === 'radial') return `radial-gradient(circle at ${at}, ${stops})`;
  if (p.type === 'conic') return `conic-gradient(from ${angle}deg at ${at}, ${stops})`;
  return `linear-gradient(${angle}deg, ${stops})`;
}

function LogoPattern({ p }: { p: FxParams }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const src = logoUrl(String(p.variant ?? 'symbolWhite'));
  const ready = useRef<Promise<void>>(Promise.resolve());
  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    ready.current = loadImage(src).then((img) => {
      const w = el.parentElement?.offsetWidth ?? 1080;
      const h = el.parentElement?.offsetHeight ?? 1920;
      el.width = w;
      el.height = h;
      if (!img) return;
      const ctx = el.getContext('2d')!;
      const size = num(p, 'size', 72);
      const gap = num(p, 'gap', 110);
      const ratio = (img.naturalWidth || 1) / (img.naturalHeight || 1);
      const iw = ratio >= 1 ? size : size * ratio;
      const ih = ratio >= 1 ? size / ratio : size;
      const cell = Math.max(8, size + gap);
      ctx.translate(w / 2, h / 2);
      ctx.rotate((num(p, 'rotation', 0) * Math.PI) / 180);
      const count = Math.ceil(Math.hypot(w, h) / cell) + 1;
      for (let r = -count; r <= count; r += 1) {
        const shift = p.stagger && r % 2 ? cell / 2 : 0;
        for (let q = -count; q <= count; q += 1) ctx.drawImage(img, q * cell + shift - iw / 2, r * cell - ih / 2, iw, ih);
      }
    });
  }, [src, frame === 0]);
  useSettled('logo', ready.current);
  return <canvas ref={canvas} style={{ display: 'block', width: '100%', height: '100%' }} />;
}

function Css({ effect, p }: { effect: string; p: FxParams }) {
  switch (effect) {
    case 'solid':
      return <div style={{ ...FILL, background: col(p, 'color') }} />;
    case 'glow': {
      const size = num(p, 'size', 70);
      const soft = num(p, 'softness', 70);
      return <div style={{ ...FILL, background: `radial-gradient(${size}% ${size}% at ${num(p, 'x', 50)}% ${num(p, 'y', 50)}%, ${col(p, 'color')} 0%, transparent ${Math.max(1, 100 - soft * 0.6)}%)` }} />;
    }
    case 'grain':
      return <div style={{ ...FILL, backgroundImage: GRAIN, backgroundSize: `${num(p, 'scale', 240)}px`, opacity: num(p, 'amount', 0.35) }} />;
    case 'vignette':
      return <div style={{ ...FILL, background: `radial-gradient(ellipse at center, transparent ${num(p, 'size', 45)}%, ${col(p, 'color')} 100%)`, opacity: num(p, 'amount', 0.75) }} />;
    case 'lines': {
      const w = num(p, 'width', 2);
      return <div style={{ ...FILL, background: `repeating-linear-gradient(${num(p, 'angle', 135)}deg, ${col(p, 'color')} 0 ${w}px, transparent ${w}px ${w + num(p, 'gap', 28)}px)` }} />;
    }
    case 'logoPattern':
      return (
        <div style={FILL}>
          <LogoPattern p={p} />
        </div>
      );
    default:
      return null;
  }
}

const shaderName = (id: string) => id.charAt(0).toUpperCase() + id.slice(1);

function Shader({ effect, params, ms }: { effect: string; params: FxParams; ms: number }) {
  const def = DEFS[effect];
  const Component = (S as unknown as Record<string, React.ComponentType<Record<string, unknown>> | undefined>)[shaderName(effect)];
  const p = merged(effect, params);
  const props: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(p)) {
    if (key === 'image') continue;
    if (typeof value === 'string' && value.includes('{')) props[key] = fxColor(value);
    else if (Array.isArray(value)) props[key] = value.map((v) => fxColor(String(v)));
    else props[key] = value;
  }
  const raw = String(p.image ?? '');
  const image = def.image && raw.startsWith('logo:') ? logoUrl(raw.slice(5)) : '';
  const preload = useRef<Promise<unknown> | undefined>(undefined);
  if (preload.current === undefined) preload.current = image ? loadImage(image) : Promise.resolve();
  useSettled(`${effect}:${Math.round(ms)}`, preload.current);
  if (def.image) {
    if (!image) return null;
    props.image = image;
    props.suspendWhenProcessingImage = true;
  }
  const speed = def.animated ? Number(p.speed ?? 1) : 0;
  props.speed = 0;
  props.frame = num(p, 'frame', 0) + ms * speed;
  if (!Component) return null;
  return <Component {...props} style={{ width: '100%', height: '100%' }} webGlContextAttributes={{ preserveDrawingBuffer: true }} />;
}

export function FxLayerView({ layer, ms }: { layer: FxLayer; ms: number }) {
  const def = DEFS[layer.effect];
  if (!def || layer.hidden) return null;
  let inner = null;
  if (layer.effect === 'gradient') {
    const p = merged('gradient', layer.params);
    inner = (
      <div style={{ ...FILL, background: gradientCss(p) }}>
        {num(p, 'grain', 0) > 0 ? <div style={{ ...FILL, backgroundImage: GRAIN, backgroundSize: '240px', mixBlendMode: 'overlay', opacity: num(p, 'grain', 0) }} /> : null}
      </div>
    );
  } else if (def.css) inner = <Css effect={layer.effect} p={merged(layer.effect, layer.params)} />;
  else if (layer.effect !== 'ascii') inner = <Shader effect={layer.effect} params={layer.params} ms={ms} />;
  if (!inner) return null;
  return (
    <div style={{ ...FILL, opacity: layer.opacity ?? 1, mixBlendMode: layer.blend as CSSProperties['mixBlendMode'] }}>{inner}</div>
  );
}

export const fxStack = (fx: FxSaved): FxLayer[] => (fx.effect === 'stack' || fx.stack?.length ? (fx.stack ?? []) : [{ id: 'one', effect: fx.effect, params: fx.params }]);

export function FxView({ fx, ms }: { fx: FxSaved; ms: number }) {
  return (
    <div style={{ ...FILL, isolation: 'isolate' }}>
      {fxStack(fx).map((layer) => (
        <FxLayerView key={layer.id} layer={layer} ms={ms} />
      ))}
    </div>
  );
}
