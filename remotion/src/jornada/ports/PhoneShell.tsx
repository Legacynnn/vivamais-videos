import type { ReactNode } from 'react';
import { C } from '../kit/brand';

export const PHONE_W = 410;
export const PHONE_H = 864;
export const BEZEL = 10;
export const SCREEN_W = 390;
export const SCREEN_H = 844;

export function PhoneShell({ children, shadow = '0 50px 100px -30px rgb(0 0 0 / 0.55), 0 0 0 1px rgb(255 255 255 / 0.1) inset' }: { children: ReactNode; shadow?: string }) {
  return (
    <div style={{ position: 'absolute', inset: 0, borderRadius: 54, background: C.ink900, boxShadow: shadow }}>
      <div data-pane="screen" style={{ position: 'absolute', left: BEZEL, top: BEZEL, width: SCREEN_W, height: SCREEN_H, borderRadius: 44, overflow: 'hidden', background: 'white' }}>
        {children}
        <span style={{ position: 'absolute', left: 135, top: 11, width: 120, height: 34, borderRadius: 17, background: C.ink900, zIndex: 80 }} />
        <span style={{ position: 'absolute', left: 128, bottom: 8, width: 134, height: 5, borderRadius: 3, background: 'rgb(255 255 255 / 0.85)', zIndex: 80 }} />
      </div>
    </div>
  );
}

export function StatusIcons({ color }: { color: string }) {
  return (
    <div data-statusbar style={{ position: 'absolute', right: 30, top: 18, display: 'flex', alignItems: 'center', gap: 6, color, zIndex: 70 }}>
      <span style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
        {[5, 8, 11].map((h) => (
          <span key={h} style={{ width: 3, height: h, borderRadius: 1, background: 'currentColor' }} />
        ))}
      </span>
      <span style={{ width: 24, height: 12, borderRadius: 4, border: '1.5px solid currentColor', padding: 1.5, boxSizing: 'border-box' }}>
        <span style={{ display: 'block', width: '75%', height: '100%', borderRadius: 2, background: 'currentColor' }} />
      </span>
    </div>
  );
}
