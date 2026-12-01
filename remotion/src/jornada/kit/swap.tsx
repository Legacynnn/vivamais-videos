import { createContext, useContext, type ReactNode } from 'react';
import { Easing } from 'remotion';
import { useFilmFrame } from './film';
import { clamp01 } from './motion';
import type { Rect } from './pane';

export type SwapKind = 'page' | 'card' | 'film';

export type CardLand = { photo: { x: number; y: number; size: number }; name: { x: number; y: number; size: number } };

export type CardSwap = { name: string; land: CardLand };

export type SwapState = { role: 'exiting' | 'entering'; kind: SwapKind; t: number; T: number; from?: string; to?: string; rect?: Rect | null; card?: CardSwap };

export const SwapContext = createContext<SwapState | null>(null);

export const useSwap = () => useContext(SwapContext);

export const PAGE = { out: 5, in: 10, rail: 10, rise: 12 };
export const PAGE_T = 16;
export const CARD_T = 24;

export const SWAP_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
const OUT = Easing.bezier(0.22, 1, 0.36, 1);
const IN = Easing.bezier(0.55, 0, 0.75, 0.2);

export const swapRamp = (t: number, from: number, length: number, ease: (n: number) => number = OUT) => ease(clamp01((t - from) / Math.max(1, length)));
export const swapOut = (t: number, length: number) => IN(clamp01(t / Math.max(1, length)));

export function DeskSwap({ at, kind = 'page', T, from, to, rect, card, before, after }: { at: number; kind?: 'page' | 'card'; T?: number; from?: string; to?: string; rect?: Rect | null; card?: CardSwap; before: ReactNode; after: ReactNode }) {
  const frame = useFilmFrame();
  const length = T ?? (kind === 'card' ? CARD_T : PAGE_T);
  if (frame < at) return <>{before}</>;
  if (frame >= at + length) return <>{after}</>;
  const t = frame - at;
  return (
    <>
      <SwapContext.Provider value={{ role: 'exiting', kind, t, T: length, from, to, rect, card }}>{before}</SwapContext.Provider>
      <SwapContext.Provider value={{ role: 'entering', kind, t, T: length, from, to, rect, card }}>{after}</SwapContext.Provider>
    </>
  );
}

export const PRE_LAND: CardLand = { photo: { x: 24, y: 40, size: 36 }, name: { x: 76, y: 36, size: 17 } };
export const POS_LAND: CardLand = { photo: { x: 24, y: 40, size: 48 }, name: { x: 86, y: 32, size: 34 } };
