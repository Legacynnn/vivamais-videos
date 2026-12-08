import type { CSSProperties } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT_GRADIENT, COLOR, DUR, EASE, FONT, FORMATS, ramp, type FormatId } from './tokens';

const formatOf = (w: number, h: number): FormatId => (w > h ? '16:9' : w / h > 0.7 ? '4:5' : '9:16');

export const GRADIENT_TEXT: CSSProperties = {
  backgroundImage: ACCENT_GRADIENT,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  color: 'transparent',
};

export function lifecycle(frame: number, from: number, to?: number, inLen = DUR.textIn, outLen = DUR.textOut) {
  const enter = ramp(frame, from, from + inLen, EASE.out);
  const leave = to === undefined ? 0 : ramp(frame, to, to + outLen, EASE.in);
  return { opacity: enter * (1 - leave), y: (1 - enter) * 16 - leave * 16, visible: frame >= from && (to === undefined || frame < to + outLen) };
}

export function Headline({ text, accent, from = 0, to, size, y, style }: { text: string; accent?: string; from?: number; to?: number; size?: number; y?: number; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const f = FORMATS[formatOf(width, height)];
  const maxW = width - f.padX * 2;
  const base = size ?? f.headline.size;
  const fit = Math.min(base, (maxW / Math.max(1, text.length)) / 0.54);
  const l = lifecycle(frame, from, to);
  if (!l.visible) return null;
  const at = accent ? text.indexOf(accent) : -1;
  const before = at >= 0 ? text.slice(0, at) : text;
  const after = at >= 0 ? text.slice(at + (accent ?? '').length) : '';
  return (
    <div
      style={{
        position: 'absolute',
        left: f.padX,
        width: maxW,
        top: y ?? f.headline.y,
        height: f.headline.h,
        display: 'flex',
        alignItems: 'center',
        fontFamily: FONT.display,
        fontWeight: 500,
        fontSize: fit,
        letterSpacing: '-0.035em',
        lineHeight: 1.1,
        color: COLOR.ink900,
        whiteSpace: 'nowrap',
        opacity: l.opacity,
        transform: `translateY(${l.y.toFixed(2)}px)`,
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

export function Caption({ text, from = 0, to, size, y, style }: { text: string; from?: number; to?: number; size?: number; y: number; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const f = FORMATS[formatOf(width, height)];
  const l = lifecycle(frame, from, to);
  if (!l.visible) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: f.padX,
        width: width - f.padX * 2,
        top: y,
        fontFamily: FONT.body,
        fontWeight: 400,
        fontSize: size ?? f.caption.size,
        lineHeight: 1.3,
        color: COLOR.ink600,
        opacity: l.opacity,
        transform: `translateY(${l.y.toFixed(2)}px)`,
        zIndex: 90,
        ...style,
      }}
    >
      {text}
    </div>
  );
}
