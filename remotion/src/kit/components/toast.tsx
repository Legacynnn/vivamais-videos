import { Img, staticFile, useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { Icon, TEXT, type IconName } from './ui';

export type ToastProps = { title: string; body: string; time?: string; icon?: IconName; from: number; to?: number; y?: number };

export function Toast({ title, body, time = 'agora', icon, from, to, y = 140 }: ToastProps) {
  const frame = useCurrentFrame();
  const inn = ramp(frame, from, from + 16, EASE.pop);
  const out = to === undefined ? 0 : ramp(frame, to, to + 10, EASE.in);
  if (frame < from || out >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: 60, width: 960, top: y, opacity: inn * (1 - out), transform: `translateY(${((1 - inn) * -90 - out * 40).toFixed(2)}px) scale(${0.96 + 0.04 * inn})`, zIndex: 60 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '30px 34px', borderRadius: 40, background: COLOR.white, boxShadow: '0 28px 64px rgba(34,8,74,.16), 0 4px 14px rgba(34,8,74,.06)' }}>
        <div style={{ width: 96, height: 96, borderRadius: 26, overflow: 'hidden', flexShrink: 0, position: 'relative', background: COLOR.violet500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon ? <Icon name={icon} size={52} color="#fff" /> : <Img src={staticFile('logos/icone-app.png')} style={{ width: 96, height: 96 }} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ ...TEXT, fontWeight: 500, fontSize: 36 }}>{title}</span>
            <span style={{ ...TEXT, fontSize: 26, color: COLOR.ink500 }}>{time}</span>
          </div>
          <div style={{ ...TEXT, fontSize: 32, color: COLOR.ink600, marginTop: 6, lineHeight: 1.25 }}>{body}</div>
        </div>
      </div>
    </div>
  );
}
