import type { CSSProperties, ReactNode } from 'react';
import { HugeIcon, type IconData } from '../../../prontuario/ports/HugeIcon';
import { F, R, SCREEN, T } from '../../../prontuario/ports/mobile';

export const clamp = (value: number) => Math.min(1, Math.max(0, value));

export const ink = (size: number, line: number, weight: number, color: string, extra?: CSSProperties): CSSProperties => ({
  fontFamily: F.text,
  fontSize: size,
  lineHeight: `${String(line)}px`,
  fontWeight: weight,
  color,
  margin: 0,
  ...extra,
});

export const cap = (color: string, weight = 400): CSSProperties => ink(12, 16, weight, color, { letterSpacing: 0.1 });

export const paper = (color: string, line = 23, extra?: CSSProperties): CSSProperties => ({ fontFamily: F.document, fontSize: 15, lineHeight: `${String(line)}px`, fontWeight: 400, color, margin: 0, ...extra });

export const BRAND_INK = { i100: '#ECEBF1', i200: '#E6E4EC', i300: '#D2CFDB', i400: '#A29FB0', i500: '#726F80', i700: '#3C3946', i800: '#2A2733', i900: '#17151E', i950: '#0D0C12' };

export const VIOLET = { v50: '#F5F0FE', v100: '#EBE1FD', v500: '#7E3BED', v600: '#6A24DB', v700: '#5719B6', v800: '#451391', v900: '#2E0B66' };

