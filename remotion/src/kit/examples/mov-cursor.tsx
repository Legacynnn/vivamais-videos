import { Cursor, Desktop, Headline, PANES, Scene, Screen, center, pointOn } from '..';
import { DESK_16_9 } from './telas-desktop';

export const CURSOR_FRAMES = 130;

export function MovCursor() {
  const busca = center(PANES['agendamentos--medicos'].busca);
  const hora = center(PANES['agendamentos--medicos'].horario);
  const a = pointOn(DESK_16_9, busca.x, busca.y);
  const b = pointOn(DESK_16_9, hora.x, hora.y);
  return (
    <Scene ground="tile">
      <Headline text="Escolha o horário do médico" accent="horário" from={4} />
      <Desktop place={DESK_16_9}>
        <Screen id="agendamentos--medicos" />
      </Desktop>
      <Cursor
        size={1}
        path={[
          { t: 14, x: 1700, y: 900 },
          { t: 50, x: a.x, y: a.y, hold: 22 },
          { t: 100, x: b.x, y: b.y, hold: 8 },
        ]}
        clicks={[104]}
      />
    </Scene>
  );
}
