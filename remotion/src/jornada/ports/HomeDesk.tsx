import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import * as site from '../../gen/site.cjs';
import { FONT } from '../kit/brand';
import { PatientPhoto } from '../kit/photo';
import { APP } from './DeskChrome';

const { icons } = site;
const { ArrowRightIcon, CalendarIcon, ChevronRightIcon, SendIcon, TrendingUpIcon } = icons;

const VIOLET = { 100: '#ebe1fd', 200: '#d6c3fb', 300: '#bc9cf7', 500: '#7e3bed', 700: '#5a1bb8', 800: '#451391' };
const MUTED_FILL = '#ecebf1';
const BORDER_STRONG = '#cfcdd8';
const RED = '#ef4444';

const SHORTCUTS = [
  { art: 'desk-receita.webp', label: 'Receita' },
  { art: 'desk-atestado.webp', label: 'Atestado' },
  { art: 'desk-exames.webp', label: 'Exames' },
  { art: null, label: 'Encaminhamento' },
];

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const LABELED = new Set(['Seg', 'Qua', 'Sex']);
const HEAT_WEEKS = 22;
const TODAY = 3;
const MONTH_LABELS: Record<number, string> = { 0: 'Mar', 4: 'Abr', 8: 'Mai', 13: 'Jun', 17: 'Jul', 21: 'Ago' };
const HEAT_FILL = [MUTED_FILL, VIOLET[200], VIOLET[300], VIOLET[500], VIOLET[800]];
const heat = (week: number, day: number) => {
  if (week === HEAT_WEEKS - 1 && day > TODAY) return null;
  if (day > 4) return (week + day) % 3 === 0 ? 1 : 0;
  return ((week * 7 + day) * 37 + week) % 5;
};

const PAYOUT = [{ label: 'Sem 1', value: 3210 }, { label: 'Sem 2', value: 2730 }, { label: 'Sem 3', value: 0 }, { label: 'Sem 4', value: 0 }, { label: 'Sem 5', value: 0 }];
const CURRENT_WEEK = 1;
const PAYOUT_MAX = 3210;
const PAYOUT_TOTAL = 'R$ 5.940';

const GAUGE_TICKS = 36;
const GAUGE_LIT = Math.round(0.94 * GAUGE_TICKS);
const TICKS = Array.from({ length: GAUGE_TICKS }, (_, index) => {
  const angle = Math.PI - (index / (GAUGE_TICKS - 1)) * Math.PI;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x1: 100 + cos * 70, y1: 100 - sin * 70, x2: 100 + cos * 92, y2: 100 - sin * 92, lit: index < GAUGE_LIT, opacity: 0.45 + (index / GAUGE_TICKS) * 0.55 };
});

type Item = { start: number; name: string; done?: boolean };
const HOUR_PX = 56;
const VIEW_PX = 408;
const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

const START_DAY = { items: [{ start: 540, name: 'Carla Mendes' }, { start: 630, name: 'João Pereira' }, { start: 840, name: 'Helena Prado' }, { start: 930, name: 'Rafael Tavares' }] as Item[], free: ['11:00', '14:30', '15:00'], now: null as number | null };
const END_DAY = {
  items: [{ start: 540, name: 'Carla Mendes', done: true }, { start: 630, name: 'João Pereira', done: true }, { start: 840, name: 'Helena Prado', done: true }, { start: 870, name: 'Maria Lima', done: true }, { start: 930, name: 'Rafael Tavares' }] as Item[],
  free: ['16:00'],
  now: 905 as number | null,
};

const STRIP = [
  { label: 'Hoje', day: 13, counts: [4, 5] },
  { label: 'Sex', day: 14, counts: [2, 2] },
  { label: 'Sáb', day: 15, counts: [0, 0] },
  { label: 'Dom', day: 16, counts: [0, 0] },
  { label: 'Seg', day: 17, counts: [3, 3] },
  { label: 'Ter', day: 18, counts: [2, 2] },
  { label: 'Qua', day: 19, counts: [1, 1] },
];

const CLIENTS = [
  { name: 'Carla Mendes', line: '12 consultas · há 3 dias' },
  { name: 'João Pereira', line: '9 consultas · ontem' },
  { name: 'Helena Prado', line: '7 consultas · há 5 dias' },
  { name: 'Rafael Tavares', line: '6 consultas · há 6 dias' },
  { name: 'Lúcia Ramos', line: '5 consultas · há 2 dias' },
];

const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

