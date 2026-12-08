import type { CSSProperties, ReactNode } from 'react';
import { Img } from 'remotion';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { BOOK_DAYS, BOOK_DOC, OTHER_DOCS, type BookDay } from '../story-antes';
import { ART, Avatar, Chip, INK, Icon, NIGHT, PUBLIC, Panel, PillButton, TILE, V900, VIOLET, WHITE, Well, pressT, tx } from './PatientBeforeKit';

export type Period = 'manha' | 'tarde' | 'noite';

export type BookingState = {
  push: number;
  rows: number;
  scroll: number;
  strip: number;
  day: number;
  period: Period;
  slot: string | null;
  dayTitle: string;
  when: string | null;
  pressed: string | null;
};

const HERO = 440;
const RANGE = HERO - (96 + SCREEN.top);

const clamp = (v: number) => Math.min(1, Math.max(0, v));

function SearchHeader({ pressed }: { pressed: string | null }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px' }}>
      <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="chevronLeft" size={24} color={T.foreground} stroke={2.2} />
      </div>
      <div style={{ flex: 1, height: 44, borderRadius: 12, background: TILE, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px' }}>
        <Icon name="search" size={18} color={INK[400]} />
        <span style={tx(15, 20, 400, INK[400])}>Nome do médico</span>
      </div>
      <div data-press="filters" style={{ position: 'relative', width: 44, height: 44, borderRadius: 22, background: INK[100], display: 'flex', alignItems: 'center', justifyContent: 'center', ...pressT(pressed === 'filters') }}>
        <Icon name="sliders" size={20} color={INK[900]} />
        <div style={{ position: 'absolute', top: 2, right: 2, minWidth: 18, height: 18, borderRadius: 9, background: VIOLET[500], display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', boxSizing: 'border-box' }}>
          <span style={tx(11, 14, 700, WHITE)}>1</span>
        </div>
      </div>
    </div>
  );
}

function PlantaoBanner() {
  return (
    <div style={{ margin: '0 20px', padding: 8, borderRadius: 20, background: TILE }}>
      <div style={{ display: 'flex', borderRadius: 12, background: WHITE, overflow: 'hidden' }}>
        <Img src={ART.channelVideo} style={{ width: 84, objectFit: 'cover', objectPosition: 'top', alignSelf: 'stretch' }} />
        <div style={{ flex: 1, padding: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: T.success }} />
            <span style={{ ...tx(16, 20, 500, T.foreground, F.brand), letterSpacing: -0.16 }}>Plantão 24h</span>
          </div>
          <p style={{ ...tx(13, 18, 400, T.mutedForeground), marginTop: 2 }}>Médico online em minutos, por vídeo ou chat.</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, marginTop: 8, padding: '0 12px', borderRadius: 999, background: V900 }}>
            <span style={tx(13, 18, 500, WHITE)}>Entrar na fila</span>
            <Icon name="arrowRight" size={14} color={WHITE} stroke={2.2} />
          </div>
        </div>
      </div>
    </div>
  );
}

type Row = { name: string; rating: string; reviews: number; price: string; next: string; photo: string | null };

function DoctorRow({ row, id, p, pressed }: { row: Row; id: string; p: number; pressed: string | null }) {
  return (
    <div data-doctor-row={id} style={{ margin: '0 16px 12px', padding: 8, borderRadius: 20, background: TILE, opacity: p, transform: `translateY(${((1 - p) * 14).toFixed(2)}px)` }}>
      <div data-press={id} style={{ ...pressT(pressed === id, 0.98) }}>
        <Well style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12 }}>
          <Avatar name={row.name} src={row.photo ? PUBLIC(row.photo) : null} size={52} radius={14} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ ...tx(16, 22, 700, T.foreground), whiteSpace: 'nowrap' }}>{row.name}</p>
            <p style={{ ...tx(13, 18, 400, T.mutedForeground), marginTop: 2 }}>Clínica geral</p>
            <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon name="star" size={12} color={INK[900]} fill={INK[900]} />
              <span style={tx(13, 18, 500, T.foregroundBody)}>{row.rating}</span>
              <span style={tx(13, 18, 400, T.mutedForeground)}>{`(${String(row.reviews)})`}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={tx(16, 22, 700, T.foreground)}>{row.price}</span>
            <span style={{ ...tx(12, 16, 400, T.mutedForeground), marginTop: 2 }}>por consulta</span>
          </div>
        </Well>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', padding: '8px 8px 2px' }}>
        <span style={{ flex: 1 }} />
        <PillButton label={row.next} variant="outline" size="compact" icon={<Icon name="calendar3" size={14} color={T.foreground} stroke={1.6} />} />
      </div>
    </div>
  );
}

