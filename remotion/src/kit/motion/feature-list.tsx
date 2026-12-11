import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, FONT, ramp, type Rect } from '../tokens';
import { GRADIENT_TEXT } from '../text';
import { alive, enter, leave } from './shared';

export type FeatureItem = { label: string; at: number };

const REST = 0.35;
const SWAP = 8;

export function FeatureList({ items, from = 0, to, rect, size, align = 'left' }: { items: readonly FeatureItem[]; from?: number; to?: number; rect: Rect; size?: number; align?: 'left' | 'center' }) {
  const frame = useCurrentFrame();
  if (!alive(frame, from, to) || items.length === 0) return null;
  const n = items.length;
  const longest = Math.max(...items.map((i) => i.label.length));
  const fit = Math.min(104, rect.h / n / 1.4, rect.w / (longest * 0.58));
  const fs = Math.floor(size ?? fit);
  const pitch = Math.min(rect.h / n, fs * 1.5);
  const top = rect.y + (rect.h - pitch * n) / 2;
  const out = 1 - leave(frame, to);
  return (
    <div style={{ position: 'absolute', left: rect.x, top: 0, width: rect.w, height: 0, zIndex: 90 }}>
      {items.map((item, i) => {
        const p = enter(frame, from + i * 3, 16);
        const next = items[i + 1];
        const a = ramp(frame, item.at, item.at + SWAP, EASE.inOut) * (next ? 1 - ramp(frame, next.at, next.at + SWAP, EASE.inOut) : 1);
        return (
          <div
            key={item.label}
            style={{
              position: 'absolute',
              left: 0,
              width: rect.w,
              top: top + i * pitch,
              height: pitch,
              display: 'flex',
              alignItems: 'center',
              justifyContent: align === 'center' ? 'center' : 'flex-start',
              fontFamily: FONT.display,
              fontWeight: 500,
              fontSize: fs,
              letterSpacing: '-0.035em',
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
              opacity: p * out * (REST + (1 - REST) * a),
              transform: `translateY(${((1 - p) * 18).toFixed(2)}px)`,
            }}
          >
            <span style={{ position: 'relative', display: 'inline-block', paddingBottom: fs * 0.12 }}>
              <span style={{ color: COLOR.ink900, opacity: 1 - a }}>{item.label}</span>
              <span style={{ ...GRADIENT_TEXT, position: 'absolute', left: 0, top: 0, opacity: a }}>{item.label}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
