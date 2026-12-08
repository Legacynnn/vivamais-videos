import { useCurrentFrame } from 'remotion';
import { TEXT } from './ui';
import { COLOR, EASE, clamp01, ramp, type Pt } from '../tokens';

export type CalloutTarget = { at: Pt; label: string; from: number; side?: 'above' | 'below'; reach?: number };

function One({ at, label, from, side = 'above', reach = 120 }: CalloutTarget) {
  const frame = useCurrentFrame();
  const dot = ramp(frame, from, from + 8, EASE.pop);
  const line = ramp(frame, from + 6, from + 18, EASE.out);
  const pill = ramp(frame, from + 14, from + 26, EASE.out);
  const dir = side === 'above' ? -1 : 1;
  const tip = { x: at.x, y: at.y + dir * reach };
  const w = 22 + label.length * 15.5 + 44;
  const cx = Math.min(1080 - 40 - w / 2, Math.max(40 + w / 2, tip.x));
  const pillTop = side === 'above' ? tip.y - 72 : tip.y;
  const lineTop = Math.min(at.y, tip.y);
  return (
    <>
      <div style={{ position: 'absolute', left: at.x - 1.5, top: lineTop, width: 3, height: reach, background: COLOR.violet500, transformOrigin: side === 'above' ? 'bottom' : 'top', transform: `scaleY(${line})`, borderRadius: 2 }} />
      <div style={{ position: 'absolute', left: at.x - 14, top: at.y - 14, width: 28, height: 28, borderRadius: '50%', background: COLOR.violet500, border: `5px solid ${COLOR.white}`, boxShadow: '0 6px 16px rgba(34,8,74,.25)', transform: `scale(${dot})` }} />
      <div
        style={{
          ...TEXT,
          position: 'absolute',
          left: cx - w / 2,
          top: pillTop,
          width: w,
          height: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 999,
          background: COLOR.violet500,
          color: '#fff',
          fontWeight: 500,
          fontSize: 30,
          whiteSpace: 'nowrap',
          opacity: clamp01(pill * 1.4),
          transform: `translateY(${((1 - pill) * dir * -14).toFixed(2)}px) scale(${0.92 + 0.08 * pill})`,
          boxShadow: '0 14px 32px rgba(106,36,219,.28)',
        }}
      >
        {label}
      </div>
    </>
  );
}

export function UiCallout({ targets }: { targets: readonly CalloutTarget[] }) {
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 40 }}>
      {targets.map((t) => (
        <One key={t.label} {...t} />
      ))}
    </div>
  );
}
