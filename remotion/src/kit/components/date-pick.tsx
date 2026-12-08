import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD, DISPLAY, Icon, Rise, TEXT } from './ui';

const DAYS = [
  { d: 'Seg', n: 9 },
  { d: 'Ter', n: 10 },
  { d: 'Qua', n: 11 },
  { d: 'Qui', n: 12 },
  { d: 'Sex', n: 13 },
];
const SLOTS = ['09:00', '10:00', '11:30', '14:00', '15:30', '16:00'];

export function DatePick({ dayAt = 30, slotAt = 54, day = 1, slot = 1, from = 8, y = 740, w = 904 }: { dayAt?: number; slotAt?: number; day?: number; slot?: number; from?: number; y?: number; w?: number }) {
  const frame = useCurrentFrame();
  const dp = ramp(frame, dayAt, dayAt + 8, EASE.pop);
  const sp = ramp(frame, slotAt, slotAt + 8, EASE.pop);
  const cell = (w - 88 - 4 * 18) / 5;
  const sc = (w - 88 - 2 * 18) / 3;
  return (
    <Rise from={from} len={16} style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w }}>
      <div style={{ ...CARD, padding: 44 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
          <Icon name="calendar" size={42} />
          <span style={{ ...DISPLAY, fontSize: 46 }}>Dezembro</span>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          {DAYS.map((x, i) => {
            const on = i === day && dp > 0.4;
            return (
              <div key={x.n} style={{ width: cell, height: 170, borderRadius: 28, background: on ? COLOR.violet500 : COLOR.tile, transform: i === day ? `scale(${1 - 0.05 * Math.sin(dp * Math.PI)})` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, ...TEXT, color: on ? '#fff' : COLOR.ink900 }}>
                <span style={{ fontSize: 28, opacity: 0.75 }}>{x.d}</span>
                <span style={{ ...DISPLAY, fontSize: 54, color: on ? '#fff' : COLOR.ink900 }}>{x.n}</span>
              </div>
            );
          })}
        </div>
        <div style={{ ...TEXT, fontSize: 30, color: COLOR.ink600, margin: '36px 0 20px' }}>Horários livres</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          {SLOTS.map((s, i) => {
            const on = i === slot && sp > 0.4;
            return (
              <div key={s} style={{ width: sc, height: 96, borderRadius: 999, background: on ? COLOR.violet500 : COLOR.tile, display: 'flex', alignItems: 'center', justifyContent: 'center', ...TEXT, fontWeight: 500, fontSize: 36, color: on ? '#fff' : COLOR.ink900, transform: i === slot ? `scale(${1 - 0.05 * Math.sin(sp * Math.PI)})` : undefined }}>
                {s}
              </div>
            );
          })}
        </div>
      </div>
    </Rise>
  );
}
