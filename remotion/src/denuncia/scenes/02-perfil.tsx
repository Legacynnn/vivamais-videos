import { ContainerTransform, FreeScreen, Finger, center, freeViewAt, pointOn, shotRect, type FreeKey } from '@/kit';
import { Stage, Titles, VIEW, full, touchSize } from './shared';

const FROM = 'denuncia-perfil--default';
const TO = 'denuncia-canal--default';
const T = 44;

const PATH: readonly FreeKey[] = [
  { at: 0, view: full() },
  { at: 0, dur: 26, view: VIEW.perfil },
];

export function Perfil() {
  const rect = shotRect(FROM, 'canal');
  const c = center(rect);
  const at = pointOn(freeViewAt(T, PATH), c.x, c.y);
  return (
    <Stage>
      <Titles id="perfil" />
      <FreeScreen path={PATH}>
        <ContainerTransform from={FROM} to={TO} rect={rect} at={T} />
      </FreeScreen>
      <Finger mode="touch" T={T} at={at} size={touchSize(VIEW.perfil.k)} />
    </Stage>
  );
}
