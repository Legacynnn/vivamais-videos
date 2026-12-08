import type { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { Calendar03Icon } from '@hugeicons/core-free-icons';
import { HugeIcon } from '../../../prontuario/ports/HugeIcon';
import { F, T } from '../../../prontuario/ports/mobile';
import { INK } from './PatientChat';

export type SlotPill = { key: string; label: string };

export type AvailabilityCardState = {
  doctor: string;
  specialty: string;
  photo: string;
  rating: string;
  ratingCount: number;
  register: string;
  slots: readonly SlotPill[];
  enter: readonly number[];
  pressed: string | null;
};

const txt = (size: number, line: number, weight: number, color: string): CSSProperties => ({ fontFamily: F.text, fontSize: size, lineHeight: `${String(line)}px`, fontWeight: weight, color, margin: 0 });

export function Star({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" style={{ flexShrink: 0, display: 'block' }}>
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
    </svg>
  );
}

export function AvailabilityCard({ s }: { s: AvailabilityCardState }) {
  return (
    <div data-slots-card style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 8, borderRadius: 20, background: T.tile }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 12, borderRadius: 12, background: T.card }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Img src={staticFile(s.photo)} style={{ width: 44, height: 44, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ ...txt(15, 20, 700, T.foreground), whiteSpace: 'nowrap' }}>{s.doctor}</p>
            <p style={txt(13, 18, 400, T.mutedForeground)}>{s.specialty}</p>
            <div style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Star size={12} color={INK[900]} />
                <span style={txt(13, 18, 500, T.foreground)}>{s.rating}</span>
                <span style={txt(13, 18, 400, T.mutedForeground)}>{`(${String(s.ratingCount)})`}</span>
              </span>
              <span style={{ width: 3, height: 3, borderRadius: 2, background: INK[300] }} />
              <span style={{ ...txt(13, 18, 400, T.mutedForeground), whiteSpace: 'nowrap' }}>{s.register}</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p style={txt(12, 16, 500, T.mutedForeground)}>Próximos horários</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {s.slots.map((slot, i) => {
              const p = s.enter[i] ?? 1;
              const on = s.pressed === `slot-${slot.key}`;
              return (
                <span
                  key={slot.key}
                  data-press={`slot-${slot.key}`}
                  data-slot={slot.key}
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 32, padding: '0 12px', borderRadius: 999, background: on ? INK[200] : T.muted, opacity: p, transform: `translateY(${((1 - p) * 6).toFixed(2)}px)`, ...txt(13, 18, 500, T.foreground), whiteSpace: 'nowrap' }}
                >
                  {slot.label}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <div style={{ height: 44, borderRadius: 999, boxSizing: 'border-box', border: `1px solid ${T.border}`, background: T.card, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <HugeIcon icon={Calendar03Icon} size={16} color={T.foreground} strokeWidth={1.8} />
        <span style={txt(15, 20, 500, T.foreground)}>Ver agenda completa</span>
      </div>
    </div>
  );
}

export const AVAILABILITY_SAMPLE: AvailabilityCardState = {
  doctor: 'Dra. Júlia Andrade',
  specialty: 'Clínica geral',
  photo: 'prontuario/julia.jpg',
  rating: '4,9',
  ratingCount: 128,
  register: 'CRM-SP 123456',
  slots: [
    { key: 'a', label: 'Amanhã · 14:00' },
    { key: 'b', label: 'Sáb, 12 set · 10:30' },
    { key: 'c', label: 'Seg, 14 set · 09:00' },
  ],
  enter: [1, 1, 1],
  pressed: null,
};
