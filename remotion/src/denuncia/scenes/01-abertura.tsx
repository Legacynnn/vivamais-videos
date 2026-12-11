import { useCurrentFrame } from 'remotion';
import { CardLines, EASE, FreeScreen, LogoOpen, TrackGround, WordSwap, lerp, ramp } from '@/kit';
import { GROUNDS, HEADLINES, INTRO, OPEN } from '../timeline';
import { CARD, Stage, full } from './shared';

const T01 = HEADLINES.find((h) => h.slot === 'T01')!;
const HEAD = INTRO.head;
const SWAP = INTRO.swap;

export function Abertura() {
  const frame = useCurrentFrame();
  const p = ramp(frame, HEAD.at, HEAD.at + HEAD.dur, EASE.inOut);
  return (
    <Stage>
      <LogoOpen lines={[]} hold={OPEN.hold} push={OPEN.push} lockupW={lerp(CARD.lockupW, HEAD.lockupW, p)} lockupTop={lerp(CARD.lockupTop, HEAD.lockupTop, p)}>
        <TrackGround id={GROUNDS.funcionario} />
        <FreeScreen id="denuncia-perfil--default" path={[{ at: 0, view: full() }]} />
      </LogoOpen>
      <CardLines lines={T01.lines!} accent={T01.accent} composed={1} top={lerp(CARD.textTop, HEAD.textTop, p)} size={lerp(CARD.textSize, HEAD.textSize, p)} to={HEAD.to} />
      {INTRO.beats.map((b) => (
        <CardLines key={b.slot} lines={b.lines} accent={b.accent} top={b.top} size={INTRO.size} from={b.from} stagger={4} to={b.to} />
      ))}
      <WordSwap prefix={SWAP.prefix} words={SWAP.words} from={SWAP.from} to={SWAP.to} hold={SWAP.hold} swap={SWAP.swap} y={SWAP.top} size={SWAP.size} align="center" />
    </Stage>
  );
}
