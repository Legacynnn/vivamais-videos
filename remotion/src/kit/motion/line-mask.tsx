import { Fragment, type CSSProperties } from 'react';
import { useCurrentFrame } from 'remotion';
import { GRADIENT_TEXT, travelIn, travelOut, travelStyle, type TextTravel } from '../text';
import { alive, displayStyle, enter as rampIn, fitSize, leave, useLayout } from './shared';

export type LineMaskProps = { lines: readonly string[]; accent?: string; from?: number; to?: number; size?: number; y?: number; stagger?: number; enter?: TextTravel; exit?: TextTravel; style?: CSSProperties };

export function LineMask({ lines, accent, from = 0, to, size, y, stagger = 6, enter, exit, style }: LineMaskProps) {
  const frame = useCurrentFrame();
  const { f, padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const longest = Math.max(...lines.map((l) => l.length));
  const fs = fitSize(longest, size ?? f.headline.size, maxW);
  const out = travelOut(frame, to, exit);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y ?? f.headline.y, opacity: 1 - leave(frame, to), ...(exit ? travelStyle(out.x, out.blur) : null), zIndex: 90, ...displayStyle(fs), ...style }}>
      {lines.map((line, i) => {
        const start = from + i * stagger;
        const p = rampIn(frame, start, 20);
        const side = travelIn(frame, start, enter);
        const at = accent ? line.indexOf(accent) : -1;
        return (
          <div key={i} style={{ overflow: enter ? 'visible' : 'hidden', paddingBottom: fs * 0.14, marginBottom: -fs * 0.14 }}>
            <div style={enter ? { ...travelStyle(side.x, side.blur), opacity: rampIn(frame, start, 12), whiteSpace: 'pre' } : { transform: `translateY(${((1 - p) * 110).toFixed(2)}%)`, whiteSpace: 'pre' }}>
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
