import { Sequence, useCurrentFrame } from 'remotion';
import { Keystroke } from '@/components/remocn/keystroke';
import { C } from './brand';
import { useFilmFrame } from './film';
import { BOX } from './Frame';

export type KeyCue = { f: number; keys: string; hold?: number };

const LEAD = 40;
const SPAN = 100;

export function Keys({ cues, y = 0.9 }: { cues: readonly KeyCue[]; y?: number }) {
  const offset = useFilmFrame() - useCurrentFrame();
  return (
    <>
      {cues.map((cue) => (
        <Sequence key={`${cue.keys}-${String(cue.f)}`} from={cue.f - LEAD - offset} durationInFrames={SPAN} width={BOX.w} height={BOX.h} name={`keys ${cue.keys}`} style={{ zIndex: 95, pointerEvents: 'none' }}>
          <Keystroke steps={[{ at: LEAD, keys: cue.keys, hold: cue.hold }]} platform="mac" theme="dark" accent={C.violet500} x={0.5} y={y} size={72} linger={24} />
        </Sequence>
      ))}
    </>
  );
}
