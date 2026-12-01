import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as site from '../../gen/site.cjs';
import { useFilmFrame } from '../kit/film';
import { MARIA_CLIP, mariaClip } from '../kit/story';

export const { icons, cn } = site as { icons: Record<string, (props: Record<string, unknown>) => ReactNode>; cn: (...parts: unknown[]) => string };

export const VIOLET = {
  50: '#f5f0fe',
  100: '#ebe1fd',
  200: '#d6c3fb',
  300: '#bc9cf7',
  400: '#9d6bf2',
  500: '#7e3bed',
  600: '#6a24db',
  700: '#5719b6',
};

export const SURFACE_SHADOW = 'shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)]';
export const ROOM_BUTTON =
  'text-label flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 font-medium outline-none';
export const ROOM_ICON_BUTTON = 'text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg';

export type SalaCtxValue = { frame: number; pressed: string | null; hover: string | null };
export const SalaCtx = createContext<SalaCtxValue>({ frame: 0, pressed: null, hover: null });
export const useSala = () => useContext(SalaCtx);

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function usePress(id: string) {
  const { pressed, hover } = useSala();
  const isPressed = pressed === id;
  const isHover = hover === id || isPressed;
  return { 'data-press': id, isPressed, isHover };
}

export function pressStyle(isPressed: boolean, scale = 0.96): CSSProperties | undefined {
  return isPressed ? { transform: `scale(${scale})` } : undefined;
}

export function Icon({ name, size = 16, className, style, strokeWidth }: { name: string; size?: number; className?: string; style?: CSSProperties; strokeWidth?: number }) {
  const Glyph = icons[name];
  if (!Glyph) return null;
  return <Glyph size={size} className={className} style={style} strokeWidth={strokeWidth} />;
}

const SPARKLE_PATH =
  'M89.76 11.15C89.76 11.46 89.51 11.71 89.2 11.71H86.46C83.12 11.71 80.4 14.43 80.4 17.77V20.51C80.4 20.82 80.15 21.07 79.84 21.07C79.53 21.07 79.28 20.82 79.28 20.51V17.77C79.28 14.43 76.56 11.71 73.22 11.71H70.48C70.17 11.71 69.92 11.46 69.92 11.15C69.92 10.84 70.17 10.59 70.48 10.59H73.22C76.56 10.59 79.28 7.87 79.28 4.53V1.79C79.28 1.48 79.53 1.23 79.84 1.23C80.15 1.23 80.4 1.48 80.4 1.79V4.53C80.4 7.87 83.12 10.59 86.46 10.59H89.2C89.51 10.59 89.76 10.84 89.76 11.15Z';

export type OrbState = 'idle' | 'thinking' | 'writing' | 'listening';

