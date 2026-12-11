import { Phone, phonePlace, PHONE } from '../devices';
import { COLOR } from '../tokens';
import { DeviceContent, Laptop, LAPTOP, MockTablet, MOCK_TABLET } from './devices';
import { Enter, MockScene, pick, useLayout } from './shared';

export const TRIO_FRAMES = 180;

export type TrioProps = { ground?: string; phone?: string; tablet?: string; laptop?: string };

export function Trio({ ground, phone = 'client-home--default', tablet = 'search-results--cardio-filtered', laptop = 'doctor-web-home--default' }: TrioProps) {
  const l = useLayout();
  const lap = pick(l, { cx: 540, cy: 560, k: 0.62 }, { cx: 1000, cy: 520, k: 0.6 }, { cx: 540, cy: 420, k: 0.6 });
  const tab = pick(l, { cx: 300, cy: 1230, k: 0.5 }, { cx: 300, cy: 570, k: 0.5 }, { cx: 300, cy: 1000, k: 0.42 });
  const ph = pick(l, phonePlace(760, 1260, 0.75), phonePlace(1700, 590, 0.6), phonePlace(760, 1010, 0.55));
  return (
    <MockScene ground={ground ?? 'tile'}>
      <Enter dur={30} dy={40}>
        <Laptop {...lap}>
          <DeviceContent source={{ kind: 'screen', id: laptop }} w={LAPTOP.w} h={LAPTOP.h} />
        </Laptop>
      </Enter>
      <Enter from={9} dur={30} dy={40}>
        <MockTablet {...tab}>
          <DeviceContent source={{ kind: 'screen', id: tablet }} w={MOCK_TABLET.w} h={MOCK_TABLET.h} matte={COLOR.ink100} />
        </MockTablet>
      </Enter>
      <Enter from={18} dur={30} dy={40}>
        <Phone place={ph}>
          <DeviceContent source={{ kind: 'screen', id: phone }} w={PHONE.w} h={PHONE.h} />
        </Phone>
      </Enter>
    </MockScene>
  );
}
