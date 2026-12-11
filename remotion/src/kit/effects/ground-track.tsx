import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Ground, type GroundId } from '../scene';
import { clamp01 } from '../tokens';
import { EffectGround } from './effect-ground';

export type GroundStep = { at: number; id: string; fade: number };

const PLAIN: readonly string[] = ['tile', 'white', 'mesh'];

export function TrackGround({ id, drift = 0 }: { id: string; drift?: number }) {
  return PLAIN.includes(id) ? <Ground id={id as GroundId} /> : <EffectGround id={id} drift={drift} />;
}

export function groundAt(steps: readonly GroundStep[], frame: number): { id: string; under?: string; mix: number } {
  const list = [...steps].sort((a, b) => a.at - b.at);
  let i = 0;
  for (let n = 1; n < list.length; n += 1) if (frame >= list[n].at - list[n].fade / 2) i = n;
  const step = list[i];
  const mix = i > 0 && step.fade > 0 ? clamp01((frame - (step.at - step.fade / 2)) / step.fade) : 1;
  const under = i > 0 && mix < 1 && list[i - 1].id !== step.id ? list[i - 1].id : undefined;
  return { id: step.id, under, mix: under ? mix : 1 };
}

export function GroundTrack({ steps, drift = 0 }: { steps: readonly GroundStep[]; drift?: number }) {
  const frame = useCurrentFrame();
  if (steps.length === 0) return null;
  const { id, under, mix } = groundAt(steps, frame);
  return (
    <AbsoluteFill>
      {under ? (
        <AbsoluteFill key={under}>
          <TrackGround id={under} drift={drift} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill key={id} style={{ opacity: mix }}>
        <TrackGround id={id} drift={drift} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
