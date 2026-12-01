import type { CSSProperties } from 'react';
import { Img } from 'remotion';
import { C, FONT } from './brand';
import { photoOf } from './story';

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.charAt(0) ?? ''}${parts.length > 1 ? (parts.at(-1)?.charAt(0) ?? '') : ''}`.toUpperCase();
};

export function PatientPhoto({ name, size = 40, ring, style }: { name: string; size?: number; ring?: string; style?: CSSProperties }) {
  const src = photoOf(name);
  const pad = ring ? Math.max(2, Math.round(size / 20)) : 0;
  return (
    <span style={{ display: 'inline-flex', flexShrink: 0, width: size, height: size, padding: pad, boxSizing: 'border-box', borderRadius: 999, background: ring ?? 'transparent', ...style }}>
      <span style={{ position: 'relative', display: 'grid', placeItems: 'center', width: '100%', height: '100%', borderRadius: 999, overflow: 'hidden', background: C.violet100, color: C.violet700, fontFamily: FONT.body, fontWeight: 600, fontSize: Math.round(size * 0.36), lineHeight: 1 }}>
        {src ? <Img src={src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.08)' }} /> : initials(name)}
      </span>
    </span>
  );
}
