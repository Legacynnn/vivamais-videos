import type { ReactNode } from 'react';
import { linearTiming, TransitionSeries, type TransitionPresentation } from '@remotion/transitions';
import { Easing } from 'remotion';
import { focusPull } from '../components/remocn/focus-pull';
import { pushThrough } from '../components/remocn/push-through';
import { whipPan } from '../components/remocn/whip-pan';
import { zoomBlur } from '../components/remocn/zoom-blur';

export type TransitionId = 'pushThrough' | 'zoomBlur' | 'whipPan' | 'focusPull';

export type TransitionSpec = {
  id: TransitionId;
  label: string;
  frames: number;
  use: string;
  make: () => TransitionPresentation<Record<string, unknown>>;
};

const cast = (p: unknown) => p as TransitionPresentation<Record<string, unknown>>;

export const TRANSITIONS: Record<TransitionId, TransitionSpec> = {
  pushThrough: { id: 'pushThrough', label: 'Push-through', frames: 24, use: 'Abertura de ato ou virada grande: a cena atravessa e a próxima chega do fundo.', make: () => cast(pushThrough({ zoom: 2.4, blur: 14 })) },
  zoomBlur: { id: 'zoomBlur', label: 'Zoom-blur', frames: 18, use: 'Troca padrão entre dois passos do mesmo fluxo; suave e curta.', make: () => cast(zoomBlur({ blur: 16 })) },
  whipPan: { id: 'whipPan', label: 'Whip-pan', frames: 14, use: 'Salto de assunto ou de dispositivo (celular para desktop); rápida.', make: () => cast(whipPan({ direction: 'left', blur: 24 })) },
  focusPull: { id: 'focusPull', label: 'Focus-pull', frames: 20, use: 'Troca calma entre telas parecidas; desfoca e refoca.', make: () => cast(focusPull({ blur: 16 })) },
};

export type SceneItem = { frames: number; node: ReactNode };

export const seriesLength = (frames: readonly number[], t: number) => frames.reduce((a, b) => a + b, 0) - t * Math.max(0, frames.length - 1);

export function transitionWindows(frames: readonly number[], t: number) {
  let start = 0;
  return frames.slice(0, -1).map((f) => {
    start += f - t;
    const w = { from: start, to: start + t };
    return w;
  });
}

export function SceneSeries({ scenes, transition }: { scenes: readonly SceneItem[]; transition: TransitionId }) {
  const spec = TRANSITIONS[transition];
  const items: ReactNode[] = [];
  scenes.forEach((s, i) => {
    items.push(
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={s.frames}>
        {s.node}
      </TransitionSeries.Sequence>,
    );
    if (i < scenes.length - 1) {
      items.push(<TransitionSeries.Transition key={`t${i}`} presentation={spec.make()} timing={linearTiming({ durationInFrames: spec.frames, easing: Easing.linear })} />);
    }
  });
  return <TransitionSeries>{items}</TransitionSeries>;
}

