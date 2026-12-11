import { FlyOut, FreeScreen, PANES, center, flyDock, pointOn, type FreeKey } from '@/kit';
import { POINTS } from '../timeline';
import { DESK, FRAME, FREE_WINDOW, PANE, Stage, Titles } from './shared';

const DIALOG = 'denuncias-detalhe--recebida';
const SIZE = { w: 1440, h: 900 };
const TITLE = center(PANES[DIALOG].tituloDialogo);
const LANDED = pointOn(DESK.dialogo, TITLE.x, TITLE.y);

const DIALOG_VIEW = {
  ...DESK.dialogo,
  ox: DESK.dialogo.ox + POINTS.dialogo[0] * FRAME.w - LANDED.x,
  oy: DESK.dialogo.oy + POINTS.dialogo[1] * FRAME.h - LANDED.y,
  pane: PANE.colunaEsq,
};

const PATH: readonly FreeKey[] = [{ at: 0, view: DIALOG_VIEW }];

const DADOS = { from: 30, out: 14, hold: 12, scale: 1.05, rect: { x: 264, y: 284, w: 598, h: 252 } };
const DENUNCIANTE = { from: 70, out: 16, hold: 26, w: 240, top: 404, creep: 1.03 };

export function Identidade() {
  const dados = DADOS.rect;
  const denunciante = { ...PANES[DIALOG].denunciante, w: DENUNCIANTE.w };
  const dockScale = FREE_WINDOW.w / (denunciante.w * DIALOG_VIEW.k);
  const dadosAt = pointOn(DIALOG_VIEW, dados.x + dados.w / 2, dados.y + dados.h / 2);
  return (
    <Stage>
      <Titles id="identidade" />
      <FreeScreen id={DIALOG} size={SIZE} path={PATH} />
      <FlyOut
        src={DIALOG}
        rect={dados}
        place={DIALOG_VIEW}
        radius={12}
        from={DADOS.from}
        out={DADOS.out}
        peak={{ x: dadosAt.x, y: dadosAt.y, scale: DADOS.scale }}
        hold={DADOS.hold}
        land="back"
      />
      <FlyOut
        src={DIALOG}
        rect={denunciante}
        place={DIALOG_VIEW}
        radius={12}
        from={DENUNCIANTE.from}
        out={DENUNCIANTE.out}
        peak={flyDock(denunciante, DIALOG_VIEW, dockScale, DENUNCIANTE.top)}
        hold={DENUNCIANTE.hold}
        creep={{ scale: dockScale * DENUNCIANTE.creep, origin: { x: 540, y: DENUNCIANTE.top } }}
        land="back"
      />
    </Stage>
  );
}
