import { useCurrentFrame } from 'remotion';
import { COLOR, FONT } from '../tokens';
import { alive, leave, useLayout } from './shared';

export type TypePart = { text: string; color?: string; size?: number; br?: boolean };

export type TypeLineProps = { parts: readonly TypePart[]; from?: number; cpf?: number; to?: number; y: number; align?: 'left' | 'center' | 'right'; size?: number; color?: string };

const LEADING = 1.15;
const CARET_TAIL = 6;

export const typeLineEnd = (parts: readonly TypePart[], from = 0, cpf = 1.5) => from + Math.ceil(parts.reduce((n, p) => n + p.text.length, 0) / cpf);

export const typeLineHeight = (parts: readonly TypePart[], size = 40) => {
  let total = 0;
  let row = 0;
  parts.forEach((p, i) => {
    row = Math.max(row, p.size ?? size);
    if (p.br || i === parts.length - 1) {
      total += row * LEADING;
      row = 0;
    }
  });
  return total;
};

export function TypeLine({ parts, from = 0, cpf = 1.5, to, y, align = 'center', size = 40, color = COLOR.ink600 }: TypeLineProps) {
  const frame = useCurrentFrame();
  const { padX } = useLayout();
  if (!alive(frame, from, to)) return null;
  const total = parts.reduce((n, p) => n + p.text.length, 0);
  const typed = Math.max(0, Math.min(total, Math.floor((frame - from) * cpf)));
  const caretOn = frame < from + total / cpf + CARET_TAIL;
  let seen = 0;
  const cells = parts.map((p) => {
    const start = seen;
    seen += p.text.length;
    return { ...p, n: Math.max(0, Math.min(p.text.length, typed - start)) };
  });
  const open = cells.findIndex((c) => c.n < c.text.length);
  const caretAt = open < 0 ? cells.length - 1 : open;
  const rows: { cell: (typeof cells)[number]; i: number }[][] = [[]];
  cells.forEach((cell, i) => {
    rows[rows.length - 1].push({ cell, i });
    if (cell.br && i < cells.length - 1) rows.push([]);
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: '100%',
        top: y,
        boxSizing: 'border-box',
        padding: align === 'center' ? 0 : `0 ${padX}px`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
        fontFamily: FONT.body,
        fontWeight: 500,
        letterSpacing: '-0.01em',
        lineHeight: LEADING,
        whiteSpace: 'pre',
        opacity: 1 - leave(frame, to),
        zIndex: 90,
      }}
    >
      {rows.map((row, r) => (
        <div key={r} style={{ fontSize: Math.max(...row.map(({ cell }) => cell.size ?? size)) }}>
          {row.map(({ cell, i }) => (
            <span key={i} style={{ fontSize: cell.size ?? size, color: cell.color ?? color }}>
              {cell.text.slice(0, cell.n)}
              {caretOn && i === caretAt ? (
                <span style={{ position: 'relative', display: 'inline-block', width: 0 }}>
                  <span style={{ position: 'absolute', left: 3, top: '-0.84em', width: 3, height: '1.02em', borderRadius: 1.5, background: COLOR.violet500 }} />
                </span>
              ) : null}
              <span style={{ opacity: 0 }}>{cell.text.slice(cell.n)}</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
