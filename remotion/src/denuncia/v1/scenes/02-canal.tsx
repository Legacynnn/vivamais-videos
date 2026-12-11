import { Defocus, Finger, Headline, StackPush, Phone, Pop, center, pointOn, shotRect, toCanvas } from '@/kit';
import { headlinesOf } from '../timeline';
import { FINGER_SIZE, HANDOFF, PHONE_AT, Stage } from './shared';

const CANAL = 'denuncia-canal--default';
const POP = { from: 18, to: 70 };
const TAP = 110;

export function Canal() {
  const orientacoes = shotRect(CANAL, 'orientacoes');
  const slot = toCanvas(orientacoes, PHONE_AT);
  const origin = `${slot.x + slot.w / 2}px ${slot.y + slot.h / 2}px`;
  const nova = center(shotRect(CANAL, 'nova'));
  return (
    <Stage>
      {headlinesOf('canal').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={POP.from} to={POP.to} origin={origin}>
        <Phone place={PHONE_AT}>
          <StackPush from={CANAL} to={HANDOFF.canal} at={TAP} />
        </Phone>
      </Defocus>
      <Pop place={PHONE_AT} shot={CANAL} rect={orientacoes} from={POP.from} to={POP.to} scale={1.5} side="below" radius={12} />
      <Finger T={TAP} at={pointOn(PHONE_AT, nova.x, nova.y)} size={FINGER_SIZE} />
    </Stage>
  );
}
