import { useEffect, useState } from 'react';
import { continueRender, delayRender, useCurrentFrame } from 'remotion';
import { Screen } from '../screen';
import { shotSize, shotSrc } from '../shots';
import { COLOR, clamp01, type Rect } from '../tokens';

export type TypeFont = { size: number; weight?: number; family?: string; tracking?: number };

export type TypeCounter = { rect: Rect; total: number; suffix: string; font?: TypeFont; color?: string };

type Layout = { lines: string[]; prefix: number[][]; ascent: number; descent: number; bg: string };

const fontOf = (f: TypeFont) => `${f.weight ?? 400} ${f.size}px '${f.family ?? 'DM Sans'}'`;

const chars = (s: string) => Array.from(s);

export const typeRevealFrames = (text: string, cpf = 1) => Math.ceil(chars(text).length / cpf);

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && ctx.measureText(next).width > width) {
      lines.push(`${cur} `);
      cur = w;
    } else cur = next;
  }
  lines.push(cur);
  return lines;
}

function sampleBg(id: string, rect: Rect) {
  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const k = img.naturalWidth / shotSize(id).w;
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) return resolve(COLOR.white);
      ctx.drawImage(img, 0, 0);
      const count = new Map<string, number>();
      for (let i = 0; i < 12; i++) {
        const d = ctx.getImageData(Math.round((rect.x + (rect.w * (i + 0.5)) / 12) * k), Math.round((rect.y + 0.75) * k), 1, 1).data;
        const key = `rgb(${d[0]},${d[1]},${d[2]})`;
        count.set(key, (count.get(key) ?? 0) + 1);
      }
      resolve([...count.entries()].sort((a, b) => b[1] - a[1])[0][0]);
    };
    img.onerror = () => resolve(COLOR.white);
    img.src = shotSrc(id);
  });
}

function useLayout(filled: string, rect: Rect, text: string, font: TypeFont, lines?: readonly string[], bg?: string) {
  const [layout, setLayout] = useState<Layout | null>(null);
  const [handle] = useState(() => delayRender(`type-reveal ${filled}`));
  const linesKey = lines ? lines.join('\n') : '';
  useEffect(() => {
    let live = true;
    const spec = fontOf(font);
    document.fonts
      .load(spec)
      .catch(() => undefined)
      .then(async () => {
        const ctx = document.createElement('canvas').getContext('2d');
        if (!ctx) return;
        ctx.font = spec;
        if (font.tracking) ctx.letterSpacing = `${font.tracking}px`;
        const ls = linesKey ? linesKey.split('\n') : wrap(ctx, text, rect.w);
        const prefix = ls.map((l) => {
          const cs = chars(l);
          return cs.map((_, i) => ctx.measureText(cs.slice(0, i).join('')).width).concat(ctx.measureText(l).width);
        });
        const m = ctx.measureText(text);
        const color = bg ?? (await sampleBg(filled, rect));
        if (live) setLayout({ lines: ls, prefix, ascent: m.fontBoundingBoxAscent, descent: m.fontBoundingBoxDescent, bg: color });
      })
      .finally(() => continueRender(handle));
    return () => {
      live = false;
    };
  }, [filled, rect.x, rect.y, rect.w, rect.h, text, font.size, font.weight, font.family, font.tracking, linesKey, bg, handle]);
  return layout;
}

export function TypeReveal({
  empty,
  filled,
  rect,
  text,
  from,
  cpf = 1,
  font = { size: 16.5 },
  lineHeight,
  lines,
  bg,
  caret = COLOR.violet500,
  caretFade = 4,
  counter,
}: {
  empty: string;
  filled: string;
  rect: Rect;
  text: string;
  from: number;
  cpf?: number;
  font?: TypeFont;
  lineHeight?: number;
  lines?: readonly string[];
  bg?: string;
  caret?: string | false;
  caretFade?: number;
  counter?: TypeCounter;
}) {
  const frame = useCurrentFrame();
  const layout = useLayout(filled, rect, text, font, lines, bg);
  if (frame < from) return <Screen id={empty} />;
  if (!layout) return <Screen id={filled} />;
  const sizes = layout.lines.map((l) => chars(l).length);
  const total = sizes.reduce((a, b) => a + b, 0);
  const typed = Math.min(total, Math.floor((frame - from) * cpf));
  const done = from + Math.ceil(total / cpf);
  const caretAlpha = frame < done ? 1 : 1 - clamp01((frame - done + 1) / Math.max(1, caretFade));
  if (typed >= total && caretAlpha <= 0) return <Screen id={filled} />;
  const lh = lineHeight ?? rect.h / layout.lines.length;
  const content = layout.ascent + layout.descent;
  const covers: Rect[] = [];
  let offset = 0;
  let caretLine = layout.lines.length - 1;
  let caretCount = sizes[caretLine];
  let found = false;
  sizes.forEach((n, i) => {
    const shown = Math.max(0, Math.min(n, typed - offset));
    const p = layout.prefix[i];
    const top = rect.y + i * lh;
    if (shown === 0) covers.push({ x: rect.x, y: top, w: rect.w, h: lh });
    else if (shown < n) {
      const edge = p[shown] + Math.min(0.6, (p[shown + 1] - p[shown]) / 2);
      covers.push({ x: rect.x + edge, y: top, w: rect.w - edge, h: lh });
    }
    if (!found && typed - offset < n) {
      caretLine = i;
      caretCount = shown;
      found = true;
    }
    offset += n;
  });
  const caretX = rect.x + layout.prefix[caretLine][caretCount];
  const caretTop = rect.y + caretLine * lh + (lh - content) / 2;
  return (
    <>
      <Screen id={filled} />
      {covers.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, background: layout.bg }} />
      ))}
      {counter && typed < total ? (
        <div
          style={{
            position: 'absolute',
            left: counter.rect.x,
            top: counter.rect.y,
            width: counter.rect.w,
            height: counter.rect.h,
            background: layout.bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            fontFamily: `'${counter.font?.family ?? 'DM Sans'}'`,
            fontWeight: counter.font?.weight ?? 400,
            fontSize: counter.font?.size ?? 12,
            letterSpacing: counter.font?.tracking,
            color: counter.color ?? COLOR.ink500,
            whiteSpace: 'nowrap',
          }}
        >
          {Math.round((typed / total) * counter.total)}
          {counter.suffix}
        </div>
      ) : null}
      {caret && caretAlpha > 0 ? (
        <div style={{ position: 'absolute', left: caretX - 0.5, top: caretTop, width: 2, height: content, borderRadius: 1, background: caret, opacity: caretAlpha }} />
      ) : null}
    </>
  );
}
