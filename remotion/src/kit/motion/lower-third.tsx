import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { bodyStyle, displayStyle, SHADOW, useLayout } from './shared';

export function LowerThird({ name, role, detail, from = 0, to, y = 800 }: { name: string; role: string; detail?: string; from?: number; to?: number; y?: number }) {
  const frame = useCurrentFrame();
  const { padX } = useLayout();
  const open = ramp(frame, from, from + 20, EASE.out);
  const close = to === undefined ? 0 : ramp(frame, to, to + 14, EASE.in);
  const reveal = open * (1 - close);
  if (frame < from || reveal <= 0) return null;
  const bar = ramp(frame, from, from + 10, EASE.out);
  const text = ramp(frame, from + 8, from + 24, EASE.out);
  return (
    <div style={{ position: 'absolute', left: padX, top: y, zIndex: 90 }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'stretch', clipPath: `inset(-40px ${((1 - reveal) * 100).toFixed(2)}% -40px 0)` }}>
        <div style={{ width: 10, borderRadius: 5, background: COLOR.violet600, transform: `scaleY(${bar})`, transformOrigin: 'top' }} />
        <div style={{ marginLeft: 14, padding: '26px 52px 28px 40px', borderRadius: 28, background: COLOR.white, boxShadow: SHADOW, opacity: text, transform: `translateX(${((1 - text) * -24).toFixed(2)}px)` }}>
          <div style={displayStyle(52)}>{name}</div>
          <div style={{ ...bodyStyle(30, COLOR.violet700, 500), marginTop: 8 }}>{role}</div>
          {detail ? <div style={{ ...bodyStyle(26, COLOR.ink500), marginTop: 4 }}>{detail}</div> : null}
        </div>
      </div>
    </div>
  );
}