export function Orb({ size = 18, state = 'idle', className }: { size?: number; state?: OrbState; className?: string }) {
  const { frame } = useSala();
  const spin = state === 'thinking' ? frame * 7 : state === 'writing' ? frame * 2 : state === 'listening' ? frame * 0.27 : 0;
  const spread = state === 'thinking' ? 0.55 : 1;
  const diameter = size * 0.58;
  const blob = (color: string, dx: number, dy: number, opacity: number) => (
    <span
      className="absolute top-1/2 left-1/2 block rounded-full"
      style={{
        width: diameter,
        height: diameter,
        marginLeft: -diameter / 2,
        marginTop: -diameter / 2,
        background: color,
        filter: `blur(${size * 0.13}px)`,
        transform: `translate(${dx * size * spread}px, ${dy * size * spread}px)`,
        opacity,
      }}
    />
  );
  return (
    <span className={cn('relative isolate inline-grid shrink-0 place-items-center', className)} style={{ width: size, height: size }}>
      <span
        aria-hidden
        className="pointer-events-none absolute -z-10 block rounded-full"
        style={{ inset: -size * 0.3, background: `radial-gradient(circle, ${VIOLET[400]} 0%, transparent 65%)`, filter: `blur(${size * 0.12}px)`, opacity: state === 'idle' ? 0.35 : 0.6 }}
      />
      <span
        aria-hidden
        className="absolute inset-0 block overflow-hidden rounded-full"
        style={{ background: VIOLET[50], boxShadow: `0 ${size * 0.08}px ${size * 0.24}px -${size * 0.06}px rgb(126 59 237 / 0.35)` }}
      >
        <span className="absolute inset-0 block" style={{ transform: `rotate(${spin}deg)` }}>
          {blob(VIOLET[300], -0.16, 0.12, 0.8)}
          {blob('#9531FF', 0.16, 0, 0.85)}
          {blob(VIOLET[400], 0, -0.17, 0.9)}
        </span>
        <span
          className="absolute inset-0 block rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at 32% 22%, rgb(255 255 255 / 0.9) 0%, transparent 38%), radial-gradient(circle at 50% 52%, transparent 26%, rgb(255 255 255 / 0.5) 62%, rgb(255 255 255 / 0.85) 100%)',
            boxShadow: `inset 0 0 0 1px rgb(255 255 255 / 0.7), inset 0 -${size * 0.06}px ${size * 0.16}px rgb(126 59 237 / 0.12)`,
          }}
        />
      </span>
      <span aria-hidden className="relative grid place-items-center" style={{ width: size, height: size, filter: `drop-shadow(0 0 ${Math.max(size * 0.04, 1)}px rgb(126 59 237 / 0.45))` }}>
        <svg viewBox="69.92 1.23 19.84 19.84" width={size * 0.46} height={size * 0.46} className="block" style={{ transform: `rotate(${state === 'thinking' ? frame * 7.3 : 0}deg)` }}>
          <path d={SPARKLE_PATH} fill="rgb(255 255 255 / 0.95)" />
        </svg>
      </span>
    </span>
  );
}

export function Shimmer({ children, tone = 'muted', className }: { children: ReactNode; tone?: 'muted' | 'soft' | 'ink'; className?: string }) {
  const { frame } = useSala();
  const base = tone === 'muted' ? '#726f80' : tone === 'soft' ? '#55525f' : '#17151e';
  const position = 160 - ((frame * 4) % 260);
  return (
    <span
      className={className}
      style={{
        backgroundImage: `linear-gradient(100deg, ${base} 0%, ${base} 40%, ${VIOLET[400]} 50%, ${base} 60%, ${base} 100%)`,
        backgroundSize: '250% 100%',
        backgroundPosition: `${position}% 0`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        color: 'transparent',
      }}
    >
      {children}
    </span>
  );
}

const WAVE = [6, 14, 9, 16] as const;

export function Wave({ on }: { on: boolean }) {
  const { frame } = useSala();
  return (
    <span aria-hidden className="flex h-[19px] w-4 shrink-0 items-center gap-0.5">
      {WAVE.map((height, index) => {
        const live = on ? Math.max(4, height * (0.55 + 0.45 * Math.abs(Math.sin(frame * 0.42 + index * 1.7)))) : 4;
        return <span key={height} className="w-0.5 rounded-[1px]" style={{ height: live, background: on ? VIOLET[500] : '#d2cfdb' }} />;
      })}
    </span>
  );
}

export function Caret({ on = true }: { on?: boolean }) {
  const { frame } = useSala();
  if (!on) return null;
  const visible = Math.floor(frame / 15) % 2 === 0;
  return <span aria-hidden className="ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[0.15em] rounded-full bg-[#7e3bed]" style={{ opacity: visible ? 1 : 0 }} />;
}

export function revealText(text: string, reveal: number | undefined) {
  if (reveal === undefined || reveal >= 1) return text;
  const count = Math.round(text.length * clamp01(reveal));
  const cut = text.slice(0, count);
  return cut;
}

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'ink';

