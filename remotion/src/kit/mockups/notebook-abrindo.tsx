import { useCurrentFrame } from 'remotion';
import { EASE, lerp, ramp } from '../tokens';
import { DeviceContent, Laptop, LAPTOP } from './devices';
import { MockScene, pick, resolveSource, useLayout, type MockProps } from './shared';

export const NOTEBOOK_ABRINDO_FRAMES = 150;

export function NotebookAbrindo(p: MockProps) {
  const l = useLayout();
  const frame = useCurrentFrame();
  const source = resolveSource(p, { kind: 'screen', id: 'doctor-web-home--default' }, 50);
  const open = ramp(frame, 12, 62, EASE.inOut);
  const glow = ramp(frame, 48, 70, EASE.out);
  const rise = ramp(frame, 0, 70, EASE.out);
  const k = pick(l, 0.68, 1.0, 0.68);
  const cy = pick(l, 900, 540, 640);
  return (
    <MockScene ground={p.ground ?? 'white'}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${lerp(30, 0, rise).toFixed(2)}px) scale(${lerp(0.94, 1, rise).toFixed(4)})`, transformOrigin: '50% 60%', opacity: Math.min(1, rise * 4) }}>
        <Laptop cx={l.w / 2} cy={cy} k={k} open={open} glow={glow}>
          <DeviceContent source={source} w={LAPTOP.w} h={LAPTOP.h} />
        </Laptop>
      </div>
    </MockScene>
  );
}
