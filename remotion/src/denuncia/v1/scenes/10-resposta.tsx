import { useCurrentFrame } from 'remotion';
import { Defocus, Finger, Headline, Phone, Pop, ScrollSwap, Screen, ToastIn, TypeReveal, center, pointOn, shotRect, toCanvas, type Rect } from '@/kit';
import { headlinesOf } from '../timeline';
import { FINGER_SIZE, HANDOFF, PHONE_AT, Stage } from './shared';

const TOP = 'denuncia-detalhe--resposta-topo';
const MID = 'denuncia-detalhe--resposta-meio';
const END = 'denuncia-detalhe--resposta';
const TYPED = 'denuncia-detalhe--resposta-digitada';
const TOAST_SRC = 'denuncia-detalhe--andamento-toast';
const TEXT = 'Aconteceu de novo ontem, no fim do turno.';
const SCROLL = { from: 36, dur: 40 };
const POP = { from: 82, to: 124 };
const TAP_FIELD = 160;
const TYPE = { from: 164, cpf: 1.86 };
const TAP_SEND = 198;
const TOAST = { from: 200 };
const VALUE: Rect = { x: 30, y: 788, w: 236.8, h: 40 };

function Content() {
  const frame = useCurrentFrame();
  if (frame >= TAP_SEND) return <Screen id={HANDOFF.resposta} />;
  if (frame >= TYPE.from) {
    return <TypeReveal empty={END} filled={TYPED} rect={VALUE} lineHeight={20} font={{ size: 16 }} text={TEXT} from={TYPE.from} cpf={TYPE.cpf} />;
  }
  return (
    <ScrollSwap
      stops={[
        { id: TOP, y: 0 },
        { id: MID, y: 450 },
        { id: END, y: 900 },
      ]}
      clip={shotRect(END, 'corpo')}
      from={SCROLL.from}
      dur={SCROLL.dur}
    />
  );
}

export function Resposta() {
  const bolha = shotRect(END, 'bolha');
  const slot = toCanvas(bolha, PHONE_AT);
  const field = center(shotRect(END, 'compositor'));
  const send = center(shotRect(END, 'enviar'));
  return (
    <Stage>
      {headlinesOf('resposta').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={POP.from} to={POP.to} origin={`${slot.x + slot.w / 2}px ${slot.y + slot.h / 2}px`}>
        <Phone place={PHONE_AT}>
          <Content />
          <ToastIn toasts={[{ src: TOAST_SRC, from: TOAST.from }]} />
        </Phone>
      </Defocus>
      <Pop place={PHONE_AT} shot={END} rect={bolha} from={POP.from} to={POP.to} scale={1.6} side="above" radius={16} />
      <Finger T={TAP_FIELD} at={pointOn(PHONE_AT, field.x, field.y)} size={FINGER_SIZE} />
      <Finger T={TAP_SEND} at={pointOn(PHONE_AT, send.x, send.y)} size={FINGER_SIZE} />
    </Stage>
  );
}
