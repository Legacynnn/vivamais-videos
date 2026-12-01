import { useFilmFrame } from '../kit/film';
import { EASE, lerp, progress } from '../kit/motion';
import { Probe, Shot, type CameraKey } from '../kit/pane';
import { Cursor, type PointerKey } from '../kit/pointer';
import { HOME } from '../kit/story';
import type { ShotProps } from '../kit/timeline';
import { DESK, DeskChrome } from '../ports/DeskChrome';
import { HomeDesk } from '../ports/HomeDesk';

const STRIP_SCROLL = 545;
const END_SCROLL = 14;

const OPEN: CameraKey[] = [
  { f: 0, frame: 'wide' },
  { f: 174, frame: 'hero', dur: 22 },
  { f: 220, frame: 'hero' },
  { f: 242, frame: 'wide', dur: 22 },
];

const END: CameraKey[] = [{ f: 4962, frame: 'wide' }];

const OPEN_POINTER: PointerKey[] = [
  { f: 0, x: 1255, y: 785 },
  { f: 180, x: 1255, y: 785 },
  { f: 206, at: '[data-press="ver-agenda"]' },
  { f: 254, at: '[data-press="ver-agenda"]', press: true },
];

const END_POINTER: PointerKey[] = [
  { f: 4962, at: '[data-press="rail-home"]' },
  { f: 4980, at: '[data-press="rail-home"]' },
  { f: 5030, x: 800, y: 240, move: 50 },
];

function openScroll(frame: number) {
  const through = progress(frame, 24, 100, EASE.nudge);
  const back = progress(frame, 108, 148, EASE.nudge);
  return lerp(lerp(0, STRIP_SCROLL, through), 0, back);
}

export function Inicio({ shot }: ShotProps) {
  const frame = useFilmFrame();
  const end = shot === 'inicio-fim';
  const state = end ? HOME.end : HOME.start;
  const count = end ? 5 : state.today;
  const scroll = end ? lerp(0, END_SCROLL, progress(frame, 4988, 5036, EASE.nudge)) : openScroll(frame);
  return (
    <Shot w={DESK.w} h={DESK.h} keys={end ? END : OPEN}>
      <DeskChrome active="home" title="Seu dia no consultório" meta={`${String(count)} consultas hoje`}>
        <HomeDesk
          end={end}
          name={state.nextName}
          line={end ? '15:30 · Clínica Geral' : '09:00 · Clínica Geral · Retorno'}
          chip={`Próxima consulta · ${state.nextIn}`}
          month={state.month}
          scroll={scroll}
          pressed={!end && frame >= 254 && frame < 262}
        />
      </DeskChrome>
      <Cursor keys={end ? END_POINTER : OPEN_POINTER} />
      <Probe name="A" at='[data-press="ver-agenda"]' f={254} />
    </Shot>
  );
}
