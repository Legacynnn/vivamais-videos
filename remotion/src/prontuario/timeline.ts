export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = 1520;

export const STAGE_RECT = { x: 88, y: 396, w: 904, h: 1104 };
export const LANE = { x: 88, y: 236, h: 136 };

export type ShotId = 'phone-a' | 'web' | 'phone-b';

export const SHOTS: readonly { id: ShotId; from: number; to: number }[] = [
  { id: 'phone-a', from: 0, to: 748 },
  { id: 'web', from: 748, to: 1064 },
  { id: 'phone-b', from: 1064, to: TOTAL },
];

export const SEAM_T = 18;

export const SEAMS = [
  { id: 'S4', at: 730 },
  { id: 'S5', at: 1046 },
] as const;

export type Headline = { id: string; text: string; accent: string; from: number; to: number };

export const HEADLINES: readonly Headline[] = [
  { id: 'H1', text: 'A IA resume a anamnese', accent: 'IA', from: 0, to: 126 },
  { id: 'H2', text: 'Você entra na chamada', accent: 'Você', from: 146, to: 232 },
  { id: 'H3', text: 'Deslize: o prontuário abre', accent: 'Deslize', from: 252, to: 334 },
  { id: 'H4', text: 'Você pede, a IA escreve', accent: 'IA', from: 354, to: 586 },
  { id: 'H5', text: 'A IA lembra do seu plano', accent: 'IA', from: 606, to: 736 },
  { id: 'H6', text: 'No computador, a IA sugere', accent: 'IA', from: 756, to: 896 },
  { id: 'H7', text: 'Você edita e insere', accent: 'Você', from: 916, to: 1052 },
  { id: 'H8', text: 'A IA revisa o prontuário', accent: 'IA', from: 1072, to: 1236 },
  { id: 'H9', text: 'Você assina e finaliza', accent: 'Você', from: 1256, to: 1338 },
  { id: 'H10', text: 'A consulta já sai resumida', accent: 'resumida', from: 1358, to: 1456 },
  { id: 'End', text: 'Prontuário com IA', accent: 'com IA', from: 1476, to: TOTAL },
];

export const HEADLINE_OUT = 8;
export const HEADLINE_IN = 12;

export const MUSIC = { src: 'prontuario/music.wav', fadeIn: Math.round(1.5 * FPS), fadeOut: 36 };

export const GROUND_TILE = '#F6F5F9';