const row: CSSProperties = { display: 'flex', alignItems: 'center' };
const label: CSSProperties = { fontSize: 16, lineHeight: '22px', fontWeight: 500 };
const caption: CSSProperties = { fontSize: 14, lineHeight: '20px', color: APP.muted };
const big: CSSProperties = { fontFamily: FONT.display, fontSize: 38, lineHeight: '40px', fontWeight: 600, color: APP.ink, fontVariantNumeric: 'tabular-nums' };
const cardBox: CSSProperties = { background: APP.card, borderRadius: 16 };

function Section({ title, aside, children, style, ...rest }: { title: string; aside?: ReactNode; children: ReactNode; style?: CSSProperties; 'data-home'?: string; 'data-pane'?: string }) {
  return (
    <section {...rest} style={{ background: APP.tile, borderRadius: 24, padding: 8, display: 'flex', flexDirection: 'column', minWidth: 0, ...style }}>
      <div style={{ ...row, justifyContent: 'space-between', gap: 12, padding: '12px 16px', minHeight: 22 }}>
        <h2 style={{ margin: 0, ...label, color: APP.body }}>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Badge({ value }: { value: string }) {
  return (
    <span style={{ ...row, gap: 3, alignSelf: 'center', padding: '2px 8px', borderRadius: 999, background: VIOLET[100], color: VIOLET[700], fontSize: 13, lineHeight: '18px', fontWeight: 500 }}>
      <TrendingUpIcon size={13} />
      {value}
    </span>
  );
}

function Hero({ name, line, chip, pressed }: { name: string; line: string; chip: string; pressed: boolean }) {
  return (
    <div data-pane="hero" data-press="next-consult" data-ledger="home.hero" style={{ position: 'relative', isolation: 'isolate', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 32, boxSizing: 'border-box', padding: '24px 28px', borderRadius: 28, overflow: 'hidden', background: VIOLET[700] }}>
      <Img src={staticFile('jornada/desk-home-cover.webp')} alt="" style={{ position: 'absolute', inset: 0, zIndex: -1, width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span data-home="chip" style={{ ...row, alignSelf: 'flex-start', gap: 8, padding: '5px 12px 5px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>
          <span style={{ width: 8, height: 8, borderRadius: 999, background: VIOLET[200] }} />
          {chip}
        </span>
        <div style={{ ...row, gap: 16 }}>
          <PatientPhoto name={name} size={63} ring="rgba(255,255,255,0.3)" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
            <h2 data-home="name" style={{ alignSelf: 'flex-start', margin: 0, fontFamily: FONT.display, fontSize: 34, lineHeight: '40px', fontWeight: 600, letterSpacing: '-0.02em', color: '#fff' }}>{name}</h2>
            <p data-home="line" style={{ alignSelf: 'flex-start', margin: 0, fontSize: 17, lineHeight: '24px', color: 'rgba(255,255,255,0.85)' }}>{line}</p>
          </div>
        </div>
      </div>
      <div style={{ ...row, gap: 8 }}>
        <span style={{ ...row, height: 44, gap: 10, padding: '0 6px 0 28px', borderRadius: 999, background: '#fff', color: APP.ink, fontSize: 17, fontWeight: 500 }}>
          Preparar consulta
          <span style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: 999, background: APP.primary, color: '#fff' }}>
            <ArrowRightIcon size={14} style={{ transform: 'rotate(-45deg)' }} />
          </span>
        </span>
        <span data-press="ver-agenda" style={{ ...row, height: 44, padding: '0 28px', borderRadius: 999, background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: 17, fontWeight: 500, ...(pressed ? { transform: 'scale(0.97)', filter: 'brightness(0.95)' } : null) }}>
          Ver agenda
        </span>
      </div>
    </div>
  );
}

function Shortcuts() {
  return (
    <Section title="Atalhos" data-pane="atalhos" data-home="shortcuts" aside={<span style={{ ...row, gap: 16, ...caption, fontWeight: 500 }}><span>Editar</span><span>Histórico</span></span>}>
      <span style={{ ...row, gap: 12, padding: 12, ...cardBox }}>
        <Img src={staticFile('jornada/desk-prontuario.webp')} alt="" style={{ width: 44, height: 44, objectFit: 'contain' }} />
        <span style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 }}>
          <span style={{ ...label, color: APP.ink }}>Prontuário</span>
          <span style={caption}>Completo, sem consulta</span>
        </span>
        <ChevronRightIcon size={16} style={{ color: APP.subtle }} />
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, marginTop: 8, padding: 4, ...cardBox }}>
        {SHORTCUTS.map((item) => (
          <span key={item.label} style={{ ...row, gap: 12, padding: '8px 12px' }}>
            {item.art ? (
              <Img src={staticFile(`jornada/${item.art}`)} alt="" style={{ width: 32, height: 32, objectFit: 'contain' }} />
            ) : (
              <span style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, color: VIOLET[500] }}>
                <SendIcon size={22} />
              </span>
            )}
            <span style={{ flexGrow: 1, ...label, color: APP.ink }}>{item.label}</span>
            <ChevronRightIcon size={16} style={{ color: APP.subtle }} />
          </span>
        ))}
      </span>
    </Section>
  );
}

