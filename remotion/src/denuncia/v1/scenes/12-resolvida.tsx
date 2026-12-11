import { Defocus, Headline, Phone, Pop, Screen, shotRect, toCanvas } from '@/kit';
import { headlinesOf } from '../timeline';
import { HANDOFF, PHONE_AT, Stage } from './shared';

const SCREEN = HANDOFF.resolvida;
const POP = { from: 24, to: 80 };

export function Resolvida() {
  const rect = shotRect(SCREEN, 'posicao');
  const slot = toCanvas(rect, PHONE_AT);
  const origin = `${slot.x + slot.w / 2}px ${slot.y + slot.h / 2}px`;
  return (
    <Stage>
      {headlinesOf('resolvida').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={POP.from} to={POP.to} origin={origin}>
        <Phone place={PHONE_AT}>
          <Screen id={SCREEN} />
        </Phone>
      </Defocus>
      <Pop place={PHONE_AT} shot={SCREEN} rect={rect} from={POP.from} to={POP.to} scale={1.4} side="below" radius={12} />
    </Stage>
  );
}
