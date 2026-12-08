import type { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { CANVAS, INK, MIST, VIOLET } from './PatientChat';
import { Lucide, type LucideName } from './PatientIcons';

export type PlanRow = { key: string; icon: LucideName; title: string; detail: string; reminder: string | null; p: number; on: number };

export type PatientPlanState = {
  doctor: { name: string; specialty: string; photo: string };
  meta: string;
  stats: readonly { value: number; label: string }[];
  rows: readonly PlanRow[];
  scrollY: number;
  pressed: string | null;
  note: string;
};

const txt = (size: number, line: number, weight: number, color: string, family: string = F.text): CSSProperties => ({ fontFamily: family, fontSize: size, lineHeight: `${String(line)}px`, fontWeight: weight, color, margin: 0 });

export function IconTile({ icon, size = 32 }: { icon: LucideName; size?: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.32, background: VIOLET[100], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Lucide name={icon} size={Math.round(size * 0.46)} color={VIOLET[700]} />
    </div>
  );
}

export function PillSwitch({ on, id, pressed }: { on: number; id: string; pressed: boolean }) {
  const track = on > 0.5 ? T.primary : T.borderStrong;
  return (
    <div data-press={id} style={{ width: 44, height: 24, borderRadius: 12, padding: '0 2px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', background: track, flexShrink: 0, transform: pressed ? 'scale(0.94)' : 'none' }}>
      <span style={{ width: 20, height: 20, borderRadius: 10, background: '#FFFFFF', boxShadow: '0 1px 3px rgba(13,12,18,0.2)', transform: `translateX(${(18 * on).toFixed(2)}px)` }} />
    </div>
  );
}

function Hero({ s }: { s: PatientPlanState }) {
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 20px 24px' }}>
      <div style={{ position: 'absolute', top: -190, left: '50%', marginLeft: -220, width: 440, height: 440, borderRadius: '50%', background: 'radial-gradient(circle closest-side, rgba(157,107,242,0.22) 0%, rgba(188,156,247,0.1) 55%, rgba(214,195,251,0) 100%)' }} />
      <div style={{ position: 'relative', width: 84, height: 84, borderRadius: 42, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Img src={staticFile(s.doctor.photo)} style={{ width: 76, height: 76, borderRadius: 38, objectFit: 'cover' }} />
        <span style={{ position: 'absolute', right: -2, bottom: -2, width: 28, height: 28, borderRadius: 14, boxSizing: 'border-box', background: VIOLET[500], border: `3px solid ${CANVAS}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Lucide name="check" size={14} color="#FFFFFF" strokeWidth={3} />
        </span>
      </div>
      <p style={{ ...txt(26, 30, 700, INK[900], F.brand), marginTop: 14, textAlign: 'center', position: 'relative' }}>Consulta concluída</p>
      <p style={{ ...txt(14, 20, 400, INK[500]), marginTop: 4, textAlign: 'center', whiteSpace: 'nowrap', position: 'relative' }}>
        com <b style={{ fontWeight: 700, color: INK[900] }}>{s.doctor.name}</b> · {s.doctor.specialty}
      </p>
      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6, borderRadius: 999, background: '#FFFFFF', padding: '6px 12px', position: 'relative' }}>
        <Lucide name="video" size={13} color={VIOLET[600]} strokeWidth={2.2} />
        <span style={{ ...txt(13, 18, 500, INK[700]), whiteSpace: 'nowrap' }}>{s.meta}</span>
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 6, position: 'relative' }}>
        {s.stats.map((st) => (
          <span key={st.label} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4, borderRadius: 999, background: '#FFFFFF', padding: '4px 10px' }}>
            <span style={txt(13, 18, 700, VIOLET[700])}>{st.value}</span>
            <span style={txt(13, 18, 400, INK[500])}>{st.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Row({ row, first, pressed }: { row: PlanRow; first: boolean; pressed: boolean }) {
  const done = row.p >= 1;
  return (
    <div style={{ maxHeight: done ? undefined : 96 * Math.min(1, row.p * 1.3), overflow: done ? 'visible' : 'hidden' }}>
      <div data-plan-row={row.key} style={{ display: 'flex', alignItems: 'center', padding: '12px 14px', borderTop: first ? 'none' : `1px solid ${INK[100]}`, opacity: Math.min(1, row.p * 1.3), transform: `translateY(${((1 - row.p) * 10).toFixed(2)}px)` }}>
        <IconTile icon={row.icon} />
        <div style={{ marginLeft: 12, flex: 1, minWidth: 0 }}>
          <p style={txt(15, 20, 500, INK[900])}>{row.title}</p>
          <p style={{ ...txt(13, 18, 400, INK[500]), marginTop: 2 }}>{row.detail}</p>
          {row.reminder && row.on > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, opacity: row.on }}>
              <Lucide name="bell" size={12} color={VIOLET[700]} strokeWidth={2.2} />
              <span style={txt(12, 16, 500, VIOLET[700])}>{row.reminder}</span>
            </div>
          ) : null}
        </div>
        {row.reminder ? <div style={{ marginLeft: 12 }}><PillSwitch on={row.on} id={`switch-${row.key}`} pressed={pressed} /></div> : null}
      </div>
    </div>
  );
}

export function PatientPlan({ s }: { s: PatientPlanState }) {
  const reminders = s.rows.filter((r) => r.reminder && r.on > 0.5).length;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const bar = clamp((s.scrollY - 40) / 56);
  const title = clamp((s.scrollY - 72) / 32);
  return (
    <div style={{ position: 'absolute', inset: 0, background: CANVAS, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, paddingTop: SCREEN.top + 48, transform: `translateY(${(-s.scrollY).toFixed(2)}px)` }}>
        <Hero s={s} />
        <div data-pane="plan" style={{ margin: '0 20px 24px', padding: 16, display: 'flex', flexDirection: 'column', gap: 18, background: MIST, borderRadius: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
            <p style={txt(20, 26, 700, INK[900], F.brand)}>Seu plano</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, borderRadius: 999, background: '#FFFFFF', padding: '4px 10px', opacity: reminders > 0 ? 1 : 0.0 }}>
              <Lucide name="bell" size={13} color={VIOLET[700]} strokeWidth={2.2} />
              <span style={txt(12, 16, 500, INK[900])}>
                {reminders} {reminders === 1 ? 'lembrete' : 'lembretes'}
              </span>
            </div>
          </div>
          <div>
            <p style={{ ...txt(12, 16, 500, VIOLET[700]), textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8, padding: '0 4px' }}>Das orientações da consulta</p>
            <div data-plan-group style={{ background: '#FFFFFF', borderRadius: 16, overflow: 'hidden' }}>
              {s.rows.map((row, i) => (row.p > 0 ? <Row key={row.key} row={row} first={i === 0} pressed={s.pressed === `switch-${row.key}`} /> : null))}
            </div>
            <p style={{ ...txt(13, 19, 400, INK[500]), marginTop: 8, padding: '0 4px' }}>{s.note}</p>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SCREEN.top + 48, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: `${String(SCREEN.top)}px 20px 0` }}>
        <div style={{ position: 'absolute', inset: 0, background: CANVAS, borderBottom: `1px solid ${INK[100]}`, opacity: bar }} />
        <div style={{ position: 'relative', width: 44, height: 44, marginLeft: -10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Lucide name="chevronLeft" size={24} color={INK[900]} strokeWidth={2.2} />
        </div>
        <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', gap: 8, opacity: title, transform: `translateY(${((1 - title) * 8).toFixed(2)}px)` }}>
          <Img src={staticFile(s.doctor.photo)} style={{ width: 28, height: 28, borderRadius: 14, objectFit: 'cover' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={txt(15, 20, 700, INK[900])}>Consulta concluída</p>
            <p style={txt(12, 16, 400, INK[500])}>{s.doctor.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
