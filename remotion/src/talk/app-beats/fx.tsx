import { useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { continueRender, delayRender } from 'remotion';
import { Tick02Icon } from '@hugeicons/core-free-icons';
import { PHONE_W } from '../../jornada/ports/PhoneShell';
import type { Device } from '../../prontuario/kit/Lift';
import { AiOrb, type AiOrbState } from '../../prontuario/ports/AiOrb';
import { HugeIcon } from '../../prontuario/ports/HugeIcon';
import { COLOR, EASE, FONT, lerp, ramp } from '../../kit/tokens';
import type { BeatCtx } from '../beats';
import { RetextPairs, fit, retextTree, type Focus } from './kit';

export type Lane = { x: number; y: number; w: number; h: number };

export type Stage = { device: Device; lane: Lane; u: number; wide: boolean };

export function stage(c: BeatCtx, focus: Focus, opts: { kMax?: number; cx?: number } = {}): Stage {
  const tall = c.h >= c.w * 1.4;
  const wide = c.w >= c.h * 1.5;
  const split916 = c.format === '9:16' && !tall;
  const reserve = tall ? c.h * 0.22 : wide ? c.h * 0.14 : split916 ? 70 : 40;
  const kMax = opts.kMax ?? (split916 ? 1.36 : tall ? 1.45 : wide ? 1.4 : 1.3);
  const cx = opts.cx ?? c.w * (wide ? 0.33 : 0.37);
  const device = fit(c, focus, { kMax, cx, top: tall || wide });
  const x = device.ox + PHONE_W * device.k + 24;
  const bottom = tall ? c.h * 0.555 : c.h - reserve;
  return { device, lane: { x, y: 44, w: c.w - 28 - x, h: bottom - 44 }, u: Math.min(c.w, c.h) / 1000, wide: c.w - 28 - x > 560 };
}

export const SHADOW = '0 18px 48px rgba(34,8,74,.16), 0 2px 6px rgba(34,8,74,.06)';

const enter = (f: number, at: number) => ramp(f, at, at + 16, EASE.out);

export function Float({ s, c, f, at, until, y, dx = 0, children, z = 25 }: { s: Stage; c: BeatCtx; f: number; at: number; until?: number; y: number; dx?: number; children: ReactNode; z?: number }) {
  const p = enter(f, at);
  const q = until === undefined ? 0 : ramp(f, until, until + 12, EASE.in);
  if (p <= 0 || q >= 1) return null;
  const place: CSSProperties = s.wide ? { left: s.lane.x + 24 * s.u + dx } : { right: 28 - dx };
  return (
    <div style={{ position: 'absolute', top: s.lane.y + y, ...place, zIndex: z, opacity: p * (1 - q), transform: `translateY(${((1 - p) * 22 * s.u).toFixed(2)}px) scale(${(0.94 + 0.06 * p).toFixed(4)})`, transformOrigin: s.wide ? '0 50%' : '100% 50%' }}>
      {children}
    </div>
  );
}

export const ALERT_RED = '#EF4444';

export function Pill({ u, children, tone = 'white', size = 30 }: { u: number; children: ReactNode; tone?: 'white' | 'violet' | 'tile' | 'red'; size?: number }) {
  const bg = tone === 'violet' ? COLOR.violet600 : tone === 'red' ? ALERT_RED : tone === 'tile' ? COLOR.tile : COLOR.white;
  const ink = tone === 'violet' || tone === 'red' ? COLOR.white : COLOR.ink900;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14 * u, padding: `${16 * u}px ${28 * u}px`, borderRadius: 999, background: bg, boxShadow: SHADOW, fontFamily: FONT.body, fontWeight: 500, fontSize: size * u, lineHeight: 1.15, letterSpacing: '-0.01em', color: ink, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
}

export function Dot({ u, color, size = 14 }: { u: number; color: string; size?: number }) {
  return <span style={{ width: size * u, height: size * u, borderRadius: 999, background: color, flexShrink: 0 }} />;
}

export function Orb({ u, size, state, f }: { u: number; size: number; state: AiOrbState; f: number }) {
  return <AiOrb size={size * u} state={state} t={f} />;
}

export function Check({ u, p, size = 34 }: { u: number; p: number; size?: number }) {
  return (
    <span style={{ position: 'relative', width: size * u, height: size * u, flexShrink: 0 }}>
      <span style={{ position: 'absolute', inset: 0, borderRadius: 999, boxShadow: `inset 0 0 0 ${2.5 * u}px ${COLOR.violet200}` }} />
      <span style={{ position: 'absolute', inset: 0, borderRadius: 999, background: COLOR.violet600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p.toFixed(4)})`, opacity: p > 0 ? 1 : 0 }}>
        <HugeIcon icon={Tick02Icon} size={size * 0.6 * u} strokeWidth={2.6} color={COLOR.white} />
      </span>
    </span>
  );
}

export function Card({ u, children, style }: { u: number; children: ReactNode; style?: CSSProperties }) {
  return <div style={{ background: COLOR.white, borderRadius: 28 * u, boxShadow: SHADOW, padding: `${22 * u}px ${26 * u}px`, boxSizing: 'border-box', ...style }}>{children}</div>;
}

export const text = (u: number, size: number, weight: 400 | 500 = 500, color: string = COLOR.ink900, display = false): CSSProperties => ({
  fontFamily: display ? FONT.display : FONT.body,
  fontWeight: weight,
  fontSize: size * u,
  lineHeight: 1.22,
  letterSpacing: display ? '-0.025em' : '-0.005em',
  color,
});

export type At = { x: (w: number) => number; y: (h: number) => number };

export const laneAt = (s: Stage, c: BeatCtx, y: number): At => ({
  x: (w) => (s.wide ? s.lane.x + 24 * s.u : c.w - 28 - w),
  y: () => s.lane.y + y,
});

const STRIP = ['data-press', 'data-lift', 'data-pane', 'data-ghost', 'data-ab-docs', 'data-ab-dx', 'data-ab-self'];

export function useFontsReady() {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('beat fonts'));
  useEffect(() => {
    let live = true;
    void document.fonts.ready.then(() => {
      if (live) setReady(true);
      continueRender(handle);
    });
    return () => {
      live = false;
      continueRender(handle);
    };
  }, [handle]);
  return ready;
}

export function Lift({
  root,
  device,
  f,
  find,
  from,
  to,
  at,
  scale = 1.3,
  pad = 10,
  radius = 16,
  badge,
  clean,
  ring = COLOR.violet300,
}: {
  root: RefObject<HTMLDivElement | null>;
  device: Device;
  f: number;
  find: (el: HTMLElement) => HTMLElement | null;
  from: number;
  to?: number;
  at: At;
  scale?: number;
  pad?: number;
  radius?: number;
  badge?: ReactNode;
  clean?: (clone: HTMLElement) => void;
  ring?: string;
}) {
  const [tries, setTries] = useState(0);
  useFontsReady();
  const pairs = useContext(RetextPairs);
  const card = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const back = to === undefined ? 0 : ramp(f, to, to + 10, EASE.inOut);
  const p = f < from ? 0 : ramp(f, from, from + 12, EASE.pop) * (1 - back);
  useLayoutEffect(() => {
    const r = root.current;
    const cd = card.current;
    const inn = inner.current;
    const sl = slot.current;
    if (!r || !cd || !inn || !sl) return;
    const el = p > 0.001 ? find(r) : null;
    if (!el) {
      if (p > 0.001 && tries < 3) setTries(tries + 1);
      cd.style.display = 'none';
      sl.style.display = 'none';
      return;
    }
    const rr = r.getBoundingClientRect();
    const sc = rr.width / r.offsetWidth || 1;
    const er = el.getBoundingClientRect();
    const local = { x: (er.left - rr.left) / sc, y: (er.top - rr.top) / sc, w: er.width / sc, h: er.height / sc };
    const k = device.k;
    const from0 = { x: device.ox + (local.x - pad) * k, y: device.oy + (local.y - pad) * k, w: (local.w + 2 * pad) * k, h: (local.h + 2 * pad) * k };
    const tw = from0.w * scale;
    const th = from0.h * scale;
    const to0 = { x: at.x(tw), y: at.y(th), w: tw, h: th };
    const w = lerp(from0.w, to0.w, p);
    const h = lerp(from0.h, to0.h, p);
    const z = w / (local.w + 2 * pad);
    Object.assign(cd.style, { display: 'block', left: `${lerp(from0.x, to0.x, p)}px`, top: `${lerp(from0.y, to0.y, p)}px`, width: `${w}px`, height: `${h}px`, borderRadius: `${radius * z}px`, boxShadow: `0 0 0 ${ring === COLOR.violet300 ? 1.5 : 3}px ${ring}, 0 26px 64px rgba(34,8,74,${(0.2 * p).toFixed(3)})` });
    const clone = el.cloneNode(true) as HTMLElement;
    for (const node of [clone, ...clone.querySelectorAll<HTMLElement>('*')]) for (const name of STRIP) node.removeAttribute(name);
    Object.assign(clone.style, { width: `${local.w}px`, margin: '0', opacity: '1', transform: 'none', maxHeight: 'none' });
    retextTree(clone, pairs);
    clean?.(clone);
    inn.replaceChildren(clone);
    Object.assign(inn.style, { width: `${local.w}px`, left: `${pad * z}px`, top: `${pad * z}px`, transform: `scale(${z})` });
    Object.assign(sl.style, { display: 'block', left: `${device.ox + local.x * k - 4}px`, top: `${device.oy + local.y * k - 4}px`, width: `${local.w * k + 8}px`, height: `${local.h * k + 8}px`, borderRadius: `${radius * k * 0.75}px`, opacity: String(Math.min(1, p * 2)) });
  });
  return (
    <>
      <div ref={slot} style={{ position: 'absolute', display: 'none', boxSizing: 'border-box', border: `2px dashed ${ring === COLOR.violet300 ? COLOR.violet400 : ring}`, zIndex: 24, pointerEvents: 'none' }} />
      <div ref={card} style={{ position: 'absolute', display: 'none', background: COLOR.white, overflow: 'visible', zIndex: 30 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', overflow: 'hidden' }}>
          <div ref={inner} style={{ position: 'absolute', transformOrigin: '0 0' }} />
        </div>
        {badge}
      </div>
    </>
  );
}

export function Badge({ u, p, children, tone = 'violet' }: { u: number; p: number; children: ReactNode; tone?: 'violet' | 'white' | 'red' }) {
  return (
    <div style={{ position: 'absolute', left: 22 * u, top: -10 * u, transform: `translateY(-100%) scale(${(0.6 + 0.4 * p).toFixed(4)})`, transformOrigin: '0 100%', opacity: p }}>
      <Pill u={u} tone={tone} size={24}>
        {children}
      </Pill>
    </div>
  );
}

export { enter };
