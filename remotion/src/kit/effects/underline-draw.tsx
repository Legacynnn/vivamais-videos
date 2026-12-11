import type { CSSProperties, ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, EASE, FONT, FORMATS, ramp, type FormatId } from '../tokens';
import { GRADIENT_TEXT, lifecycle } from '../text';

export type UnderlineStyle = 'sublinhado' | 'traco' | 'circulo';

const PATHS: Record<UnderlineStyle, { d: string; box: string; stroke: number }> = {
  sublinhado: { d: 'M 4 14 C 60 6, 140 4, 196 10', box: '0 0 200 20', stroke: 5.3 },
  traco: { d: 'M 4 10 C 40 14, 80 4, 120 10 S 170 14, 196 6', box: '0 0 200 20', stroke: 5.3 },
  circulo: { d: 'M 150 4 C 100 -4, 30 2, 10 26 C -2 48, 40 58, 100 58 C 160 58, 198 46, 196 26 C 194 8, 150 -2, 96 -2', box: '0 0 200 60', stroke: 2.7 },
};

export type UnderlineDrawProps = { from: number; dur?: number; style?: UnderlineStyle; children: ReactNode; gradient?: boolean; thickness?: number };

export function UnderlineDraw({ from, dur = 18, style = 'sublinhado', children, gradient = true, thickness = 1 }: UnderlineDrawProps) {
  const frame = useCurrentFrame();
  const p = ramp(frame, from, from + dur, EASE.path);
  const spec = PATHS[style];
  const layout: CSSProperties =
    style === 'circulo' ? { left: '-5%', right: '-7%', top: '-36%', bottom: '-40%' } : { left: '-1%', right: '-1%', bottom: '-0.2em', height: '0.32em' };
  const id = `ud-${style}`;
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span>{children}</span>
      <svg viewBox={spec.box} preserveAspectRatio="none" style={{ position: 'absolute', overflow: 'visible', pointerEvents: 'none', ...layout }}>
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor={COLOR.violet600} />
            <stop offset="55%" stopColor={COLOR.iris500} />
            <stop offset="100%" stopColor={COLOR.azure500} />
          </linearGradient>
        </defs>
        <path
          d={spec.d}
          pathLength={1}
          fill="none"
          stroke={gradient ? `url(#${id})` : COLOR.violet500}
          strokeLinecap="round"
          strokeDasharray={1}
          strokeDashoffset={1 - p}
          strokeWidth={spec.stroke * thickness}
        />
      </svg>
    </span>
  );
}

export type UnderlinedHeadlineProps = { before?: string; word: string; after?: string; from?: number; to?: number; draw?: number; style?: UnderlineStyle; size?: number; y?: number };

const formatOf = (w: number, h: number): FormatId => (w > h ? '16:9' : w / h > 0.7 ? '4:5' : '9:16');

export function UnderlinedHeadline({ before = '', word, after = '', from = 0, to, draw, style = 'sublinhado', size, y }: UnderlinedHeadlineProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const f = FORMATS[formatOf(width, height)];
  const maxW = width - f.padX * 2;
  const fit = Math.min(size ?? f.headline.size, maxW / Math.max(1, (before + word + after).length) / 0.54);
  const l = lifecycle(frame, from, to);
  if (!l.visible) return null;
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
      }}
    >
      <span style={{ whiteSpace: 'pre' }}>
        {before}
        <UnderlineDraw from={draw ?? from + 14} style={style}>
          <span style={style === 'circulo' ? undefined : GRADIENT_TEXT}>{word}</span>
        </UnderlineDraw>
        {after}
      </span>
    </div>
  );
}
