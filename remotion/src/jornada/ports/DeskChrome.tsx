import type { CSSProperties, ReactNode } from 'react';
import * as site from '../../gen/site.cjs';
import { FONT } from '../kit/brand';
import { DOCTOR } from '../kit/story';
import { PatientPhoto } from '../kit/photo';
import { PAGE, SWAP_IN_OUT, swapRamp, useSwap, type SwapState } from '../kit/swap';

const { icons, LOGO } = site;
const { ActivityIcon, BellIcon, CalendarIcon, ChevronRightIcon, GiftIcon, HomeIcon, LayersIcon, SidebarIcon, SparklesIcon, UserIcon, UsersIcon, VideoIcon, WalletIcon } = icons;

export const APP = {
  surface: '#f3f4fa',
  card: '#ffffff',
  tile: '#f6f5f9',
  ink: '#17151e',
  body: '#55525f',
  subtle: '#a29fb0',
  muted: '#726f80',
  border: '#e6e4ec',
  primary: '#7e3bed',
  ring: '#d2cfdb',
};

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.charAt(0) ?? ''}${parts.length > 1 ? (parts.at(-1)?.charAt(0) ?? '') : ''}`.toUpperCase();
};

export const DESK = { w: 1280, h: 800 };

export const DESK_MAIN = { x: 92, y: 60, w: 1180, h: 732 };
export const DESK_MAIN_BARE = { x: 92, y: 12, w: 1180, h: 780 };
export const DESK_PAD = { x: 24, y: 16 };

export type DeskSection = 'home' | 'agenda' | 'consultas' | 'oncall' | 'ai' | 'clientes' | 'financeiro' | 'beneficios' | 'library' | 'profile';

type Item = { section: DeskSection; label: string; Icon: (props: Record<string, unknown>) => ReactNode };

const GROUPS: readonly { title: string; items: readonly Item[] }[] = [
  {
    title: 'Atendimento',
    items: [
      { section: 'home', label: 'Início', Icon: HomeIcon },
      { section: 'agenda', label: 'Agenda', Icon: CalendarIcon },
      { section: 'consultas', label: 'Consultas', Icon: VideoIcon },
      { section: 'oncall', label: 'Plantão', Icon: ActivityIcon },
      { section: 'ai', label: 'Super IA', Icon: SparklesIcon },
    ],
  },
  {
    title: 'Consultório',
    items: [
      { section: 'clientes', label: 'Pacientes', Icon: UsersIcon },
      { section: 'financeiro', label: 'Financeiro', Icon: WalletIcon },
      { section: 'beneficios', label: 'Benefícios', Icon: GiftIcon },
      { section: 'library', label: 'Modelos', Icon: LayersIcon },
      { section: 'profile', label: 'Meu perfil', Icon: UserIcon },
    ],
  },
];

const row: CSSProperties = { display: 'flex', alignItems: 'center' };

function Symbol() {
  return (
    <svg viewBox="0 0 90 90" width={36} height={36} aria-hidden>
      <path d={LOGO.outer} fill={APP.primary} />
      <path d={LOGO.inner} fill={APP.surface} />
      <path d={LOGO.heart} fill={APP.primary} />
      <path d={LOGO.sparkle} fill={APP.primary} />
    </svg>
  );
}

const RAIL_X = 16;
const RAIL_W = 64;
const ITEM = 44;
const ITEM_GAP = 2;

const railY = (section: string) => {
  const first = GROUPS[0].items.findIndex((item) => item.section === section);
  if (first >= 0) return 90 + first * (ITEM + ITEM_GAP);
  const second = GROUPS[1].items.findIndex((item) => item.section === section);
  return 351 + Math.max(0, second) * (ITEM + ITEM_GAP);
};

function RailItem({ section, Icon, lit }: { section: DeskSection; Icon: Item['Icon']; lit: number }) {
  const on = lit > 0.5;
  return (
    <span data-rail={section} data-press={`rail-${section}`} style={{ position: 'relative', display: 'grid', placeItems: 'center', width: ITEM, height: ITEM, flexShrink: 0, borderRadius: 999, color: on ? '#ffffff' : APP.body }}>
      <Icon size={20} strokeWidth={on ? 1.75 : 1.5} />
    </span>
  );
}

function Rail({ active, circleY }: { active: DeskSection; circleY?: number }) {
  const y = circleY ?? railY(active);
  const lit = (section: string) => (Math.abs(railY(section) - y) < ITEM / 2 ? 1 : 0);
  return (
    <aside aria-label="Menu do médico" style={{ position: 'absolute', left: RAIL_X, top: 24, width: RAIL_W, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <span data-rail="circle" style={{ position: 'absolute', left: (RAIL_W - ITEM) / 2, top: y - ITEM / 2, width: ITEM, height: ITEM, borderRadius: 999, background: APP.ink }} />
      <div style={{ ...row, height: 40, justifyContent: 'center' }}>
        <Symbol />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: ITEM_GAP, marginTop: 28 }}>
        {GROUPS[0].items.map((item) => (
          <RailItem key={item.section} section={item.section} Icon={item.Icon} lit={lit(item.section)} />
        ))}
      </div>
      <span style={{ width: ITEM, height: 1, marginTop: 20, marginBottom: 12, background: APP.border }} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: ITEM_GAP }}>
        {GROUPS[1].items.map((item) => (
          <RailItem key={item.section} section={item.section} Icon={item.Icon} lit={lit(item.section)} />
        ))}
      </div>
      <span style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, marginTop: 38, color: APP.body }}>
        <SidebarIcon size={18} />
      </span>
    </aside>
  );
}

function TopBar({ title, meta, crumbs, actions }: { title?: ReactNode; meta?: ReactNode; crumbs?: readonly string[]; actions?: ReactNode }) {
  return (
    <div style={{ position: 'absolute', left: DESK_MAIN.x, right: 8, top: 12, height: 40, ...row, gap: 12, paddingRight: 4 }}>
      <div style={{ ...row, flexGrow: 1, minWidth: 0, paddingLeft: 24, gap: 6, fontSize: 14, lineHeight: '20px', whiteSpace: 'nowrap' }}>
        {(crumbs ?? []).map((crumb) => (
          <span key={crumb} style={{ ...row, gap: 6, color: APP.muted }}>
            {crumb}
            <ChevronRightIcon size={14} style={{ color: APP.subtle }} />
          </span>
        ))}
        {title ? <h1 style={{ margin: 0, fontFamily: FONT.display, fontSize: 17, lineHeight: '24px', fontWeight: 600, letterSpacing: '-0.01em', color: APP.ink }}>{title}</h1> : null}
        {meta ? (
          <>
            <span style={{ width: 3, height: 3, borderRadius: 2, background: APP.subtle }} />
            <span data-desk="meta" style={{ color: APP.muted }}>
              {meta}
            </span>
          </>
        ) : null}
        <span style={{ flexGrow: 1 }} />
        {actions}
      </div>
      <span data-press="bell" style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 999, background: APP.card, color: APP.ink }}>
        <BellIcon size={18} />
      </span>
      <span style={{ display: 'flex', width: 40, height: 40, padding: 2, boxSizing: 'border-box', borderRadius: 999, background: APP.ring }}>
        <span style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%', borderRadius: 999, border: '2px solid #ffffff', boxSizing: 'border-box', background: APP.primary, color: '#ffffff', fontSize: 12, lineHeight: 1, fontWeight: 700 }}>
          {initials(DOCTOR.name)}
        </span>
      </span>
    </div>
  );
}

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const mixColor = (from: string, to: string, p: number) => {
  const read = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  const a = read(from);
  const b = read(to);
  return `rgb(${a.map((value, i) => Math.round(lerp(value, b[i], p))).join(' ')})`;
};

const CARD_FILL = '#f5f0fe';

type Grow = { x: number; y: number; w: number; h: number; r: number; fill: string; edge: number; label: number; photo: { x: number; y: number; size: number }; name: { x: number; y: number; size: number }; who: string };

// Old page leaves before the new one arrives: no frame ever shows two pages at once.
function swapStyles(swap: SwapState | null, active: DeskSection, main: { x: number; y: number; w: number; h: number }) {
  if (!swap || swap.kind === 'film') return null;
  const { t, T, role, kind } = swap;
  const circleFrom = railY(swap.from ?? active);
  const circleY = lerp(circleFrom, railY(swap.to ?? active), swapRamp(t, 0, PAGE.rail, SWAP_IN_OUT));
  if (kind === 'page') {
    if (role === 'exiting') {
      const out = swapRamp(t, 0, PAGE.out, SWAP_IN_OUT);
      return { circleY, top: 1 - out, content: { opacity: 1 - out, transform: `translateY(${(-PAGE.rise * 0.5 * out).toFixed(2)}px)` } as CSSProperties, shell: true, grow: null as Grow | null };
    }
    const enter = swapRamp(t, PAGE.out, PAGE.in);
    return { circleY, top: enter, content: { opacity: enter, transform: `translateY(${(PAGE.rise * (1 - enter)).toFixed(2)}px)` } as CSSProperties, shell: false, grow: null as Grow | null };
  }
  const p = swapRamp(t, 0, T * 0.55, SWAP_IN_OUT);
  const from = swap.rect ?? { x: main.x + main.w / 2 - 80, y: main.y + main.h / 2 - 20, w: 160, h: 40 };
  const box = { x: lerp(from.x, main.x, p) - main.x, y: lerp(from.y, main.y, p) - main.y, w: lerp(from.w, main.w, p), h: lerp(from.h, main.h, p), r: lerp(8, 20, p) };
  const grow: Grow = {
    ...box,
    fill: mixColor(CARD_FILL, '#ffffff', swapRamp(t, T * 0.1, T * 0.4)),
    edge: 1 - swapRamp(t, 0, T * 0.4),
    label: swap.card ? 1 - swapRamp(t, 0, T * 0.25, SWAP_IN_OUT) : 0,
    photo: { x: box.x + 10, y: box.y + (from.h - 18) / 2, size: 18 },
    name: { x: box.x + 34, y: box.y + from.h / 2 - 8, size: 12 },
    who: swap.card?.name ?? '',
  };
  if (role === 'exiting') {
    return { circleY, top: 1 - swapRamp(t, 0, T * 0.25), content: {} as CSSProperties, shell: true, grow };
  }
  const clip = `inset(${box.y.toFixed(2)}px ${(main.w - box.x - box.w).toFixed(2)}px ${(main.h - box.y - box.h).toFixed(2)}px ${box.x.toFixed(2)}px round ${box.r.toFixed(2)}px)`;
  return { circleY, top: swapRamp(t, T * 0.45, T * 0.3), content: { opacity: swapRamp(t, T * 0.42, T * 0.3), clipPath: clip } as CSSProperties, shell: false, grow: null as Grow | null };
}

function GrowCard({ grow }: { grow: Grow }) {
  return (
    <>
      <div style={{ position: 'absolute', left: grow.x, top: grow.y, width: grow.w, height: grow.h, borderRadius: grow.r, overflow: 'hidden', background: grow.fill, boxShadow: `0 0 0 1px rgb(126 59 237 / ${(0.3 * grow.edge).toFixed(3)}), 0 18px 40px -16px rgb(23 21 30 / ${(0.28 * grow.edge).toFixed(3)})` }}>
        <span style={{ position: 'absolute', left: 4, top: 6, bottom: 6, width: 4, borderRadius: 999, background: APP.primary, opacity: grow.edge }} />
      </div>
      {grow.label > 0.01 ? (
        <>
          <span style={{ position: 'absolute', left: grow.photo.x, top: grow.photo.y, opacity: grow.label }}>
            <PatientPhoto name={grow.who} size={grow.photo.size} />
          </span>
          <span style={{ position: 'absolute', left: grow.name.x, top: grow.name.y, opacity: grow.label, fontFamily: FONT.display, fontWeight: 600, fontSize: grow.name.size, lineHeight: 1.25, letterSpacing: '-0.01em', color: APP.ink, whiteSpace: 'nowrap' }}>{grow.who}</span>
        </>
      ) : null}
    </>
  );
}

export function DeskChrome({ active, title, meta, crumbs, actions, collapsed = false, children }: { active: DeskSection; title?: ReactNode; meta?: ReactNode; crumbs?: readonly string[]; actions?: ReactNode; collapsed?: boolean; children?: ReactNode }) {
  const main = collapsed ? DESK_MAIN_BARE : DESK_MAIN;
  const swap = swapStyles(useSwap(), active, main);
  const shell = swap ? swap.shell : true;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: DESK.w, height: DESK.h, overflow: 'hidden', isolation: 'isolate', background: shell ? APP.surface : 'transparent', color: APP.ink, fontFamily: FONT.body }}>
      {shell ? <Rail active={active} circleY={swap?.circleY} /> : null}
      {collapsed ? null : (
        <div style={{ opacity: swap ? swap.top : 1 }}>
          <TopBar title={title} meta={meta} crumbs={crumbs} actions={actions} />
        </div>
      )}
      <main data-desk="main" data-pane="main" style={{ position: 'absolute', left: main.x, top: main.y, width: main.w, height: main.h, overflow: 'hidden', borderRadius: collapsed ? 0 : 20, background: collapsed || !shell ? 'transparent' : APP.card }}>
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, isolation: 'isolate', ...(swap?.content ?? {}) }}>{children}</div>
        {swap?.grow ? (
          <div style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
            <GrowCard grow={swap.grow} />
          </div>
        ) : null}
      </main>
    </div>
  );
}
