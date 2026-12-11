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

export type TextTravel = 'left' | 'right';

export const TRAVEL = { enter: 120, exit: 160, blur: 10 } as const;

const travelSign = (d: TextTravel) => (d === 'right' ? 1 : -1);

export function travelIn(frame: number, from: number, enter?: TextTravel, len: number = DUR.textIn) {
  const k = enter ? 1 - ramp(frame, from, from + len, EASE.out) : 0;
  return { x: enter ? -travelSign(enter) * TRAVEL.enter * k : 0, blur: TRAVEL.blur * k };
}

export function travelOut(frame: number, to?: number, exit?: TextTravel) {
  const k = exit && to !== undefined ? ramp(frame, to, to + DUR.textOut, EASE.in) : 0;
  return { x: exit ? travelSign(exit) * TRAVEL.exit * k : 0, blur: TRAVEL.blur * k };
}

export const travelStyle = (x: number, blur: number, y = 0): CSSProperties => ({
  transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`,
  filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
});

export function Headline({ text, accent, from = 0, to, size, y, enter, exit, style }: { text: string; accent?: string; from?: number; to?: number; size?: number; y?: number; enter?: TextTravel; exit?: TextTravel; style?: CSSProperties }) {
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
  const tin = travelIn(frame, from, enter);
  const tout = travelOut(frame, to, exit);
  const rise = enter ? 0 : (1 - ramp(frame, from, from + DUR.textIn, EASE.out)) * 16;
  const sink = exit || to === undefined ? 0 : ramp(frame, to, to + DUR.textOut, EASE.in) * 16;
  const motion: CSSProperties = enter || exit ? travelStyle(tin.x + tout.x, Math.max(tin.blur, tout.blur), rise - sink) : { transform: `translateY(${l.y.toFixed(2)}px)` };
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
        ...motion,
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
