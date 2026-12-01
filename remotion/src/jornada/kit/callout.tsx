import type { Query } from './pane';

export type CalloutSide = 'top' | 'bottom' | 'left' | 'right';

export type CalloutItem = { at: Query; f: number; text: string; until?: number; tone?: 'violet' | 'red'; side?: CalloutSide; radius?: number; avoid?: readonly Query[] };

export function Callouts(_props: { items: readonly CalloutItem[]; avoid?: readonly Query[] }) {
  return null;
}

export function Callout(_props: CalloutItem) {
  return null;
}
