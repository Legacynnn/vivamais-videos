import type { ReactNode } from 'react';
import { Img, useCurrentFrame } from 'remotion';
import brand from '../../../../brand/tokens.json';
import { Screen } from '../screen';
import { shotSize, shotSrc } from '../shots';
import { EASE, ramp, type Rect } from '../tokens';

export type SheetScrim = { color: string; opacity: number };

export type SheetOverProps = {
  under: string | ReactNode;
  sheet: string;
  rect: Rect;
  from: number;
  to?: number;
  after?: string | ReactNode;
  scrim?: SheetScrim;
  radius?: number;
};

export const SHEET_OVER = { open: 18, close: 14, scrim: { color: brand.color.ink['950'], opacity: 0.55 } satisfies SheetScrim };

const asNode = (v: string | ReactNode) => (typeof v === 'string' ? <Screen id={v} /> : v);

export function SheetOver({ under, sheet, rect, from, to, after, scrim = SHEET_OVER.scrim, radius }: SheetOverProps) {
  const frame = useCurrentFrame();
  const closing = to !== undefined && frame >= to;
  if (frame < from) return <>{asNode(under)}</>;
  if (to !== undefined && frame >= to + SHEET_OVER.close) return <>{asNode(after ?? under)}</>;
  if (!closing && frame >= from + SHEET_OVER.open) return <Screen id={sheet} />;
  const p = closing ? 1 - ramp(frame, to, to + SHEET_OVER.close, EASE.inOut) : ramp(frame, from, from + SHEET_OVER.open, EASE.out);
  const size = shotSize(sheet);
  const r = radius ?? (rect as Rect & { radius?: number }).radius ?? 0;
  const y = rect.y + (size.h - rect.y) * (1 - p);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: size.w, height: size.h, overflow: 'hidden' }}>
      {asNode(closing && after !== undefined ? after : under)}
      <div style={{ position: 'absolute', left: 0, top: 0, width: size.w, height: size.h, background: scrim.color, opacity: scrim.opacity * p }} />
      <div style={{ position: 'absolute', left: rect.x, top: y, width: rect.w, height: rect.h, overflow: 'hidden', borderTopLeftRadius: r, borderTopRightRadius: r }}>
        <Img src={shotSrc(sheet)} style={{ position: 'absolute', left: -rect.x, top: -rect.y, width: size.w, height: size.h, maxWidth: 'none' }} />
      </div>
    </div>
  );
}
