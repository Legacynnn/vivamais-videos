import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, lerp, ramp } from '../tokens';
import { DeviceContent, SHADOW_EVEN, MockTablet, MOCK_TABLET } from './devices';
import { Enter, MockScene, pick, useLayout } from './shared';

export const TABLET_GIRANDO_FRAMES = 150;

export type TabletGirandoProps = { ground?: string; portrait?: string; landscape?: string };

export function TabletGirando({ ground, portrait = 'client-home--default', landscape = 'doctor-web-home--default' }: TabletGirandoProps) {
  const l = useLayout();
  const frame = useCurrentFrame();
  const p = ramp(frame, 28, 80, EASE.inOut);
  const k0 = pick(l, 1.1, 0.8, 1.0);
  const k1 = pick(l, 0.8, 1.0, 0.8);
  const out = 1 - ramp(frame, 47, 53, EASE.inOut);
  const into = ramp(frame, 55, 61, EASE.inOut);
  return (
    <MockScene ground={ground ?? 'tile'}>
      <Enter dur={24} dy={28}>
        <MockTablet cx={l.w / 2} cy={l.h / 2 - pick(l, 40, 0, 0)} k={lerp(k0, k1, p)} rotation={-90 * p} shadow={SHADOW_EVEN}>
          <div style={{ position: 'absolute', inset: 0, background: COLOR.ink100 }} />
          <div style={{ position: 'absolute', inset: 0, opacity: out }}>
            <DeviceContent source={{ kind: 'screen', id: portrait }} w={MOCK_TABLET.w} h={MOCK_TABLET.h} matte={COLOR.ink100} />
          </div>
          <div style={{ position: 'absolute', left: MOCK_TABLET.w / 2 - MOCK_TABLET.h / 2, top: MOCK_TABLET.h / 2 - MOCK_TABLET.w / 2, width: MOCK_TABLET.h, height: MOCK_TABLET.w, transform: `rotate(${(90 * p).toFixed(3)}deg)`, opacity: into }}>
            <DeviceContent source={{ kind: 'screen', id: landscape }} w={MOCK_TABLET.h} h={MOCK_TABLET.w} matte={COLOR.ink100} />
          </div>
        </MockTablet>
      </Enter>
    </MockScene>
  );
}
