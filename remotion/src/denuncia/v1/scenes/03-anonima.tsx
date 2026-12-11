import { Defocus, Finger, Headline, Phone, Pop, TypeReveal, center, pointOn, shotRect, toCanvas } from '@/kit';
import { headlinesOf } from '../timeline';
import { FINGER_SIZE, HANDOFF, PHONE_AT, Stage } from './shared';

const EMPTY = 'denuncia-nova--inicio';
const POP = { from: 14, to: 60 };
const TAP = 96;
const TYPE = { from: 100, cpf: 0.83 };
const TEXT = 'Encarregado grita com a equipe à noite';

export function Anonima() {
  const anonima = shotRect(EMPTY, 'anonima');
  const titulo = shotRect(HANDOFF.anonima, 'titulo');
  const slot = toCanvas(anonima, PHONE_AT);
  const c = center(titulo);
  return (
    <Stage>
      {headlinesOf('anonima').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={POP.from} to={POP.to} origin={`${slot.x + slot.w / 2}px ${slot.y + slot.h / 2}px`}>
        <Phone place={PHONE_AT}>
          <TypeReveal empty={EMPTY} filled={HANDOFF.anonima} rect={titulo} text={TEXT} from={TYPE.from} cpf={TYPE.cpf} />
        </Phone>
      </Defocus>
      <Pop place={PHONE_AT} shot={EMPTY} rect={anonima} from={POP.from} to={POP.to} scale={1.5} side="below" radius={20} />
      <Finger T={TAP} at={pointOn(PHONE_AT, c.x, c.y)} size={FINGER_SIZE} />
    </Stage>
  );
}
