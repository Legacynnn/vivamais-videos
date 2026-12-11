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
import { cardHandoff, diveIn, gradientSweep, lineWipe, nudgeSlide, plusMask, sheetRise, tapIris } from './house-transitions';
import { GRAD_TRANSITIONS, type GradId } from './gradientes/specs';

export type TransitionId = 'pushThrough' | 'zoomBlur' | 'whipPan' | 'focusPull' | 'lensZoom' | 'pressWarpDive' | 'lightBurn' | 'hotSlab' | 'plusMask' | 'tapIris' | 'sheetRise' | 'cardHandoff' | 'nudgeSlide' | 'diveIn' | 'gradientSweep' | 'lineWipe' | GradId;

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
  whipPan: { id: 'whipPan', label: 'Whip-pan', frames: 14, use: 'Salto de assunto ou de dispositivo (celular para desktop); rápida.', make: (o) => cast(whipPan({ direction: 'left', blur: 24, ...o })) },
  focusPull: { id: 'focusPull', label: 'Focus-pull', frames: 20, use: 'Troca calma entre telas parecidas; desfoca e refoca.', make: () => cast(focusPull({ blur: 16 })) },
  lensZoom: { id: 'lensZoom', label: 'Lens-zoom', frames: 28, use: 'Experimental: mergulho de lente com distorção; só para virada de ato.', make: (o) => cast(lensZoom({ shakeAmount: 0, redScale: 1, blueScale: 1, ...o })) },
  pressWarpDive: { id: 'pressWarpDive', label: 'Press-warp-dive', frames: 30, use: 'Experimental: o toque num botão suga a tela e abre a seguinte; passe point no botão.', make: (o) => cast(pressWarpDive({ orb: COLOR.violet500, rim: 'rgba(255,255,255,0.55)', ...o })) },
  lightBurn: { id: 'lightBurn', label: 'Light-burn', frames: 36, use: 'Experimental: luz queima a cena até uma linha; fundo escuro, usar com parcimônia.', make: (o) => cast(lightBurnToLine({ light: '#ffffff', bloom: COLOR.violet300, sink: COLOR.violet800, subject: [0.26, 0.2, 0.48, 0.59], ...o })) },
  hotSlab: { id: 'hotSlab', label: 'Hot-slab', frames: 24, use: 'Experimental: um painel esquenta e vira outro; passe from e to com os retângulos.', make: (o) => cast(hotSlabMorph({ hot: COLOR.violet500, core: COLOR.violet300, deep: COLOR.violet700, from: [0.26, 0.2, 0.48, 0.59], to: [0.26, 0.2, 0.48, 0.59], haze: null, flood: 0.5, floodBlend: 'normal', ...o })) },
  plusMask: { id: 'plusMask', label: 'Plus-mask', frames: 26, use: 'Assinatura: o + da marca cresce de um ponto e revela a próxima cena; fio violeta fino na borda. Virada de assunto ou abertura de ato.', make: (o) => cast(plusMask(o)) },
  tapIris: { id: 'tapIris', label: 'Tap-iris', frames: 22, use: 'O toque abre a próxima tela: círculo que cresce do ponto tocado (point normalizado 0 a 1).', make: (o) => cast(tapIris(o)) },
  sheetRise: { id: 'sheetRise', label: 'Sheet-rise', frames: 28, use: 'A próxima cena sobe como folha de cantos 32 enquanto a anterior recua a 0,94; para abrir um detalhe ou etapa nova.', make: (o) => cast(sheetRise(o)) },
  cardHandoff: { id: 'cardHandoff', label: 'Card-handoff', frames: 30, use: 'Passagem de bastão: a cena vira cartão e sai pelo vetor enquanto o próximo chega no mesmo vetor e expande.', make: (o) => cast(cardHandoff(o)) },
  nudgeSlide: { id: 'nudgeSlide', label: 'Nudge-slide', frames: 34, use: 'Empurrão lento, rápido, lento (10/65/25) com desfoque de movimento; troca padrão na corrente do filme.', make: (o) => cast(nudgeSlide(o)) },
  diveIn: { id: 'diveIn', label: 'Dive-in', frames: 22, use: 'Mergulho em um ponto: a cena entra no ponto desfocada e a próxima chega de 0,86; entrar mais fundo no mesmo assunto.', make: (o) => cast(diveIn(o)) },
  gradientSweep: { id: 'gradientSweep', label: 'Gradient-sweep', frames: 22, use: 'Faixa fina violeta, iris e azure varre o quadro e o corte acontece sob ela; destaque de marca, usar pouco.', make: (o) => cast(gradientSweep(o)) },
  lineWipe: { id: 'lineWipe', label: 'Line-wipe', frames: 14, use: 'Salto de tempo na mesma tela: linha fina violeta e iris a 20° cruza o quadro e atrás dela já é o estado seguinte; mesma janela e mesma escala dos dois lados.', make: (o) => cast(lineWipe(o)) },
  ...GRAD_TRANSITIONS,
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


export { DeviceMorph, type DeviceMorphProps } from './house-transitions/device-morph';
