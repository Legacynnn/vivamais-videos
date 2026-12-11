import { Fragment, type CSSProperties } from 'react';
import { useCurrentFrame } from 'remotion';
import { GRADIENT_TEXT, TRAVEL, travelOut, travelStyle, type TextTravel } from '../text';
import { alive, displayStyle, enter as rampIn, fitSize, leave, useLayout } from './shared';

export type LateWord = { word: string; at: number };

export type RiseMotion = { stagger?: number; dx?: number; dy?: number; blur?: number; per?: number; late?: LateWord };

export type RiseWordsProps = RiseMotion & { text: string; accent?: string; from?: number; index?: number };

export function RiseWords({ text, accent, from = 0, index = 0, stagger = 3, dx = 0, dy = 44, blur = 8, per = 16, late }: RiseWordsProps) {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  const hot = new Set((accent ?? '').split(' ').filter(Boolean));
  return (
    <span style={{ whiteSpace: 'pre' }}>
      {words.map((w, i) => {
        const p = rampIn(frame, late && late.word === w ? late.at : from + (index + i) * stagger, per);
        const k = 1 - p;
        const transform = dx === 0 ? `translateY(${(k * dy).toFixed(2)}px)` : p < 1 ? `translate(${(k * dx).toFixed(2)}px, ${(k * dy).toFixed(2)}px)` : undefined;
        return (
          <Fragment key={i}>
            <span style={{ display: 'inline-block', opacity: p, transform, filter: p < 1 ? `blur(${(k * blur).toFixed(2)}px)` : undefined, ...(hot.has(w) ? GRADIENT_TEXT : null) }}>{w}</span>
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        );
      })}
    </span>
  );
}

export type WordRiseProps = RiseMotion & { text: string; accent?: string; from?: number; to?: number; size?: number; y?: number; enter?: TextTravel; exit?: TextTravel; style?: CSSProperties };

export function WordRise({ text, accent, from = 0, to, size, y, stagger = 3, dx, dy, blur, per, late, enter, exit, style }: WordRiseProps) {
  const frame = useCurrentFrame();
  const { f, padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const fs = fitSize(text.length, size ?? f.headline.size, maxW);
  const out = travelOut(frame, to, exit);
  const motion: RiseMotion = enter
    ? { stagger, dx: dx ?? (enter === 'right' ? -TRAVEL.enter : TRAVEL.enter), dy: dy ?? 0, blur: blur ?? TRAVEL.blur, per: per ?? 12, late }
    : { stagger, dx: dx ?? 0, dy: dy ?? 44, blur: blur ?? 8, per: per ?? 16, late };
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y ?? f.headline.y, height: f.headline.h, display: 'flex', alignItems: 'center', opacity: 1 - leave(frame, to), ...(exit ? travelStyle(out.x, out.blur) : null), zIndex: 90, ...displayStyle(fs), ...style }}>
      <RiseWords text={text} accent={accent} from={from} {...motion} />
    </div>
  );
}
