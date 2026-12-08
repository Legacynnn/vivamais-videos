import { Fragment, type CSSProperties } from 'react';
import { useCurrentFrame } from 'remotion';
import { GRADIENT_TEXT } from '../text';
import { alive, displayStyle, enter, fitSize, leave, useLayout } from './shared';

export function LineMask({ lines, accent, from = 0, to, size, y, stagger = 6, style }: { lines: readonly string[]; accent?: string; from?: number; to?: number; size?: number; y?: number; stagger?: number; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const { f, padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = fitSize(longest, size ?? f.headline.size, maxW);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y ?? f.headline.y, opacity: 1 - leave(frame, to), zIndex: 90, ...displayStyle(fs), ...style }}>
      {lines.map((line, i) => {
        const p = enter(frame, from + i * stagger, 20);
        const at = accent ? line.indexOf(accent) : -1;
        return (
          <div key={i} style={{ overflow: 'hidden', paddingBottom: fs * 0.14, marginBottom: -fs * 0.14 }}>
            <div style={{ transform: `translateY(${((1 - p) * 110).toFixed(2)}%)`, whiteSpace: 'pre' }}>
              {at >= 0 ? (
                <Fragment>
                  {line.slice(0, at)}
                  <span style={GRADIENT_TEXT}>{accent}</span>
                  {line.slice(at + (accent ?? '').length)}
                </Fragment>
              ) : (
                line
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
