import type { CSSProperties, ReactNode } from 'react';
import * as site from '../../gen/site.cjs';
import { FONT } from '../kit/brand';
import { clamp01 } from '../kit/motion';
import { PatientPhoto } from '../kit/photo';
import { PATIENT } from '../kit/story';
import { APP } from './DeskChrome';
import { BORDER, MUTED, RING, TILE } from './AgendaDesk';

const { icons } = site as { icons: Record<string, (props: Record<string, unknown>) => ReactNode> };
const { CalendarIcon, CheckCircleIcon, ChevronDownIcon, ClockIcon, CloseIcon, SearchIcon, UserPlusIcon } = icons;

const row: CSSProperties = { display: 'flex', alignItems: 'center' };
const FOCUS_RING = '0 0 0 3px rgb(126 59 237 / 0.2)';

export const OWN_PATIENTS = [
  { name: 'Carla Mendes', email: 'carla.mendes@email.com' },
  { name: 'Helena Prado', email: 'helena.prado@email.com' },
  { name: 'João Pereira', email: 'joao.pereira@email.com' },
  { name: 'Lúcia Ramos', email: 'lucia.ramos@email.com' },
  { name: PATIENT.name, email: PATIENT.email },
  { name: 'Pedro Alves', email: 'pedro.alves@email.com' },
] as const;

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return <PatientPhoto name={name} size={size} />;
}

export function SheetFrame({ open, width, title, subtitle, subtitleId, closeId, footer, children, z = 40, dim = 0.4, part, pane }: { open: number; width: number; title: string; subtitle: string; subtitleId?: string; closeId?: string; footer?: ReactNode; children: ReactNode; z?: number; dim?: number; part?: string; pane?: string }) {
  if (open < 0) return null;
  const p = clamp01(open);
  return (
    <div data-part={part} style={{ position: 'absolute', inset: 0, zIndex: z, overflow: 'hidden', visibility: p <= 0 ? 'hidden' : 'visible' }}>
      <div style={{ position: 'absolute', inset: 0, background: `rgb(14 13 19 / ${(dim * p).toFixed(3)})` }} />
      <section
        data-pane={pane}
        style={{ position: 'absolute', top: 8, right: 8, bottom: 8, width, display: 'flex', flexDirection: 'column', boxSizing: 'border-box', borderRadius: 20, background: '#ffffff', overflow: 'hidden', boxShadow: '0 8px 24px #17151e1a, 0 2px 6px #17151e0d', transform: `translateX(${((1 - p) * (width + 16)).toFixed(2)}px)`, fontFamily: FONT.body, color: APP.ink }}
      >
        <header style={{ ...row, alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, padding: '20px 20px 16px 24px', borderBottom: `1px solid ${BORDER}`, flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <h2 style={{ margin: 0, fontFamily: FONT.display, fontSize: 18, lineHeight: '24px', fontWeight: 600, letterSpacing: '-0.01em' }}>{title}</h2>
            <p data-part={subtitleId} style={{ margin: 0, fontSize: 14, lineHeight: '20px', color: MUTED }}>
              {subtitle}
            </p>
          </div>
          <span data-press={closeId} style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: 999, color: MUTED }}>
            <CloseIcon size={16} />
          </span>
        </header>
        <div style={{ position: 'relative', flexGrow: 1, minHeight: 0, padding: 24 }}>{children}</div>
        {footer ? <footer style={{ ...row, justifyContent: 'flex-end', gap: 8, padding: '16px 24px', borderTop: `1px solid ${BORDER}`, flexShrink: 0 }}>{footer}</footer> : null}
      </section>
    </div>
  );
}

export function Field({ label, description, children, part, style }: { label: string; description?: string; children: ReactNode; part?: string; style?: CSSProperties }) {
  return (
    <div data-part={part} style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0, ...style }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>{label}</span>
        {description ? <span style={{ fontSize: 12, lineHeight: '16px', color: MUTED }}>{description}</span> : null}
      </div>
      {children}
    </div>
  );
}

export function Control({ children, focused = false, press, style }: { children: ReactNode; focused?: boolean; press?: string; style?: CSSProperties }) {
  return (
    <div data-press={press} style={{ ...row, gap: 8, height: 40, boxSizing: 'border-box', padding: '0 12px', borderRadius: 12, background: '#ffffff', border: `1px solid ${focused ? APP.primary : BORDER}`, boxShadow: focused ? FOCUS_RING : 'none', fontSize: 14, lineHeight: '20px', color: APP.ink, minWidth: 0, ...style }}>
      {children}
    </div>
  );
}

export function Caret({ on }: { on: boolean }) {
  return <span style={{ width: 1.5, height: 18, marginLeft: 1, background: APP.ink, opacity: on ? 1 : 0, flexShrink: 0 }} />;
}

