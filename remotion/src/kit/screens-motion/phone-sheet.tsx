import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { PHONE } from '../devices';
import { Screen } from '../screen';
import { EASE, lerp, ramp } from '../tokens';

export const SHEET = { top: 62, open: 18, close: 14, recede: 0.94, cardRadius: 12, radius: 12 };

const asNode = (v: string | ReactNode) => (typeof v === 'string' ? <Screen id={v} /> : v);

export const sheetY = (y: number, top = SHEET.top, footer = 0) => {
  const cut = PHONE.h - footer;
  return y >= cut ? y : y + top;
};

function Sheet({ content, top, footer, radius }: { content: ReactNode; top: number; footer: number; radius: number }) {
  const h = PHONE.h - top;
  const body = h - footer;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: h, overflow: 'hidden', borderTopLeftRadius: radius, borderTopRightRadius: radius }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: footer > 0 ? body : h, overflow: 'hidden' }}>{content}</div>
      {footer > 0 ? (
        <div style={{ position: 'absolute', left: 0, top: body, width: PHONE.w, height: footer, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: -(PHONE.h - footer), width: PHONE.w, height: PHONE.h }}>{content}</div>
        </div>
      ) : null}
    </div>
  );
}

export function PhoneSheet({
  under,
  sheet,
  from,
  to,
  after,
  top = SHEET.top,
  footer = 0,
  recede = SHEET.recede,
  cardRadius = SHEET.cardRadius,
  radius = SHEET.radius,
}: {
  under: string | ReactNode;
  sheet: string | ReactNode;
  from: number;
  to?: number;
  after?: string | ReactNode;
  top?: number;
  footer?: number;
  recede?: number;
  cardRadius?: number;
  radius?: number;
}) {
  const frame = useCurrentFrame();
  const closing = to !== undefined && frame >= to;
  const base = closing && after !== undefined ? after : under;
  if (frame < from) return <>{asNode(under)}</>;
  if (to !== undefined && frame >= to + SHEET.close) return <>{asNode(base)}</>;
  const p = closing ? 1 - ramp(frame, to, to + SHEET.close, EASE.inOut) : ramp(frame, from, from + SHEET.open, EASE.out);
  const k = lerp(1, recede, p);
  const y = lerp(PHONE.h, top, p);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, background: '#000' }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: PHONE.w,
          height: PHONE.h,
          overflow: 'hidden',
          borderRadius: cardRadius * p / k,
          transform: `scale(${k})`,
          transformOrigin: '50% 0',
        }}
      >
        {asNode(base)}
      </div>
      <div style={{ position: 'absolute', left: 0, top: y, width: PHONE.w, height: PHONE.h - top }}>
        <Sheet content={asNode(sheet)} top={top} footer={footer} radius={radius} />
      </div>
    </>
  );
}
