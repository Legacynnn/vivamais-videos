import type { ReactNode } from 'react';
import { COLOR, type Pt, type Rect } from './tokens';

export type Place = { ox: number; oy: number; k: number };

export const PHONE = { w: 402, h: 874, bezel: 10, radius: 44 };
export const DESK = { w: 1440, h: 900, chrome: 36, radius: 14 };
export const TABLET = { w: 1440, h: 900, bezel: 14, radius: 22 };

export const phonePlace = (cx: number, cy: number, k: number): Place => ({ ox: cx - (PHONE.w / 2) * k, oy: cy - (PHONE.h / 2) * k, k });

export const deskPlace = (cx: number, cy: number, k: number): Place => ({
  ox: cx - (DESK.w / 2) * k,
  oy: cy - ((DESK.h + DESK.chrome) / 2) * k + DESK.chrome * k,
  k,
});

export const tabletPlace = (cx: number, cy: number, k: number): Place => ({ ox: cx - (TABLET.w / 2) * k, oy: cy - (TABLET.h / 2) * k, k });

export const deskRect = (p: Place): Rect => ({ x: p.ox, y: p.oy - DESK.chrome * p.k, w: DESK.w * p.k, h: (DESK.h + DESK.chrome) * p.k });

export const toCanvas =(r: Rect, p: Place): Rect => ({ x: p.ox + r.x * p.k, y: p.oy + r.y * p.k, w: r.w * p.k, h: r.h * p.k });
export const pointOn = (p: Place, x: number, y: number): Pt => ({ x: p.ox + x * p.k, y: p.oy + y * p.k });

const SHADOW = '0 40px 80px rgba(34,8,74,.14), 0 8px 24px rgba(34,8,74,.08)';

export const URL_BAR = 44;

export const urlPlace = (p: Place): Place => ({ ...p, oy: p.oy + URL_BAR * p.k });

function UrlBar({ url }: { url: string }) {
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: URL_BAR, background: COLOR.ink100, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `inset 0 -1px 0 ${COLOR.ink200}` }}>
      <div style={{ width: PHONE.w - 64, height: 30, borderRadius: 15, background: COLOR.white, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '0 14px', boxSizing: 'border-box', overflow: 'hidden' }}>
        <svg width="10" height="12" viewBox="0 0 10 12" style={{ flex: 'none' }}>
          <rect x="0.5" y="5" width="9" height="6.5" rx="1.6" fill={COLOR.ink600} />
          <path d="M2.6 5V3.6a2.4 2.4 0 0 1 4.8 0V5" fill="none" stroke={COLOR.ink600} strokeWidth="1.3" />
        </svg>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, fontSize: 13, lineHeight: '16px', color: COLOR.ink600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{url}</span>
      </div>
    </div>
  );
}

export function Phone({ place, url, children }: { place: Place; url?: string; children: ReactNode }) {
  const { ox, oy, k } = place;
  const b = PHONE.bezel;
  const page = url ? (
    <>
      <div style={{ position: 'absolute', left: 0, top: URL_BAR, width: PHONE.w, height: PHONE.h - URL_BAR, overflow: 'hidden' }}>{children}</div>
      <UrlBar url={url} />
    </>
  ) : (
    children
  );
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
        <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>{page}</div>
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

export function Tablet({ place, children }: { place: Place; children: ReactNode }) {
  const { ox, oy, k } = place;
  const b = TABLET.bezel;
  return (
    <div
      style={{
        position: 'absolute',
        left: ox - b * k,
        top: oy - b * k,
        width: (TABLET.w + 2 * b) * k,
        height: (TABLET.h + 2 * b) * k,
        borderRadius: (TABLET.radius + b) * k,
        background: COLOR.ink900,
        boxShadow: `${SHADOW}, inset 0 0 0 ${1.5 * k}px #3a3745`,
      }}
    >
      <div style={{ position: 'absolute', left: b * k, top: b * k, width: TABLET.w * k, height: TABLET.h * k, borderRadius: TABLET.radius * k, overflow: 'hidden', background: COLOR.white }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: TABLET.w, height: TABLET.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
      </div>
    </div>
  );
}