function Activity({ month }: { month: number }) {
  return (
    <Section title="Atendimentos em agosto" data-home="activity">
      <p style={{ ...row, gap: 10, margin: 0, padding: '0 16px 12px', alignItems: 'baseline' }}>
        <span style={big}>{month}</span>
        <Badge value="12%" />
        <span style={{ ...label, color: APP.muted, fontWeight: 400 }}>6 de plantão</span>
      </p>
      <div style={{ ...cardBox, display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between', gap: 12, padding: 16 }}>
        <div style={{ display: 'grid', alignItems: 'center', gap: 4, gridTemplateColumns: `auto repeat(${HEAT_WEEKS},minmax(0,1fr))` }}>
          <span />
          {Array.from({ length: HEAT_WEEKS }, (_, week) => (
            <span key={week} style={{ width: 0, height: 16, overflow: 'visible', whiteSpace: 'nowrap', fontSize: 11, lineHeight: '16px', color: APP.subtle }}>
              {MONTH_LABELS[week] ?? ''}
            </span>
          ))}
          {WEEKDAYS.map((day, index) => (
            <Fragment key={day}>
              <span style={{ paddingRight: 8, fontSize: 11, lineHeight: 1, color: APP.subtle }}>{LABELED.has(day) ? day : ''}</span>
              {Array.from({ length: HEAT_WEEKS }, (_, week) => {
                const level = heat(week, index);
                return level === null ? <span key={week} style={{ aspectRatio: '1' }} /> : <span key={week} style={{ aspectRatio: '1', borderRadius: 4, background: HEAT_FILL[level] }} />;
              })}
            </Fragment>
          ))}
        </div>
        <span style={{ ...row, justifyContent: 'space-between', ...caption }}>
          Maior sequência: 9 dias
          <span style={{ ...row, gap: 4 }}>
            Menos
            {HEAT_FILL.slice(1).map((fill) => (
              <span key={fill} style={{ width: 12, height: 12, borderRadius: 3, background: fill }} />
            ))}
            Mais
          </span>
        </span>
      </div>
    </Section>
  );
}

const HATCH = `repeating-linear-gradient(135deg, ${VIOLET[500]} 0 2px, ${VIOLET[100]} 2px 6px)`;

function Payout() {
  return (
    <Section
      title="Repasse de agosto"
      data-home="payout"
      aside={
        <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 999, background: APP.card, margin: '-8px 0' }}>
          <ArrowRightIcon size={14} style={{ transform: 'rotate(-45deg)' }} />
        </span>
      }
    >
      <p style={{ ...row, gap: 10, margin: 0, padding: '0 16px 12px', alignItems: 'baseline', ...big }}>
        {PAYOUT_TOTAL}
        <Badge value="16%" />
      </p>
      <div style={{ ...row, flexGrow: 1, alignItems: 'flex-end', gap: 8, padding: '8px 8px 4px', minHeight: 160 }}>
        {PAYOUT.map((week, index) => {
          const height = Math.max(6, (week.value / PAYOUT_MAX) * 124);
          const fill = index === CURRENT_WEEK ? APP.primary : week.value > 0 ? APP.ink : null;
          return (
            <span key={week.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: 8 }}>
              <span style={{ width: '100%', height, borderRadius: '8px 8px 3px 3px', background: fill ?? HATCH }} />
              <span style={{ fontSize: 13, lineHeight: '16px', color: APP.muted }}>{week.label}</span>
            </span>
          );
        })}
      </div>
    </Section>
  );
}

