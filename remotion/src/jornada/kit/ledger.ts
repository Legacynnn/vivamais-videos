export type ScreenRect = { x: number; y: number; w: number; h: number };
export type ScreenPoint = { x: number; y: number };

// Pane px of the 1280×800 desk, measured with <Probe> on Wide; seams map them through the Wide framing.
export const LEDGER = {
  B: {
    from: { x: 640, y: 614, w: 145, h: 30 },
    to: { x: 116, y: 84, w: 1132, h: 80 },
  },
  E: {
    subject: { x: 140, y: 188, w: 508, h: 272 },
    to: { x: 818, y: 694 },
  },
  I: {
    point: { x: 792, y: 729 },
    from: { x: 376, y: 70, w: 528, h: 330 },
    to: { x: 822, y: 72, w: 446, h: 444 },
    radius: 24,
  },
};

export const HANDOFF = {
  A: { x: 433, y: 369 },
  B: { x: 700, y: 629 },
  E: { x: 48, y: 298 },
  F: { x: 48, y: 206 },
  I: { x: 756, y: 729 },
  M: { x: 48, y: 114 },
};
