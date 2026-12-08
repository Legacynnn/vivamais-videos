import type { CSSProperties, ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { F, T } from '../../../prontuario/ports/mobile';
import { INK as CHAT_INK, VIOLET as CHAT_VIOLET } from './PatientChat';

export const INK = { ...CHAT_INK, 50: '#F9F8FB', 600: '#55525F' } as const;

export const VIOLET = { ...CHAT_VIOLET, 900: '#350E6F', 950: '#22084A' } as const;

export const WHITE = '#FFFFFF';
export const NIGHT = '#22084A';
export const V900 = '#350E6F';
export const DANGER = '#EF4444';
export const TILE = T.tile;

export const ART = {
  hubBg: new URL('../../../../../assets/app/illustrations/plantao-hub-bg.webp', import.meta.url).href,
  hubDoctor: new URL('../../../../../assets/app/illustrations/plantao-hub-doctor.webp', import.meta.url).href,
  channelVideo: new URL('../../../../../assets/app/illustrations/channel-video-photo.webp', import.meta.url).href,
  channelChat: new URL('../../../../../assets/app/illustrations/channel-chat-photo.webp', import.meta.url).href,
  storyDoctor: new URL('../../../../../assets/app/illustrations/story-doctor.webp', import.meta.url).href,
  storyFamily: new URL('../../../../../assets/app/illustrations/story-family.webp', import.meta.url).href,
  anamneseSent: new URL('../../../../../assets/app/illustrations/handoff-sheet.webp', import.meta.url).href,
  anamnese: new URL('../../../../../assets/app/illustrations/anamnese-pen-rest.webp', import.meta.url).href,
};

export const PUBLIC = (path: string) => staticFile(path);

const PATHS = {
  search: ['M21 21l-4.3-4.3', 'C11 11 8'],
  sliders: ['M21 4h-7', 'M10 4H3', 'M21 12h-9', 'M8 12H3', 'M21 20h-5', 'M12 20H3', 'M14 2v4', 'M8 10v4', 'M16 18v4'],
  star: ['M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z'],
  heart: ['M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'],
  chevronLeft: ['m15 18-6-6 6-6'],
  chevronRight: ['m9 18 6-6-6-6'],
  chevronDown: ['m6 9 6 6 6-6'],
  chevronUp: ['m18 15-6-6-6 6'],
  calendarDays: ['M8 2v4', 'M16 2v4', 'R3 4 18 18 2', 'M3 10h18', 'M8 14h.01', 'M12 14h.01', 'M16 14h.01', 'M8 18h.01', 'M12 18h.01', 'M16 18h.01'],
  calendar3: ['M16 2v4', 'M8 2v4', 'R3 4 18 18 2', 'M3 10h18'],
  video: ['m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5', 'R2 6 14 12 2'],
  arrowRight: ['M5 12h14', 'm12 5 7 7-7 7'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  check: ['M20 6 9 17l-5-5'],
  checkCheck: ['M18 6 7 17l-5-5', 'm22 10-7.5 7.5L13 16'],
  pencil: ['M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z', 'm15 5 4 4'],
  plus: ['M5 12h14', 'M12 5v14'],
  fileText: ['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M10 9H8', 'M16 13H8', 'M16 17H8'],
  history: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5', 'M12 7v5l4 2'],
  paperclip: ['m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48'],
  mic: ['M12 19v3', 'M19 10v2a7 7 0 0 1-14 0v-2', 'R9 2 6 13 3'],
  phoneOff: ['M10.1 13.9a14 14 0 0 0 3.732 2.668 1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2 18 18 0 0 1-12.728-5.272', 'M22 2 2 22', 'M4.76 13.582A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 .244.473'],
  switchCamera: ['M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5', 'M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5', 'C12 12 3', 'm18 22-3-3 3-3', 'm6 2 3 3-3 3'],
  volume: ['M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z', 'M16 9a5 5 0 0 1 0 6', 'M19.364 18.364a9 9 0 0 0 0-12.728'],
  minimize: ['m14 10 7-7', 'M20 10h-6V4', 'm3 21 7-7', 'M4 14h6v6'],
  message: ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z'],
  bell: ['M10.268 21a2 2 0 0 0 3.464 0', 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326'],
  shieldCheck: ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z', 'm9 12 2 2 4-4'],
  camera: ['M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z', 'C12 13 3'],
  image: ['R3 3 18 18 2', 'C9 9 2', 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'],
  stethoscope: ['M11 2v2', 'M5 2v2', 'M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1', 'M8 15a6 6 0 0 0 12 0v-3', 'C20 10 2'],
  play: ['C12 12 10', 'M10 8.5v7l6-3.5z'],
  sparkles: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z'],
  messageHelp: ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z', 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3', 'M12 17h.01'],
  listChecks: ['M13 5h8', 'M13 12h8', 'M13 19h8', 'm3 17 2 2 4-4', 'm3 7 2 2 4-4'],
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, color = 'currentColor', stroke = 2, fill = 'none', style }: { name: IconName; size?: number; color?: string; stroke?: number; fill?: string; style?: CSSProperties }) {
  const parts: readonly string[] = PATHS[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'block', ...style }}>
      {parts.map((d, i) => {
        if (d.startsWith('C')) {
          const [cx, cy, r] = d.slice(1).trim().split(' ').map(Number);
          return <circle key={i} cx={cx} cy={cy} r={r} />;
        }
        if (d.startsWith('R')) {
          const [x, y, w, h, rx] = d.slice(1).trim().split(' ').map(Number);
          return <rect key={i} x={x} y={y} width={w} height={h} rx={rx} />;
        }
        return <path key={i} d={d} />;
      })}
    </svg>
  );
}

