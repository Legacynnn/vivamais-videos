import { useCurrentFrame } from 'remotion';
import { Camera, Cursor, Desktop, Headline, deskRect, PANES, PANE_RADIUS, StateSwap, ToastIn, TypeReveal, center, pointOn, toCanvas, type CameraKey, type Rect, type Waypoint } from '@/kit';
import { headlinesOf } from '../timeline';
import { DESK_AT, Stage } from './shared';

const START = 'denuncias-detalhe--andamento';
const STATUS = 'denuncias-detalhe--andamento-status';
const RESOLVIDA = 'denuncias-detalhe--andamento-resolvida';
const DIGITADA = 'denuncias-detalhe--andamento-resolvida-digitada';
const DONE = 'denuncias-detalhe--resolvida';
const TOAST_1 = 'denuncias-detalhe--resolvida-toast';
const TOAST_2 = 'denuncias-detalhe--resolvida-pdf-toast';

const T = { seletor: 52, opcao: 74, texto: 92, atualizar: 164, pdf: 192 };
const TYPE = { from: 96, cpf: 2.7 };
const TOASTS = { first: 168, second: 200 };
const CAM = { in: 18, inDur: 20, out: 202, outDur: 20 };
const TEXT_LINES = [
  'Apuramos o relato, o encarregado foi ',
  'afastado da equipe e passou por ',
  'advertência formal. A equipe ',
  'recebeu treinamento sobre conduta.',
];
const TEXT = TEXT_LINES.join('');
const TEXT_RECT: Rect = { x: 894, y: 321, w: 250, h: 80 };
const TOAST_2_RECT: Rect = { x: 1060, y: 829, w: 356, h: 47 };

const rectOf = (id: string, name: string) => (PANES as Record<string, Record<string, Rect>>)[id][name];

const pane = (): Rect => {
  const c = rectOf(START, 'coluna');
  const right = TOAST_2_RECT.x + TOAST_2_RECT.w;
  const bottom = TOAST_2_RECT.y + TOAST_2_RECT.h;
  return { x: c.x, y: c.y, w: right - c.x, h: bottom - c.y };
};

const at = (id: string, name: string) => {
  const c = center(rectOf(id, name));
  return pointOn(DESK_AT, c.x, c.y);
};

export function Posicionamento() {
  const frame = useCurrentFrame();
  const focus = toCanvas(pane(), DESK_AT);
  const keys: CameraKey[] = [
    { at: 0 },
    { at: CAM.in, dur: CAM.inDur, focus, radius: PANE_RADIUS * DESK_AT.k },
    { at: CAM.out, dur: CAM.outDur },
  ];
  const seletor = at(STATUS, 'seletor');
  const opcao = at(STATUS, 'opcaoResolvida');
  const texto = at(RESOLVIDA, 'texto');
  const atualizar = at(DIGITADA, 'atualizar');
  const pdf = at(DONE, 'pdf');
  const path: Waypoint[] = [
    { ...pointOn(DESK_AT, 1130, 470), t: 28 },
    { ...seletor, t: 42, hold: 14 },
    { ...opcao, t: 68, hold: 10 },
    { ...texto, t: 84, hold: 10 },
    { ...pointOn(DESK_AT, 1120, 640), t: 120 },
    { ...atualizar, t: 154, hold: 14 },
    { ...pdf, t: 182, hold: 14 },
  ];
  const clicks = [T.seletor, T.opcao, T.texto, T.atualizar, T.pdf].map((t) => t - 4);
  const typing = frame >= TYPE.from && frame < T.atualizar;
  return (
    <Stage>
      {headlinesOf('posicionamento').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Camera keys={keys} frame={deskRect(DESK_AT)} overlay={<Cursor path={path} clicks={clicks} size={1} />}>
        <Desktop place={DESK_AT}>
          {typing ? (
            <TypeReveal empty={RESOLVIDA} filled={DIGITADA} rect={TEXT_RECT} text={TEXT} lines={TEXT_LINES} lineHeight={20} font={{ size: 14 }} from={TYPE.from} cpf={TYPE.cpf} />
          ) : (
            <StateSwap
              a={START}
              steps={[
                { at: T.seletor, id: STATUS },
                { at: T.opcao, id: RESOLVIDA },
                { at: T.atualizar, id: DONE },
              ]}
            />
          )}
          <ToastIn
            toasts={[
              { src: TOAST_1, from: TOASTS.first },
              { src: TOAST_2, from: TOASTS.second, rect: TOAST_2_RECT, stackTop: 816.2 },
            ]}
          />
        </Desktop>
      </Camera>
    </Stage>
  );
}
