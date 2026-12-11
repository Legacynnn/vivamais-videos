import { useCurrentFrame } from 'remotion';
import { ContainerTransform, EASE, Finger, Mover, Phone, Screen, WordRise, center, pointOn, ramp, shotRect } from '@/kit';
import { headlinesOf } from '../timeline';
import { FINGER_SIZE, PHONE_AT, Stage } from './shared';

const FROM = 'denuncia-perfil--default';
const TO = 'denuncia-canal--default';
const TAP = 146;
const CENTRE = { x: PHONE_AT.ox + (402 / 2) * PHONE_AT.k, y: PHONE_AT.oy + (874 / 2) * PHONE_AT.k };

export function Perfil() {
  const frame = useCurrentFrame();
  const rect = shotRect(FROM, 'canal');
  const c = center(rect);
  const p = ramp(frame, 0, 20, EASE.out);
  return (
    <Stage>
      {headlinesOf('perfil').map((h) => (
        <WordRise key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Mover at={CENTRE} p={p} from={{ scale: 1.04, blur: 5 }}>
        <Phone place={PHONE_AT}>
          <ContainerTransform from={FROM} to={TO} rect={rect} at={TAP} />
        </Phone>
      </Mover>
      <Finger T={TAP} at={pointOn(PHONE_AT, c.x, c.y)} size={FINGER_SIZE} />
    </Stage>
  );
}
