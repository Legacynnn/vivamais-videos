import { useCurrentFrame } from 'remotion';
import { PageSwap } from '../swap';
import { Phone, phonePlace, type Place } from '../devices';
import { Screen } from '../screen';
import { COLOR, EASE, ramp } from '../tokens';
import { Chip } from './ui';

export type TourStep = { id: string; label: string; at: number; top?: number };

export const TOUR_PLACE = phonePlace(540, 900, 1.2);

export function ScreenTour({ steps, place = TOUR_PLACE, labelY = 1470 }: { steps: readonly TourStep[]; place?: Place; labelY?: number }) {
  const frame = useCurrentFrame();
  let i = 0;
  steps.forEach((s, n) => {
    if (frame >= s.at) i = n;
  });
  const cur = steps[i];
  const prev = steps[Math.max(0, i - 1)];
  const lab = ramp(frame, cur.at + 18, cur.at + 28, EASE.out);
  return (
    <>
      <Phone place={place}>{i === 0 ? <Screen id={cur.id} /> : <PageSwap from={prev.id} to={cur.id} at={cur.at} top={cur.top ?? 54} />}</Phone>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: labelY, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div style={{ opacity: i === 0 ? ramp(frame, 8, 20, EASE.out) : lab, transform: `translateY(${(1 - (i === 0 ? 1 : lab)) * 12}px)` }}>
          <Chip tone="solid" size={40}>
            {cur.label}
          </Chip>
        </div>
        <div style={{ display: 'flex', gap: 14 }}>
          {steps.map((s, n) => (
            <span key={s.id} style={{ width: n === i ? 40 : 14, height: 14, borderRadius: 7, background: n === i ? COLOR.violet500 : COLOR.violet200 }} />
          ))}
        </div>
      </div>
    </>
  );
}

