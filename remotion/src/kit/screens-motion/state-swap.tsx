import { useCurrentFrame } from 'remotion';
import { Screen } from '../screen';

export type StateStep = { at: number; id: string };

export const stateAt = (frame: number, a: string, steps: readonly StateStep[]) =>
  [...steps].sort((x, y) => x.at - y.at).reduce((cur, s) => (frame >= s.at ? s.id : cur), a);

export function StateSwap({ a, b, at, steps = [], scroll = 0 }: { a: string; b?: string; at?: number; steps?: readonly StateStep[]; scroll?: number }) {
  const frame = useCurrentFrame();
  const all = b !== undefined && at !== undefined ? [{ at, id: b }, ...steps] : steps;
  return <Screen id={stateAt(frame, a, all)} scroll={scroll} />;
}
