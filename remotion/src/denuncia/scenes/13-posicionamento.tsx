import { useCurrentFrame } from 'remotion';
import { COLOR, Cursor, FlyOut, FreeScreen, StateSwap, TypeReveal, center, PANES, freePane, freeViewAt, pointOn, type FreeKey, type Rect, type Waypoint } from '@/kit';
import { FREE_WINDOW, Stage, Titles, cursorSize, tipAt } from './shared';

const START = 'denuncias-detalhe--andamento';
const STATUS = 'denuncias-detalhe--andamento-status';
const RESOLVIDA = 'denuncias-detalhe--andamento-resolvida';
const DIGITADA = 'denuncias-detalhe--andamento-resolvida-digitada';
const DONE = 'denuncias-detalhe--resolvida';
const TOAST = 'denuncias-detalhe--resolvida-pdf-toast';
const rectOf = (id: string, name: string) => (PANES as Record<string, Record<string, Rect>>)[id][name];
const SIZE = { w: 1440, h: 900 };

const T = { seletor: 32, opcao: 46, texto: 58, atualizar: 110, pdf: 186 };
const TYPE = { from: 62, cpf: 3.3 };
const HIST = { from: 134, out: 10, hold: 4, scale: 1.06 };
const PAN = { toB: { at: 64, dur: 20 }, toC: { at: 114, dur: 20 }, toD: { at: 160, dur: 18 } };
const CY = { a: 334, b: 384, c: 659, d: 336 };
const TOAST_FLY = { from: 188, out: 10, scale: 0.75, row: 389, start: { x: 1500, y: 1960 } };
const CLICK_LEAD = 4;
const COUNTER: Rect = { x: 1075, y: 409.2, w: 64, h: 12 };

const TEXT_LINES = [
  'Apuramos o relato, o encarregado foi ',
  'afastado da equipe e passou por ',
  'advertência formal. A equipe ',
  'recebeu treinamento sobre conduta.',
];
const TEXT = TEXT_LINES.join('');

const COLUNA = rectOf(START, 'coluna');
const K = FREE_WINDOW.w / COLUNA.w;
const CENTRE_Y = FREE_WINDOW.y + FREE_WINDOW.h / 2;
const viewAt = (cy: number) => freePane(COLUNA, K, { x: FREE_WINDOW.x + FREE_WINDOW.w / 2, y: CENTRE_Y + (COLUNA.y + COLUNA.h / 2 - cy) * K });
const VA = viewAt(CY.a);
const VB = viewAt(CY.b);
const VC = viewAt(CY.c);
const VD = viewAt(CY.d);
const PATH: readonly FreeKey[] = [
  { at: 0, view: VA },
  { ...PAN.toB, view: VB },
  { ...PAN.toC, view: VC },
  { ...PAN.toD, view: VD },
];
const viewOf = (f: number) => freeViewAt(f, PATH, FREE_WINDOW, SIZE);

const textRect = (): Rect => {
  const t = rectOf(RESOLVIDA, 'texto');
  return { x: t.x + 3, y: t.y + 4, w: t.w - 6, h: 80 };
};

const pt = (id: string, name: string, f: number) => {
  const c = center(rectOf(id, name));
  return pointOn(viewOf(f), c.x, c.y);
};

export function Posicionamento() {
  const frame = useCurrentFrame();
  const click = (t: number) => t - CLICK_LEAD;
  const size = cursorSize(K);
  const tip = (p: { x: number; y: number }, t: number, hold?: number): Waypoint => ({ ...tipAt(p, size), t, hold });
  const seletor = pt(STATUS, 'seletor', click(T.seletor));
  const hist = pt(DONE, 'historico', HIST.from + 20);
  const path: Waypoint[] = [
    tip({ x: seletor.x + 220, y: seletor.y + 260 }, 20),
    tip(seletor, click(T.seletor) - 4, 4),
    tip(pt(STATUS, 'opcaoResolvida', click(T.opcao)), click(T.opcao) - 4, 4),
    tip(pt(RESOLVIDA, 'texto', click(T.texto)), click(T.texto) - 4, 6),
    tip({ x: 700, y: pt(RESOLVIDA, 'texto', 96).y + 120 }, 92),
    tip(pt(DIGITADA, 'atualizar', click(T.atualizar)), click(T.atualizar) - 4, 8),
    tip({ x: hist.x + 280, y: hist.y - 60 }, HIST.from + 20),
    tip(pt(DONE, 'pdf', click(T.pdf)), click(T.pdf) - 4),
  ];
  const clicks = [T.seletor, T.opcao, T.texto, T.atualizar, T.pdf].map(click);
  const typing = frame >= TYPE.from - 4 && frame < T.atualizar;
  const hc = center({ ...rectOf(DONE, 'historico'), h: rectOf(DONE, 'historico').h + 16 });
  const histC = pointOn(VC, hc.x, hc.y);
  const toast = rectOf('denuncias-detalhe--resolvida-toast', 'toast');
  return (
    <Stage>
      <Titles id="posicionamento" />
      <FreeScreen id={START} size={SIZE} path={PATH}>
        {typing ? (
          <TypeReveal empty={RESOLVIDA} filled={DIGITADA} rect={textRect()} text={TEXT} lines={TEXT_LINES} lineHeight={20} font={{ size: 14 }} from={TYPE.from} cpf={TYPE.cpf} counter={{ rect: COUNTER, total: 132, suffix: '/2000', font: { size: 12 }, color: COLOR.ink500 }} />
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
      </FreeScreen>
      <FlyOut src={DONE} rect={{ ...rectOf(DONE, 'historico'), h: rectOf(DONE, 'historico').h + 16 }} place={VC} radius={12} from={HIST.from} out={HIST.out} peak={{ x: histC.x, y: histC.y, scale: HIST.scale }} hold={HIST.hold} land="back" />
      <FlyOut
        src={TOAST}
        rect={toast}
        place={VD}
        radius={12}
        from={TOAST_FLY.from}
        out={TOAST_FLY.out}
        arrive={{ from: TOAST_FLY.start, scale: TOAST_FLY.scale }}
        peak={{ x: 540, y: VD.oy + TOAST_FLY.row * K, scale: TOAST_FLY.scale }}
        land="stay"
      />
      <Cursor path={path} clicks={clicks} size={size} />
    </Stage>
  );
}