export const tx = (size: number, line: number | string, weight: number, color: string, family: string = F.text): CSSProperties => ({
  fontFamily: family,
  fontSize: size,
  lineHeight: typeof line === 'number' ? `${String(line)}px` : line,
  fontWeight: weight,
  color,
  margin: 0,
});

export const pressT = (on: boolean, k = 0.96): CSSProperties => (on ? { transform: `scale(${String(k)})`, opacity: 0.85 } : {});

export function Panel({ title, trailing, children, style, pane }: { title?: string; trailing?: ReactNode; children: ReactNode; style?: CSSProperties; pane?: string }) {
  return (
    <div data-pane={pane} style={{ margin: '0 16px', padding: 8, borderRadius: 20, background: TILE, ...style }}>
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 36, padding: '0 12px 4px' }}>
          <p style={tx(14, 20, 500, T.foregroundBody)}>{title}</p>
          {trailing}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function Well({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ borderRadius: 12, background: WHITE, ...style }}>{children}</div>;
}

export type PillVariant = 'primary' | 'muted' | 'outline' | 'ghost' | 'violet900';

export function PillButton({
  label,
  variant = 'primary',
  size = 'default',
  icon,
  iconRight,
  full,
  grow,
  disabled,
  id,
  pressed,
  style,
}: {
  label: string;
  variant?: PillVariant;
  size?: 'default' | 'small' | 'compact';
  icon?: ReactNode;
  iconRight?: boolean;
  full?: boolean;
  grow?: boolean;
  disabled?: boolean;
  id?: string;
  pressed?: string | null;
  style?: CSSProperties;
}) {
  const h = size === 'default' ? 48 : size === 'small' ? 44 : 32;
  const px = size === 'default' ? 20 : size === 'small' ? 16 : 12;
  const greyed = disabled && variant === 'primary';
  const bg = greyed ? T.muted : variant === 'primary' ? T.primary : variant === 'muted' ? T.muted : variant === 'outline' ? WHITE : variant === 'violet900' ? V900 : 'transparent';
  const ink = greyed ? T.mutedForeground : variant === 'primary' || variant === 'violet900' ? WHITE : T.foreground;
  const on = Boolean(id && pressed === id);
  return (
    <div
      data-press={id}
      style={{
        display: full || grow ? 'flex' : 'inline-flex',
        flex: grow ? 1 : undefined,
        width: full ? '100%' : undefined,
        boxSizing: 'border-box',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        height: h,
        padding: `0 ${String(px)}px`,
        borderRadius: 999,
        background: bg,
        border: variant === 'outline' ? `1px solid ${T.border}` : undefined,
        flexDirection: iconRight ? 'row-reverse' : 'row',
        ...pressT(on, 0.97),
        ...style,
      }}
    >
      {icon}
      <span style={{ ...tx(size === 'compact' ? 13 : 15, size === 'compact' ? 18 : 20, 500, ink), whiteSpace: 'nowrap' }}>{label}</span>
    </div>
  );
}

