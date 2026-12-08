import { useCurrentFrame } from 'remotion';
import { ACCENT_GRADIENT, EASE, ramp } from '../tokens';
import { GRADIENT_TEXT } from '../text';
import { alive, displayStyle, enter, fitSize, leave, useLayout } from './shared';

export function TwoLineTitle({ first, second, from = 0, to, size = 72, y = 560 }: { first: string; second: string; from?: number; to?: number; size?: number; y?: number }) {
  const frame = useCurrentFrame();
  const { padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const a = fitSize(first.length, size, maxW);
  const b = fitSize(second.length, size * 1.5, maxW);
  const pa = enter(frame, from, 20);
  const pb = enter(frame, from + 8, 20);
  const bar = ramp(frame, from + 22, from + 40, EASE.out);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y, opacity: 1 - leave(frame, to), zIndex: 90 }}>
      <div style={{ overflow: 'hidden', paddingBottom: a * 0.14, marginBottom: -a * 0.14, ...displayStyle(a) }}>
        <div style={{ transform: `translateY(${((1 - pa) * 110).toFixed(2)}%)` }}>{first}</div>
      </div>
      <div style={{ overflow: 'hidden', paddingBottom: b * 0.14, marginBottom: -b * 0.14, ...displayStyle(b) }}>
        <div style={{ transform: `translateY(${((1 - pb) * 110).toFixed(2)}%)`, ...GRADIENT_TEXT, display: 'inline-block' }}>{second}</div>
      </div>
      <div style={{ marginTop: b * 0.3, height: 8, width: 220 * bar, borderRadius: 4, background: ACCENT_GRADIENT }} />
    </div>
  );
}
