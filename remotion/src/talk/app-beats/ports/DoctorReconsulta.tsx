import { R, SCREEN, T } from '../../../prontuario/ports/mobile';
import { BRAND_INK, Lucide, SheetHeader, VIOLET, clamp, ink } from './DoctorSheet';

export type SequenceDate = { day: string; label: string; time: string };

export type DoctorReconsultaState = {
  t: number;
  rise: number;
  pageLabel: string;
  weekdays: readonly string[];
  days: readonly number[];
  selected: number | null;
  dateLabel: string;
  slots: readonly string[];
  slotsIn: number;
  time: string | null;
  repeat: { in: number; options: readonly string[]; picked: string | null; count: number } | null;
  dates: readonly SequenceDate[];
  datesIn: readonly number[];
  confirm: string;
  pressed: string | null;
};

export const RECONSULTA_TOP = SCREEN.top + 10;

function Chip({ label, selected, press, pressed }: { label: string; selected: boolean; press?: string; pressed?: boolean }) {
  return (
    <span data-press={press} style={{ minHeight: 34, boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', padding: '8px 12px', borderRadius: R.chip, background: selected ? VIOLET.v100 : BRAND_INK.i100, transform: pressed ? 'scale(0.96)' : undefined, ...ink(14, 18, 500, selected ? VIOLET.v800 : BRAND_INK.i500) }}>
      {label}
    </span>
  );
}

function Stepper({ count, pressed }: { count: number; pressed: string | null }) {
  const btn = (sign: 'minus' | 'plus') => (
    <span data-press={`repeat-${sign}`} style={{ width: 34, height: 34, borderRadius: 17, background: pressed === `repeat-${sign}` ? BRAND_INK.i200 : BRAND_INK.i100, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: pressed === `repeat-${sign}` ? 'scale(0.92)' : undefined }}>
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={BRAND_INK.i800} strokeWidth={2.2} strokeLinecap="round">
        <path d="M5 12h14" />
        {sign === 'plus' ? <path d="M12 5v14" /> : null}
      </svg>
    </span>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {btn('minus')}
      <span style={{ minWidth: 18, textAlign: 'center', fontVariantNumeric: 'tabular-nums', ...ink(17, 22, 700, BRAND_INK.i900) }}>{count}</span>
      {btn('plus')}
    </div>
  );
}

function Timeline({ dates, shown }: { dates: readonly SequenceDate[]; shown: readonly number[] }) {
  return (
    <div data-ab-sequence style={{ display: 'flex', flexDirection: 'column', borderRadius: R.card - 8, background: T.tile, padding: '6px 14px' }}>
      {dates.map((date, index) => {
        const p = clamp(shown[index] ?? 0);
        if (p <= 0) return null;
        const last = index === dates.length - 1 || (shown[index + 1] ?? 0) <= 0;
        return (
          <div key={date.day} style={{ display: 'flex', alignItems: 'stretch', gap: 12, opacity: p, transform: `translateY(${((1 - p) * 8).toFixed(2)}px)` }}>
            <div style={{ width: 12, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ width: 2, height: 15, background: index === 0 ? 'transparent' : VIOLET.v100 }} />
              <span style={{ width: 10, height: 10, borderRadius: 5, background: VIOLET.v500, boxShadow: `0 0 0 3px ${VIOLET.v100}`, flexShrink: 0 }} />
              <span style={{ width: 2, flex: 1, background: last ? 'transparent' : VIOLET.v100 }} />
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '9px 0' }}>
              <span style={{ ...ink(15, 20, 500, BRAND_INK.i900), fontVariantNumeric: 'tabular-nums' }}>{date.label}</span>
              <span style={{ ...ink(15, 20, 400, BRAND_INK.i500), fontVariantNumeric: 'tabular-nums' }}>{date.time}</span>
              <span style={{ flex: 1 }} />
              <span style={{ padding: '2px 8px', borderRadius: R.chip, background: T.card, ...ink(11.5, 16, 500, BRAND_INK.i500) }}>Reconsulta</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DoctorReconsulta({ s }: { s: DoctorReconsultaState }) {
  const height = SCREEN.h - RECONSULTA_TOP;
  const p = clamp(s.rise);
  if (p <= 0) return null;
  const slots = clamp(s.slotsIn);
  const rep = s.repeat ? clamp(s.repeat.in) : 0;
  return (
    <div
      data-pane="reconsulta"
      style={{ position: 'absolute', left: 0, top: RECONSULTA_TOP, width: SCREEN.w, height, transform: `translateY(${((1 - p) * height).toFixed(2)}px)`, borderRadius: `${String(R.sheet)}px ${String(R.sheet)}px 0 0`, background: T.card, overflow: 'hidden', boxShadow: '0 -6px 28px rgb(13 12 18 / 0.14)', display: 'flex', flexDirection: 'column', zIndex: 40 }}
    >
      <span style={{ alignSelf: 'center', width: 36, height: 5, marginTop: 6, borderRadius: R.chip, background: T.borderStrong, flexShrink: 0 }} />
      <SheetHeader title="Solicitar reconsulta" subtitle="Retorno sem custo para o paciente" />
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '0 20px' }}>
        <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Lucide name="chevronLeft" size={20} color={BRAND_INK.i700} />
          <span style={ink(13, 18, 500, BRAND_INK.i500)}>{s.pageLabel}</span>
          <Lucide name="chevronRight" size={20} color={BRAND_INK.i700} />
        </div>
        <div style={{ display: 'flex' }}>
          {s.weekdays.map((wd) => (
            <span key={wd} style={{ flex: 1, textAlign: 'center', ...ink(11, 16, 500, BRAND_INK.i400) }}>
              {wd}
            </span>
          ))}
        </div>
        {[0, 1].map((week) => (
          <div key={week} style={{ marginTop: 6, display: 'flex' }}>
            {s.days.slice(week * 7, week * 7 + 7).map((day, i) => {
              const index = week * 7 + i;
              const on = s.selected === index;
              return (
                <span key={day} style={{ flex: 1, display: 'flex', justifyContent: 'center', padding: '2px 0' }}>
                  <span data-press={`day-${String(day)}`} style={{ width: 40, height: 40, borderRadius: 20, background: on ? VIOLET.v100 : '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', ...ink(16, 20, on ? 700 : 500, on ? VIOLET.v800 : BRAND_INK.i900), transform: s.pressed === `day-${String(day)}` ? 'scale(0.92)' : undefined }}>
                    {day}
                  </span>
                </span>
              );
            })}
          </div>
        ))}
        <p style={{ margin: '20px 0 12px', ...ink(15, 20, 500, BRAND_INK.i700) }}>{s.dateLabel}</p>
        <div style={{ minHeight: 70, opacity: slots, transform: `translateY(${((1 - slots) * 8).toFixed(2)}px)` }}>
          <p style={{ marginBottom: 8, ...ink(13, 18, 500, BRAND_INK.i500) }}>Manhã</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {s.slots.map((time) => (
              <Chip key={time} label={time} selected={time === s.time} press={`slot-${time}`} pressed={s.pressed === `slot-${time}`} />
            ))}
          </div>
        </div>
        {s.repeat && rep > 0 ? (
          <div data-ab-repeat style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12, opacity: rep, transform: `translateY(${((1 - rep) * 10).toFixed(2)}px)` }}>
            <div>
              <p style={{ marginBottom: 8, ...ink(13, 18, 500, BRAND_INK.i500) }}>Repetir</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {s.repeat.options.map((label) => (
                  <Chip key={label} label={label} selected={label === s.repeat?.picked} press={`repeat-${label}`} pressed={s.pressed === `repeat-${label}`} />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={ink(15, 20, 500, BRAND_INK.i700)}>Retornos</span>
              <Stepper count={s.repeat.count} pressed={s.pressed} />
            </div>
            {s.datesIn.some((v) => v > 0) ? <Timeline dates={s.dates} shown={s.datesIn} /> : null}
          </div>
        ) : null}
      </div>
      <div style={{ padding: `12px 20px ${String(SCREEN.bottom)}px`, background: T.card, flexShrink: 0 }}>
        <span
          data-press="confirmar"
          style={{ height: 48, borderRadius: R.chip, background: s.time ? T.primary : BRAND_INK.i100, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: s.pressed === 'confirmar' ? 'scale(0.98)' : undefined, ...ink(15, 20, 500, s.time ? '#FFFFFF' : BRAND_INK.i400) }}
        >
          {s.confirm}
        </span>
      </div>
    </div>
  );
}
