import { Defocus, Headline, Phone, Pop, Screen, shotRect, toCanvas, urlPlace } from '@/kit';
import { headlinesOf } from '../timeline';
import { HANDOFF, PHONE_AT, Stage } from './shared';

const SCREEN = HANDOFF.fim;
const URL = 'app.vivamais.ai';
const POP = { from: 28, to: 84 };

export function Fim() {
  const page = urlPlace(PHONE_AT);
  const rect = shotRect(SCREEN, 'salve');
  const slot = toCanvas(rect, page);
  const origin = `${slot.x + slot.w / 2}px ${slot.y + slot.h / 2}px`;
  return (
    <Stage>
      {headlinesOf('fim').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={POP.from} to={POP.to} origin={origin}>
        <Phone place={PHONE_AT} url={URL}>
          <Screen id={SCREEN} />
        </Phone>
      </Defocus>
      <Pop place={page} shot={SCREEN} rect={rect} from={POP.from} to={POP.to} scale={1.8} side="above" radius={12} />
    </Stage>
  );
}
