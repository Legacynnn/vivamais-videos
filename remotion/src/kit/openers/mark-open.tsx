import { useId, type ReactNode } from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { Phone } from '../devices';
import { Screen } from '../screen';
import { EASE, ramp, type Pt, type Rect } from '../tokens';
import { LaneHeadline, useSpots, type OpenerSpots } from './shared';

export type MarkOpenProps = {
  screen?: string;
  text?: string;
  accent?: string;
  from?: number;
  push?: number;
  reach?: number;
  children?: ReactNode;
};

const VB = { x: 35.99, y: 36.46, w: 89.77, h: 88.82 };
const PIVOT = { x: (80.4 - VB.x) / VB.w, y: (58 - VB.y) / VB.h };
const HOLE = 'M53.55 71.57C48.42 71.57 44.24 75.75 44.24 80.88C44.24 86.01 48.42 90.19 53.55 90.19H61.42C66.76 90.19 71.1 94.53 71.1 99.87V107.74C71.1 112.87 75.28 117.05 80.41 117.05C85.54 117.05 89.72 112.87 89.72 107.74V99.87C89.72 94.53 94.06 90.19 99.4 90.19H107.27C112.4 90.19 116.58 86.01 116.58 80.88C116.58 75.75 112.4 71.57 107.27 71.57H99.4C94.06 71.57 89.72 67.23 89.72 61.89V54.02C89.72 48.89 85.54 44.71 80.41 44.71C75.28 44.71 71.1 48.89 71.1 54.02V61.89C71.1 67.23 66.76 71.57 61.42 71.57H53.55Z';
const MASK = `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}"><path d="${HOLE}" fill="#000"/></svg>`)}")`;
const ARM = { cy: 54.02, r: 9.31, floor: 74.6, pivot: 58 };

export const MARK_SYMBOL = 'logos/simbolo-violeta.svg';

export const markWidth = (s: OpenerSpots) => (s.id === '16:9' ? s.h * 0.46 : Math.min(s.w, s.h) * 0.42);

export const markRect = (centre: Pt, w: number): Rect => {
  const h = (w * VB.h) / VB.w;
  return { x: centre.x - PIVOT.x * w, y: centre.y - PIVOT.y * h, w, h };
};

export const markCover = (s: OpenerSpots) => {
  const w0 = markWidth(s);
  const half = Math.max(s.centre.x, s.w - s.centre.x);
  for (let sc = 4; sc < 120; sc += 0.1) {
    const u = (w0 * sc) / VB.w;
    const a = half / u;
    if (a < ARM.r && ARM.pivot - s.centre.y / u >= ARM.cy - Math.sqrt(ARM.r * ARM.r - a * a) && ARM.pivot + (s.h - s.centre.y) / u <= ARM.floor) return sc;
  }
  return 120;
};

export const markReach = (s: OpenerSpots) => markCover(s) * 1.12;

export function MarkWindow({ rect, open = false, show = 1, symbol = true, children }: { rect: Rect; open?: boolean; show?: number; symbol?: boolean; children?: ReactNode }) {
  const id = `vm-mark-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const k = rect.w / VB.w;
  return (
    <>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <clipPath id={id} clipPathUnits="userSpaceOnUse">
            <path d={HOLE} transform={`translate(${rect.x} ${rect.y}) scale(${k}) translate(${-VB.x} ${-VB.y})`} />
          </clipPath>
        </defs>
      </svg>
      <div style={{ position: 'absolute', inset: 0, clipPath: open ? undefined : `url(#${id})`, opacity: show }}>{children}</div>
      {symbol ? <Img src={staticFile(MARK_SYMBOL)} style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, maxWidth: 'none' }} /> : null}
    </>
  );
}

export function MarkOpen({ screen = 'client-home--default', text, accent, from = 0, push = 26, reach, children }: MarkOpenProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const w0 = markWidth(s);
  const end = reach ?? (children === undefined ? Math.max(12, (s.w / 2 / (0.1035 * w0)) * 1.1) : markReach(s));
  const p = ramp(frame, from + 3, from + 3 + push, EASE.inOut);
  const sc = Math.pow(end, p);
  const W = w0 * sc;
  const H = (W * VB.h) / VB.w;
  const left = s.centre.x - PIVOT.x * W;
  const top = s.centre.y - PIVOT.y * H;
  const masked = sc < 7.5;
  const gone = frame >= from + 3 + push;
  if (children !== undefined)
    return (
      <>
        {text ? <LaneHeadline text={text} accent={accent} from={from + push + 1} /> : null}
        <MarkWindow rect={{ x: left, y: top, w: W, h: H }} open={gone} symbol={!gone}>
          {children}
        </MarkWindow>
      </>
    );
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} from={from + push + 1} /> : null}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          ...(masked ? { WebkitMaskImage: MASK, maskImage: MASK, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskSize: `${W}px ${H}px`, maskSize: `${W}px ${H}px`, WebkitMaskPosition: `${left}px ${top}px`, maskPosition: `${left}px ${top}px` } : null),
        }}
      >
        <Phone place={s.phone}>
          <Screen id={screen} />
        </Phone>
      </div>
      {gone ? null : <Img src={staticFile('logos/simbolo-violeta.svg')} style={{ position: 'absolute', left, top, width: W, height: H, maxWidth: 'none' }} />}
    </>
  );
}
