import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD, Rise, TEXT, typed } from './ui';

export function TypeField({ label, value, button, from = 8, typeFrom = 24, cps = 0.8, pressAt, y = 800, w = 904 }: { label: string; value: string; button: string; from?: number; typeFrom?: number; cps?: number; pressAt?: number; y?: number; w?: number }) {
  const frame = useCurrentFrame();
  const shown = typed(value, frame, typeFrom, cps);
  const typing = frame >= typeFrom && shown.length < value.length;
  const caret = typing || Math.floor(frame / 15) % 2 === 0;
  const doneAt = typeFrom + value.length / cps;
  const press = pressAt ?? Math.round(doneAt + 14);
  const down = ramp(frame, press, press + 4, EASE.out) * (1 - ramp(frame, press + 5, press + 12, EASE.out));
  const focus = ramp(frame, typeFrom - 6, typeFrom, EASE.out);
  const ready = ramp(frame, doneAt, doneAt + 6, EASE.out);
  return (
    <Rise from={from} len={16} style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w }}>
      <div style={{ ...CARD, padding: 44 }}>
        <div style={{ ...TEXT, fontSize: 32, fontWeight: 500, color: COLOR.ink600, marginBottom: 20 }}>{label}</div>
        <div style={{ height: 120, borderRadius: 24, background: COLOR.tile, boxShadow: `inset 0 0 0 ${3 * focus}px ${COLOR.violet500}`, display: 'flex', alignItems: 'center', padding: '0 36px' }}>
          <span style={{ ...TEXT, fontSize: 40, whiteSpace: 'pre' }}>{shown}</span>
          <span style={{ width: 4, height: 52, marginLeft: 3, background: COLOR.violet500, opacity: caret ? 1 : 0 }} />
        </div>
        <div style={{ marginTop: 32, height: 104, borderRadius: 999, background: ready > 0.5 ? COLOR.violet500 : COLOR.violet200, display: 'flex', alignItems: 'center', justifyContent: 'center', ...TEXT, color: '#fff', fontWeight: 500, fontSize: 38, transform: `scale(${1 - 0.04 * down})` }}>{button}</div>
      </div>
    </Rise>
  );
}