export function Btn({
  id,
  label,
  variant = 'secondary',
  size = 'sm',
  icon,
  className,
  loading,
  disabled,
}: {
  id: string;
  label: ReactNode;
  variant?: BtnVariant;
  size?: 'sm' | 'md';
  icon?: ReactNode;
  className?: string;
  loading?: boolean;
  disabled?: boolean;
}) {
  const press = usePress(id);
  const look: Record<BtnVariant, string> = {
    primary: cn('bg-primary text-white', press.isHover && 'bg-[#6a24db]'),
    ink: cn('bg-foreground text-white', press.isHover && 'bg-[#2d2a36]'),
    secondary: cn('bg-card text-foreground', press.isHover && 'bg-tile'),
    ghost: cn('text-foreground', press.isHover && 'bg-tile'),
  };
  return (
    <span
      data-press={id}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap',
        size === 'sm' ? 'h-8 px-3 text-[13px] leading-4' : 'h-10 px-4 text-[14px] leading-5',
        look[variant],
        disabled && 'opacity-50',
        className,
      )}
      style={{ ...(variant === 'secondary' ? { boxShadow: '0 0 0 1px #e6e4ec, 0 1px 2px rgb(0 0 0 / 0.04)' } : {}), ...pressStyle(press.isPressed, 0.97) }}
    >
      {loading ? <Spinner size={14} light={variant === 'primary' || variant === 'ink'} /> : icon}
      {label}
    </span>
  );
}

export function Spinner({ size = 14, light = false }: { size?: number; light?: boolean }) {
  const { frame } = useSala();
  return (
    <span
      aria-hidden
      className="inline-block shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        border: `2px solid ${light ? 'rgb(255 255 255 / 0.3)' : 'rgb(23 21 30 / 0.15)'}`,
        borderTopColor: light ? '#fff' : '#17151e',
        transform: `rotate(${frame * 18}deg)`,
      }}
    />
  );
}

export function Help({ size = 15 }: { size?: number }) {
  return (
    <span className="text-foreground-subtle flex size-6 shrink-0 items-center justify-center rounded-full">
      <Icon name="HelpCircleIcon" size={size} />
    </span>
  );
}

export function Switch({ on, id, label, description }: { on: boolean; id: string; label: string; description?: string }) {
  const press = usePress(id);
  return (
    <span data-part={`${id}-row`} className="flex w-full items-center justify-between gap-4">
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-foreground-body text-[14px] leading-5">{label}</span>
        {description ? <span className="text-caption text-muted-foreground">{description}</span> : null}
      </span>
      <span
        data-press={id}
        className="relative h-6 w-10 shrink-0 rounded-full"
        style={{ background: on ? VIOLET[500] : '#d2cfdb', ...pressStyle(press.isPressed) }}
      >
        <span className="absolute top-0.5 size-5 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)]" style={{ left: on ? 18 : 2 }} />
      </span>
    </span>
  );
}

export function Checkbox({ checked, id }: { checked: boolean; id: string }) {
  const press = usePress(id);
  return (
    <span
      data-press={id}
      className="flex size-[22px] shrink-0 items-center justify-center rounded-[6px]"
      style={{
        background: checked ? VIOLET[500] : '#fff',
        boxShadow: checked ? 'none' : 'inset 0 0 0 1.5px #d2cfdb',
        ...pressStyle(press.isPressed, 0.9),
      }}
    >
      {checked ? <Icon name="CheckIcon" size={12} strokeWidth={3} className="text-white" /> : null}
    </span>
  );
}

export function Backdrop({ open }: { open: number }) {
  if (open <= 0) return null;
  return <div className="absolute inset-0" style={{ background: `rgb(13 12 18 / ${(0.4 * open).toFixed(3)})`, backdropFilter: open > 0.05 ? `blur(${(3 * open).toFixed(2)}px)` : undefined }} />;
}

export function DialogFrame({
  open,
  width,
  height,
  part,
  className,
  children,
  center = true,
  top,
}: {
  open: number;
  width: number;
  height?: number;
  part: string;
  className?: string;
  children: ReactNode;
  center?: boolean;
  top?: number;
}) {
  if (open <= 0) return null;
  return (
    <div className="absolute inset-0 z-40 flex justify-center" style={{ alignItems: center ? 'center' : 'flex-start', paddingTop: top }}>
      <Backdrop open={open} />
      <section
        data-part={part}
        data-pane={part.replace(/-modal$/, '')}
        className={cn('bg-card relative flex flex-col overflow-clip rounded-[16px] shadow-[0_24px_64px_-12px_rgb(23_21_30/0.35),0_0_0_1px_rgb(0_0_0/0.04)]', className)}
        style={{ width, height, opacity: clamp01(open * 1.4), transform: `scale(${0.96 + 0.04 * open})` }}
      >
        {children}
      </section>
    </div>
  );
}

