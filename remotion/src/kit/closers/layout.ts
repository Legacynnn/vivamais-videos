import { useVideoConfig } from 'remotion';
import { phonePlace, type Place } from '../devices';
import { FORMATS, type Format, type FormatId } from '../tokens';

export type CloserStage = { id: FormatId; f: Format; width: number; height: number; place: Place; cx: number; cy: number; lockupW: number };

export function useStage(): CloserStage {
  const { width, height } = useVideoConfig();
  const id: FormatId = width > height ? '16:9' : width / height > 0.7 ? '4:5' : '9:16';
  const place = id === '9:16' ? phonePlace(540, 950, 1.3) : id === '4:5' ? phonePlace(540, 790, 1.1) : phonePlace(960, 640, 0.9);
  const lockupW = id === '9:16' ? 780 : id === '4:5' ? 720 : 760;
  return { id, f: FORMATS[id], width, height, place, cx: place.ox + (402 * place.k) / 2, cy: place.oy + (874 * place.k) / 2, lockupW };
}
