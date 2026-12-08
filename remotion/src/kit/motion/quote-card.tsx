import { Img, staticFile, useCurrentFrame } from 'remotion';
import { COLOR, FONT } from '../tokens';
import { alive, bodyStyle, enter, leave, SHADOW, useLayout } from './shared';

export function QuoteCard({ quote, name, role, photo, from = 0, to, y = 480 }: { quote: string; name: string; role: string; photo: string; from?: number; to?: number; y?: number }) {
  const frame = useCurrentFrame();
  const { padX, maxW } = useLayout();
  if (!alive(frame, from, to)) return null;
  const pc = enter(frame, from, 18);
  const pq = enter(frame, from + 8, 20);
  const pa = enter(frame, from + 22, 16);
  return (
    <div style={{ position: 'absolute', left: padX, width: maxW, top: y, boxSizing: 'border-box', padding: '40px 56px 52px', borderRadius: 40, background: COLOR.white, boxShadow: SHADOW, opacity: pc * (1 - leave(frame, to)), transform: `translateY(${((1 - pc) * 36).toFixed(2)}px)`, zIndex: 90 }}>
      <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 180, lineHeight: 0.9, height: 90, color: COLOR.violet300 }}>“</div>
      <div style={{ overflow: 'hidden', paddingBottom: 8 }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 52, lineHeight: 1.22, letterSpacing: '-0.025em', color: COLOR.ink900, opacity: pq, transform: `translateY(${((1 - pq) * 40).toFixed(2)}px)` }}>{quote}</div>
      </div>
      <div style={{ marginTop: 44, display: 'flex', alignItems: 'center', gap: 24, opacity: pa, transform: `translateY(${((1 - pa) * 16).toFixed(2)}px)` }}>
        <Img src={staticFile(photo)} style={{ width: 96, height: 96, borderRadius: 48, objectFit: 'cover' }} />
        <div>
          <div style={bodyStyle(34, COLOR.ink900, 500)}>{name}</div>
          <div style={bodyStyle(28, COLOR.ink500)}>{role}</div>
        </div>
      </div>
    </div>
  );
}
