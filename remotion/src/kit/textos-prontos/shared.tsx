import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandFonts, Ground } from '../scene';
import { GRADIENT_TEXT } from '../text';
import { alive, displayStyle, enter, leave } from '../motion/shared';
import { COLOR, FORMATS, type Format, type FormatId } from '../tokens';

export type Tone = 'ink' | 'white';
export type Position = 'topo' | 'centro' | 'base';
export type Backdrop = 'tile' | 'mesh' | 'foto' | 'foto-escura';

export const IN = 4;
export const OUT = 12;

const SAFE: Record<FormatId, { top: number; bottom: number }> = {
  '9:16': { top: 230, bottom: 420 },
  '4:5': { top: 120, bottom: 130 },
  '16:9': { top: 90, bottom: 100 },
};

type ToneSpec = { main: string; sub: string; accent: CSSProperties; shadow: string };

const CLIP: CSSProperties = { WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent' };

export const TONES: Record<Tone, ToneSpec> = {
  ink: {
    main: COLOR.ink900,
    sub: COLOR.ink600,
    accent: GRADIENT_TEXT,
    shadow: 'drop-shadow(0 0 22px rgba(253,252,255,.6))',
  },
  white: {
    main: COLOR.white,
    sub: 'rgba(253,252,255,.9)',
    accent: { backgroundImage: `linear-gradient(90deg, ${COLOR.violet300} 0%, ${COLOR.iris300} 55%, ${COLOR.azure300} 100%)`, ...CLIP },
    shadow: 'drop-shadow(0 2px 20px rgba(34,8,74,.4)) drop-shadow(0 0 2px rgba(34,8,74,.22))',
  },
};

export const CARD_SHADOW = '0 28px 64px rgba(34,8,74,.16), 0 6px 18px rgba(34,8,74,.08)';

export function useBox() {
  const { width, height } = useVideoConfig();
  const id: FormatId = width > height ? '16:9' : width / height > 0.7 ? '4:5' : '9:16';
  const f: Format = FORMATS[id];
  const safe = SAFE[id];
  return { id, f, w: width, h: height, padX: f.padX, maxW: width - f.padX * 2, top: safe.top, bottom: safe.bottom, wide: id === '16:9' };
}

export function useLife(from: number, to?: number) {
  const frame = useCurrentFrame();
  return { frame, on: alive(frame, from, to), fade: 1 - leave(frame, to), p: enter(frame, from, 16) };
}

export function Zone({ position = 'centro', align = 'left', children, style }: { position?: Position; align?: 'left' | 'center'; children: ReactNode; style?: CSSProperties }) {
  const { padX, top, bottom } = useBox();
  return (
    <div
      style={{
        position: 'absolute',
        left: padX,
        right: padX,
        top,
        bottom,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: position === 'topo' ? 'flex-start' : position === 'base' ? 'flex-end' : 'center',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        zIndex: 90,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Overlay({ position = 'centro', align = 'left', tone, from = 0, to, children }: { position?: Position; align?: 'left' | 'center'; tone?: Tone; from?: number; to?: number; children: ReactNode }) {
  const life = useLife(from, to);
  if (!life.on) return null;
  return (
    <Zone position={position} align={align}>
      <div style={{ opacity: life.fade, transform: `translateY(${((life.fade - 1) * 14).toFixed(2)}px)`, filter: tone ? TONES[tone].shadow : undefined, maxWidth: '100%', textAlign: align }}>{children}</div>
    </Zone>
  );
}

const FILL = 0.8;
const GLYPH = 0.49;

function splits(lens: number[], n: number): number[][][] {
  if (n === 1) return [[lens.map((_, i) => i)]];
  const out: number[][][] = [];
  const rec = (start: number, left: number, acc: number[][]) => {
    if (left === 1) {
      out.push([...acc, lens.slice(start).map((_, i) => start + i)]);
      return;
    }
    for (let end = start + 1; end <= lens.length - (left - 1); end++) rec(end, left - 1, [...acc, lens.slice(start, end).map((_, i) => start + i)]);
  };
  rec(0, n, []);
  return out;
}

export function layoutLines(words: string[], size: number, minSize: number, maxLines: number, maxW: number) {
  const lens = words.map((w) => w.length);
  const width = (row: number[]) => row.reduce((a, i) => a + lens[i], 0) + row.length - 1;
  let best = { rows: [words.map((_, i) => i)], fs: Math.min(size, (maxW * FILL) / (width(words.map((_, i) => i)) * GLYPH)) };
  for (let n = 1; n <= Math.min(maxLines, words.length); n++) {
    const cands = splits(lens, n).map((rows) => {
      const ws = rows.map(width);
      const widest = Math.max(...ws);
      const orphan = n > 1 && rows.some((r) => r.length === 1 && ws[rows.indexOf(r)] < widest * 0.5);
      const spread = ws.reduce((a, w) => a + (widest - w) ** 2, 0);
      return { rows, widest, orphan, spread };
    });
    const pool = cands.some((c) => !c.orphan) ? cands.filter((c) => !c.orphan) : cands;
    pool.sort((x, y) => x.widest - y.widest || x.spread - y.spread);
    const pick = pool[0];
    const fs = Math.min(size, (maxW * FILL) / (pick.widest * GLYPH), maxW / (pick.widest * 0.54));
    best = { rows: pick.rows, fs };
    if (fs >= minSize) break;
  }
  return best;
}

export function accentWords(text: string, accent?: string) {
  const words = text.split(' ');
  const hot = new Set<number>();
  const at = accent ? text.indexOf(accent) : -1;
  if (at >= 0 && accent) {
    let pos = 0;
    words.forEach((w, i) => {
      const end = pos + w.length;
      if (end > at && pos < at + accent.length) hot.add(i);
      pos = end + 1;
    });
  }
  return { words, hot: [...hot].sort((a, b) => a - b) };
}

export function accentStyle(tone: Tone, order: number, count: number): CSSProperties {
  return { ...TONES[tone].accent, backgroundSize: `${count * 100}% 100%`, backgroundPosition: `${count > 1 ? (order / (count - 1)) * 100 : 0}% 0`, paddingBottom: '0.1em', marginBottom: '-0.1em' };
}

export function Rise({ text, accent, tone = 'ink', size, minSize, maxLines = 2, align = 'left', from = 0, stagger = 3, color }: { text: string; accent?: string; tone?: Tone; size: number; minSize: number; maxLines?: number; align?: 'left' | 'center'; from?: number; stagger?: number; color?: string }) {
  const frame = useCurrentFrame();
  const { maxW } = useBox();
  const { words, hot } = accentWords(text, accent);
  const { rows, fs } = layoutLines(words, size, minSize, maxLines, maxW);
  return (
    <div style={{ ...displayStyle(fs), color: color ?? TONES[tone].main, lineHeight: 1.1, textAlign: align }}>
      {rows.map((row, r) => (
        <div key={r} style={{ whiteSpace: 'pre', paddingBottom: fs * 0.04 }}>
          {row.map((i, k) => {
            const p = enter(frame, from + i * stagger, 16);
            const hotAt = hot.indexOf(i);
            return (
              <Fragment key={i}>
                <span
                  style={{
                    display: 'inline-block',
                    opacity: p,
                    transform: `translateY(${((1 - p) * fs * 0.5).toFixed(2)}px)`,
                    filter: p < 1 ? `blur(${((1 - p) * 8).toFixed(2)}px)` : undefined,
                    ...(hotAt >= 0 ? accentStyle(tone, hotAt, hot.length) : null),
                  }}
                >
                  {words[i]}
                </span>
                {k < row.length - 1 ? ' ' : null}
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function PhotoBackdrop({ dark = false }: { dark?: boolean }) {
  const { w, h } = useBox();
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: COLOR.tile }}>
      <Img src={staticFile('people/camila-rocha.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, objectFit: 'cover', objectPosition: '50% 30%', filter: dark ? 'blur(16px) brightness(.5) saturate(1.05)' : 'blur(16px) saturate(1.05)', transform: 'scale(1.12)' }} />
      <AbsoluteFill style={{ background: 'rgba(253,252,255,.12)' }} />
    </AbsoluteFill>
  );
}

export function TextStage({ transparent = false, backdrop = 'mesh', children }: { transparent?: boolean; backdrop?: Backdrop; children: ReactNode }) {
  return (
    <AbsoluteFill style={{ background: 'transparent' }}>
      <BrandFonts />
      {transparent ? null : backdrop === 'foto' || backdrop === 'foto-escura' ? <PhotoBackdrop dark={backdrop === 'foto-escura'} /> : <Ground id={backdrop} />}
      {children}
    </AbsoluteFill>
  );
}
