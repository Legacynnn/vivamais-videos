import type { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { INK, VIOLET } from './PatientChat';
import { Lucide } from './PatientIcons';
import { Star } from './PatientSlots';

export type ProfileDay = { wd: string; d: number; n: number };

export type DoctorProfileState = {
  doctor: string;
  photo: string;
  register: string;
  rating: string;
  reviews: string;
  specialty: string;
  channel: string;
  price: string;
  days: readonly ProfileDay[];
  day: number;
  dayLabel: string;
  periods: readonly { key: string; label: string; n: number }[];
  period: string;
  slots: readonly string[];
  slot: string | null;
  when: string | null;
  pressed: string | null;
  scroll: number;
};

const VIOLET_950 = '#22084A';
const HERO = 440;
const RANGE = HERO - (96 + SCREEN.top);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const txt = (size: number, line: number | string, weight: number, color: string, family: string = F.text): CSSProperties => ({ fontFamily: family, fontSize: size, lineHeight: typeof line === 'number' ? `${String(line)}px` : line, fontWeight: weight, color, margin: 0 });

function Glyph({ d, size, color, fill = 'none', sw = 2 }: { d: readonly string[]; size: number; color: string; fill?: string; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'block' }}>
      {d.map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  );
}

const HEART = ['M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5'];
const VIDEO = ['m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5', 'M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z'];
const CAL_DAYS = ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M8 14h.01', 'M12 14h.01', 'M16 14h.01', 'M8 18h.01', 'M12 18h.01', 'M16 18h.01', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'];

