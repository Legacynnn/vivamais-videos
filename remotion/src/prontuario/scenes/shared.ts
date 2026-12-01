import { Easing } from 'remotion';
import type { PointerKey } from '../../jornada/kit/pointer';
export const ASK = 'Resuma a queixa na evolução';
export const EVOLUCAO = 'Cefaleia em pressão na testa há 3 dias, pior no fim da tarde depois de horas de tela. Sem febre.';

const pad = (n: number) => String(n).padStart(2, '0');

export function callClock(frame: number, base = 7, from = 197) {
  const seconds = base + Math.max(0, Math.floor((frame - from) / 30));
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

export function pressed(frame: number, presses: readonly (readonly [number, string])[], hold = 6): string | null {
  return presses.find(([f]) => frame >= f && frame < f + hold)?.[1] ?? null;
}

export type Touch = { from: number; to: number; keys: readonly PointerKey[] };

export const CLIP_OUT = Easing.out(Easing.cubic);
export const CLIP_IN = Easing.in(Easing.cubic);
