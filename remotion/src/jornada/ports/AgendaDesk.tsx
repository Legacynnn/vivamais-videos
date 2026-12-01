import type { CSSProperties, ReactNode } from 'react';
import * as site from '../../gen/site.cjs';
import { FONT } from '../kit/brand';
import { clamp01 } from '../kit/motion';
import { AGENDA } from '../kit/story';
import { APP, DESK_MAIN, DeskChrome } from './DeskChrome';

const { icons } = site as { icons: Record<string, (props: Record<string, unknown>) => ReactNode> };
const { BanIcon, CalendarPlusIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, PencilIcon } = icons;

export const SOFT = '#f5f0fe';
export const TILE = '#f6f5f9';
export const MUTED = '#726f80';
export const BORDER = '#e6e4ec';
export const BORDER_STRONG = '#d2cfdb';
export const RED = '#ef4444';
export const RING = 'inset 0 0 0 1px #e6e4ec, 0 1px 2px rgb(23 21 30 / 0.06)';

export const GRID = { padX: 24, padY: 16, toolbar: 36, gap: 16, header: 57, hour: 64, scroll: 500, gutter: 60, legend: 16, slot: 30 };

export const GRID_LEFT = DESK_MAIN.x + GRID.padX + GRID.gutter;
export const COL_W = (DESK_MAIN.w - GRID.padX * 2 - GRID.gutter) / 7;
export const BODY_TOP = DESK_MAIN.y + GRID.padY + GRID.toolbar + GRID.gap + GRID.header;
export const BODY_H = DESK_MAIN.h - GRID.padY - 20 - GRID.toolbar - GRID.gap * 2 - GRID.legend - GRID.header;

export const colX = (index: number) => GRID_LEFT + index * COL_W;
export const slotY = (minute: number) => BODY_TOP + (minute / 60) * GRID.hour - GRID.scroll;
export const minuteAtY = (y: number) => Math.floor(((y - BODY_TOP + GRID.scroll) / GRID.hour) * 60);

