import { Fragment, type CSSProperties } from 'react';
import { useCurrentFrame } from 'remotion';
import { GRADIENT_TEXT } from '../text';
import { alive, displayStyle, enter, fitSize, leave, useLayout } from './shared';

export function WordRise({ text, accent, from = 0, to, size, y, stagger = 3, style }: { text: string; accent?: string; from?: number; to?: number; size?: number; y?: number; stagger?: number; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const { f, padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const words = text.split(' ');
  const hot = new Set((accent ?? '').split(' ').filter(Boolean));
  const fs = fitSize(text.length, size ?? f.headline.size, maxW);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y ?? f.headline.y, height: f.headline.h, display: 'flex', alignItems: 'center', opacity: 1 - leave(frame, to), zIndex: 90, ...displayStyle(fs), ...style }}>
      <span style={{ whiteSpace: 'pre' }}>
        {words.map((w, i) => {
          const p = enter(frame, from + i * stagger, 16);
          return (
            <Fragment key={i}>
              <span style={{ display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * 44).toFixed(2)}px)`, filter: p < 1 ? `blur(${((1 - p) * 8).toFixed(2)}px)` : undefined, ...(hot.has(w) ? GRADIENT_TEXT : null) }}>{w}</span>
              {i < words.length - 1 ? ' ' : null}
            </Fragment>
          );
        })}
      </span>
    </div>
  );
}
