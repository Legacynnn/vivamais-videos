import { useCurrentFrame } from 'remotion';
import { EASE, Finger, FlyOut, FreeScreen, Screen, SheetOver, center, freeViewAt, pointOn, ramp, shotRect, type FreeKey } from '@/kit';
import { Stage, Titles, VIEW, touchSize, wide } from './shared';

const GRAVADO = 'denuncia-provas-conceito--gravado';
const OPCOES = 'denuncia-provas-conceito--opcoes';
const COMPLETO = 'denuncia-provas-conceito--provas-completo';

const T_ANEXAR = 20;
const T_GALERIA = 60;
const LAND = 108;
const SLIDE = 76;
const OPEN = 90;
const BOTTOM = 780;

const PATH: readonly FreeKey[] = [
  { at: 0, view: wide(440) },
  { at: 21, dur: 12, view: VIEW.folha },
  { at: 62, dur: 20, view: wide(440) },
  { at: 114, dur: 20, view: VIEW.provas },
];

const ANEXAR = center(shotRect(GRAVADO, 'anexar'));
const GALERIA = center(shotRect(OPCOES, 'opcaoGaleria'));
const ROWS = [shotRect(COMPLETO, 'linhaImagem'), shotRect(COMPLETO, 'linhaVideo')];
const TOP = shotRect(GRAVADO, 'anexar').y;
const SRC = Math.floor(TOP) - 1;
const CARD = shotRect(GRAVADO, 'provas');
const CARD_FILL = '#ffffff';
const SHIFT = shotRect(COMPLETO, 'anexar').y - TOP;

function PushedDown({ d }: { d: number }) {
  return (
    <>
      <Screen id={GRAVADO} />
      <div style={{ position: 'absolute', left: CARD.x, top: TOP, width: CARD.w, height: d, background: CARD_FILL }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 402, height: 874, clipPath: `inset(${SRC + d}px 0px ${874 - BOTTOM}px 0px)` }}>
        <Screen id={GRAVADO} style={{ transform: `translateY(${d}px)` }} />
      </div>
    </>
  );
}

function Provas() {
  const frame = useCurrentFrame();
  if (frame >= LAND) return <Screen id={COMPLETO} />;
  if (frame >= SLIDE) return <PushedDown d={SHIFT * ramp(frame, SLIDE, OPEN, EASE.inOut)} />;
  return <SheetOver under={GRAVADO} sheet={OPCOES} rect={shotRect(OPCOES, 'folha')} from={T_ANEXAR} to={T_GALERIA} />;
}

export function Galeria() {
  const land = freeViewAt(LAND, PATH);
  return (
    <Stage>
      <Titles id="galeria" />
      <FreeScreen path={PATH}>
        <Provas />
      </FreeScreen>
      {ROWS.map((rect, i) => (
        <FlyOut key={rect.y} src={COMPLETO} rect={rect} place={land} from={84} arrive={{ from: { x: 2000 + i * 340, y: land.oy + (rect.y + rect.h / 2) * land.k }, scale: 1.05 }} land={{ into: rect, place: land }} />
      ))}
      <Finger mode="touch" T={T_ANEXAR} at={pointOn(freeViewAt(T_ANEXAR, PATH), ANEXAR.x, ANEXAR.y)} size={touchSize(wide(440).k)} />
      <Finger mode="touch" T={T_GALERIA} at={pointOn(freeViewAt(T_GALERIA, PATH), GALERIA.x, GALERIA.y)} size={touchSize(VIEW.folha.k)} />
    </Stage>
  );
}
