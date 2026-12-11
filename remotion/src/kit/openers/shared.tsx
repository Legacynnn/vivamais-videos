import type { CSSProperties, ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { DESK, PHONE, deskPlace, phonePlace, type Place } from '../devices';
import { SHADOW, fitSize } from '../motion/shared';
import { GRADIENT_TEXT } from '../text';
import { COLOR, EASE, FONT, FORMATS, ramp, type Format, type FormatId, type Pt } from '../tokens';

export type OpenerSpots = { id: FormatId; w: number; h: number; f: Format; phone: Place; desk: Place; centre: Pt };

const PHONE_AT: Record<FormatId, Place> = {
  '9:16': phonePlace(540, 950, 1.3),
  '4:5': phonePlace(540, 790, 1.1),
  '16:9': phonePlace(960, 640, 0.9),
};

const DESK_AT: Record<FormatId, Place> = {
  '9:16': deskPlace(540, 990, 0.68),
  '4:5': deskPlace(540, 760, 0.68),
  '16:9': deskPlace(960, 622, 0.88),
};

export const formatIdOf = (w: number, h: number): FormatId => (w > h ? '16:9' : w / h > 0.7 ? '4:5' : '9:16');

export function useSpots(): OpenerSpots {
  const { width, height } = useVideoConfig();
  const id = formatIdOf(width, height);
  const p = PHONE_AT[id];
  return { id, w: width, h: height, f: FORMATS[id], phone: p, desk: DESK_AT[id], centre: { x: p.ox + (PHONE.w / 2) * p.k, y: p.oy + (PHONE.h / 2) * p.k } };
}

export const deskCentre = (p: Place): Pt => ({ x: p.ox + (DESK.w / 2) * p.k, y: p.oy + (DESK.h / 2) * p.k });

export type Settle = { scale?: number; blur?: number; dx?: number; dy?: number; opacity?: number };

export function Mover({ at, p, from, children, style }: { at: Pt; p: number; from: Settle; children: ReactNode; style?: CSSProperties }) {
  const k = 1 - p;
  const s = 1 + ((from.scale ?? 1) - 1) * k;
  const blur = (from.blur ?? 0) * k;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: `${at.x}px ${at.y}px`,
        transform: `translate(${((from.dx ?? 0) * k).toFixed(2)}px, ${((from.dy ?? 0) * k).toFixed(2)}px) scale(${s.toFixed(4)})`,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        opacity: from.opacity === undefined ? 1 : from.opacity + (1 - from.opacity) * p,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function LaneHeadline({ text, accent, from = 0, y, size, align = 'left', style }: { text: string; accent?: string; from?: number; y?: number; size?: number; align?: 'left' | 'center'; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const s = useSpots();
  if (frame < from) return null;
  const p = ramp(frame, from, from + 16, EASE.out);
  const maxW = s.w - s.f.padX * 2;
  const fs = fitSize(text.length, size ?? s.f.headline.size, maxW);
  const at = accent ? text.indexOf(accent) : -1;
  const before = at >= 0 ? text.slice(0, at) : text;
  const after = at >= 0 ? text.slice(at + (accent ?? '').length) : '';
  return (
    <div
      style={{
        position: 'absolute',
        left: s.f.padX,
        width: maxW,
        top: y ?? s.f.headline.y,
        height: s.f.headline.h,
        display: 'flex',
        alignItems: 'center',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        fontFamily: FONT.display,
        fontWeight: 500,
        fontSize: fs,
        letterSpacing: '-0.035em',
        lineHeight: 1.1,
        color: COLOR.ink900,
        whiteSpace: 'nowrap',
        transform: `translateY(${((1 - p) * 16).toFixed(2)}px)`,
        filter: p < 1 ? `blur(${((1 - p) * 3).toFixed(2)}px)` : undefined,
        zIndex: 90,
        ...style,
      }}
    >
      <span style={{ whiteSpace: 'pre' }}>
        {before}
        {at >= 0 ? <span style={GRADIENT_TEXT}>{accent}</span> : null}
        {after}
      </span>
    </div>
  );
}

export function Bezel({ place, opacity = 1 }: { place: Place; opacity?: number }) {
  const { ox, oy, k } = place;
  const b = PHONE.bezel * k;
  return (
    <div
      style={{
        position: 'absolute',
        left: ox,
        top: oy,
        width: PHONE.w * k,
        height: PHONE.h * k,
        borderRadius: PHONE.radius * k,
        boxShadow: `0 0 0 ${b}px ${COLOR.ink900}, ${SHADOW}`,
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
}
