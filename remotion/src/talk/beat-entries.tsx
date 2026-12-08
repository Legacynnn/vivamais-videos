import type { ComponentType } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Scene } from '../kit/scene';
import type { Entry } from '../registry';
import { BEATS } from './beat-list';
import { cueFrom, type BeatDef } from './beats';

export const BEAT_FOLDER = 'Kit · Fluxos';

const SIZE = { w: 1080, h: 1080 };
const BOX = { w: 1080, h: 960 };

function Preview({ def }: { def: BeatDef }) {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <Scene ground="mesh">
      <AbsoluteFill style={{ top: (SIZE.h - BOX.h) / 2, height: BOX.h, overflow: 'hidden' }}>
        {def.render({ f, frames: durationInFrames, fps, w: BOX.w, h: BOX.h, format: '9:16', opts: def.sample ?? {}, cue: cueFrom([]) })}
      </AbsoluteFill>
    </Scene>
  );
}

const entryOf = (def: BeatDef): Entry => ({
  id: `fluxo-${def.id}`,
  title: def.label,
  folder: BEAT_FOLDER,
  fps: 30,
  width: SIZE.w,
  height: SIZE.h,
  description: def.hint,
  usage: `Vídeos Médico real: no trecho, Animação do app = "${def.label}" (${def.id}).`,
  audience: def.audience,
  group: def.group,
  source: 'remotion/src/talk/app-beats/',
  load: async () => ({ component: (() => <Preview def={def} />) as ComponentType<Record<string, unknown>>, durationInFrames: def.frames ?? 150 }),
});

export const BEAT_ENTRIES: Entry[] = BEATS.map(entryOf);
