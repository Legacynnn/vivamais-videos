import type { ReactNode } from 'react';
import { linearTiming, TransitionSeries, type TransitionPresentation } from '@remotion/transitions';
import { Easing } from 'remotion';
import { focusPull } from '../components/remocn/focus-pull';
import { pushThrough } from '../components/remocn/push-through';
import { hotSlabMorph } from '../components/remocn/hot-slab-morph';
import { lensZoom } from '../components/remocn/lens-zoom';
import { lightBurnToLine } from '../components/remocn/light-burn-to-line';
import { pressWarpDive } from '../components/remocn/press-warp-dive';
import { whipPan } from '../components/remocn/whip-pan';
import { COLOR } from './tokens';
import { zoomBlur } from '../components/remocn/zoom-blur';

export type TransitionId = 'pushThrough' | 'zoomBlur' | 'whipPan' | 'focusPull' | 'lensZoom' | 'pressWarpDive' | 'lightBurn' | 'hotSlab';

export type TransitionSpec = {
  id: TransitionId;
  label: string;
  frames: number;
  use: string;
  make: (options?: Record<string, unknown>) => TransitionPresentation<Record<string, unknown>>;
};

const cast = (p: unknown) => p as TransitionPresentation<Record<string, unknown>>;

export const TRANSITIONS: Record<TransitionId, TransitionSpec> = {
  pushThrough: { id: 'pushThrough', label: 'Push-through', frames: 24, use: 'Abertura de ato ou virada grande: a cena atravessa e a próxima chega do fundo.', make: () => cast(pushThrough({ zoom: 2.4, blur: 14 })) },
  zoomBlur: { id: 'zoomBlur', label: 'Zoom-blur', frames: 18, use: 'Troca padrão entre dois passos do mesmo fluxo; suave e curta.', make: () => cast(zoomBlur({ blur: 16 })) },
  whipPan: { id: 'whipPan', label: 'Whip-pan', frames: 14, use: 'Salto de assunto ou de dispositivo (celular para desktop); rápida.', make: () => cast(whipPan({ direction: 'left', blur: 24 })) },
  focusPull: { id: 'focusPull', label: 'Focus-pull', frames: 20, use: 'Troca calma entre telas parecidas; desfoca e refoca.', make: () => cast(focusPull({ blur: 16 })) },
  lensZoom: { id: 'lensZoom', label: 'Lens-zoom', frames: 28, use: 'Experimental: mergulho de lente com distorção; só para virada de ato.', make: (o) => cast(lensZoom({ shakeAmount: 0, redScale: 1, blueScale: 1, ...o })) },
  pressWarpDive: { id: 'pressWarpDive', label: 'Press-warp-dive', frames: 30, use: 'Experimental: o toque num botão suga a tela e abre a seguinte; passe point no botão.', make: (o) => cast(pressWarpDive({ orb: COLOR.violet500, rim: 'rgba(255,255,255,0.55)', ...o })) },
  lightBurn: { id: 'lightBurn', label: 'Light-burn', frames: 36, use: 'Experimental: luz queima a cena até uma linha; fundo escuro, usar com parcimônia.', make: (o) => cast(lightBurnToLine({ light: '#ffffff', bloom: COLOR.violet300, sink: COLOR.violet800, subject: [0.26, 0.2, 0.48, 0.59], ...o })) },
  hotSlab: { id: 'hotSlab', label: 'Hot-slab', frames: 24, use: 'Experimental: um painel esquenta e vira outro; passe from e to com os retângulos.', make: (o) => cast(hotSlabMorph({ hot: COLOR.violet500, core: COLOR.violet300, deep: COLOR.violet700, from: [0.26, 0.2, 0.48, 0.59], to: [0.26, 0.2, 0.48, 0.59], haze: null, flood: 0.5, floodBlend: 'normal', ...o })) },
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

export function SceneSeries({ scenes, transition, options }: { scenes: readonly SceneItem[]; transition: TransitionId; options?: Record<string, unknown> }) {
  const spec = TRANSITIONS[transition];
  const items: ReactNode[] = [];
  scenes.forEach((s, i) => {
    items.push(
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={s.frames}>
        {s.node}
      </TransitionSeries.Sequence>,
    );
    if (i < scenes.length - 1) {
      items.push(<TransitionSeries.Transition key={`t${i}`} presentation={spec.make(options)} timing={linearTiming({ durationInFrames: spec.frames, easing: Easing.linear })} />);
    }
  });
  return <TransitionSeries>{items}</TransitionSeries>;
}