const LUCIDE: Record<string, readonly string[]> = {
  chevronLeft: ['m15 18-6-6 6-6'],
  chevronRight: ['m9 18 6-6-6-6'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  plus: ['M5 12h14', 'M12 5v14'],
  mic: ['M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z', 'M19 10v2a7 7 0 0 1-14 0v-2', 'M12 19v3'],
  arrowUp: ['m5 12 7-7 7 7', 'M12 19V5'],
  arrowUpRight: ['M7 7h10v10', 'M7 17 17 7'],
  fileText: ['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M10 9H8', 'M16 13H8', 'M16 17H8'],
  userRound: ['M20 21a8 8 0 0 0-16 0', 'M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z'],
  messagePlus: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', 'M12 7v6', 'M9 10h6'],
  history: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5', 'M12 7v5l4 2'],
  fileSearch: ['M14 2v4a2 2 0 0 0 2 2h4', 'M4.268 21a2 2 0 0 0 1.727 1H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3', 'm9 18-1.5-1.5', 'M8 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
  pill: ['m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z', 'm8.5 8.5 7 7'],
  clipboardList: ['M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z', 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2', 'M12 11h4', 'M12 16h4', 'M8 11h.01', 'M8 16h.01'],
  copy: ['M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z', 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2'],
  rotate: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'],
  calendarPlus: ['M8 2v4', 'M16 2v4', 'M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8', 'M3 10h18', 'M16 19h6', 'M19 16v6'],
  square: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z'],
};

export type LucideName = keyof typeof LUCIDE;

export function Lucide({ name, size, color, stroke = 2, fill = 'none' }: { name: LucideName; size: number; color: string; stroke?: number; fill?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', flexShrink: 0 }}>
      {LUCIDE[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export type ButtonTone = 'primary' | 'quiet' | 'plain';

export function SheetButton({ label, tone = 'quiet', size = 'default', icon, grow, pressed, disabled, press }: { label: string; tone?: ButtonTone; size?: 'default' | 'compact'; icon?: IconData; grow?: boolean; pressed?: boolean; disabled?: boolean; press?: string }) {
  const compact = size === 'compact';
  const height = compact ? 32 : tone === 'plain' ? 36 : 44;
  const pad = tone === 'plain' ? 8 : compact ? 12 : 16;
  const color = tone === 'primary' ? T.card : tone === 'quiet' ? T.foreground : T.foregroundBody;
  const iconInk = tone === 'primary' ? T.card : tone === 'quiet' ? T.foreground : T.mutedForeground;
  const bg = tone === 'primary' ? T.foreground : tone === 'quiet' ? (pressed ? T.muted : T.tile) : pressed ? T.tile : 'transparent';
  const label$ = compact ? cap(color, tone === 'primary' ? 700 : 500) : ink(14, 20, tone === 'primary' ? 700 : 500, color);
  return (
    <span
      data-press={press}
      style={{
        height,
        padding: `0 ${String(pad)}px`,
        boxSizing: 'border-box',
        borderRadius: R.tile,
        background: bg,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        flex: grow ? '1 1 0' : undefined,
        flexShrink: grow ? 1 : 0,
        opacity: disabled ? 0.5 : pressed && tone === 'primary' ? 0.8 : 1,
        transform: pressed ? 'scale(0.97)' : undefined,
        whiteSpace: 'nowrap',
      }}
    >
      {icon ? <HugeIcon icon={icon} size={compact ? 14 : 16} color={iconInk} /> : null}
      <span style={label$}>{label}</span>
    </span>
  );
}

export function GhostPill({ label, icon }: { label: string; icon?: IconData }) {
  return (
    <span style={{ height: 32, padding: '0 12px', borderRadius: R.chip, display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0, ...ink(13, 18, 500, T.foreground) }}>
      {icon ? <HugeIcon icon={icon} size={14} color={T.foreground} /> : null}
      {label}
    </span>
  );
}

export function Grabber() {
  return <span style={{ alignSelf: 'center', width: 36, height: 5, marginTop: 6, borderRadius: R.chip, background: T.borderStrong, flexShrink: 0 }} />;
}

export function SheetHeader({ title, subtitle, accessory, close = true }: { title: string; subtitle?: string; accessory?: ReactNode; close?: boolean }) {
  return (
    <div style={{ minHeight: 60, boxSizing: 'border-box', padding: '8px 20px 12px', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ ...ink(18, 24, 700, T.foreground), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</p>
        {subtitle ? <p style={{ ...ink(13, 18, 400, T.mutedForeground), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subtitle}</p> : null}
      </div>
      {accessory}
      {close ? (
        <span style={{ width: 36, height: 36, borderRadius: R.chip, background: T.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Lucide name="x" size={18} color={T.foreground} stroke={2.2} />
        </span>
      ) : null}
    </div>
  );
}

export function SheetFooter({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', gap: 8, padding: `12px 20px ${String(SCREEN.bottom)}px`, background: T.card, flexShrink: 0 }}>{children}</div>;
}

export function BandSheet({ top, rise, z = 40, pane, children }: { top: number; rise: number; z?: number; pane?: string; children: ReactNode }) {
  const height = SCREEN.h - top;
  const p = clamp(rise);
  if (p <= 0) return null;
  return (
    <div
      data-pane={pane}
      style={{
        position: 'absolute',
        left: 0,
        top,
        width: SCREEN.w,
        height,
        transform: `translateY(${((1 - p) * height).toFixed(2)}px)`,
        borderRadius: `${String(R.sheet)}px ${String(R.sheet)}px 0 0`,
        background: T.card,
        overflow: 'hidden',
        boxShadow: '0 -6px 28px rgb(13 12 18 / 0.14)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: z,
      }}
    >
      <Grabber />
      {children}
    </div>
  );
}

export function Scrim({ p, z = 30 }: { p: number; z?: number }) {
  if (p <= 0) return null;
  return <span style={{ position: 'absolute', inset: 0, background: T.scrim, opacity: 0.2 * clamp(p), zIndex: z }} />;
}

function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*\*[^*]*$)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('**') ? (
          <strong key={index} style={{ fontWeight: 700 }}>
            {part.replace(/^\*\*/, '').replace(/\*\*$/, '')}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

type MdLook = { size: number; line: number; color: string; item: number; para: number };

export const ROOM_MD: MdLook = { size: 15, line: 23, color: T.ink950, item: 3, para: 8 };

export const CHAT_MD: MdLook = { size: 15.5, line: 23, color: T.ink950, item: 4, para: 8 };

const LIST = /^(\d+\.|-)\s+/;

export function Markdown({ source, look = ROOM_MD, caret }: { source: string; look?: MdLook; caret?: boolean }) {
  const blocks = source.split(/\n\n+/).filter((block) => block.trim());
  const base = ink(look.size, look.line, 400, look.color);
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {blocks.map((block, bi) => {
        const lines = block.split('\n');
        const last = bi === blocks.length - 1;
        const tail = caret && last ? '▍' : '';
        if (lines.every((line) => LIST.test(line))) {
          return (
            <div key={bi} style={{ margin: '4px 0', display: 'flex', flexDirection: 'column', gap: look.item }}>
              {lines.map((line, li) => {
                const mark = line.match(LIST)?.[1] ?? '';
                return (
                  <div key={li} style={{ display: 'flex', gap: 8 }}>
                    <span style={{ ...base, flexShrink: 0, minWidth: mark === '-' ? 8 : 16 }}>{mark === '-' ? '•' : mark}</span>
                    <span data-md-item={li} style={{ ...base, flex: 1, minWidth: 0 }}>
                      <Inline text={line.replace(LIST, '')} />
                      {li === lines.length - 1 ? tail : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        }
        return (
          <p key={bi} style={{ ...base, marginBottom: last ? 0 : look.para }}>
            {lines.map((line, li) => (
              <span key={li}>
                {li > 0 ? <br /> : null}
                <Inline text={line} />
              </span>
            ))}
            {tail}
          </p>
        );
      })}
    </div>
  );
}

export type Heard = { who: string; at: string; text: string };

export function HeardLines({ lines }: { lines: readonly Heard[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {lines.map((line) => (
        <div key={line.at} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={cap(T.mutedForeground, 500)}>{`${line.who} · ${line.at}`}</span>
          <div style={{ borderLeft: `2px solid ${T.borderStrong}`, paddingLeft: 12 }}>
            <p style={paper(T.foregroundBody)}>{`“${line.text}”`}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Toast({ p, text, top = SCREEN.top + 12 }: { p: number; text: string; top?: number }) {
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 16, right: 16, top, zIndex: 90, opacity: p, transform: `translateY(${((1 - p) * -16).toFixed(2)}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#FFFFFF', border: `1px solid ${T.border}`, borderRadius: R.control, boxShadow: '0 8px 24px rgba(13,12,18,0.1)' }}>
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={T.violet500} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <circle cx={12} cy={12} r={10} />
          <path d="m8 12 3 3 5-6" />
        </svg>
        <span style={{ flex: 1, ...ink(13.5, 19, 400, T.foreground) }}>{text}</span>
      </div>
    </div>
  );
}
