import { DeviceContent, Laptop, LAPTOP } from './devices';
import { DoctorRoom, Enter, MockScene, pick, useLayout, type VideoSpec } from './shared';

export const NOTEBOOK_SALA_FRAMES = 210;

export type NotebookSalaProps = { ground?: string; remote?: Partial<VideoSpec>; self?: Partial<VideoSpec> };

export function NotebookSala({ ground, remote, self }: NotebookSalaProps) {
  const l = useLayout();
  const k = pick(l, 0.68, 1.0, 0.68);
  const cy = pick(l, 900, 540, 640);
  return (
    <MockScene ground={ground ?? 'tile'}>
      <Enter dur={28} dy={36}>
        <Laptop cx={l.w / 2} cy={cy} k={k}>
          <DeviceContent source={DoctorRoom({ remote: { from: 12, ...remote }, self: { from: 12, ...self } })} w={LAPTOP.w} h={LAPTOP.h} />
        </Laptop>
      </Enter>
    </MockScene>
  );
}
