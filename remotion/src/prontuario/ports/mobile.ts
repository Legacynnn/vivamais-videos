import { loadFont as loadPlexSerif } from '@remotion/google-fonts/IBMPlexSerif';

loadPlexSerif('normal', { weights: ['400', '500', '600'], subsets: ['latin', 'latin-ext'] });
loadPlexSerif('italic', { weights: ['400'], subsets: ['latin', 'latin-ext'] });

export const T = {
  background: '#FAFAFE',
  foreground: '#17151E',
  foregroundSubtle: '#A29FB0',
  foregroundBody: '#55525F',
  card: '#FFFFFF',
  surface: '#F3F4FA',
  tint: '#F3EDFF',
  muted: '#F2F1F6',
  tile: '#F6F5F9',
  mutedForeground: '#726F80',
  border: '#E6E4EC',
  borderStrong: '#D2CFDB',
  primary: '#7E3BED',
  primaryStrong: '#6A24DB',
  primarySoft: '#F5F0FE',
  success: '#7E3BED',
  successSoft: '#EBE1FD',
  successStrong: '#6A24DB',
  warning: '#F59E0B',
  warningSoft: '#FEF3C7',
  warningStrong: '#B45309',
  destructive: '#EF4444',
  destructiveSoft: '#FEE2E2',
  destructiveStrong: '#B91C1C',
  info: '#A78BFA',
  infoSoft: '#EBE1FD',
  iris: '#9681EB',
  irisSoft: '#EDEBFC',
  azure: '#5A9AF0',
  azureSoft: '#DDEBFD',
  scrim: '#0D0C12',
  ink950: '#0D0C12',
  violet50: '#F5F0FE',
  violet100: '#EBE1FD',
  violet200: '#D6C3FB',
  violet500: '#7E3BED',
  violet600: '#6A24DB',
};

export const R = { mark: 8, tile: 12, control: 16, card: 20, feature: 24, sheet: 28, chip: 9999 };

export const F = {
  brand: "'Space Grotesk Variable', 'Space Grotesk', sans-serif",
  text: "'DM Sans Variable', 'DM Sans', sans-serif",
  document: "'IBM Plex Serif', Georgia, serif",
};

export const SCREEN = { w: 390, h: 844, top: 47, bottom: 34 };
