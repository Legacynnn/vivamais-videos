import { Camera, Cursor, Defocus, Desktop, DeskDialog, Headline, PANES, Pop, center, pointOn, toCanvas } from '@/kit';
import { headlinesOf } from '../timeline';
import { CURSOR_SIZE, DESK_AT, Stage } from './shared';

const PAGE = 'denuncias-inbox--default';
const DIALOG = 'denuncias-detalhe--recebida';
const ARRIVE = 20;
const CLICK = 28;
const OPEN = 28;
const DENUNCIANTE = { from: 62, to: 104 };
const PROVAS = { from: 126, to: 162 };

export function Identidade() {
  const gerenciar = center(PANES[PAGE].gerenciar);
  const target = pointOn(DESK_AT, gerenciar.x, gerenciar.y);
  const denunciante = PANES[DIALOG].denunciante;
  const provas = PANES[DIALOG].provas;
  const dSlot = toCanvas(denunciante, DESK_AT);
  const pSlot = toCanvas(provas, DESK_AT);
  const origin = (r: { x: number; y: number; w: number; h: number }) => `${r.x + r.w / 2}px ${r.y + r.h / 2}px`;
  return (
    <Stage>
      {headlinesOf('identidade').map((h) => (
        <Headline key={h.text} text={h.text} accent={h.accent} from={h.from} to={h.to} />
      ))}
      <Defocus from={DENUNCIANTE.from} to={DENUNCIANTE.to} origin={origin(dSlot)}>
        <Defocus from={PROVAS.from} to={PROVAS.to} origin={origin(pSlot)}>
          <Camera
            keys={[{ at: 0 }]}
            overlay={
              <Cursor
                path={[
                  { t: 10, x: target.x + 140, y: target.y + 150 },
                  { t: ARRIVE, x: target.x, y: target.y, hold: 12 },
                  { t: 36, x: target.x + 44, y: target.y + 70 },
                ]}
                clicks={[CLICK]}
                size={CURSOR_SIZE}
              />
            }
          >
            <Desktop place={DESK_AT}>
              <DeskDialog page={PAGE} dialog={DIALOG} at={OPEN} />
            </Desktop>
          </Camera>
        </Defocus>
      </Defocus>
      <Pop place={DESK_AT} shot={DIALOG} rect={denunciante} from={DENUNCIANTE.from} to={DENUNCIANTE.to} scale={2.4} side="above" radius={12} y={470} />
      <Pop place={DESK_AT} shot={DIALOG} rect={provas} from={PROVAS.from} to={PROVAS.to} scale={2.4} side="below" radius={12} y={1330} />
    </Stage>
  );
}
