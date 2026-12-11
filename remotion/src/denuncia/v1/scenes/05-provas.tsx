import { useCurrentFrame } from 'remotion';
import { Defocus, StateSwap, Finger, Headline, StackPush, Phone, Pop, ToastIn, center, pointOn, shotRect } from '@/kit';
import { headlinesOf } from '../timeline';
import { FINGER_SIZE, PHONE_AT, Stage } from './shared';

const A = 'denuncia-nova--provas';
const B = 'denuncia-nova--provas-enviando';
const C = 'denuncia-detalhe--recebida';
const TOAST = 'denuncia-detalhe--recebida-toast';
const POP = { from: 28, to: 72 };
const TAP = 106;
const TOAST_AT = 110;
const SWAP = 112;
const TITLE_OUT_PAD = 2;

export function Provas() {
  const provas = shotRect(A, 'provas');
  const enviar = center(shotRect(A, 'enviar'));
  const origin = pointOn(PHONE_AT, provas.x + provas.w / 2, provas.y + provas.h / 2);
  return (
    <Stage>
      {headlinesOf('provas').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to === undefined ? undefined : h.to - TITLE_OUT_PAD} />
      ))}
      <Defocus from={POP.from} to={POP.to} origin={`${origin.x}px ${origin.y}px`}>
        <Phone place={PHONE_AT}>
          <Flow />
          <ToastIn toasts={[{ src: TOAST, from: TOAST_AT }]} />
        </Phone>
      </Defocus>
      <Pop place={PHONE_AT} shot={A} rect={provas} from={POP.from} to={POP.to} scale={1.3} side="above" radius={16} />
      <Finger T={TAP} at={pointOn(PHONE_AT, enviar.x, enviar.y)} size={FINGER_SIZE} />
    </Stage>
  );
}

function Flow() {
  const frame = useCurrentFrame();
  if (frame < SWAP) return <StateSwap a={A} b={B} at={TAP} />;
  return <StackPush from={B} to={C} at={SWAP} />;
}
