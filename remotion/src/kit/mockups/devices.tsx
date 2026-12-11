import type { CSSProperties, ReactNode } from 'react';
import { COLOR } from '../tokens';
import { PHONE } from '../devices';

export { Phone, phonePlace } from '../devices';
export { DeviceContent, type ContentSource } from './shared';

export const SHADOW = '0 40px 80px rgba(34,8,74,.14), 0 8px 24px rgba(34,8,74,.08)';
export const SHADOW_EVEN = '0 0 90px rgba(34,8,74,.16), 0 0 24px rgba(34,8,74,.08)';

export const phoneOuter = (k: number) => ({ w: (PHONE.w + 2 * PHONE.bezel) * k, h: (PHONE.h + 2 * PHONE.bezel) * k });

export const MOCK_TABLET = { w: 834, h: 1194, bezel: 24, radius: 20 };

export const tabletOuter = (k: number, landscape = false) => {
  const w = (MOCK_TABLET.w + 2 * MOCK_TABLET.bezel) * k;
  const h = (MOCK_TABLET.h + 2 * MOCK_TABLET.bezel) * k;
  return landscape ? { w: h, h: w } : { w, h };
};

export const tabletScreen = (landscape = false) => (landscape ? { w: MOCK_TABLET.h, h: MOCK_TABLET.w } : { w: MOCK_TABLET.w, h: MOCK_TABLET.h });

export type MockTabletProps = { cx: number; cy: number; k: number; landscape?: boolean; rotation?: number; shadow?: string; children: ReactNode; style?: CSSProperties };

export function MockTablet({ cx, cy, k, landscape = false, rotation = 0, shadow = SHADOW, children, style }: MockTabletProps) {
  const b = MOCK_TABLET.bezel;
  const sc = tabletScreen(landscape);
  const o = tabletOuter(k, landscape);
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - o.w / 2,
        top: cy - o.h / 2,
        width: o.w,
        height: o.h,
        borderRadius: (MOCK_TABLET.radius + b) * k,
        background: COLOR.ink900,
        boxShadow: `${shadow}, inset 0 0 0 ${1.5 * k}px #3a3745`,
        transform: rotation ? `rotate(${rotation.toFixed(3)}deg)` : undefined,
        ...style,
      }}
    >
      <div style={{ position: 'absolute', left: b * k, top: b * k, width: sc.w * k, height: sc.h * k, borderRadius: MOCK_TABLET.radius * k, overflow: 'hidden', background: COLOR.white, transform: 'translateZ(0)' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: sc.w, height: sc.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
      </div>
      <div
        style={{
          position: 'absolute',
          width: 8 * k,
          height: 8 * k,
          borderRadius: 4 * k,
          background: '#1d1b26',
          boxShadow: `inset 0 0 0 ${1 * k}px #34313f`,
          ...(landscape ? { left: (b / 2 - 4) * k, top: o.h / 2 - 4 * k } : { top: (b / 2 - 4) * k, left: o.w / 2 - 4 * k }),
        }}
      />
    </div>
  );
}

export const LAPTOP = { w: 1440, h: 900, side: 22, top: 28, chin: 24, radius: 18, screenRadius: 6, base: 22 };

const LID_W = LAPTOP.w + 2 * LAPTOP.side;
const LID_H = LAPTOP.top + LAPTOP.h + LAPTOP.chin;

export const laptopOuter = (k: number) => ({ w: LID_W * k, h: (LID_H + LAPTOP.base) * k });

export type LaptopProps = { cx: number; cy: number; k: number; open?: number; glow?: number; shadow?: string; children: ReactNode; style?: CSSProperties };

export function Laptop({ cx, cy, k, open = 1, glow = 1, shadow = SHADOW, children, style }: LaptopProps) {
  const o = laptopOuter(k);
  const angle = -(1 - open) * 89;
  return (
    <div style={{ position: 'absolute', left: cx - o.w / 2, top: cy - o.h / 2, width: o.w, height: o.h, ...style }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: LID_H * k,
          width: LID_W * k,
          height: LAPTOP.base * k,
          borderRadius: `${3 * k}px ${3 * k}px ${26 * k}px ${26 * k}px`,
          background: 'linear-gradient(180deg, #e6e5ea 0%, #cfced5 45%, #b3b2ba 100%)',
          boxShadow: `${shadow}, inset 0 ${1.5 * k}px 0 rgba(255,255,255,.7)`,
        }}
      >
        <div style={{ position: 'absolute', left: LID_W * k * 0.5 - 110 * k, top: 0, width: 220 * k, height: 8 * k, borderRadius: `0 0 ${10 * k}px ${10 * k}px`, background: 'linear-gradient(180deg, #a3a2ab 0%, #bdbcc4 100%)' }} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: LID_W * k,
          height: LID_H * k,
          borderRadius: LAPTOP.radius * k,
          background: '#cbcad2',
          transformOrigin: '50% 100%',
          transform: open >= 1 ? undefined : `perspective(${7000 * k}px) rotateX(${angle.toFixed(3)}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div style={{ position: 'absolute', left: 2.5 * k, top: 2.5 * k, right: 2.5 * k, bottom: 2.5 * k, borderRadius: (LAPTOP.radius - 2) * k, background: '#0d0c12' }} />
        <div style={{ position: 'absolute', left: LID_W * k * 0.5 - 4 * k, top: (LAPTOP.top / 2 - 4) * k, width: 8 * k, height: 8 * k, borderRadius: 4 * k, background: '#1b1923', boxShadow: `inset 0 0 0 ${1 * k}px #2d2a38` }} />
        <div style={{ position: 'absolute', left: LAPTOP.side * k, top: LAPTOP.top * k, width: LAPTOP.w * k, height: LAPTOP.h * k, borderRadius: LAPTOP.screenRadius * k, overflow: 'hidden', background: '#08080c', transform: 'translateZ(0)' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: LAPTOP.w, height: LAPTOP.h, transform: `scale(${k})`, transformOrigin: '0 0', opacity: glow }}>{children}</div>
        </div>
      </div>
    </div>
  );
}
