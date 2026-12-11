import type { CSSProperties } from 'react';
import { useCurrentFrame } from 'remotion';
import brand from '../../../../brand/tokens.json';
import { Crop } from '../screen';
import { PANES, isDesk, shotRect, shotRadius } from '../shots';
import { EASE, clamp01, lerp, ramp, type Rect } from '../tokens';

export type ToastSide = 'top' | 'bottom';

export type ToastItem = { src: string; from: number; to?: number; rect?: Rect; stackTop?: number; radius?: number };

export const TOAST = { in: 10, out: 8, drop: 24, behind: 0.95 };

const SHADOW: Record<ToastSide, string> = {
  top: `0 8px 24px ${brand.color.ink['950']}1a`,
  bottom: '0 4px 12px rgba(0,0,0,0.1)',
};

export const toastRect = (src: string): Rect => {
  if (isDesk(src)) {
    const r = (PANES as Record<string, Record<string, Rect>>)[src]?.toast;
    if (!r) throw new Error(`no PANES.${src}.toast`);
    return r;
  }
  return shotRect(src, 'toast');
};

const toastRadius = (src: string) => (isDesk(src) ? 10 : shotRadius(src, 'toast') || 16);

function Card({ src, rect, radius, side, style }: { src: string; rect: Rect; radius: number; side: ToastSide; style: CSSProperties }) {
  return (
    <div style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: radius, boxShadow: SHADOW[side], ...style }}>
      <Crop id={src} rect={rect} radius={radius} />
    </div>
  );
}

export function ToastIn({ toasts, side }: { toasts: readonly ToastItem[]; side?: ToastSide }) {
  const frame = useCurrentFrame();
  const items = [...toasts].sort((a, b) => a.from - b.from);
  return (
    <>
      {items.map((t, i) => {
        if (frame < t.from || (t.to !== undefined && frame >= t.to + TOAST.out)) return null;
        const s: ToastSide = side ?? (isDesk(t.src) ? 'bottom' : 'top');
        const rect = t.rect ?? toastRect(t.src);
        const radius = t.radius ?? toastRadius(t.src);
        const pin = ramp(frame, t.from, t.from + TOAST.in, EASE.out);
        const pout = t.to === undefined ? 0 : ramp(frame, t.to, t.to + TOAST.out, EASE.in);
        const dir = s === 'top' ? -1 : 1;
        const inTravel = s === 'top' ? TOAST.drop : rect.h + TOAST.drop;
        const outTravel = s === 'top' ? TOAST.drop : rect.h * 0.5;
        let dy = dir * (inTravel * (1 - pin) + outTravel * pout);
        let k = 1;
        const next = items[i + 1];
        if (s === 'bottom' && next && frame >= next.from) {
          const q = ramp(frame, next.from, next.from + TOAST.in, EASE.out);
          const top = next.stackTop ?? (next.rect ?? toastRect(next.src)).y - 13;
          k = lerp(1, TOAST.behind, q);
          dy += lerp(0, top + rect.h * TOAST.behind - (rect.y + rect.h), q);
        }
        const alpha = clamp01(pin * 1.6) * (1 - pout);
        return (
          <Card
            key={`${t.src}-${t.from}`}
            src={t.src}
            rect={rect}
            radius={radius}
            side={s}
            style={{ opacity: alpha, transformOrigin: '50% 100%', transform: `translateY(${dy.toFixed(2)}px) scale(${k.toFixed(4)})`, zIndex: i + 1 }}
          />
        );
      })}
    </>
  );
}
