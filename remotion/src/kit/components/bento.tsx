import { COLOR } from '../tokens';
import { CARD, DISPLAY, Icon, Rise, TEXT, type IconName } from './ui';

export type BentoTile = { title: string; text: string; icon: IconName; span?: 1 | 2 };

export function BentoBuild({ tiles, from = 8, stagger = 7, y = 640, w = 904, gap = 24 }: { tiles: readonly BentoTile[]; from?: number; stagger?: number; y?: number; w?: number; gap?: number }) {
  const cell = (w - gap) / 2;
  return (
    <div style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {tiles.map((t, i) => (
        <Rise key={t.title} from={from + i * stagger} len={16} dist={36} style={{ width: t.span === 2 ? w : cell }}>
          <div style={{ ...CARD, background: COLOR.white, padding: 40, display: 'flex', flexDirection: t.span === 2 ? 'row' : 'column', alignItems: t.span === 2 ? 'center' : 'flex-start', gap: 24, height: t.span === 2 ? 200 : 290, boxSizing: 'border-box' }}>
            <Icon name={t.icon} size={52} stroke={1.8} />
            <div>
              <div style={{ ...DISPLAY, fontSize: 44, lineHeight: 1.1 }}>{t.title}</div>
              <div style={{ ...TEXT, fontSize: 30, lineHeight: 1.3, color: COLOR.ink600, marginTop: 10 }}>{t.text}</div>
            </div>
          </div>
        </Rise>
      ))}
    </div>
  );
}
