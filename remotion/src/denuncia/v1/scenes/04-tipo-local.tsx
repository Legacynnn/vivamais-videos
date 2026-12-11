import { useCurrentFrame } from 'remotion';
import { Finger, Headline, Phone, ScrollSwap, StateSwap, TypeReveal, center, pointOn, shotRect } from '@/kit';
import { headlinesOf } from '../timeline';
import { FINGER_SIZE, PHONE_AT, Stage } from './shared';

const TITULO = 'denuncia-nova--titulo';
const TIPO = 'denuncia-nova--tipo';
const PREENCHIDA = 'denuncia-nova--preenchida';
const VAZIO = 'denuncia-nova--local-vazio';
const SEM_DATA = 'denuncia-nova--local-sem-data';

const T_TIPO = 24;
const T_GRAVIDADE = 52;
const SCROLL = { from: 62, dur: 30 };
const T_LOCAL = 110;
const TYPE = { from: 114, cpf: 0.75 };
const LOCAL_TEXT = 'Canteiro · Bloco B';

const tap = (rect: { x: number; y: number; w: number; h: number }) => {
  const c = center(rect);
  return pointOn(PHONE_AT, c.x, c.y);
};

export function TipoLocal() {
  const frame = useCurrentFrame();
  const clip = shotRect(VAZIO, 'corpo');
  const scrolling = frame < SCROLL.from + SCROLL.dur;
  return (
    <Stage>
      {headlinesOf('tipo-local').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Phone place={PHONE_AT}>
        {frame < SCROLL.from ? (
          <StateSwap a={TITULO} steps={[{ at: T_TIPO, id: TIPO }, { at: T_GRAVIDADE, id: PREENCHIDA }]} />
        ) : scrolling ? (
          <ScrollSwap
            stops={[
              { id: PREENCHIDA, y: 0 },
              { id: VAZIO, y: 620 },
            ]}
            clip={clip}
            from={SCROLL.from}
            dur={SCROLL.dur}
          />
        ) : (
          <TypeReveal empty={VAZIO} filled={SEM_DATA} rect={shotRect(VAZIO, 'local')} text={LOCAL_TEXT} from={TYPE.from} cpf={TYPE.cpf} />
        )}
      </Phone>
      <Finger T={T_TIPO} at={tap(shotRect(TIPO, 'assedio'))} size={FINGER_SIZE} />
      <Finger T={T_GRAVIDADE} at={tap(shotRect(PREENCHIDA, 'alta'))} size={FINGER_SIZE} />
      <Finger T={T_LOCAL} at={tap(shotRect(VAZIO, 'local'))} size={FINGER_SIZE} />
    </Stage>
  );
}
