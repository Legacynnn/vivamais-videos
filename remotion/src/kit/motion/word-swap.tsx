import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { GRADIENT_TEXT } from '../text';
import { alive, displayStyle, enter, fitSize, leave, useLayout } from './shared';

export function WordSwap({ prefix, words, from = 0, to, hold = 40, swap = 14, y = 520, size = 84, align = 'left' }: { prefix: string; words: readonly string[]; from?: number; to?: number; hold?: number; swap?: number; y?: number; size?: number; align?: 'left' | 'center' }) {
  const frame = useCurrentFrame();
  const { padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const longest = Math.max(prefix.length, ...words.map((w) => w.length / 1.4));
  const a = fitSize(longest, size, maxW);
  const b = a * 1.4;
  const step = (i: number) => from + hold + i * (hold + swap);
  const p0 = enter(frame, from, 18);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y, opacity: p0 * (1 - leave(frame, to)), zIndex: 90, textAlign: align }}>
      <div style={{ ...displayStyle(a), color: COLOR.ink900 }}>{prefix}</div>
      <div style={{ position: 'relative', overflow: 'hidden', height: b * 1.3, marginTop: a * 0.1, ...displayStyle(b) }}>
        {words.map((w, i) => {
          const inP = i === 0 ? p0 : ramp(frame, step(i - 1), step(i - 1) + swap, EASE.inOut);
          const outP = i === words.length - 1 ? 0 : ramp(frame, step(i), step(i) + swap, EASE.inOut);
          const ty = (1 - inP) * 110 - outP * 110;
          if (inP <= 0 || outP >= 1) return null;
          return (
            <div key={i} style={{ position: 'absolute', left: 0, width: '100%', top: 0, transform: `translateY(${ty.toFixed(2)}%)`, filter: `blur(${(Math.abs(ty) / 110 * 6).toFixed(2)}px)`, opacity: 1 - outP * 0.6 }}>
              <span style={{ ...GRADIENT_TEXT, display: 'inline-block', paddingBottom: b * 0.12 }}>{w}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