const at = (hour: number, minute = 0) => hour * 60 + minute;
export const clockText = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
export const durationLabel = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${String(rest)} min`;
  return rest === 0 ? `${String(hours)}h` : `${String(hours)}h${String(rest).padStart(2, '0')}`;
};

const NOW = at(8, 10);
const TODAY = AGENDA.today;
const WORKING = [{ start: at(8), end: at(12) }, { start: at(13, 30), end: at(18) }];
export const THURSDAY_BUSY = [
  { start: at(9), end: at(9, 30) },
  { start: at(10, 30), end: at(11) },
  { start: at(14), end: at(14, 30) },
  { start: at(15, 30), end: at(16) },
];
export const TODAY_BOUNDS = { start: Math.ceil(NOW / 30) * 30, end: 24 * 60 };

export function selectionRange(anchor: number, pointer: number, busy = THURSDAY_BUSY, bounds = TODAY_BOUNDS, step = 30) {
  const from = Math.min(anchor, pointer);
  const to = Math.max(anchor, pointer) + step;
  let start = Math.max(from, bounds.start);
  let end = Math.min(to, bounds.end);
  for (const range of busy) {
    if (range.end <= anchor) start = Math.max(start, range.end);
    if (range.start >= anchor + step) end = Math.min(end, range.start);
  }
  start = Math.ceil(start / step) * step;
  end = Math.floor(end / step) * step;
  return end > start ? { start, end } : { start: anchor, end: anchor + step };
}

export const isFree = (minute: number) => minute >= TODAY_BOUNDS.start && !THURSDAY_BUSY.some((range) => range.start < minute + 30 && range.end > minute);

type Tone = 'scheduled' | 'past' | 'missed';
type Item =
  | { kind: 'consultation'; start: number; end: number; name: string; tone: Tone }
  | { kind: 'block'; start: number; end: number; reason: string };

const THURSDAY: Item[] = AGENDA.thursday.map((entry) => {
  const [startHour, startMinute] = entry.time.split(':').map(Number);
  const [endHour, endMinute] = entry.end.split(':').map(Number);
  return { kind: 'consultation', start: at(startHour, startMinute), end: at(endHour, endMinute), name: entry.name, tone: 'scheduled' };
});

const DAYS: { date: number; weekday: string; items: Item[] }[] = [
  {
    date: 10,
    weekday: 'Seg',
    items: [
      { kind: 'consultation', start: at(9), end: at(9, 30), name: 'João Pereira', tone: 'past' },
      { kind: 'consultation', start: at(15, 30), end: at(16), name: 'Beatriz Rocha', tone: 'past' },
    ],
  },
  {
    date: 11,
    weekday: 'Ter',
    items: [
      { kind: 'consultation', start: at(8, 30), end: at(9), name: 'Pedro Alves', tone: 'past' },
      { kind: 'consultation', start: at(11), end: at(11, 30), name: 'Luiza Martins', tone: 'missed' },
      { kind: 'consultation', start: at(16), end: at(16, 30), name: 'Rafael Nunes', tone: 'past' },
    ],
  },
  { date: 12, weekday: 'Qua', items: [{ kind: 'consultation', start: at(10), end: at(10, 30), name: 'Camila Duarte', tone: 'past' }] },
  { date: 13, weekday: 'Qui', items: THURSDAY },
  {
    date: 14,
    weekday: 'Sex',
    items: [
      { kind: 'consultation', start: at(9, 30), end: at(10), name: 'Fernanda Lopes', tone: 'scheduled' },
      { kind: 'consultation', start: at(14), end: at(14, 30), name: 'Gustavo Ramos', tone: 'scheduled' },
    ],
  },
  { date: 15, weekday: 'Sáb', items: [] },
  { date: 16, weekday: 'Dom', items: [] },
];

export const MARIA = { start: at(14, 30), end: at(15), name: 'Maria Lima' };

const countOf = (items: Item[]) => items.filter((item) => item.kind === 'consultation').length;
const WEEK_COUNT = DAYS.reduce((sum, day) => sum + countOf(day.items), 0);

export type AgendaState = {
  hover: number | null;
  selection: { start: number; end: number; dragging: boolean; fade: number } | null;
  popover: number;
  card: number;
  consultaDown: boolean;
  cardHover: boolean;
  now?: number;
  scroll?: number;
};

export const AGENDA_IDLE: AgendaState = { hover: null, selection: null, popover: 0, card: 0, consultaDown: false, cardHover: false };

const OFF_HOURS = 'repeating-linear-gradient(135deg, #f6f5f9 0 5px, transparent 5px 10px)';
const BLOCK_STRIPES = 'repeating-linear-gradient(135deg, #f6f5f9 0 6px, #ffffff 6px 12px)';
const CAPTION: CSSProperties = { fontSize: 13, lineHeight: '16px' };
const row: CSSProperties = { display: 'flex', alignItems: 'center' };
const toPx = (minute: number) => (minute / 60) * GRID.hour;

const SECONDARY: CSSProperties = { ...row, gap: 8, height: 36, boxSizing: 'border-box', padding: '0 16px', borderRadius: 999, background: '#ffffff', boxShadow: RING, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink, whiteSpace: 'nowrap' };
const PRIMARY: CSSProperties = { ...row, gap: 8, height: 36, boxSizing: 'border-box', padding: '0 16px', borderRadius: 999, background: APP.primary, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: '#ffffff', whiteSpace: 'nowrap' };

function HeaderActions() {
  return (
    <div style={{ ...row, gap: 8 }}>
      <span data-press="bloquear" style={SECONDARY}>
        <BanIcon size={16} />
        Bloquear horário
      </span>
      <span data-press="nova-consulta" style={PRIMARY}>
        <CalendarPlusIcon size={16} />
        Nova consulta
      </span>
    </div>
  );
}

function Toolbar() {
  return (
    <div style={{ ...row, justifyContent: 'space-between', gap: 12, height: GRID.toolbar, padding: '0 4px', flexShrink: 0 }}>
      <div style={{ ...row, gap: 8 }}>
        <span style={SECONDARY}>Hoje</span>
        <span style={row}>
          <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 999, color: APP.ink }}>
            <ChevronLeftIcon size={18} />
          </span>
          <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 999, color: APP.ink }}>
            <ChevronRightIcon size={18} />
          </span>
        </span>
        <span style={{ fontFamily: FONT.display, fontSize: 18, lineHeight: '24px', fontWeight: 600, color: APP.ink }}>10 – 16 de ago. 2026</span>
      </div>
      <div style={{ ...row, gap: 8 }}>
        <span data-agenda="hours" style={{ ...row, gap: 8, height: 36, padding: '0 4px 0 12px', borderRadius: 999, background: TILE, fontSize: 14, lineHeight: '20px', color: APP.ink }}>
          <ClockIcon size={16} style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: 500 }}>Seg–Sex · 08:00–12:00, 13:30–18:00</span>
          <span style={{ color: MUTED, fontVariantNumeric: 'tabular-nums' }}>42 h 30 min/sem</span>
          <span style={{ display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: 999, background: '#ffffff' }}>
            <PencilIcon size={13} />
          </span>
        </span>
        <span style={{ ...row, gap: 2, height: 36, boxSizing: 'border-box', padding: 2, borderRadius: 999, background: 'rgb(23 21 30 / 0.06)' }}>
          {['Mês', 'Semana', 'Dia'].map((label) => (
            <span key={label} style={{ ...row, height: 32, padding: '0 14px', borderRadius: 999, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: label === 'Semana' ? APP.ink : MUTED, background: label === 'Semana' ? '#ffffff' : 'transparent', boxShadow: label === 'Semana' ? RING : 'none' }}>
              {label}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}

function DayHead({ day, index, count }: { day: (typeof DAYS)[number]; index: number; count: number }) {
  const today = index === TODAY;
  return (
    <div style={{ padding: '8px 6px', borderLeft: index > 0 ? `1px solid ${BORDER}` : 'none', boxSizing: 'border-box' }}>
      <span style={{ ...row, gap: 6, alignSelf: 'flex-start', width: 'fit-content', whiteSpace: 'nowrap', padding: '4px 8px 4px 4px', borderRadius: 999, background: today ? SOFT : 'transparent' }}>
        <span style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: 999, background: today ? APP.primary : 'transparent', color: today ? '#ffffff' : APP.ink, fontSize: 14, lineHeight: '20px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{day.date}</span>
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.25 }}>
          <span style={{ ...CAPTION, fontWeight: 600, color: today ? APP.primary : APP.ink }}>{day.weekday}</span>
          <span style={{ ...CAPTION, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>{count === 0 ? 'Livre' : `${String(count)} ${count === 1 ? 'consulta' : 'consultas'}`}</span>
        </span>
      </span>
    </div>
  );
}

function ItemCard({ item, ledger, hover }: { item: Item; ledger?: boolean; hover?: boolean }) {
  const height = toPx(item.end - item.start) - 2;
  const compact = height < 44;
  const base: CSSProperties = { position: 'absolute', inset: 0, ...row, alignItems: 'stretch', gap: 6, overflow: 'hidden', borderRadius: 8, padding: '4px 6px 4px 4px', boxSizing: 'border-box', textAlign: 'left' };
  if (item.kind === 'block') {
    return (
      <span style={{ ...base, alignItems: 'flex-start', padding: '4px 6px', background: BLOCK_STRIPES, boxShadow: `inset 0 0 0 1px ${BORDER}` }}>
        <BanIcon size={12} style={{ marginTop: 2, flexShrink: 0, color: MUTED }} />
        <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span style={{ ...CAPTION, color: APP.ink, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.reason}</span>
          {compact ? null : (
            <span style={{ ...CAPTION, color: MUTED, fontVariantNumeric: 'tabular-nums' }}>
              {clockText(item.start)}–{clockText(item.end)}
            </span>
          )}
        </span>
      </span>
    );
  }
  const past = item.tone === 'past';
  const missed = item.tone === 'missed';
  return (
    <span data-ledger={ledger ? 'B.from' : undefined} style={{ ...base, background: missed ? '#fef3c7' : past ? TILE : SOFT, color: APP.ink, boxShadow: missed ? 'inset 0 0 0 1px rgb(245 158 11 / 0.2)' : past ? `inset 0 0 0 1px ${BORDER}` : hover ? 'inset 0 0 0 1px rgb(126 59 237 / 0.45), 0 4px 12px #17151e14, 0 1px 3px #17151e0d' : 'inset 0 0 0 1px rgb(126 59 237 / 0.15)' }}>
      <span style={{ width: 3, flexShrink: 0, borderRadius: 999, background: missed ? '#f59e0b' : past ? '#a29fb0' : APP.primary }} />
      <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {compact ? (
          <span style={{ ...CAPTION, ...row, alignItems: 'baseline', gap: 6, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden' }}>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{clockText(item.start)}</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
          </span>
        ) : (
          <>
            <span style={{ ...CAPTION, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{clockText(item.start)}</span>
            <span style={{ ...CAPTION, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
          </>
        )}
      </span>
    </span>
  );
}

function Hours({ now }: { now: number }) {
  return (
    <div style={{ position: 'relative', borderRight: `1px solid ${BORDER}`, height: 24 * GRID.hour }}>
      {Array.from({ length: 24 }, (_, hour) => (
        <span
          key={hour}
          style={{ position: 'absolute', right: 10, top: hour * GRID.hour, transform: hour === 0 ? 'translateY(4px)' : 'translateY(-50%)', ...CAPTION, color: MUTED, fontVariantNumeric: 'tabular-nums', opacity: Math.abs(hour * 60 - now) < 15 ? 0 : 1 }}
        >
          {clockText(hour * 60)}
        </span>
      ))}
      <span style={{ position: 'absolute', right: 4, top: toPx(now), transform: 'translateY(-50%)', zIndex: 10, borderRadius: 999, background: RED, color: '#ffffff', padding: '2px 6px', fontSize: 11, lineHeight: 1, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{clockText(now)}</span>
    </div>
  );
}

function Column({ day, index, state }: { day: (typeof DAYS)[number]; index: number; state: AgendaState }) {
  const now = state.now ?? NOW;
  const today = index === TODAY;
  const workday = index < 5;
  const items = today && state.card > 0 ? [...day.items, { kind: 'consultation' as const, start: MARIA.start, end: MARIA.end, name: MARIA.name, tone: 'scheduled' as Tone }] : day.items;
  const selection = today ? state.selection : null;
  const popover = today && selection && !selection.dragging ? state.popover * selection.fade : 0;
  const popoverText = selection ? `Qui ${String(day.date)} · ${clockText(selection.start)}–${clockText(selection.end)} · ${durationLabel(selection.end - selection.start)}` : '';
  return (
    <div style={{ position: 'relative', height: 24 * GRID.hour, borderLeft: index > 0 ? `1px solid ${BORDER}` : 'none', boxSizing: 'border-box', backgroundImage: OFF_HOURS }}>
      {workday ? WORKING.map((range) => <span key={range.start} style={{ position: 'absolute', left: 0, right: 0, top: toPx(range.start), height: toPx(range.end - range.start), background: '#ffffff' }} />) : null}
      {Array.from({ length: 24 }, (_, hour) => (
        <span key={hour} style={{ position: 'absolute', left: 0, right: 0, top: hour * GRID.hour, height: GRID.hour, background: hour % 2 === 1 ? 'rgb(246 245 249 / 0.45)' : 'transparent' }}>
          {hour === 0 ? null : <span style={{ position: 'absolute', left: 0, right: 0, top: 0, borderTop: `1px solid ${BORDER}` }} />}
          <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', borderTop: '1px dashed rgb(230 228 236 / 0.6)' }} />
        </span>
      ))}
      {today ? <span style={{ position: 'absolute', inset: 0, background: 'rgb(126 59 237 / 0.035)' }} /> : null}
      {today ? <span style={{ position: 'absolute', left: 0, right: 0, top: 0, height: toPx(Math.ceil(now / 30) * 30), background: 'rgb(255 255 255 / 0.55)' }} /> : null}

      {today && state.hover !== null && !selection ? (
        <span data-agenda="ghost" style={{ position: 'absolute', left: 4, right: 4, top: toPx(state.hover) + 1, height: (30 / 60) * GRID.hour - 2, zIndex: 5, boxSizing: 'border-box', padding: '4px 8px', borderRadius: 8, border: '1px dashed rgb(126 59 237 / 0.45)', background: 'rgb(245 240 254 / 0.5)', color: APP.primary, ...CAPTION, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
          + {clockText(state.hover)}
        </span>
      ) : null}

      {items.map((item) => {
        const isMaria = today && item.kind === 'consultation' && item.name === MARIA.name;
        const born = isMaria ? clamp01(state.card) : 1;
        return (
          <span key={`${String(item.start)}-${item.kind}`} style={{ position: 'absolute', zIndex: 10, top: toPx(item.start) + 1 + (1 - born) * 6, height: Math.max(22, toPx(item.end - item.start) - 2), left: 3, right: 3, opacity: born }}>
            <ItemCard item={today && item.kind === 'consultation' && (item.end <= now || (isMaria && now > item.start)) ? { ...item, tone: 'past' } : item} ledger={isMaria} hover={isMaria && state.cardHover} />
          </span>
        );
      })}

      <span style={{ position: 'absolute', left: 0, right: 0, top: toPx(now), zIndex: 15, ...row, transform: 'translateY(-50%)' }}>
        {today ? (
          <>
            <span style={{ marginLeft: -4, width: 8, height: 8, borderRadius: 999, background: RED }} />
            <span style={{ flexGrow: 1, height: 2, background: RED }} />
          </>
        ) : (
          <span style={{ flexGrow: 1, height: 1, background: 'rgb(239 68 68 / 0.25)' }} />
        )}
      </span>

      {selection ? (
        <span data-agenda="selection" style={{ position: 'absolute', left: 4, right: 4, top: toPx(selection.start) + 1, height: toPx(selection.end) - toPx(selection.start) - 2, zIndex: 20, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', padding: '4px 8px', borderRadius: 8, background: 'rgb(126 59 237 / 0.12)', boxShadow: `inset 0 0 0 2px ${APP.primary}`, color: APP.primary, opacity: selection.fade, ...CAPTION, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
          <span>
            {clockText(selection.start)}–{clockText(selection.end)}
          </span>
          {selection.end - selection.start > 30 ? <span style={{ opacity: 0.8, fontWeight: 400 }}>{durationLabel(selection.end - selection.start)}</span> : null}
        </span>
      ) : null}

      {popover > 0 ? (
        <section
          data-agenda="popover"
          style={{ position: 'absolute', left: 4, top: toPx(selection?.end ?? 0) + 6 + (1 - clamp01(popover)) * -4, zIndex: 30, width: 'max-content', minWidth: 180, display: 'flex', flexDirection: 'column', gap: 8, padding: 8, boxSizing: 'border-box', borderRadius: 20, background: '#ffffff', boxShadow: '0 8px 24px #17151e1a, 0 2px 6px #17151e0d', opacity: clamp01(popover * 1.4) }}
        >
          <span style={{ ...CAPTION, color: MUTED, padding: '0 4px', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{popoverText}</span>
          <div style={{ ...row, gap: 6 }}>
            <span data-press="pop-consulta" style={{ ...row, gap: 6, height: 32, boxSizing: 'border-box', padding: '0 12px', borderRadius: 999, background: APP.primary, color: '#ffffff', fontSize: 13, lineHeight: '16px', fontWeight: 500, transform: state.consultaDown ? 'scale(0.97)' : 'none' }}>
              <CalendarPlusIcon size={14} />
              Consulta
            </span>
            <span data-press="pop-bloquear" style={{ ...row, gap: 6, height: 32, boxSizing: 'border-box', padding: '0 12px', borderRadius: 999, background: '#ffffff', boxShadow: RING, color: APP.ink, fontSize: 13, lineHeight: '16px', fontWeight: 500 }}>
              <BanIcon size={14} />
              Bloquear
            </span>
          </div>
        </section>
      ) : null}
    </div>
  );
}

const LEGEND = [
  { label: 'Agendada', style: { background: SOFT, boxShadow: 'inset 0 0 0 1px rgb(126 59 237 / 0.3)' } },
  { label: 'Em andamento', style: { background: APP.primary } },
  { label: 'Falta', style: { background: '#fef3c7', boxShadow: 'inset 0 0 0 1px rgb(245 158 11 / 0.3)' } },
  { label: 'Bloqueado', style: { backgroundImage: BLOCK_STRIPES, boxShadow: `inset 0 0 0 1px ${BORDER}` } },
  { label: 'Fora do seu horário', style: { backgroundImage: OFF_HOURS, boxShadow: `inset 0 0 0 1px ${BORDER}` } },
] as const;

export function AgendaDesk({ state = AGENDA_IDLE }: { state?: AgendaState }) {
  const columns: CSSProperties = { display: 'grid', gridTemplateColumns: `${String(GRID.gutter)}px repeat(7, minmax(0, 1fr))` };
  const total = WEEK_COUNT + (state.card > 0.5 ? 1 : 0);
  return (
    <DeskChrome active="agenda" title="Agenda" meta={`${String(total)} consultas nesta semana`} actions={<HeaderActions />}>
      <div style={{ position: 'absolute', inset: 0, padding: `${String(GRID.padY)}px ${String(GRID.padX)}px 20px`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: GRID.gap }}>
        <Toolbar />
        <div data-agenda="grid" data-pane="grid" style={{ position: 'relative', flexShrink: 0, height: GRID.header + BODY_H, borderRadius: 20, overflow: 'hidden', background: '#ffffff' }}>
          <div style={{ ...columns, height: GRID.header, boxSizing: 'border-box', borderBottom: `1px solid ${BORDER}`, background: 'rgb(255 255 255 / 0.95)', position: 'relative', zIndex: 20 }}>
            <span style={{ borderRight: `1px solid ${BORDER}` }} />
            {DAYS.map((day, index) => {
              const extra = index === TODAY && state.card > 0.5 ? 1 : 0;
              return <DayHead key={day.date} day={day} index={index} count={countOf(day.items) + extra} />;
            })}
          </div>
          <div style={{ position: 'relative', height: BODY_H, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: -(state.scroll ?? GRID.scroll), ...columns }}>
              <Hours now={state.now ?? NOW} />
              {DAYS.map((day, index) => (
                <Column key={day.date} day={day} index={index} state={state} />
              ))}
            </div>
          </div>
        </div>
        <div style={{ ...row, justifyContent: 'space-between', gap: 20, padding: '0 4px', height: GRID.legend, flexShrink: 0 }}>
          <ul style={{ ...row, gap: 16, margin: 0, padding: 0, listStyle: 'none' }}>
            {LEGEND.map((entry) => (
              <li key={entry.label} style={{ ...row, gap: 6, ...CAPTION, color: MUTED }}>
                <span style={{ width: 12, height: 12, borderRadius: 6, ...entry.style }} />
                {entry.label}
              </li>
            ))}
          </ul>
          <p data-agenda="hint" style={{ margin: 0, ...CAPTION, color: MUTED }}>
            Arraste num horário livre para escolher um intervalo.
          </p>
        </div>
      </div>
    </DeskChrome>
  );
}
