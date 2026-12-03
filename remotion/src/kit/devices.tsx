import type { ReactNode } from 'react';
import { COLOR, type Pt, type Rect } from './tokens';

export type Place = { ox: number; oy: number; k: number };

export const PHONE = { w: 402, h: 874, bezel: 10, radius: 44 };
export const DESK = { w: 1440, h: 900, chrome: 36, radius: 14 };

export const phonePlace = (cx: number, cy: number, k: number): Place => ({ ox: cx - (PHONE.w / 2) * k, oy: cy - (PHONE.h / 2) * k, k });

export const deskPlace = (cx: number, cy: number, k: number): Place => ({
  ox: cx - (DESK.w / 2) * k,
  oy: cy - ((DESK.h + DESK.chrome) / 2) * k + DESK.chrome * k,
  k,
});

export const toCanvas = (r: Rect, p: Place): Rect => ({ x: p.ox + r.x * p.k, y: p.oy + r.y * p.k, w: r.w * p.k, h: r.h * p.k });
export const pointOn = (p: Place, x: number, y: number): Pt => ({ x: p.ox + x * p.k, y: p.oy + y * p.k });

const SHADOW = '0 40px 80px rgba(34,8,74,.14), 0 8px 24px rgba(34,8,74,.08)';

export function Phone({ place, children }: { place: Place; children: ReactNode }) {
  const { ox, oy, k } = place;
  const b = PHONE.bezel;
  return (
    <div
      style={{
        position: 'absolute',
        left: ox - b * k,
        top: oy - b * k,
        width: (PHONE.w + 2 * b) * k,
        height: (PHONE.h + 2 * b) * k,
        borderRadius: (PHONE.radius + b) * k,
        background: COLOR.ink900,
        boxShadow: `${SHADOW}, inset 0 0 0 ${1.5 * k}px #3a3745`,
      }}
    >
      <div style={{ position: 'absolute', left: b * k, top: b * k, width: PHONE.w * k, height: PHONE.h * k, borderRadius: PHONE.radius * k, overflow: 'hidden', background: COLOR.white }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
      </div>
    </div>
  );
}

export function Desktop({ place, children }: { place: Place; children: ReactNode }) {
  const { ox, oy, k } = place;
  const c = DESK.chrome;
  return (
    <div
      style={{
        position: 'absolute',
        left: ox,
        top: oy - c * k,
        width: DESK.w * k,
        height: (DESK.h + c) * k,
        borderRadius: DESK.radius * k,
        overflow: 'hidden',
        background: COLOR.white,
        boxShadow: `${SHADOW}, 0 0 0 ${1.5 * k}px ${COLOR.ink200}`,
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, width: DESK.w, height: c, transform: `scale(${k})`, transformOrigin: '0 0', background: COLOR.ink100, display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 16 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 11, height: 11, borderRadius: 6, background: COLOR.ink200 }} />
        ))}
        <div style={{ marginLeft: 20, width: 420, height: 20, borderRadius: 10, background: COLOR.white }} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: c * k, width: DESK.w, height: DESK.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
}
