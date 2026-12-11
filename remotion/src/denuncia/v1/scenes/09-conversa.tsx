import { useCurrentFrame } from 'remotion';
import { Camera, Cursor, Desktop, Headline, PANES, PANE_RADIUS, Screen, ScrollSwap, ToastIn, TypeReveal, center, deskRect, pointOn, toCanvas, type CameraKey } from '@/kit';
import { headlinesOf } from '../timeline';
import { CURSOR_SIZE, DESK_AT, Stage } from './shared';

const NOVO = 'denuncias-detalhe--andamento-novo';
const CONVERSA = 'denuncias-detalhe--andamento-novo-conversa';
const DIGITADA = 'denuncias-detalhe--andamento-novo-digitada';
const RESPONDIDA = 'denuncias-detalhe--andamento-respondida-conversa';
const TOAST = 'denuncias-detalhe--andamento-respondida-toast';
const TEXT = 'Obrigado pelo relato. Já abrimos a apuração e vamos te atualizar por aqui.';

const SCROLL = { from: 34, dur: 24 };
const FOCUS = { at: 62, dur: 20 };
const CLICK_FIELD = 96;
const TYPE = { from: 100, cpf: 2.1 };
const CLICK_SEND = 150;
const TOAST_AT = 154;
const BACK = { at: 154, dur: 20 };

const pane = PANES[CONVERSA];
const VALUE = { x: 293, y: 792, w: 500, h: 20 };
const CAMERA_SCALE = 2.5;

const KEYS: CameraKey[] = [
  { at: 0 },
  { at: FOCUS.at, dur: FOCUS.dur, focus: toCanvas(pane.conversa, DESK_AT), radius: PANE_RADIUS * DESK_AT.k },
  { at: BACK.at, dur: BACK.dur },
];

export function Conversa() {
  const frame = useCurrentFrame();
  const field = center(pane.mensagem);
  const send = center(pane.enviarMsg);
  const a = pointOn(DESK_AT, field.x, field.y);
  const b = pointOn(DESK_AT, send.x, send.y);
  const from = pointOn(DESK_AT, pane.conversa.x + pane.conversa.w - 60, pane.conversa.y + 120);
  const sent = frame >= CLICK_SEND;
  const typing = frame >= SCROLL.from + SCROLL.dur;
  return (
    <Stage>
      <Camera
        keys={KEYS}
        frame={deskRect(DESK_AT)}
        overlay={
          <Cursor
            size={CURSOR_SIZE / CAMERA_SCALE}
            path={[
              { t: 80, x: from.x, y: from.y },
              { t: 92, x: a.x, y: a.y, hold: 38 },
              { t: 146, x: b.x, y: b.y },
            ]}
            clicks={[CLICK_FIELD, CLICK_SEND]}
          />
        }
      >
        <Desktop place={DESK_AT}>
          {sent ? (
            <Screen id={RESPONDIDA} />
          ) : (
            <>
              {typing ? null : <ScrollSwap stops={[{ id: NOVO, y: 0 }, { id: CONVERSA, y: 257 }]} clip={PANES[NOVO].corpo} from={SCROLL.from} dur={SCROLL.dur} />}
              <div style={{ position: 'absolute', inset: 0, visibility: typing ? 'visible' : 'hidden' }}>
                <TypeReveal empty={CONVERSA} filled={DIGITADA} rect={VALUE} text={TEXT} from={TYPE.from} cpf={TYPE.cpf} font={{ size: 14 }} lineHeight={20} />
              </div>
            </>
          )}
          <ToastIn toasts={[{ src: TOAST, from: TOAST_AT }]} />
        </Desktop>
      </Camera>
      {headlinesOf('conversa').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
    </Stage>
  );
}
