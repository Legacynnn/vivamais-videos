import { DeviceContent, MockTablet, MOCK_TABLET } from './devices';
import { Enter, MockScene, PatientCall, pick, useLayout, type VideoSpec } from './shared';

export const TABLET_TELECONSULTA_FRAMES = 210;

export type TabletTeleconsultaProps = { ground?: string; remote?: Partial<VideoSpec>; self?: Partial<VideoSpec> };

export function TabletTeleconsulta({ ground, remote, self }: TabletTeleconsultaProps) {
  const l = useLayout();
  const k = pick(l, 1.1, 0.8, 1.0);
  const cy = pick(l, 920, 540, 675);
  return (
    <MockScene ground={ground ?? 'mesh'}>
      <Enter dur={28} dy={36}>
        <MockTablet cx={l.w / 2} cy={cy} k={k}>
          <DeviceContent source={PatientCall({ remote: { from: 12, ...remote }, self: { from: 12, ...self } })} w={MOCK_TABLET.w} h={MOCK_TABLET.h} matte="#24212d" />
        </MockTablet>
      </Enter>
    </MockScene>
  );
}
