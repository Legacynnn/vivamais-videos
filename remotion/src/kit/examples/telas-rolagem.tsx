import { useCurrentFrame } from 'remotion';
import { EASE, Headline, Phone, Scene, Screen, ramp, shotSize } from '..';
import { PHONE_9_16 } from './telas-celular';

export const ROLAGEM_FRAMES = 120;

export function TelasRolagem() {
  const frame = useCurrentFrame();
  const max = shotSize('doctor-profile--default').h - 874;
  const scroll = max * ramp(frame, 30, 90, EASE.inOut);
  return (
    <Scene ground="tile">
      <Headline text="Role até os horários" accent="horários" from={4} />
      <Phone place={PHONE_9_16}>
        <Screen id="doctor-profile--default" scroll={scroll} />
      </Phone>
    </Scene>
  );
}