export function SearchResults({ s }: { s: BookingState }) {
  const rows: Row[] = [{ ...BOOK_DOC }, ...OTHER_DOCS.map((d) => ({ ...d }))];
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, paddingTop: SCREEN.top, fontFamily: F.text }}>
      <SearchHeader pressed={s.pressed} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '4px 0 16px' }}>
        <PlantaoBanner />
        <div style={{ display: 'flex', gap: 8, padding: '0 16px' }}>
          <Chip label="Clínica geral" on removable />
        </div>
      </div>
      {rows.map((row, i) => (
        <DoctorRow key={row.name} row={row} id={i === 0 ? 'doctor-julia' : `doctor-${String(i)}`} p={clamp(s.rows * 3 - i)} pressed={s.pressed} />
      ))}
    </div>
  );
}

function ConsultPill({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div style={{ height: 40, display: 'flex', alignItems: 'center', gap: 6, padding: '0 11px 0 7px', borderRadius: 999, background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.22)', boxSizing: 'border-box' }}>
      <div style={{ width: 26, height: 26, borderRadius: 13, background: WHITE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
      <span style={{ ...tx(14, 18, 500, WHITE), whiteSpace: 'nowrap' }}>{label}</span>
      <Icon name="chevronDown" size={16} color={WHITE} stroke={2.2} />
    </div>
  );
}

function Circle({ children }: { children: ReactNode }) {
  return <div style={{ width: 44, height: 44, borderRadius: 22, background: 'rgba(34,8,74,0.32)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{children}</div>;
}

function PhotoHero({ scroll }: { scroll: number }) {
  const y = Math.max(0, scroll);
  const shift = Math.min(y, RANGE);
  const photoOpacity = 1 - clamp((y - RANGE * 0.35) / (RANGE * 0.5));
  const expanded = 1 - clamp(y / (RANGE * 0.5));
  const pinned = clamp((y - RANGE * 0.6) / (RANGE * 0.4));
  return (
    <div data-pane="hero" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: HERO, zIndex: 5, overflow: 'hidden', background: NIGHT, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, transform: `translateY(${String(-shift)}px)` }}>
      <div style={{ position: 'absolute', inset: 0, opacity: photoOpacity, transform: `translateY(${String((shift / RANGE) * RANGE * 0.5)}px) scale(${String(1 + 0.12 * (shift / RANGE))})` }}>
        <Img src={PUBLIC(BOOK_DOC.photo)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%' }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(34,8,74,0) 52%, rgba(34,8,74,0.55) 76%, #22084A 100%)' }} />
      <div style={{ position: 'absolute', left: 20, right: 20, bottom: 22, display: 'flex', flexDirection: 'column', gap: 12, opacity: expanded }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <p style={{ ...tx(30, 34, 700, WHITE, F.brand), letterSpacing: -0.6 }}>{BOOK_DOC.name}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={tx(13, 18, 400, VIOLET[200])}>{BOOK_DOC.credentials}</span>
            <span style={{ width: 3, height: 3, borderRadius: 2, background: VIOLET[300] }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon name="star" size={12} color={WHITE} fill={WHITE} />
              <span style={tx(13, 18, 500, WHITE)}>{BOOK_DOC.rating}</span>
              <span style={{ ...tx(13, 18, 400, VIOLET[200]), textDecoration: 'underline' }}>{`${String(BOOK_DOC.reviews)} avaliações`}</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <ConsultPill icon={<Img src={PUBLIC('icons/estetoscopio.png')} style={{ width: 18, height: 18, objectFit: 'contain' }} />} label={BOOK_DOC.specialty} />
          <ConsultPill icon={<Icon name="video" size={15} color={VIOLET[500]} stroke={2.2} />} label={BOOK_DOC.consult} />
        </div>
      </div>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, transform: `translateY(${String(shift)}px)` }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: SCREEN.top + 72, background: 'linear-gradient(180deg, rgba(34,8,74,0.7), rgba(34,8,74,0))' }} />
        <div style={{ position: 'relative', height: 44, margin: `${String(SCREEN.top + 8)}px 20px 0`, display: 'flex', alignItems: 'center' }}>
          <Circle>
            <Icon name="chevronLeft" size={22} color={WHITE} />
          </Circle>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', margin: '0 12px', opacity: pinned }}>
            <Avatar name={BOOK_DOC.name} src={PUBLIC(BOOK_DOC.photo)} size={36} />
            <span style={{ ...tx(15, 20, 700, WHITE), marginLeft: 8, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{BOOK_DOC.name}</span>
            <span style={{ ...tx(16, 20, 500, WHITE, F.brand), marginLeft: 8 }}>{BOOK_DOC.price}</span>
          </div>
          <Circle>
            <Icon name="heart" size={20} color={WHITE} />
          </Circle>
        </div>
      </div>
    </div>
  );
}

function Tabs() {
  return (
    <div style={{ margin: '4px 16px 0', display: 'flex', padding: 3, borderRadius: 999, background: INK[100] }}>
      {['Horários', 'Sobre', 'Avaliações'].map((label, i) => (
        <div key={label} style={{ flex: 1, height: 38, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === 0 ? WHITE : 'transparent' }}>
          <span style={tx(14, 20, 500, i === 0 ? T.foreground : T.foregroundSubtle)}>{label}</span>
        </div>
      ))}
    </div>
  );
}

const vagas = (n: number) => (n === 1 ? '1 vaga' : `${String(n)} vagas`);

function DayStrip({ day, strip, pressed }: { day: number; strip: number; pressed: string | null }) {
  return (
    <Panel
      pane="days"
      title="Escolha o dia"
      trailing={
        <div style={{ height: 32, display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', marginRight: -8, borderRadius: 999, background: WHITE, border: `1px solid ${T.border}`, boxSizing: 'border-box' }}>
          <Icon name="calendarDays" size={15} color={T.primaryStrong} />
          <span style={tx(13, 16, 500, T.primaryStrong)}>Calendário</span>
        </div>
      }
    >
      <div style={{ margin: '0 -8px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 8, padding: '0 8px', transform: `translateX(${(-strip).toFixed(2)}px)` }}>
          {BOOK_DAYS.map((d, i) => {
            const on = i === day;
            const count = d.manha.length + d.tarde.length;
            const muted = on ? VIOLET[100] : T.mutedForeground;
            const stock = on ? VIOLET[100] : count <= 1 ? T.warningStrong : muted;
            const id = `day-${String(i)}`;
            return (
              <div key={d.iso} data-press={id} style={{ width: 64, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '10px 0', borderRadius: 16, background: on ? VIOLET[500] : WHITE, ...pressT(pressed === id, 0.95) }}>
                <span style={tx(12, 16, 500, muted)}>{d.wd}</span>
                <span style={tx(22, 28, 700, on ? WHITE : INK[900], F.brand)}>{d.d}</span>
                <span style={tx(11, 14, 400, stock)}>{vagas(count)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}

const PERIODS: readonly { key: Period; label: string; of: string }[] = [
  { key: 'manha', label: 'Manhã', of: 'da manhã' },
  { key: 'tarde', label: 'Tarde', of: 'da tarde' },
  { key: 'noite', label: 'Noite', of: 'da noite' },
];

const slotsOf = (d: BookDay, p: Period): readonly string[] => (p === 'manha' ? d.manha : p === 'tarde' ? d.tarde : []);

function PeriodSlots({ s }: { s: BookingState }) {
  const d = BOOK_DAYS[s.day];
  const visible = slotsOf(d, s.period);
  const shown = visible.slice(0, 4);
  const of = PERIODS.find((p) => p.key === s.period)?.of ?? '';
  return (
    <Panel pane="slots" title={`Horários · ${s.dayTitle}`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 12, borderRadius: 12, background: WHITE }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {PERIODS.map((p) => {
            const count = slotsOf(d, p.key).length;
            const on = p.key === s.period;
            const id = `period-${p.key}`;
            return (
              <div key={p.key} data-press={id} style={{ flex: 1, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 999, background: on ? VIOLET[100] : INK[100], opacity: count === 0 ? 0.45 : 1, ...pressT(s.pressed === id, 0.96) }}>
                <span style={tx(14, 18, 500, on ? VIOLET[800] : INK[600])}>{p.label}</span>
                <span style={tx(12, 16, 400, on ? VIOLET[700] : INK[400])}>{count}</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {shown.map((slot) => {
            const on = s.slot === slot;
            const id = `slot-${slot}`;
            return (
              <div key={slot} data-press={id} style={{ flex: 1, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? VIOLET[500] : INK[100], ...pressT(s.pressed === id, 0.95) }}>
                <span style={{ ...tx(15, 20, on ? 700 : 500, on ? WHITE : INK[900]), fontVariantNumeric: 'tabular-nums' }}>{slot}</span>
              </div>
            );
          })}
          {Array.from({ length: 4 - shown.length }, (_, i) => (
            <div key={`f-${String(i)}`} style={{ flex: 1 }} />
          ))}
        </div>
        {visible.length > 4 ? (
          <div style={{ height: 36, paddingTop: 10, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, borderTop: `0.5px solid ${T.border}` }}>
            <span style={tx(14, 18, 500, T.primaryStrong)}>{`Ver todos os ${String(visible.length)} ${of}`}</span>
            <Icon name="chevronDown" size={16} color={T.primaryStrong} />
          </div>
        ) : null}
      </div>
    </Panel>
  );
}

function BookingBar({ s }: { s: BookingState }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 6, padding: `12px 20px ${String(SCREEN.bottom)}px`, background: WHITE, borderTop: `0.5px solid ${T.border}` }}>
      <div data-pane="booking-bar" style={{ display: 'flex', alignItems: 'center', gap: 12, background: WHITE }}>
      <div data-booking-summary style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <p style={{ ...tx(15, 18, 700, T.foreground), whiteSpace: 'nowrap' }}>{s.when ?? 'Escolha um horário'}</p>
        <p style={{ ...tx(13, 18, 400, T.mutedForeground), whiteSpace: 'nowrap' }}>
          {`${BOOK_DOC.consult} · `}
          <span style={{ fontWeight: 500, color: T.foreground }}>{BOOK_DOC.price}</span>
        </p>
      </div>
      <PillButton label="Agendar" id="agendar" pressed={s.pressed} disabled={!s.slot} />
      </div>
    </div>
  );
}

export function DoctorProfile({ s }: { s: BookingState }) {
  const body: CSSProperties = { position: 'absolute', left: 0, right: 0, top: 0, paddingTop: HERO + 16, display: 'flex', flexDirection: 'column', gap: 12, transform: `translateY(${String(-s.scroll)}px)` };
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, fontFamily: F.text, overflow: 'hidden' }}>
      <div style={body}>
        <Tabs />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DayStrip day={s.day} strip={s.strip} pressed={s.pressed} />
          <PeriodSlots s={s} />
        </div>
      </div>
      <PhotoHero scroll={s.scroll} />
      <BookingBar s={s} />
    </div>
  );
}

export function BookingFlow({ s }: { s: BookingState }) {
  const p = s.push;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: WHITE }}>
      {p < 1 ? (
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(-88 * p).toFixed(2)}px)` }}>
          <SearchResults s={s} />
        </div>
      ) : null}
      {p > 0 ? (
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(SCREEN.w * (1 - p)).toFixed(2)}px)`, boxShadow: p < 1 ? '-12px 0 28px rgba(34,8,74,.12)' : 'none' }}>
          <DoctorProfile s={s} />
        </div>
      ) : null}
    </div>
  );
}
