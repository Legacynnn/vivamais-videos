import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { createElement, type ComponentType, type ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { focusPull } from '@/components/remocn/focus-pull';
import { hotSlabMorph } from '@/components/remocn/hot-slab-morph';
import { lensZoom, type LensZoomProps } from '@/components/remocn/lens-zoom';
import { lightBurnToLine, type LightBurnToLineProps } from '@/components/remocn/light-burn-to-line';
import { pressWarpDive } from '@/components/remocn/press-warp-dive';
import { pushThrough } from '@/components/remocn/push-through';
import { whipPan } from '@/components/remocn/whip-pan';
import { zoomBlur } from '@/components/remocn/zoom-blur';
import { C } from './brand';
import { LEDGER, type ScreenPoint, type ScreenRect } from './ledger';
import { wideRect } from './Frame';
import { WINDOW_RADIUS } from './pane';
import { PATIENT } from './story';
import { PRE_LAND, SWAP_IN_OUT, SwapContext, type CardSwap, type SwapKind, type SwapState } from './swap';
import { H, W, type SeamRow } from './timeline';

const DESK_W = 1280;
const DESK_H = 800;

export function toScreen(rect: ScreenRect): ScreenRect {
  const wide = wideRect(DESK_W, DESK_H);
  return { x: wide.x + rect.x * wide.s, y: wide.y + rect.y * wide.s, w: rect.w * wide.s, h: rect.h * wide.s };
}

export const pointToScreen = (point: ScreenPoint): ScreenPoint => {
  const rect = toScreen({ ...point, w: 0, h: 0 });
  return { x: rect.x, y: rect.y };
};

type Any = TransitionPresentation<Record<string, unknown>>;

export type NormRect = [number, number, number, number];

export const norm = (pane: ScreenRect): NormRect => {
  const rect = toScreen(pane);
  return [rect.x / W, rect.y / H, rect.w / W, rect.h / H];
};
export const normPoint = (pane: ScreenPoint): [number, number] => {
  const point = pointToScreen(pane);
  return [point.x / W, point.y / H];
};

// lensZoom and lightBurnToLine paint a black/sink backing behind the scene; the wrapper makes it transparent so the film ground shows.
function flat<P extends Record<string, unknown>>(inner: TransitionPresentation<P>): TransitionPresentation<P> {
  const Inner = inner.component as ComponentType<TransitionPresentationComponentProps<P>>;
  const Flat = (props: TransitionPresentationComponentProps<P>) => createElement(AbsoluteFill, { className: 'vm-flat-seam' }, createElement(Inner, props));
  return { ...inner, component: Flat };
}

export const open = () => pushThrough({ zoom: 1.9, blur: 10 });

export const back = () => zoomBlur({ blur: 12 });

export const device = () => whipPan({ direction: 'left', blur: 18 });

export const time = () => focusPull({ blur: 12 });

export const timeSkip = () => focusPull({ blur: 8 });

const LENS: LensZoomProps = {
  inScaleTo: 128,
  inFovTo: 0,
  inBlurTo: 0,
  inRotationTo: 0,
  outScaleFrom: 118,
  outFovFrom: 0,
  outBlurFrom: 0,
  outRotationFrom: 360,
  outRotationTo: 360,
  anticipateScale: 97,
  anticipatePortion: 0.25,
  shakeAmount: 0,
  redScale: 1,
  blueScale: 1,
};

const LENS_BLUR = 16;
const clampOpts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Lens rings and radial blur off (they print concentric copies); one gaussian blur carries the punch across the swap.
function soft<P extends Record<string, unknown>>(inner: TransitionPresentation<P>): TransitionPresentation<P> {
  const Inner = inner.component as ComponentType<TransitionPresentationComponentProps<P>>;
  const Soft = (props: TransitionPresentationComponentProps<P>) => {
    const p = props.presentationProgress;
    const blur =
      props.presentationDirection === 'exiting'
        ? interpolate(p, [0.18, 0.5], [0, LENS_BLUR], { ...clampOpts, easing: Easing.in(Easing.quad) })
        : interpolate(p, [0.5, 0.86], [LENS_BLUR, 0], { ...clampOpts, easing: Easing.out(Easing.quad) });
    const lift = props.presentationDirection === 'exiting' ? interpolate(p, [0.3, 0.5], [1, 1.08], clampOpts) : interpolate(p, [0.5, 0.75], [1.08, 1], clampOpts);
    return createElement(AbsoluteFill, { className: 'vm-flat-seam', style: blur > 0.05 ? { filter: `blur(${blur.toFixed(2)}px) brightness(${lift.toFixed(3)})` } : undefined }, createElement(Inner, props));
  };
  return { ...inner, component: Soft };
}

export const stage = () => soft(lensZoom(LENS));

export const card = (from: ScreenRect, to: ScreenRect) =>
  hotSlabMorph({ from: norm(from), to: norm(to), fromRadius: 0.008, toRadius: 0.014, hot: C.violet500, core: C.violet200, deep: C.violet800, haze: null, flood: 0.5, floodBlend: 'screen', seed: 4 });

export const press = (point: ScreenPoint) =>
  pressWarpDive({ point: normPoint(point), buttonRadius: 0.03, reach: 0.8, pinch: 1, dive: 3.2, orb: C.violet500, rim: 'rgba(255,255,255,0.55)' });

export const aiLight = (subject: ScreenRect, to: ScreenPoint) => {
  const props: LightBurnToLineProps = { origin: 'left', subject: norm(subject), to: normPoint(to), lineWidth: 0.42, lineHeight: 0.05, light: '#ffffff', bloom: C.violet300, sink: C.ground, count: 24, seed: 3 };
  return flat(lightBurnToLine(props));
};

function swapPresentation(kind: SwapKind, nav?: { from: string; to: string }, rect?: ScreenRect | null, card?: CardSwap): Any {
  const Swap = (props: TransitionPresentationComponentProps<Record<string, unknown>>) => {
    const T = props.presentationDurationInFrames;
    if (props.presentationDirection === 'entering' ? props.presentationProgress >= 1 : props.presentationProgress <= 0) return createElement(AbsoluteFill, null, props.children);
    const value: SwapState = { role: props.presentationDirection === 'exiting' ? 'exiting' : 'entering', kind, t: props.presentationProgress * T, T, from: nav?.from, to: nav?.to, rect, card };
    return createElement(SwapContext.Provider, { value }, createElement(AbsoluteFill, null, props.children));
  };
  return { component: Swap, props: {} };
}

function film(inner: Any): Any {
  const Inner = inner.component as ComponentType<TransitionPresentationComponentProps<Record<string, unknown>>>;
  const Film = (props: TransitionPresentationComponentProps<Record<string, unknown>>) => {
    if (props.presentationDirection === 'entering' ? props.presentationProgress >= 1 : props.presentationProgress <= 0) return createElement(Inner, props);
    const value: SwapState = { role: props.presentationDirection === 'exiting' ? 'exiting' : 'entering', kind: 'film', t: props.presentationProgress * props.presentationDurationInFrames, T: props.presentationDurationInFrames };
    return createElement(SwapContext.Provider, { value }, createElement(Inner, props));
  };
  return { ...inner, component: Film };
}

const SURFACE = '#f3f4fa';

const ramp = (p: number, from: number, to: number) => interpolate(p, [from, to], [0, 1], { ...clampOpts, easing: SWAP_IN_OUT });

function veil(opacity: number) {
  const win = toScreen({ x: 0, y: 0, w: DESK_W, h: DESK_H });
  return createElement('div', { style: { position: 'absolute', left: win.x, top: win.y, width: win.w, height: win.h, borderRadius: WINDOW_RADIUS * wideRect(DESK_W, DESK_H).s, background: SURFACE, opacity } });
}

const lerpRect = (a: ScreenRect, b: ScreenRect, e: number): ScreenRect => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e });