export function TextBox({ value, placeholder, focused, caret, press }: { value: string; placeholder?: string; focused?: boolean; caret?: boolean; press?: string }) {
  return (
    <Control focused={focused} press={press}>
      {value ? <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</span> : <span style={{ color: '#a29fb0', whiteSpace: 'nowrap' }}>{placeholder}</span>}
      {focused ? <Caret on={caret ?? true} /> : null}
    </Control>
  );
}

export function SelectBox({ value, placeholder, open = false, press }: { value?: string | null; placeholder?: string; open?: boolean; press?: string }) {
  return (
    <Control focused={open} press={press} style={{ justifyContent: 'space-between' }}>
      {value ? <span style={{ whiteSpace: 'nowrap' }}>{value}</span> : <span style={{ color: '#a29fb0' }}>{placeholder}</span>}
      <ChevronDownIcon size={16} style={{ color: MUTED, flexShrink: 0 }} />
    </Control>
  );
}

export function Menu({ children, style, part }: { children: ReactNode; style?: CSSProperties; part?: string }) {
  return (
    <div data-part={part} style={{ position: 'absolute', zIndex: 50, padding: 4, boxSizing: 'border-box', borderRadius: 12, background: '#ffffff', boxShadow: '0 4px 12px #17151e14, 0 1px 3px #17151e0d, 0 0 0 1px #e6e4ec', display: 'flex', flexDirection: 'column', gap: 2, ...style }}>
      {children}
    </div>
  );
}

