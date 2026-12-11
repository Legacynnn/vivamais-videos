import { Defocus, Phone, Pop, Screen, WordRise, shotRect, toCanvas, urlPlace } from '@/kit';
import { headlinesOf } from '../timeline';
import { HANDOFF, PHONE_AT, Stage } from './shared';

const URL = 'app.vivamais.ai';
const SHOT = HANDOFF['link-publico'];
const POP = { from: 40, to: 96 };

export function LinkPublico() {
  const page = urlPlace(PHONE_AT);
  const anonima = shotRect(SHOT, 'anonima');
  const slot = toCanvas(anonima, page);
  return (
    <Stage>
      {headlinesOf('link-publico').map((h) => (
        <WordRise key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={POP.from} to={POP.to} origin={`${slot.x + slot.w / 2}px ${slot.y + slot.h / 2}px`}>
        <Phone place={PHONE_AT} url={URL}>
          <Screen id={SHOT} />
        </Phone>
      </Defocus>
      <Pop place={page} shot={SHOT} rect={anonima} from={POP.from} to={POP.to} scale={1.5} side="below" radius={16} />
    </Stage>
  );
}
