import { Fragment } from 'react';
import { useCurrentFrame } from 'remotion';
import { COLOR } from '../tokens';
import { alive, bodyStyle, enter, leave, SHADOW, useLayout } from './shared';

export function CaptionWords({ text, perPage = 4, perWord = 9, from = 0, to, y = 1320, size = 56 }: { text: string; perPage?: number; perWord?: number; from?: number; to?: number; y?: number; size?: number }) {
  const frame = useCurrentFrame();
  const { width } = useLayout();
  if (!alive(frame, from, to)) return null;
  const words = text.split(' ');
  const i = Math.min(words.length - 1, Math.max(0, Math.floor((frame - from) / perWord)));
  const page = Math.floor(i / perPage);
  const slice = words.slice(page * perPage, page * perPage + perPage);
  const pageStart = from + page * perPage * perWord;
  const p = enter(frame, pageStart, 8);
  return (
    <div style={{ position: 'absolute', left: 0, width, top: y, display: 'flex', justifyContent: 'center', opacity: 1 - leave(frame, to), zIndex: 90 }}>
      <div style={{ padding: '26px 44px', borderRadius: 36, background: COLOR.white, boxShadow: SHADOW, whiteSpace: 'pre', ...bodyStyle(size, COLOR.ink900, 500), opacity: p, transform: `translateY(${((1 - p) * 12).toFixed(2)}px)` }}>
        {slice.map((w, k) => (
          <Fragment key={k}>
            <span style={{ color: page * perPage + k === i ? COLOR.violet600 : COLOR.ink900 }}>{w}</span>
            {k < slice.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