// Shows `source` (a screen rect of `children`) inside `rect`, scaled to cover it.
function cropped(children: ReactNode, source: ScreenRect, rect: ScreenRect, radius: number, opacity: number) {
  const s = Math.max(rect.w / source.w, rect.h / source.h);
  const tx = rect.x + rect.w / 2 - (source.x + source.w / 2) * s;
  const ty = rect.y + rect.h / 2 - (source.y + source.h / 2) * s;
  const clip = `inset(${rect.y.toFixed(2)}px ${(W - rect.x - rect.w).toFixed(2)}px ${(H - rect.y - rect.h).toFixed(2)}px ${rect.x.toFixed(2)}px round ${radius.toFixed(2)}px)`;
  return createElement(
    AbsoluteFill,
    { style: { clipPath: clip, opacity } },
    createElement(AbsoluteFill, { style: { transformOrigin: '0 0', transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(5)})` } }, children),
  );
}

// Precall → room: the desk settles to the window surface, the camera tile travels to the room's video pane, the room comes up around it. Never two screens at once.
function growPresentation(from: ScreenRect, to: ScreenRect, radius: number): Any {
  const Grow = (props: TransitionPresentationComponentProps<Record<string, unknown>>) => {
    const p = props.presentationProgress;
    const a = toScreen(from);
    const b = toScreen(to);
    const rect = lerpRect(a, b, ramp(p, 0.12, 0.72));
    const r = radius * wideRect(DESK_W, DESK_H).s;
    if (props.presentationDirection === 'exiting') {
      return createElement(AbsoluteFill, null, createElement(AbsoluteFill, null, props.children), veil(ramp(p, 0, 0.3)), cropped(props.children, a, rect, r, 1));
    }
    const room = ramp(p, 0.6, 0.95);
    return createElement(
      AbsoluteFill,
      null,
      room > 0.001 ? createElement(AbsoluteFill, { style: { opacity: room } }, props.children) : null,
      room < 0.999 ? cropped(props.children, b, rect, r, ramp(p, 0.2, 0.45)) : null,
    );
  };
  return { component: Grow, props: {} };
}

// Room → desk: the room settles to the window surface, then the desk comes up. Same window, no blur, no double exposure.
export function throughPresentation(): Any {
  const Through = (props: TransitionPresentationComponentProps<Record<string, unknown>>) => {
    const p = props.presentationProgress;
    if (props.presentationDirection === 'exiting') return createElement(AbsoluteFill, null, createElement(AbsoluteFill, null, props.children), veil(ramp(p, 0, 0.4)));
    const desk = ramp(p, 0.45, 1);
    return desk > 0.001 ? createElement(AbsoluteFill, { style: { opacity: desk } }, props.children) : null;
  };
  return { component: Through, props: {} };
}

export function seamPresentation(seam: SeamRow): Any {
  switch (seam.kind) {
    case 'page':
      return swapPresentation('page', seam.nav);
    case 'card':
      return swapPresentation('card', seam.nav, LEDGER.B.from, { name: PATIENT.name, land: PRE_LAND });
    case 'grow':
      return film(growPresentation(LEDGER.I.from, LEDGER.I.to, LEDGER.I.radius));
    case 'device':
      return film(device() as unknown as Any);
    default:
      return film(throughPresentation());
  }
}
