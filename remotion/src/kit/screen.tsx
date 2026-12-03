import type { CSSProperties } from 'react';
import { Img } from 'remotion';
import { shotRect, shotSize, shotSrc } from './shots';
import type { Rect } from './tokens';

export function Screen({ id, scroll = 0, style }: { id: string; scroll?: number; style?: CSSProperties }) {
  const s = shotSize(id);
  const view = shotSize(id).w === 1440 ? { w: 1440, h: 900 } : { w: 402, h: 874 };
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: view.w, height: view.h, overflow: 'hidden', ...style }}>
      <Img src={shotSrc(id)} style={{ position: 'absolute', left: 0, top: -scroll, width: s.w, height: s.h, maxWidth: 'none' }} />
    </div>
  );
}

export function Crop({ id, rect, k = 1, radius = 0, style }: { id: string; rect: Rect; k?: number; radius?: number; style?: CSSProperties }) {
  const s = shotSize(id);
  return (
    <div style={{ position: 'relative', width: rect.w * k, height: rect.h * k, overflow: 'hidden', borderRadius: radius * k, ...style }}>
      <Img src={shotSrc(id)} style={{ position: 'absolute', left: -rect.x * k, top: -rect.y * k, width: s.w * k, height: s.h * k, maxWidth: 'none' }} />
    </div>
  );
}

export const rectOf = shotRect;
