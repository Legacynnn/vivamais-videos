import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { alive, bodyStyle, enter, leave, SHADOW, useLayout } from './shared';

export function Checklist({ items, from = 0, to, y = 520, gap = 26, size = 44 }: { items: readonly string[]; from?: number; to?: number; y?: number; gap?: number; size?: number }) {
  const frame = useCurrentFrame();
  const { padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const pc = enter(frame, from, 16);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y, boxSizing: 'border-box', padding: '48px 52px', borderRadius: 40, background: COLOR.white, boxShadow: SHADOW, opacity: pc * (1 - leave(frame, to)), transform: `translateY(${((1 - pc) * 28).toFixed(2)}px)`, display: 'flex', flexDirection: 'column', gap, zIndex: 90 }}>
      {items.map((item, i) => {
        const t = from + 20 + i * 24;
        const fill = ramp(frame, t, t + 8, EASE.out);
        const draw = ramp(frame, t + 3, t + 14, EASE.out);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ position: 'relative', width: 60, height: 60, flexShrink: 0, borderRadius: 30, boxSizing: 'border-box', border: `3px solid ${COLOR.ink200}`, background: COLOR.white }}>
              <div style={{ position: 'absolute', inset: -3, borderRadius: 30, background: COLOR.violet600, opacity: fill, transform: `scale(${(0.9 + fill * 0.1).toFixed(3)})` }} />
              <svg viewBox="0 0 24 24" style={{ position: 'absolute', width: 54, height: 54, left: 0, top: 0 }}>
                <path d="M6.5 12.5l3.8 3.8 7.2-8.6" fill="none" stroke={COLOR.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - draw)} />
              </svg>
            </div>
            <div style={bodyStyle(size, COLOR.ink900, 500)}>{item}</div>
          </div>
        );
      })}
    </div>
  );
}
