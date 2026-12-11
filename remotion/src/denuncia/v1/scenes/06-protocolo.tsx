import { Defocus, Headline, Phone, Pop, Screen, ToastIn, shotRect, toCanvas } from '@/kit';
import { headlinesOf } from '../timeline';
import { HANDOFF, PHONE_AT, Stage } from './shared';

const SCREEN = HANDOFF.protocolo;
const POP = { from: 62, to: 110 };
const TOAST = { from: -30, to: 44 };

export function Protocolo() {
  const rect = shotRect(SCREEN, 'protocolo');
  const slot = toCanvas(rect, PHONE_AT);
  const origin = `${slot.x + slot.w / 2}px ${slot.y + slot.h / 2}px`;
  return (
    <Stage>
      {headlinesOf('protocolo').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={POP.from} to={POP.to} origin={origin}>
        <Phone place={PHONE_AT}>
          <Screen id={SCREEN} />
          <ToastIn toasts={[{ src: 'denuncia-detalhe--recebida-toast', from: TOAST.from, to: TOAST.to }]} />
        </Phone>
      </Defocus>
      <Pop place={PHONE_AT} shot={SCREEN} rect={rect} from={POP.from} to={POP.to} scale={2} side="below" radius={12} />
    </Stage>
  );
}