function Attendance() {
  return (
    <Section title="Comparecimento" data-home="attendance" aside={<span style={caption}>30 dias</span>}>
      <div style={{ ...cardBox, display: 'flex', flexDirection: 'column', flexGrow: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4, padding: 16 }}>
        <svg viewBox="0 0 200 110" style={{ width: '100%', maxWidth: 220 }} aria-hidden>
          {TICKS.map((tick, index) => (
            <line key={index} x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2} strokeWidth={5} strokeLinecap="round" stroke={tick.lit ? APP.primary : MUTED_FILL} style={tick.lit ? { opacity: tick.opacity } : undefined} />
          ))}
        </svg>
        <p style={{ margin: '-28px 0 0', ...big }}>94%</p>
        <p style={{ margin: 0, ...caption, textAlign: 'center' }}>2 faltas em 36 consultas</p>
      </div>
    </Section>
  );
}

function Timeline({ day }: { day: typeof START_DAY }) {
  const frees = day.free.map((time) => ({ time, start: toMinutes(time) }));
  const starts = [...day.items.map((item) => item.start), ...frees.map((slot) => slot.start)];
  const ends = [...day.items.map((item) => item.start + 30), ...frees.map((slot) => slot.start + 30)];
  const startHour = Math.max(0, Math.floor(Math.min(...starts) / 60) - 1);
  const endHour = Math.ceil(Math.max(...ends) / 60) + 1;
  const hours = Array.from({ length: endHour - startHour }, (_, index) => startHour + index);
  const toPx = (minute: number) => ((minute - startHour * 60) / 60) * HOUR_PX;
  const first = Math.min(...starts, day.now ?? Infinity);
  const scrollTop = Math.max(0, toPx(first) - 12);
  const cardHeight = (30 / 60) * HOUR_PX - 2;
  return (
    <div data-home="timeline" style={{ position: 'relative', height: VIEW_PX, overflow: 'hidden' }}>
      <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '52px minmax(0,1fr)', height: hours.length * HOUR_PX, transform: `translateY(${String(-scrollTop)}px)` }}>
        <div style={{ position: 'relative' }}>
          {hours.map((hour, index) => (
            <span key={hour} style={{ position: 'absolute', right: 12, top: index * HOUR_PX, transform: index === 0 ? 'translateY(2px)' : 'translateY(-50%)', fontSize: 14, lineHeight: '20px', color: APP.muted, fontVariantNumeric: 'tabular-nums', opacity: day.now !== null && Math.abs(hour * 60 - day.now) < 15 ? 0 : 1 }}>
              {clock(hour * 60)}
            </span>
          ))}
          {day.now !== null ? (
            <span style={{ position: 'absolute', right: 2, top: toPx(day.now), transform: 'translateY(-50%)', zIndex: 20, padding: '2px 7px', borderRadius: 999, background: RED, color: '#fff', fontSize: 12, lineHeight: '14px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{clock(day.now)}</span>
          ) : null}
        </div>
        <div style={{ position: 'relative', borderLeft: `1px solid ${APP.border}` }}>
          {hours.map((hour, index) => (
            <span key={hour} style={{ position: 'absolute', left: 0, right: 0, top: index * HOUR_PX, borderTop: `1px solid ${APP.border}` }} />
          ))}
          {frees.map((slot) => (
            <span key={slot.time} data-home="free" style={{ ...row, gap: 6, position: 'absolute', left: 6, right: 6, top: toPx(slot.start) + 1, height: cardHeight, boxSizing: 'border-box', padding: '0 8px', border: `1px dashed ${BORDER_STRONG}`, borderRadius: 8, ...caption }}>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{slot.time}</span>
              <span>Livre</span>
            </span>
          ))}
          {day.items.map((item) => (
            <span key={item.name} style={{ ...row, gap: 8, position: 'absolute', zIndex: 10, left: 6, right: 6, top: toPx(item.start) + 1, height: cardHeight, boxSizing: 'border-box', padding: '4px 8px 4px 4px', borderRadius: 8, overflow: 'hidden', background: item.done ? APP.tile : '#f5f0fe', boxShadow: item.done ? undefined : 'inset 0 0 0 1px rgba(126,59,237,0.15)', color: item.done ? APP.muted : APP.ink, fontSize: 14, lineHeight: '18px', fontWeight: 500 }}>
              <span style={{ width: 3, alignSelf: 'stretch', flexShrink: 0, borderRadius: 999, background: item.done ? BORDER_STRONG : APP.primary }} />
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{clock(item.start)}</span>
              <span style={{ whiteSpace: 'nowrap' }}>{item.name}</span>
            </span>
          ))}
          {day.now !== null ? <span style={{ position: 'absolute', left: 0, right: 0, top: toPx(day.now), height: 1, zIndex: 20, background: RED }} /> : null}
        </div>
      </div>
    </div>
  );
}

