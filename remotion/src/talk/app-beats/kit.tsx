import { createContext, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { BEZEL, PHONE_H, PHONE_W, PhoneShell } from '../../jornada/ports/PhoneShell';
import { PHONE_SHADOW } from '../../prontuario/kit/PhoneStage';
import { useMeasured, type Device } from '../../prontuario/kit/Lift';
import { Tap, type Pt, type Tone } from '../../prontuario/kit/Tap';
import { HidePageBars, PAGES_CLASS, SystemBar } from '../../prontuario/ports/SystemBar';
import { EASE, lerp, ramp } from '../../kit/tokens';
import type { BeatCtx } from '../beats';
import { STORY_TEXT } from './story';


export type Focus = { a: number; b: number; align?: 'top' | 'bottom' };

export type FitOpts = { kMax?: number; cx?: number; top?: boolean };

const tallBox = (c: Pick<BeatCtx, 'w' | 'h'>) => c.h >= c.w * 1.4;

export function fit(c: Pick<BeatCtx, 'w' | 'h' | 'format'>, focus: Focus, opts: FitOpts = {}): Device {
  const tall = tallBox(c);
  const padT = c.h * 0.05;
  const padB = c.format === '9:16' && !tall ? c.h * 0.085 : c.h * 0.05;
  const kMax = Math.min(opts.kMax ?? 1.5, (c.w * 0.64) / PHONE_W);
  const avail = c.h - padT - padB;
  const cx = opts.cx ?? c.w / 2;
  if (avail / PHONE_H >= kMax) {
    const k = kMax;
    return { k, ox: cx - (PHONE_W * k) / 2, oy: opts.top ? padT : padT + (avail - PHONE_H * k) / 2 };
  }
  const k = Math.min(kMax, avail / (focus.b - focus.a));
  const oy = focus.align === 'bottom' ? Math.max(c.h - padB - PHONE_H * k, c.h - padB - (BEZEL + focus.b) * k) : Math.min(padT, padT - (BEZEL + focus.a) * k);
  return { k, ox: cx - (PHONE_W * k) / 2, oy };
}

export const fullBox = (c: Pick<BeatCtx, 'w' | 'h'>) => tallBox(c) || c.w >= c.h * 1.5;

export const lerpDevice = (a: Device, b: Device, p: number): Device => ({ ox: lerp(a.ox, b.ox, p), oy: lerp(a.oy, b.oy, p), k: lerp(a.k, b.k, p) });

export type Pairs = readonly (readonly [string, string])[];

export const RetextPairs = createContext<Pairs>([]);

export const swapText = (text: string, pairs: Pairs) => pairs.reduce((out, [from, to]) => (from && out.includes(from) ? out.split(from).join(to) : out), text);

export function retextTree(el: Node, pairs: Pairs) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
    const next = swapText(node.data, pairs);
    if (next !== node.data) node.data = next;
  }
}

const ORIGIN = new WeakMap<Text, string>();
const WRITTEN = new WeakMap<Text, string>();

export function useRetext(root: RefObject<HTMLElement | null>, pairs: readonly (readonly [string, string])[]) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
      const mine = WRITTEN.get(node) === node.data;
      const origin = mine ? (ORIGIN.get(node) ?? node.data) : node.data;
      ORIGIN.set(node, origin);
      const next = swapText(origin, pairs);
      if (node.data !== next) node.data = next;
      WRITTEN.set(node, next);
    }
  });
}

function Retexter({ root, pairs }: { root: RefObject<HTMLElement | null>; pairs: readonly (readonly [string, string])[] }) {
  useRetext(root, pairs);
  return null;
}

export function useHost(root: RefObject<HTMLElement | null>, find: (el: HTMLElement) => HTMLElement | null, mark?: string) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const next = root.current ? find(root.current) : null;
    if (next && mark && !next.hasAttribute(mark)) next.setAttribute(mark, '');
    if (next !== host) setHost(next);
  });
  return host;
}

const SELF_DEFAULT = 'talks/medico-ia/corpo-b.proxy.mp4@23.26';

function selfSource(opt: unknown) {
  const raw = typeof opt === 'string' && opt.trim() ? opt.trim() : SELF_DEFAULT;
  const [file, at] = raw.split('@');
  const known = getStaticFiles().some((s) => s.name === file);
  return known ? { file, at: Number(at) || 0 } : null;
}

function SelfVideo({ file, at, f, fps }: { file: string; at: number; f: number; fps: number }) {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <Sequence from={frame - Math.round(at * fps) - f} layout="none">
        <OffthreadVideo
          src={staticFile(file)}
          muted
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0%', transform: 'scaleX(-1) scale(1.7)', transformOrigin: '50% 28%' }}
        />
      </Sequence>
    </div>
  );
}

export function SelfView({ root, c }: { root: RefObject<HTMLElement | null>; c: BeatCtx }) {
  const src = selfSource(c.opts.self);
  const host = useHost(root, (el) => (src ? (el.querySelector('img[src*="prontuario/julia.jpg"]')?.parentElement ?? null) : null), 'data-ab-self');
  if (!src || !host) return null;
  return (
    <>
      <style>{'[data-ab-self] > img{visibility:hidden}'}</style>
      {createPortal(<SelfVideo file={src.file} at={src.at} f={c.f} fps={c.fps} />, host)}
    </>
  );
}

export type BeatTap = { T: number; at: string; ax?: number; ay?: number; tone?: Tone; exit?: Pt };

export function PhoneBeat({
  c,
  device,
  taps = [],
  retext = [],
  time = '14:42',
  bar = 'dark',
  children,
  extra,
}: {
  c: BeatCtx;
  device: Device;
  taps?: readonly BeatTap[];
  retext?: readonly (readonly [string, string])[];
  time?: string;
  bar?: 'dark' | 'light';
  children: ReactNode;
  extra?: (root: RefObject<HTMLDivElement | null>) => ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const live = taps.map((tap) => (c.f >= tap.T - 24 && c.f < tap.T + 8 ? `[data-press="${tap.at}"]` : null));
  const rects = useMeasured(root, live, c.f);
  const rise = ramp(c.f, 0, 22, EASE.out);
  const { ox, oy, k } = device;
  const pairs = [...retext, ...STORY_TEXT];
  return (
    <RetextPairs.Provider value={pairs}>
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${((1 - rise) * 48).toFixed(2)}px)` }}>
      <div ref={root} style={{ position: 'absolute', left: ox, top: oy, width: PHONE_W, height: PHONE_H, transform: `scale(${k.toFixed(5)})`, transformOrigin: '0 0' }}>
        <div className={PAGES_CLASS} style={{ position: 'absolute', inset: 0, isolation: 'isolate' }}>
          <PhoneShell shadow={PHONE_SHADOW}>
            <HidePageBars />
            {children}
            <SystemBar time={time} color={bar === 'light' ? '#FFFFFF' : '#0D0C12'} />
          </PhoneShell>
        </div>
      </div>
      <Retexter root={root} pairs={pairs} />
      {extra?.(root)}
      {taps.map((tap, index) => {
        const r = rects[index];
        if (!r) return null;
        const at = { x: ox + (r.x + r.w * (tap.ax ?? 0.5)) * k, y: oy + (r.y + r.h * (tap.ay ?? 0.5)) * k };
        return <Tap key={tap.T} T={tap.T} at={at} frame={c.f} tone={tap.tone} exit={tap.exit} />;
      })}
    </div>
    </RetextPairs.Provider>
  );
}
