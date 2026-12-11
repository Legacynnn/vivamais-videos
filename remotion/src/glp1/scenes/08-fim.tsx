import { AbsoluteFill } from 'remotion';
import { COLOR, MarkClose, Scene, TypeLine } from '@/kit';
import { CLOSE, sceneOf } from '../timeline';
import { FootagePanel, GROUND, useFilm } from './shared';

const OFFSET = sceneOf('cuidado')?.frames ?? 128;
const LOCKUP_W = 700;
const LOCKUP_H = 180;
const LOCKUP_GAP = 80;
const TEXT_SIZE = 78;
const LINES_H = Math.round(TEXT_SIZE * 1.2 * 2);
const ADDRESS_GAP = 56;
const ADDRESS_SIZE = 52;

export function Fim() {
  const film = useFilm();
  const textTop0 = LOCKUP_H + LOCKUP_GAP;
  const total = textTop0 + LINES_H + ADDRESS_GAP + ADDRESS_SIZE * 1.15;
  const lockupTop = film.centre.y - total / 2;
  const textTop = lockupTop + textTop0;
  return (
    <Scene ground={GROUND.fim}>
      <MarkClose from={CLOSE.from} pull={CLOSE.pull} lines={CLOSE.lines} accent={CLOSE.accent} lockupW={LOCKUP_W} lockupTop={lockupTop} textTop={textTop} textSize={TEXT_SIZE}>
        <AbsoluteFill style={{ background: COLOR.white }}>
          <FootagePanel slot="cuidado" frame={film.care.panel} offset={OFFSET} />
        </AbsoluteFill>
      </MarkClose>
      <TypeLine parts={[{ text: CLOSE.url }]} from={CLOSE.urlFrom} y={textTop + LINES_H + ADDRESS_GAP} size={ADDRESS_SIZE} color={COLOR.violet700} />
    </Scene>
  );
}