function Hero({ s }: { s: DoctorProfileState }) {
  const y = clamp(s.scroll, 0, RANGE);
  const photoO = 1 - clamp((y - RANGE * 0.35) / (RANGE * 0.5), 0, 1);
  const expandedO = 1 - clamp(y / (RANGE * 0.5), 0, 1);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: HERO, overflow: 'hidden', background: VIOLET_950, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, zIndex: 3, transform: `translateY(${(-y).toFixed(2)}px)` }}>
      <Img src={staticFile(s.photo)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', opacity: photoO, transform: `translateY(${(y * 0.5).toFixed(2)}px) scale(${(1 + (0.12 * y) / RANGE).toFixed(4)})` }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(34,8,74,0) 52%, rgba(34,8,74,0.55) 76%, #22084A 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SCREEN.top + 72, background: 'linear-gradient(180deg, rgba(34,8,74,0.7), rgba(34,8,74,0))', transform: `translateY(${y.toFixed(2)}px)` }} />
      <div style={{ position: 'absolute', left: 20, right: 20, top: SCREEN.top + 8, display: 'flex', justifyContent: 'space-between', transform: `translateY(${y.toFixed(2)}px)` }}>
        {[<Lucide key="b" name="chevronLeft" size={22} color="#FFFFFF" />, <Glyph key="h" d={HEART} size={20} color="#FFFFFF" />].map((icon, i) => (
          <div key={i} style={{ width: 44, height: 44, borderRadius: 22, background: 'rgba(34,8,74,0.32)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 20, right: 20, bottom: 22, display: 'flex', flexDirection: 'column', gap: 12, opacity: expandedO }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <p style={{ ...txt(30, 34, 700, '#FFFFFF', F.brand), letterSpacing: -0.6 }}>{s.doctor}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ ...txt(13, 18, 400, VIOLET[200]), whiteSpace: 'nowrap' }}>{s.register}</span>
            <span style={{ width: 3, height: 3, borderRadius: 2, background: VIOLET[300] }} />
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Star size={12} color="#FFFFFF" />
              <span style={txt(13, 18, 500, '#FFFFFF')}>{s.rating}</span>
              <span style={{ ...txt(13, 18, 400, VIOLET[200]), textDecoration: 'underline' }}>{s.reviews}</span>
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[
            { k: 's', label: s.specialty, icon: <Lucide name="stethoscope" size={15} color={VIOLET[600]} strokeWidth={2} /> },
            { k: 'c', label: s.channel, icon: <Glyph d={VIDEO} size={15} color={VIOLET[600]} /> },
          ].map((pill) => (
            <div key={pill.k} style={{ height: 40, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 7, paddingRight: 11, borderRadius: 999, background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.22)' }}>
              <span style={{ width: 26, height: 26, borderRadius: 13, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{pill.icon}</span>
              <span style={{ ...txt(14, 18, 500, '#FFFFFF'), whiteSpace: 'nowrap' }}>{pill.label}</span>
              <Lucide name="chevronDown" size={16} color="#FFFFFF" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Panel({ title, trailing, children, pane }: { title: string; trailing?: React.ReactNode; children: React.ReactNode; pane?: string }) {
  return (
    <div data-pane={pane} style={{ margin: '0 16px', padding: 8, borderRadius: 20, background: T.tile }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 36, padding: '0 12px 4px' }}>
        <p style={txt(14, 20, 500, T.foregroundBody)}>{title}</p>
        {trailing}
      </div>
      {children}
    </div>
  );
}

const CELL = 64;

function Days({ s }: { s: DoctorProfileState }) {
  const index = s.days.findIndex((d) => d.d === s.day);
  const x = Math.max(0, (index - 1) * (CELL + 8));
  return (
    <Panel
      title="Escolha o dia"
      trailing={
        <span style={{ height: 32, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', marginRight: -8, borderRadius: 999, background: '#FFFFFF', border: `1px solid ${T.border}` }}>
          <Glyph d={CAL_DAYS} size={15} color={T.primaryStrong} />
          <span style={txt(13, 16, 500, T.primaryStrong)}>Calendário</span>
        </span>
      }
    >
      <div style={{ margin: '0 -8px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 8, padding: '0 8px', transform: `translateX(${String(-x)}px)` }}>
          {s.days.map((d) => {
            const on = d.d === s.day;
            return (
              <div key={d.d} data-press={`day-${String(d.d)}`} style={{ width: CELL, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '10px 0', borderRadius: 16, background: on ? VIOLET[500] : '#FFFFFF' }}>
                <span style={txt(12, 16, 500, on ? VIOLET[100] : T.mutedForeground)}>{d.wd}</span>
                <span style={txt(22, 28, 700, on ? '#FFFFFF' : INK[900], F.brand)}>{d.d}</span>
                <span style={txt(11, 14, 400, on ? VIOLET[100] : T.mutedForeground)}>{`${String(d.n)} ${d.n === 1 ? 'vaga' : 'vagas'}`}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}

function Slots({ s }: { s: DoctorProfileState }) {
  return (
    <Panel title={`Horários · ${s.dayLabel}`} pane="slots">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 12, borderRadius: 12, background: '#FFFFFF' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {s.periods.map((p) => {
            const on = p.key === s.period;
            return (
              <div key={p.key} style={{ flex: 1, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 999, background: on ? VIOLET[100] : INK[100], opacity: p.n === 0 ? 0.45 : 1 }}>
                <span style={txt(14, 18, 500, on ? VIOLET[800] : '#55525F')}>{p.label}</span>
                <span style={txt(12, 16, 400, on ? VIOLET[700] : INK[400])}>{p.n}</span>
              </div>
            );
          })}
        </div>
        <div data-slot-row style={{ display: 'flex', gap: 8 }}>
          {s.slots.map((time) => {
            const on = time === s.slot;
            return (
              <div key={time} data-press={`time-${time}`} style={{ flex: 1, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? VIOLET[500] : INK[100] }}>
                <span style={{ ...txt(15, 20, on ? 700 : 500, on ? '#FFFFFF' : INK[900]), fontVariantNumeric: 'tabular-nums' }}>{time}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}

function BookingBar({ s }: { s: DoctorProfileState }) {
  const ready = s.slot !== null;
  return (
    <div data-booking-bar style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 4, display: 'flex', alignItems: 'center', gap: 12, padding: `12px 20px ${String(SCREEN.bottom)}px`, background: '#FFFFFF', borderTop: `0.5px solid ${T.border}` }}>
      <div data-booking-when style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <p style={{ ...txt(15, 18, 700, T.foreground), whiteSpace: 'nowrap' }}>{s.when ?? 'Escolha um horário'}</p>
        <p style={{ ...txt(13, 18, 400, T.mutedForeground), whiteSpace: 'nowrap' }}>
          {`${s.channel} · `}
          <span style={{ fontWeight: 500, color: T.foreground }}>{s.price}</span>
        </p>
      </div>
      <div data-press="agendar" style={{ height: 48, padding: '0 20px', borderRadius: 999, display: 'flex', alignItems: 'center', background: ready ? (s.pressed === 'agendar' ? VIOLET[600] : T.primary) : T.muted, transform: s.pressed === 'agendar' ? 'scale(0.97)' : 'none' }}>
        <span style={txt(15, 20, 500, ready ? '#FFFFFF' : T.mutedForeground)}>Agendar</span>
      </div>
    </div>
  );
}

export function DoctorProfile({ s }: { s: DoctorProfileState }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#FFFFFF', overflow: 'hidden' }}>
      <Hero s={s} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: HERO + 4, display: 'flex', flexDirection: 'column', gap: 12, transform: `translateY(${(-s.scroll).toFixed(2)}px)` }}>
        <div style={{ margin: '0 16px', height: 44, boxSizing: 'border-box', padding: 3, borderRadius: 999, background: T.muted, display: 'flex' }}>
          {['Horários', 'Sobre', 'Avaliações'].map((label, i) => (
            <div key={label} style={{ flex: 1, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === 0 ? '#FFFFFF' : 'transparent', boxShadow: i === 0 ? '0 1px 3px rgba(13,12,18,0.08)' : 'none' }}>
              <span style={txt(15, 20, 500, i === 0 ? T.foreground : INK[400])}>{label}</span>
            </div>
          ))}
        </div>
        <Days s={s} />
        <Slots s={s} />
      </div>
      <BookingBar s={s} />
    </div>
  );
}