export function MenuRow({ icon, label, description, hot, press }: { icon: ReactNode; label: string; description?: string; hot?: boolean; press?: string }) {
  return (
    <div data-press={press} style={{ ...row, gap: 12, height: 52, boxSizing: 'border-box', padding: '0 8px', borderRadius: 8, background: hot ? TILE : 'transparent', flexShrink: 0 }}>
      {icon}
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
        {description ? <span style={{ fontSize: 12, lineHeight: '16px', color: MUTED, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{description}</span> : null}
      </div>
    </div>
  );
}

export function PrimaryButton({ label, press, radius = 12, down = false }: { label: string; press?: string; radius?: number; down?: boolean }) {
  return (
    <span data-press={press} style={{ ...row, height: 40, boxSizing: 'border-box', padding: '0 16px', borderRadius: radius, background: APP.primary, color: '#ffffff', fontSize: 14, lineHeight: '20px', fontWeight: 500, transform: down ? 'scale(0.97)' : 'none' }}>
      {label}
    </span>
  );
}

export function SecondaryButton({ label, press, small = false }: { label: string; press?: string; small?: boolean }) {
  return (
    <span data-press={press} style={{ ...row, height: small ? 32 : 40, boxSizing: 'border-box', padding: small ? '0 12px' : '0 16px', borderRadius: 999, background: '#ffffff', boxShadow: RING, color: APP.ink, fontSize: small ? 13 : 14, lineHeight: '20px', fontWeight: 500 }}>
      {label}
    </span>
  );
}

export type ToastItem = { id: string; text: string; enter: number; leave?: number };

export function Toasts({ items }: { items: readonly ToastItem[] }) {
  const live = items.filter((item) => item.enter > 0 && (item.leave ?? 0) < 1);
  if (live.length === 0) return null;
  return (
    <div style={{ position: 'absolute', right: 24, bottom: 24, zIndex: 80, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-end' }}>
      {live.map((item) => {
        const enter = clamp01(item.enter);
        const leave = clamp01(item.leave ?? 0);
        return (
          <div
            key={item.id}
            data-part={`toast-${item.id}`}
            style={{ ...row, alignItems: 'flex-start', gap: 10, width: 356, boxSizing: 'border-box', padding: '12px 14px', borderRadius: 12, background: '#f5f0fe', color: '#5a1bb8', boxShadow: '0 0 0 1px #d6c3fb, 0 8px 24px rgb(23 21 30 / 0.1)', fontFamily: FONT.body, fontSize: 14, lineHeight: '20px', opacity: enter * (1 - leave), transform: `translateY(${String((1 - enter) * 12 + leave * 6)}px)` }}
          >
            <CheckCircleIcon size={18} style={{ marginTop: 1, flexShrink: 0 }} />
            <span style={{ fontWeight: 500 }}>{item.text}</span>
          </div>
        );
      })}
    </div>
  );
}

export type NovaConsultaState = {
  open: number;
  picker: 'idle' | 'focus' | 'selected';
  menu: 'closed' | 'list' | 'gone';
  query: string;
  caret: boolean;
  hotRow: boolean;
  submitDown: boolean;
  filtered: boolean;
};

export const NOVA_IDLE: NovaConsultaState = { open: -1, picker: 'idle', menu: 'closed', query: '', caret: true, hotRow: false, submitDown: false, filtered: false };

export const SHEET_W = 520;

function PatientCard() {
  return (
    <div data-part="nova-patient" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: MUTED }}>Paciente</span>
      <div style={{ ...row, gap: 12, padding: 12, height: 60, boxSizing: 'border-box', borderRadius: 12, background: TILE }}>
        <Avatar name={PATIENT.name} />
        <div style={{ flexGrow: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{PATIENT.name}</p>
          <p style={{ margin: 0, fontSize: 12, lineHeight: '16px', color: MUTED, whiteSpace: 'nowrap' }}>{`${PATIENT.email} · ${String(PATIENT.age)} anos · ${PATIENT.phone}`}</p>
        </div>
        <SecondaryButton label="Trocar" small press="nova-trocar" />
      </div>
    </div>
  );
}

export function NovaConsultaSheet({ state }: { state: NovaConsultaState }) {
  const selected = state.picker === 'selected';
  const typing = state.picker === 'focus';
  return (
    <SheetFrame open={state.open} width={SHEET_W} title="Nova consulta" subtitle="Escolha o paciente, a data e o horário" closeId="nova-close" part="nova-sheet" pane="nova-consulta" z={40}>
      <form style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {selected ? (
          <div style={{ position: 'relative' }}>
            <PatientCard />
            {state.menu === 'gone' ? <Menu part="nova-menu" style={{ left: 0, right: 0, top: 80, visibility: state.menu === 'gone' ? 'hidden' : 'visible' }}>
                {OWN_PATIENTS.filter((patient) => !state.filtered || patient.name.toLowerCase().includes(state.query.trim().toLowerCase())).map((patient) => (
                  <MenuRow key={patient.email} press={patient.name === PATIENT.name ? 'row-maria' : undefined} hot={patient.name === PATIENT.name && state.hotRow} icon={<Avatar name={patient.name} />} label={patient.name} description={patient.email} />
                ))}
                <MenuRow
                  icon={
                    <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 999, background: '#f3edff', color: APP.primary, flexShrink: 0 }}>
                      <UserPlusIcon size={18} />
                    </span>
                  }
                  label={state.filtered && state.query ? `Cadastrar “${state.query}”` : 'Cadastrar novo paciente'}
                  description="Novo paciente na sua lista"
                />
              </Menu> : null}
          </div>
        ) : (
          <div style={{ position: 'relative' }}>
            <Field label="Paciente" part="nova-picker">
              <Control focused={typing} press="picker">
                <SearchIcon size={16} style={{ color: MUTED, flexShrink: 0 }} />
                {state.query ? <span style={{ whiteSpace: 'nowrap' }}>{state.query}</span> : <span style={{ color: '#a29fb0', whiteSpace: 'nowrap' }}>Buscar por nome ou e-mail</span>}
                {typing ? <Caret on={state.caret} /> : null}
              </Control>
            </Field>
            {state.menu !== 'closed' ? (
              <Menu part="nova-menu" style={{ left: 0, right: 0, top: 70, visibility: state.menu === 'gone' ? 'hidden' : 'visible' }}>
                {OWN_PATIENTS.filter((patient) => !state.filtered || patient.name.toLowerCase().includes(state.query.trim().toLowerCase())).map((patient) => (
                  <MenuRow key={patient.email} press={patient.name === PATIENT.name ? 'row-maria' : undefined} hot={patient.name === PATIENT.name && state.hotRow} icon={<Avatar name={patient.name} />} label={patient.name} description={patient.email} />
                ))}
                <MenuRow
                  icon={
                    <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 999, background: '#f3edff', color: APP.primary, flexShrink: 0 }}>
                      <UserPlusIcon size={18} />
                    </span>
                  }
                  label={state.filtered && state.query ? `Cadastrar “${state.query}”` : 'Cadastrar novo paciente'}
                  description="Novo paciente na sua lista"
                />
              </Menu>
            ) : null}
          </div>
        )}
        <Field label="Modalidade do registro">
          <SelectBox value="Consulta agendada" />
        </Field>
        <div data-part="nova-when" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Data da consulta">
            <Control style={{ justifyContent: 'space-between' }}>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>13/08/2026</span>
              <CalendarIcon size={16} style={{ color: MUTED }} />
            </Control>
          </Field>
          <Field label="Horário">
            <Control style={{ justifyContent: 'space-between' }}>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>14:30</span>
              <ClockIcon size={16} style={{ color: MUTED }} />
            </Control>
          </Field>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Tipo de consulta">
            <SelectBox value="Online" />
          </Field>
          <Field label="Especialidade">
            <SelectBox value={PATIENT.specialty} />
          </Field>
        </div>
        <Field label="Canal da consulta">
          <SelectBox value="Sala de reunião online" />
        </Field>
        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
          <PrimaryButton label="Criar consulta" press="criar" down={state.submitDown} />
        </div>
      </form>
    </SheetFrame>
  );
}