export function Chip({ label, on, id, pressed, glyph, check, removable, disabled, style }: { label: string; on: boolean; id?: string; pressed?: string | null; glyph?: IconName; check?: boolean; removable?: boolean; disabled?: boolean; style?: CSSProperties }) {
  const ink = on ? VIOLET[800] : INK[500];
  return (
    <div
      data-press={id}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        minHeight: 36,
        boxSizing: 'border-box',
        padding: '8px 12px',
        borderRadius: 999,
        background: on ? VIOLET[100] : INK[100],
        opacity: disabled ? 0.5 : 1,
        ...pressT(Boolean(id && pressed === id), 0.98),
        ...style,
      }}
    >
      {check && on ? <Icon name="check" size={13} color={VIOLET[800]} stroke={2.6} style={{ marginRight: 5 }} /> : null}
      {glyph ? <Icon name={glyph} size={13} color={on ? VIOLET[800] : INK[500]} stroke={2} style={{ marginRight: 5 }} /> : null}
      <span style={{ ...tx(14, 20, 500, ink), whiteSpace: 'nowrap' }}>{label}</span>
      {removable ? <Icon name="x" size={14} color={VIOLET[700]} stroke={2.4} style={{ marginLeft: 6 }} /> : null}
    </div>
  );
}

export function initials(name: string) {
  const parts = name.replace(/^(Dra?\.)\s+/, '').split(' ').filter(Boolean);
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''}`.toUpperCase();
}

export function Avatar({ name, src, size, radius, tone = 'monogram' }: { name: string; src?: string | null; size: number; radius?: number; tone?: 'monogram' | 'soft' }) {
  const r = radius ?? size / 2;
  if (src) return <Img src={src} style={{ width: size, height: size, borderRadius: r, objectFit: 'cover', flexShrink: 0, background: T.muted }} />;
  const bg = tone === 'soft' ? VIOLET[100] : VIOLET[200];
  const ink = tone === 'soft' ? T.primaryStrong : VIOLET[800];
  return (
    <div style={{ width: size, height: size, borderRadius: r, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <span style={tx(Math.round(size * 0.38), 1, 700, ink, F.brand)}>{initials(name)}</span>
    </div>
  );
}

export function StepPills({ labels, current }: { labels: readonly string[]; current: number }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '0 16px' }}>
      {labels.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'next';
        const bg = state === 'done' ? VIOLET[100] : state === 'current' ? VIOLET[500] : INK[100];
        const ink = state === 'done' ? VIOLET[800] : state === 'current' ? WHITE : INK[500];
        return (
          <div key={`${String(i)}-${label}`} style={{ minHeight: 28, display: 'flex', alignItems: 'center', gap: 4, padding: '0 12px', borderRadius: 999, background: bg }}>
            {state === 'done' ? <Icon name="check" size={13} color={ink} stroke={2.4} /> : null}
            <span style={{ ...tx(13, 18, 500, ink), whiteSpace: 'nowrap' }}>{state === 'current' ? label : String(i + 1)}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Switch({ on }: { on: number }) {
  return (
    <div style={{ position: 'relative', width: 46, height: 28, borderRadius: 14, background: on > 0.5 ? VIOLET[500] : INK[200], flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: 3, left: 3 + 18 * on, width: 22, height: 22, borderRadius: 11, background: WHITE, boxShadow: '0 1px 3px rgba(23,21,30,.18)' }} />
    </div>
  );
}

export function Caret({ on, color = T.foreground, h = 20 }: { on: boolean; color?: string; h?: number }) {
  return <span style={{ display: 'inline-block', width: 2, height: h, marginLeft: 1, verticalAlign: -4, background: color, opacity: on ? 1 : 0 }} />;
}
