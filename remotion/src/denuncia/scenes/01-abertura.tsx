import { FreeScreen, LogoOpen, TrackGround } from '@/kit';
import { GROUNDS, HEADLINES } from '../timeline';
import { CARD, Stage, full } from './shared';

const T01 = HEADLINES.find((h) => h.slot === 'T01')!;
const LINES = [T01.lines![0], T01.lines![1]] as const;

export function Abertura() {
  return (
    <Stage>
      <LogoOpen lines={LINES} accent={T01.accent} hold={64} push={26} lockupW={CARD.lockupW} lockupTop={CARD.lockupTop} textTop={CARD.textTop}>
        <TrackGround id={GROUNDS.funcionario} />
        <FreeScreen id="denuncia-perfil--default" path={[{ at: 0, view: full() }]} />
      </LogoOpen>
    </Stage>
  );
}
