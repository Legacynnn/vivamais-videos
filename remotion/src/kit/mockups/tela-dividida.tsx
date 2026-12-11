import { Phone, phonePlace, PHONE } from '../devices';
import { DeviceContent, Laptop, LAPTOP } from './devices';
import { DoctorRoom, Enter, MockScene, PatientCall, pick, useLayout } from './shared';

export const TELA_DIVIDIDA_FRAMES = 210;

export function TelaDividida({ ground }: { ground?: string }) {
  const l = useLayout();
  const lap = pick(l, { cx: 540, cy: 500, k: 0.66 }, { cx: 600, cy: 540, k: 0.74 }, { cx: 540, cy: 360, k: 0.56 });
  const ph = pick(l, phonePlace(540, 1225, 0.78), phonePlace(1500, 540, 0.95), phonePlace(540, 980, 0.7));
  return (
    <MockScene ground={ground ?? 'mesh'}>
      <Enter dur={28} dy={36}>
        <Laptop {...lap}>
          <DeviceContent source={DoctorRoom({ remote: { from: 12 }, self: { from: 12 } })} w={LAPTOP.w} h={LAPTOP.h} />
        </Laptop>
      </Enter>
      <Enter from={10} dur={28} dy={36}>
        <Phone place={ph}>
          <DeviceContent source={PatientCall({ remote: { from: 22 }, self: { from: 22 } })} w={PHONE.w} h={PHONE.h} />
        </Phone>
      </Enter>
    </MockScene>
  );
}