function Upcoming({ end }: { end: boolean }) {
  const day = end ? END_DAY : START_DAY;
  const index = end ? 1 : 0;
  const total = STRIP.reduce((sum, item) => sum + (item.counts[index] ?? 0), 0);
  const count = STRIP[0]?.counts[index] ?? 0;
  const free = day.free.length;
  return (
    <Section
      title="Próximas consultas"
      data-pane="proximas"
      data-home="upcoming"
      aside={
        <span style={{ ...row, gap: 16 }}>
          <span style={{ ...caption, fontVariantNumeric: 'tabular-nums' }}>{total} nos próximos 7 dias</span>
          <span style={{ ...label, color: APP.ink }}>Abrir agenda</span>
        </span>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, gap: 8 }}>
        <div data-home="strip" style={{ padding: '0 4px', display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
          {STRIP.map((item, position) => {
            const selected = position === 0;
            const dots = item.counts[index] ?? 0;
            return (
              <span key={item.day} data-home={selected ? 'strip-today' : undefined} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '10px 0', borderRadius: 999, background: selected ? APP.ink : 'transparent', color: selected ? '#fff' : APP.ink }}>
                <span style={{ ...caption, color: selected ? 'rgba(255,255,255,0.7)' : APP.muted }}>{item.label}</span>
                <span style={{ fontFamily: FONT.display, fontSize: 20, lineHeight: '26px', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{item.day}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 2, height: 6 }}>
                  {dots > 0 ? Array.from({ length: Math.min(dots, 3) }, (_, dot) => <span key={dot} style={{ width: 6, height: 6, borderRadius: 999, background: selected ? '#fff' : APP.primary }} />) : null}
                </span>
              </span>
            );
          })}
        </div>
        <div style={{ ...cardBox, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          <div style={{ ...row, justifyContent: 'space-between', gap: 12, minHeight: 42, padding: '0 16px', borderBottom: `1px solid ${APP.border}` }}>
            <p style={{ margin: 0, ...label, color: APP.ink }}>Hoje</p>
            <p style={{ ...row, gap: 12, margin: 0, ...caption, fontVariantNumeric: 'tabular-nums' }}>
              <span>{count} consultas</span>
              <span data-home="free-count">{free === 1 ? '1 horário livre' : `${free} horários livres`}</span>
              <span style={{ ...row, gap: 4, color: APP.ink, fontWeight: 500 }}>
                <CalendarIcon size={14} />
                Ver dia
              </span>
            </p>
          </div>
          <Timeline day={day} />
        </div>
      </div>
    </Section>
  );
}

function TopClients() {
  return (
    <Section title="Pacientes principais" data-pane="pacientes" data-home="clients" aside={<span style={{ ...label, color: APP.ink }}>Ver todos</span>}>
      <div style={{ ...cardBox, display: 'flex', flexDirection: 'column', flexGrow: 1, padding: '0 12px' }}>
        {CLIENTS.map((client, index) => (
          <div key={client.name} style={{ ...row, gap: 10, padding: '12px 0', borderBottom: index === CLIENTS.length - 1 ? undefined : `1px solid ${APP.border}` }}>
            <PatientPhoto name={client.name} size={36} />
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ ...label, color: APP.ink, whiteSpace: 'nowrap' }}>{client.name}</span>
              <span style={{ ...caption, whiteSpace: 'nowrap' }}>{client.line}</span>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

export type HomeDeskProps = {
  name?: string;
  line?: string;
  chip?: string;
  month?: number;
  end?: boolean;
  scroll?: number;
  pressed?: boolean;
};

export function HomeDesk({ name = 'Carla Mendes', line = '09:00 · Clínica Geral · Retorno', chip = 'Próxima consulta · em 50 min', month = 38, end = false, scroll = 0, pressed = false }: HomeDeskProps) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 24px', transform: `translateY(${String(-scroll)}px)` }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.85fr) minmax(0,1fr)', gap: 12 }}>
          <Hero name={name} line={line} chip={chip} pressed={pressed} />
          <Shortcuts />
        </div>
        <div data-pane="stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 12, borderRadius: 24 }}>
          <Activity month={month} />
          <Payout />
          <Attendance />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 12 }}>
          <Upcoming end={end} />
          <TopClients />
        </div>
      </div>
    </div>
  );
}
