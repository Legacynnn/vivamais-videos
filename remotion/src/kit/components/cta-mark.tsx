import { Img, staticFile, useCurrentFrame } from 'remotion';
import { COLOR, EASE, FONT, lerp, ramp } from '../tokens';
import { Chip, DISPLAY, Rise, TEXT } from './ui';

const SPOTS = [
  { x: -330, y: -250 },
  { x: 330, y: -170 },
  { x: -300, y: 190 },
  { x: 320, y: 260 },
  { x: 0, y: -380 },
];

export function CtaMark({ chips, title, action, from = 10, cy = 840 }: { chips: readonly string[]; title: string; action: string; from?: number; cy?: number }) {
  const frame = useCurrentFrame();
  const gather = ramp(frame, from + 14, from + 40, EASE.inOut);
  const mark = ramp(frame, from + 36, from + 54, EASE.pop);
  const t0 = from + 56;
  return (
    <>
      {chips.slice(0, SPOTS.length).map((c, i) => {
        const enter = ramp(frame, from + i * 3, from + i * 3 + 12, EASE.out);
        const s = SPOTS[i];
        const x = lerp(s.x, 0, gather);
        const y = lerp(s.y, 0, gather);
        const k = lerp(1, 0.3, gather);
        return (
          <div key={c} style={{ position: 'absolute', left: 540, top: cy, opacity: enter * (1 - ramp(frame, from + 32, from + 42, EASE.in)), transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})` }}>
            <Chip tone={i % 2 ? 'soft' : 'plain'} size={34} style={{ background: COLOR.white, boxShadow: '0 14px 32px rgba(34,8,74,.10)' }}>
              {c}
            </Chip>
          </div>
        );
      })}
      <Img src={staticFile('logos/simbolo-violeta.svg')} style={{ position: 'absolute', left: 540 - 130, top: cy - 130, width: 260, height: 260, opacity: mark, transform: `scale(${0.6 + 0.4 * mark})` }} />
      <Rise from={t0} len={14} style={{ position: 'absolute', left: 0, width: 1080, top: cy + 190, textAlign: 'center', ...DISPLAY, fontSize: 76 }}>
        {title}
      </Rise>
      <Rise from={t0 + 8} len={14} style={{ position: 'absolute', left: 0, width: 1080, top: cy + 330, display: 'flex', justifyContent: 'center' }}>
        <span style={{ ...TEXT, fontFamily: FONT.body, fontWeight: 500, fontSize: 40, color: '#fff', background: COLOR.violet500, borderRadius: 999, padding: '28px 64px', boxShadow: '0 18px 40px rgba(106,36,219,.3)' }}>{action}</span>
      </Rise>
    </>
  );
}
