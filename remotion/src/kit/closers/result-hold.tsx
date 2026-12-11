import { useCurrentFrame } from 'remotion';
import { Phone } from '../devices';
import { Screen } from '../screen';
import { Headline } from '../text';
import { EASE, ramp } from '../tokens';
import { useStage } from './layout';

export function ResultHold({ screen = 'plantao-success--default', headline = 'Plantão confirmado', accent = 'confirmado', from = 0, rise = 22, pause = 12 }: { screen?: string; headline?: string; accent?: string; from?: number; rise?: number; pause?: number }) {
  const frame = useCurrentFrame();
  const { place } = useStage();
  const p = ramp(frame, from, from + rise, EASE.out);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${((1 - p) * 56).toFixed(2)}px)` }}>
        <Phone place={place}>
          <Screen id={screen} />
        </Phone>
      </div>
      <Headline text={headline} accent={accent} from={from + rise + pause} />
    </>
  );
}
