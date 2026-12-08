import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { toCanvas, type Place } from '../devices';
import { COLOR, EASE, ramp, type Rect } from '../tokens';
import { Chip } from './ui';

export function Stage({ from = 4, floorY = 1560, children }: { from?: number; floorY?: number; children: ReactNode }) {
  const frame = useCurrentFrame();
  const p = ramp(frame, from, from + 22, EASE.out);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, width: 800, top: floorY - 30, height: 60, borderRadius: '50%', background: COLOR.violet200, opacity: 0.55 * p, transform: `scaleX(${0.7 + 0.3 * p})` }} />
      <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - p) * 70}px)` }}>{children}</div>
    </>
  );
}

export function Spotlight({ place, rect, from, label, pad = 10, radius = 20 }: { place: Place; rect: Rect; from: number; label: string; pad?: number; radius?: number }) {
  const frame = useCurrentFrame();
  const p = ramp(frame, from, from + 14, EASE.out);
  const l = ramp(frame, from + 10, from + 22, EASE.out);
  const c = toCanvas(rect, place);
  const x = c.x - pad;
  const y = c.y - pad;
  const w = c.w + pad * 2;
  const h = c.h + pad * 2;
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 40 }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius * place.k + pad, border: `6px solid ${COLOR.violet500}`, boxSizing: 'border-box', opacity: p, transform: `scale(${1.06 - 0.06 * p})` }} />
      <div style={{ position: 'absolute', left: x + w / 2, top: y + h + 26, transform: `translate(-50%, ${(1 - l) * 12}px)`, opacity: l }}>
        <Chip tone="solid" size={34}>
          {label}
        </Chip>
      </div>
    </div>
  );
}