export function DialogHeader({ title, subtitle, closeId, divider = false }: { title: string; subtitle?: ReactNode; closeId: string; divider?: boolean }) {
  const press = usePress(closeId);
  return (
    <header className={cn('flex items-start gap-3', divider && 'shadow-[inset_0_-1px_0_var(--color-muted)]')}>
      <div className="flex min-w-0 grow flex-col gap-1">
        <h2 className="font-display text-foreground text-[20px] leading-7 font-semibold tracking-[-0.01em]">{title}</h2>
        {subtitle ? <div className="text-muted-foreground text-[13px] leading-[18px]">{subtitle}</div> : null}
      </div>
      <span data-press={closeId} className={cn('text-muted-foreground -mr-1.5 flex size-8 shrink-0 items-center justify-center rounded-lg', press.isHover && 'bg-tile')} style={pressStyle(press.isPressed)}>
        <Icon name="CloseIcon" size={16} />
      </span>
    </header>
  );
}

export function SheetFrame({ open, width, part, children }: { open: number; width: number; part: string; children: ReactNode }) {
  if (open <= 0) return null;
  return (
    <div className="absolute inset-0 z-30">
      <Backdrop open={open} />
      <section
        data-part={part}
        data-pane={part}
        className="bg-card absolute flex flex-col overflow-clip rounded-[16px] shadow-[0_24px_64px_-12px_rgb(23_21_30/0.35),0_0_0_1px_rgb(0_0_0/0.04)]"
        style={{ top: 8, right: 8, bottom: 8, width, transform: `translateX(${((1 - clamp01(open)) * (width + 48)).toFixed(2)}px)` }}
      >
        {children}
      </section>
    </div>
  );
}

const JUMP_FADE = 8;

function CallLayer({ seconds, blur, opacity = 1 }: { seconds: number; blur: boolean; opacity?: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clip = ((seconds % MARIA_CLIP.seconds) + MARIA_CLIP.seconds) % MARIA_CLIP.seconds;
  const fit: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '88% 40%', opacity };
  return (
    <Sequence from={frame - Math.round(clip * fps)} layout="none">
      <OffthreadVideo src={staticFile('jornada/maria-call.mp4')} muted style={blur ? { ...fit, transform: 'scale(1.1)', filter: 'blur(40px)', opacity: 0.5 * opacity } : fit} />
    </Sequence>
  );
}

// When the clip jumps (speech ↔ listening), the old stretch keeps playing on top and dissolves over 8 f.
export function FilmCall({ seconds, blur = false }: { seconds: number; blur?: boolean }) {
  const film = useFilmFrame();
  const live = Math.abs(mariaClip(film) - seconds) < 1e-6;
  let jump: { at: number; from: number } | null = null;
  if (live) {
    for (let back = 0; back < JUMP_FADE; back += 1) {
      const at = film - back;
      const prev = mariaClip(at - 1);
      if (Math.abs(mariaClip(at) - prev) > 0.2) {
        jump = { at, from: prev };
        break;
      }
    }
  }
  const fade = jump ? 1 - (film - jump.at + 1) / (JUMP_FADE + 1) : 0;
  return (
    <>
      <CallLayer seconds={seconds} blur={blur} />
      {jump && fade > 0 ? <CallLayer seconds={jump.from + (film - jump.at + 1) / 30} blur={blur} opacity={fade} /> : null}
    </>
  );
}

export function Grip({ name, part }: { name: string; part: string }) {
  return (
    <div data-part={part} className="text-muted-foreground flex h-6 w-full shrink-0 items-center gap-1 rounded-md px-1.5 text-[11.5px] leading-none font-medium">
      <Icon name="GripVerticalIcon" size={13} />
      {name}
    </div>
  );
}

export const DOC_FONT = "Georgia, 'IBM Plex Serif', serif";

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}
