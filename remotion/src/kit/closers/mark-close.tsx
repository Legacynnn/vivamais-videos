import type { ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import { CardLines, MARK_CARD } from '../motion/card-lines';
import { blendRect } from '../openers/logo-open';
import { MarkWindow, markCover, markRect, markWidth } from '../openers/mark-open';
import { useSpots } from '../openers/shared';
import { EASE, clamp01, ramp } from '../tokens';
import { Lockup, SYMBOL_FRACTION, lockupSymbolRect } from './lockup';

export type MarkCloseProps = {
  children: ReactNode;
  from?: number;
  pull?: number;
  reach?: number;
  lines: readonly [string, string];
  accent?: string;
  lockupW?: number;
  lockupTop?: number;
  textTop?: number;
  textSize?: number;
  stagger?: number;
};

export const MARK_CLOSE = { rest: 6, rise: 22, unfold: 12, text: 20 } as const;

export const markCloseText = (from = 0, pull = 26) => from + pull + MARK_CLOSE.text;

export function MarkClose({ children, from = 0, pull = 26, reach, lines, accent, lockupW = MARK_CARD.lockupW, lockupTop = MARK_CARD.lockupTop, textTop = MARK_CARD.textTop, textSize = MARK_CARD.textSize, stagger = 3 }: MarkCloseProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const t = frame - from;
  const w0 = markWidth(s);
  const end = reach ?? markCover(s) * 1.03;
  const home = lockupSymbolRect(lockupW, (s.w - lockupW) / 2, lockupTop);
  const rest = markRect(s.centre, w0);
  const up = pull + MARK_CLOSE.rest;
  const rise = ramp(t, up, up + MARK_CLOSE.rise, EASE.morph);
  const unfold = ramp(t, pull + MARK_CLOSE.unfold, up + MARK_CLOSE.rise, EASE.inOut);
  const rect = t <= pull ? markRect(s.centre, w0 * Math.pow(end, 1 - ramp(t, 0, pull, EASE.inOut))) : blendRect(rest, home, unfold, rise);
  return (
    <>
      <MarkWindow rect={rect} open={t < 0} show={1 - clamp01((t - pull) / 8)} symbol={t >= 0 && unfold <= 0}>
        {children}
      </MarkWindow>
      {unfold > 0 ? <Lockup width={rect.w / SYMBOL_FRACTION} reveal={unfold} style={{ position: 'absolute', left: rect.x, top: rect.y }} /> : null}
      <CardLines lines={lines} accent={accent} top={textTop} size={textSize} from={markCloseText(from, pull)} stagger={stagger} />
    </>
  );
}
