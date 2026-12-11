import { Img, staticFile, useCurrentFrame } from 'remotion';
import { bodyStyle, displayStyle, leave } from '../motion/shared';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD_SHADOW, useBox, useLife, Zone } from './shared';

export type LowerThirdMedicoProps = { name?: string; role?: string; crm?: string; photo?: string | null; from?: number; to?: number };

export function LowerThirdMedico({ name = 'Dra. Camila Rocha', role = 'Cardiologista', crm = 'CRM-SP 214388', photo = 'people/camila-rocha.jpg', from = 0, to }: LowerThirdMedicoProps) {
  const frame = useCurrentFrame();
  const life = useLife(from, to);
  const { maxW, wide } = useBox();
  if (!life.on) return null;
  const open = ramp(frame, from, from + 20, EASE.out) * (1 - leave(frame, to));
  const bar = ramp(frame, from, from + 12, EASE.out);
  const txt = ramp(frame, from + 8, from + 26, EASE.out);
  const avatar = wide ? 128 : 112;
  const nameSize = wide ? 54 : 48;
  return (
    <Zone position="base">
      <div style={{ position: 'relative', maxWidth: Math.min(maxW, wide ? 900 : maxW), clipPath: `inset(-120px calc(${((1 - open) * 100).toFixed(2)}% - ${(open * 120).toFixed(1)}px) -120px -120px)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '26px 52px 26px 26px', borderRadius: 44, background: 'rgba(253,252,255,.8)', backdropFilter: 'blur(28px) saturate(1.3)', border: '1.5px solid rgba(255,255,255,.75)', boxShadow: CARD_SHADOW }}>
          <div style={{ width: 8, alignSelf: 'stretch', margin: '6px 0', borderRadius: 4, background: COLOR.violet600, transform: `scaleY(${bar})`, transformOrigin: 'top' }} />
          {photo ? <Img src={staticFile(photo)} style={{ width: avatar, height: avatar, borderRadius: avatar / 2, objectFit: 'cover', objectPosition: '50% 18%', flexShrink: 0, opacity: txt }} /> : null}
          <div style={{ opacity: txt, transform: `translateX(${((1 - txt) * -20).toFixed(2)}px)`, whiteSpace: 'nowrap' }}>
            <div style={displayStyle(nameSize)}>{name}</div>
            <div style={{ ...bodyStyle(30, COLOR.violet700, 500), marginTop: 8 }}>{role}</div>
            <div style={{ ...bodyStyle(26, COLOR.ink500), marginTop: 4 }}>{crm}</div>
          </div>
        </div>
      </div>
    </Zone>
  );
}
