import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD, Chip, DISPLAY, Icon, Rise, TEXT } from './ui';

export type AgentStep = { label: string; detail?: string };

function Spinner({ size = 40 }: { size?: number }) {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ transform: `rotate(${frame * 14}deg)`, flexShrink: 0 }}>
      <circle cx="20" cy="20" r="15" fill="none" stroke={COLOR.violet100} strokeWidth="5" />
      <path d="M20 5a15 15 0 0 1 15 15" fill="none" stroke={COLOR.violet500} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function AgentRun({ title = 'Super Inteligência', steps, from = 8, per = 22, y = 760, w = 904 }: { title?: string; steps: readonly AgentStep[]; from?: number; per?: number; y?: number; w?: number }) {
  const frame = useCurrentFrame();
  return (
    <Rise from={from} len={16} style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w }}>
      <div style={{ ...CARD, padding: 44 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 36 }}>
          <Icon name="sparkle" size={44} color={COLOR.violet500} />
          <span style={{ ...DISPLAY, fontSize: 44 }}>{title}</span>
          <Chip size={24}>IA</Chip>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          {steps.map((s, i) => {
            const start = from + 14 + i * per;
            const show = ramp(frame, start - 6, start + 4, EASE.out);
            const done = ramp(frame, start + per - 4, start + per + 4, EASE.pop);
            const active = frame >= start && done < 1;
            return (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 24, opacity: show, transform: `translateY(${(1 - show) * 14}px)` }}>
                <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {active ? <Spinner /> : null}
                  {done > 0 ? (
                    <div style={{ position: 'absolute', inset: 2, borderRadius: '50%', background: COLOR.violet500, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${done})` }}>
                      <Icon name="check" size={26} color="#fff" stroke={3} />
                    </div>
                  ) : null}
                </div>
                <div>
                  <div style={{ ...TEXT, fontSize: 36, fontWeight: 500, color: done >= 1 ? COLOR.ink900 : COLOR.ink600 }}>{s.label}</div>
                  {s.detail ? <div style={{ ...TEXT, fontSize: 28, color: COLOR.ink500, marginTop: 4, opacity: done }}>{s.detail}</div> : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Rise>
  );
}
