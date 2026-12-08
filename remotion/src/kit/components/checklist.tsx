import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD, DISPLAY, Icon, Rise, TEXT } from './ui';

export function ChecklistCard({ title, items, from = 8, per = 18, y = 740, w = 904 }: { title: string; items: readonly string[]; from?: number; per?: number; y?: number; w?: number }) {
  const frame = useCurrentFrame();
  const doneAt = (i: number) => from + 22 + i * per;
  const count = items.filter((_, i) => frame >= doneAt(i) + 6).length;
  const bar = ramp(frame, from + 20, doneAt(items.length - 1) + 10, EASE.inOut);
  return (
    <Rise from={from} len={16} style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w }}>
      <div style={{ ...CARD, padding: 44 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ ...DISPLAY, fontSize: 48 }}>{title}</span>
          <span style={{ ...TEXT, fontSize: 32, color: COLOR.ink600 }}>
            {count} de {items.length}
          </span>
        </div>
        <div style={{ height: 14, borderRadius: 7, background: COLOR.violet100, margin: '28px 0 12px', overflow: 'hidden' }}>
          <div style={{ width: `${(bar * 100).toFixed(1)}%`, height: '100%', background: COLOR.violet500, borderRadius: 7 }} />
        </div>
        {items.map((it, i) => {
          const d = ramp(frame, doneAt(i), doneAt(i) + 8, EASE.pop);
          return (
            <div key={it} style={{ display: 'flex', alignItems: 'center', gap: 26, height: 108, borderTop: i ? `2px solid ${COLOR.ink100}` : undefined }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', boxShadow: d > 0.5 ? undefined : `inset 0 0 0 4px ${COLOR.ink200}`, background: d > 0.5 ? COLOR.violet500 : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="check" size={30} color="#fff" stroke={3.4} />
              </div>
              <span style={{ ...TEXT, fontSize: 38, color: d > 0.5 ? COLOR.ink900 : COLOR.ink600 }}>{it}</span>
            </div>
          );
        })}
      </div>
    </Rise>
  );
}
