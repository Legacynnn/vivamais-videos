import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { Lockup, SYMBOL_FRACTION, lockupSymbolRect } from '../closers/lockup';
import { CardLines, MARK_CARD } from '../motion/card-lines';
import { EASE, clamp01, lerp, ramp, type Rect } from '../tokens';
import { MarkWindow, markReach, markRect, markWidth } from './mark-open';
import { useSpots } from './shared';

export type LogoOpenProps = {
  lines: readonly string[];
  accent?: string;
  composed?: number;
  textTo?: number;
  carry?: boolean;
  hold?: number;
  push?: number;
  reach?: number;
  lockupW?: number;
  lockupTop?: number;
  textTop?: number;
  children: ReactNode;
};

export const LOGO_OPEN = { textFrom: 3, stagger: 5, retract: 2, land: 22, mark: 20, lead: 3 } as const;

export const logoOpenEnd = (hold = 56, push = 26) => hold + LOGO_OPEN.mark + LOGO_OPEN.lead + push;

export const blendRect = (a: Rect, b: Rect, slide: number, grow: number): Rect => {
  const w = a.w * Math.pow(b.w / a.w, grow);
  const h = (w * a.h) / a.w;
  return { x: lerp(a.x + a.w / 2, b.x + b.w / 2, slide) - w / 2, y: lerp(a.y + a.h / 2, b.y + b.h / 2, grow) - h / 2, w, h };
};

export function LogoOpen({ lines, accent, composed = 1, textTo, carry = false, hold = 56, push = 26, reach, lockupW = MARK_CARD.lockupW, lockupTop = MARK_CARD.lockupTop, textTop = MARK_CARD.textTop, children }: LogoOpenProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const w0 = markWidth(s);
  const end = reach ?? markReach(s);
  const home = lockupSymbolRect(lockupW, (s.w - lockupW) / 2, lockupTop);
  const rest = markRect(s.centre, w0);
  const land = hold + LOGO_OPEN.land;
  const dive = hold + LOGO_OPEN.mark + LOGO_OPEN.lead;
  const slide = ramp(frame, hold + LOGO_OPEN.retract, hold + 14, EASE.inOut);
  const grow = ramp(frame, hold + 6, land, EASE.inOut);
  const rect = frame <= land ? blendRect(home, rest, slide, grow) : markRect(s.centre, w0 * Math.pow(end, ramp(frame, dive, dive + push, EASE.inOut)));
  const gone = frame >= dive + push;
  const folded = slide >= 1;
  const top = carry ? Math.max(textTop, rect.y + rect.h + textTop - home.y - home.h) : textTop;
  return (
    <>
      <MarkWindow rect={rect} open={gone} show={clamp01((frame - dive - 6) / 8)} symbol={folded && !gone}>
        {children}
      </MarkWindow>
      {folded ? null : <Lockup width={rect.w / SYMBOL_FRACTION} reveal={1 - slide} style={{ position: 'absolute', left: rect.x, top: rect.y }} />}
      {lines.length ? <CardLines lines={lines} accent={accent} top={top} composed={composed} from={LOGO_OPEN.textFrom} stagger={LOGO_OPEN.stagger} to={textTo ?? hold} /> : null}
    </>
  );
}
