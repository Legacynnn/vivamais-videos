import { Img, staticFile, useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { GRADIENT_TEXT } from '../text';
import { bodyStyle, displayStyle, enter, fitSize, useLayout } from './shared';

export function EndCard({ headline, accent, cta, from = 0, y = 640 }: { headline: string; accent?: string; cta: string; from?: number; y?: number }) {
  const frame = useCurrentFrame();
  const { width, maxW } = useLayout();
  if (frame < from) return null;
  const pl = enter(frame, from, 20);
  const ph = enter(frame, from + 12, 20);
  const pb = ramp(frame, from + 26, from + 42, EASE.out);
  const fs = fitSize(headline.length, 72, maxW);
  const at = accent ? headline.indexOf(accent) : -1;
  return (
    <div style={{ position: 'absolute', left: 0, width, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 90 }}>
      <Img src={staticFile('logos/lockup-violeta.svg')} style={{ width: 560, opacity: pl, transform: `scale(${(0.94 + pl * 0.06).toFixed(4)})` }} />
      <div style={{ marginTop: 72, opacity: ph, transform: `translateY(${((1 - ph) * 24).toFixed(2)}px)`, ...displayStyle(fs) }}>
        {at >= 0 ? (
          <span style={{ whiteSpace: 'pre' }}>
            {headline.slice(0, at)}
            <span style={GRADIENT_TEXT}>{accent}</span>
            {headline.slice(at + (accent ?? '').length)}
          </span>
        ) : (
          headline
        )}
      </div>
      <div style={{ marginTop: 64, padding: '32px 72px', borderRadius: 999, background: COLOR.violet600, ...bodyStyle(40, COLOR.white, 500), opacity: pb, transform: `scale(${(0.9 + pb * 0.1).toFixed(4)})` }}>{cta}</div>
    </div>
  );
}
