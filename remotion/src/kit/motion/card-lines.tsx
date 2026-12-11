import { useCurrentFrame, useVideoConfig } from 'remotion';
import { alive, displayStyle, fitSize, leave } from './shared';
import { RiseWords } from './word-rise';

export const MARK_CARD = { lockupW: 620, lockupTop: 640, textTop: 880, textSize: 60, leading: 1.2, padX: 56 } as const;

export const CARD_RISE = { dx: 14, dy: -14, blur: 8, per: 8 } as const;

export type CardLinesProps = { lines: readonly string[]; accent?: string; top?: number; size?: number; from?: number; composed?: number; stagger?: number; to?: number };

export const cardLinesEnd = (lines: readonly string[], from = 0, composed = 0, stagger = 5) =>
  from + Math.max(0, lines.slice(composed).join(' ').split(' ').length - 1) * stagger + CARD_RISE.per;

export function CardLines({ lines, accent, top = MARK_CARD.textTop, size = MARK_CARD.textSize, from = 0, composed = 0, stagger = 5, to }: CardLinesProps) {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  if (!alive(frame, composed > 0 ? -Infinity : from, to)) return null;
  const fs = fitSize(Math.max(...lines.map((l) => l.length)), size, width - MARK_CARD.padX * 2);
  const row = fs * MARK_CARD.leading;
  let index = 0;
  return (
    <div style={{ position: 'absolute', left: 0, width, top, opacity: 1 - leave(frame, to), zIndex: 90, ...displayStyle(fs), lineHeight: MARK_CARD.leading }}>
      {lines.map((line, i) => {
        const still = i < composed;
        const at = index;
        if (!still) index += line.split(' ').length;
        return (
          <div key={i} style={{ height: row, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <RiseWords text={line} accent={accent} from={still ? -1000 : from} index={still ? 0 : at} stagger={stagger} {...CARD_RISE} />
          </div>
        );
      })}
    </div>
  );
}
