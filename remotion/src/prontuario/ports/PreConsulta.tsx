import type { CSSProperties, ReactNode } from 'react';
import { Video01Icon } from '@hugeicons/core-free-icons';
import { PatientPhoto } from '../../jornada/kit/photo';
import { ANAMNESE, PATIENT } from '../../jornada/kit/story';
import { StatusIcons } from '../../jornada/ports/PhoneShell';
import { AiOrb } from './AiOrb';
import { HugeIcon } from './HugeIcon';
import { F, R, SCREEN, T } from './mobile';

export type PreConsultaState = { resolve: number; t: number; pressed: number; dim: number };

const RESPOSTAS_VISIBLE = 400;

export const PRE_CONSULTA_SAMPLE: PreConsultaState = { resolve: 1, t: 90, pressed: 0, dim: 0 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const HAIR = 0.5;
const WELL_RADIUS = R.card - 8;
const FONT_MEDIUM = 500;

export const fontText = (size: number, weight: number, lineHeight?: number): CSSProperties => ({
  fontFamily: F.text,
  fontSize: size,
  fontWeight: weight,
  lineHeight: lineHeight === undefined ? undefined : `${String(lineHeight)}px`,
});

export function StatusBar({ color, time }: { color: string; time: string }) {
  return (
    <>
      <span data-statusbar style={{ position: 'absolute', left: 36, top: 18, height: 22, ...fontText(16, 600, 22), color, zIndex: 70 }}>{time}</span>
      <StatusIcons color={color} />
    </>
  );
}

export function BackChevron() {
  return (
    <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={T.foreground} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: -2 }}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function RowChevron() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={T.mutedForeground} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function Panel({ title, action, children }: { title?: string; action?: string; children: ReactNode }) {
  return (
    <div style={{ margin: '0 16px', padding: 8, borderRadius: R.card, background: T.tile, boxSizing: 'border-box' }}>
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 36, padding: '0 12px 4px', boxSizing: 'border-box' }}>
          <span style={{ ...fontText(14, FONT_MEDIUM, 20), color: T.foregroundBody }}>{title}</span>
          {action ? <span style={{ ...fontText(13, FONT_MEDIUM, 18), color: T.mutedForeground }}>{action}</span> : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function Well({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ borderRadius: WELL_RADIUS, background: T.card, overflow: 'hidden', ...style }}>{children}</div>;
}

export function WellDivider() {
  return <div style={{ height: HAIR, margin: '0 12px', background: T.border }} />;
}

export function WellRow({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 52, padding: '10px 14px', boxSizing: 'border-box' }}>
      <div style={{ flex: 1, minWidth: 0, ...fontText(15, FONT_MEDIUM, 20), color: T.foreground }}>{label}</div>
      <RowChevron />
    </div>
  );
}

export function PatientWords({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ ...fontText(13, FONT_MEDIUM, 17), color: T.mutedForeground }}>Motivo da consulta</span>
      <span style={{ ...fontText(15, 400, 22), color: T.foreground, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{`“${text}”`}</span>
    </div>
  );
}

function FactRow({ label, danger, children }: { label: string; danger?: boolean; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', gap: 12, padding: '10px 0' }}>
      <span style={{ width: 96, flexShrink: 0, ...fontText(13, FONT_MEDIUM, 20), color: danger ? T.destructiveStrong : T.mutedForeground }}>{label}</span>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}

export function AnamneseWell() {
  return (
    <Well>
      <div style={{ padding: 14 }}>
        <PatientWords text={ANAMNESE.answer} />
      </div>
      <WellDivider />
      <div style={{ padding: '4px 14px' }}>
        <FactRow label="Dor">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ ...fontText(14, 400, 20), color: T.foreground }}>Cabeça</span>
              <span style={{ ...fontText(13, FONT_MEDIUM, 18), color: T.warning }}>{ANAMNESE.pain}</span>
            </div>
            <div style={{ height: 6, borderRadius: 3, overflow: 'hidden', background: T.tile }}>
              <div style={{ width: '60%', height: '100%', borderRadius: 3, background: T.warning }} />
            </div>
          </div>
        </FactRow>
        <FactRow label="Alergias" danger>
          <span style={{ ...fontText(14, FONT_MEDIUM, 20), color: T.destructiveStrong }}>{PATIENT.allergy}</span>
        </FactRow>
        <FactRow label="Medicamentos">
          <span style={{ ...fontText(14, 400, 20), color: T.foreground }}>{PATIENT.medication}</span>
        </FactRow>
      </div>
      <WellDivider />
      <WellRow label="Ver anamnese completa" />
    </Well>
  );
}

function SummaryCard({ resolve, t }: { resolve: number; t: number }) {
  const out = clamp(1 - resolve * 3);
  const into = clamp((resolve - 1 / 3) / (2 / 3));
  const pulse = 0.5 - 0.2 * Math.cos((2 * Math.PI * t) / 48);
  return (
    <div data-lift="l1-resumo-ia" style={{ display: "flex", flexDirection: "column", gap: 6, padding: 14, borderRadius: WELL_RADIUS, background: T.primarySoft }}>
      <div style={{ position: 'relative', height: 20 }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 6, opacity: out }}>
          <AiOrb size={16} state="thinking" t={t} />
          <span style={{ ...fontText(13, FONT_MEDIUM, 18), color: T.primaryStrong }}>Resumindo a anamnese…</span>
        </div>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 6, opacity: into }}>
          <AiOrb size={16} state="idle" t={t} />
          <span style={{ ...fontText(13, FONT_MEDIUM, 18), color: T.primaryStrong }}>Resumo da IA</span>
        </div>
      </div>
      <div style={{ position: 'relative', height: 66 }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: 8, padding: '4px 0', boxSizing: 'border-box', opacity: out }}>
          {['96%', '88%', '54%'].map((width) => (
            <div key={width} style={{ width, height: 14, borderRadius: 8, background: T.border, opacity: pulse }} />
          ))}
        </div>
        <div style={{ position: 'absolute', inset: 0, ...fontText(15, 400, 22), color: T.foreground, opacity: into, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {ANAMNESE.summary.join(' ')}
        </div>
      </div>
    </div>
  );
}

const TABS = ['Anamnese', 'Plano da IA', 'Paciente', 'Consulta'];
const PROMPTS = ['Resumir o caso', 'Hipóteses diagnósticas', 'Perguntas ao paciente', 'Alergias e interações'];

function Callout() {
  return (
    <div style={{ margin: '0 16px', display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 14px 14px 16px', borderRadius: R.card, background: T.primarySoft }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={T.primary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
        </svg>
        <div style={{ flex: 1 }}>
          <div style={{ ...fontText(14, 700, 18), color: T.foreground }}>Pergunte sobre a anamnese</div>
          <div style={{ ...fontText(12, 400, 16), color: T.mutedForeground }}>A IA lê as respostas. O paciente não vê.</div>
        </div>
        <span style={{ width: 32, height: 32, borderRadius: 16, background: T.primary, display: 'grid', placeItems: 'center' }}>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {PROMPTS.map((title) => (
          <span key={title} style={{ minHeight: 32, display: 'inline-flex', alignItems: 'center', padding: '0 12px', borderRadius: 999, background: T.card, boxSizing: 'border-box', ...fontText(13, FONT_MEDIUM, 18), color: T.foreground }}>
            {title}
          </span>
        ))}
      </div>
    </div>
  );
}

function Fact({ label, children, dot }: { label?: string; children: ReactNode; dot?: boolean }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {dot ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: 3, background: T.success }} />
          <span style={{ ...fontText(12, 400, 16), color: T.successStrong }}>Pago</span>
        </div>
      ) : (
        <span style={{ ...fontText(12, 400, 16), color: T.mutedForeground }}>{label}</span>
      )}
      <span style={{ ...fontText(15, FONT_MEDIUM, 20), color: T.foreground, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{children}</span>
    </div>
  );
}

function FactDivider() {
  return <span style={{ width: HAIR, margin: '0 14px', background: T.border, alignSelf: 'stretch' }} />;
}

export function PreConsulta({ s }: { s: PreConsultaState }) {
  const press = clamp(s.pressed);
  const button = press > 0 ? `color-mix(in srgb, ${T.primaryStrong} ${String(press * 100)}%, ${T.primary})` : T.primary;
  return (
    <div style={{ position: 'absolute', inset: 0, background: T.card, color: T.foreground, fontFamily: F.text, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: SCREEN.top, height: 52, display: 'flex', alignItems: 'center', padding: '0 16px', boxSizing: 'border-box', zIndex: 10, background: T.card }}>
        <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <BackChevron />
        </div>
        <span style={{ marginLeft: 4, ...fontText(16, 700, 22), color: T.foreground }}>Pré-consulta</span>
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, top: SCREEN.top + 52, bottom: 0, overflow: 'hidden' }}>
        <div style={{ padding: '8px 20px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <PatientPhoto name={PATIENT.name} size={56} />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontFamily: F.brand, fontWeight: 500, fontSize: 24, lineHeight: '30px', color: T.foreground }}>{PATIENT.name}</span>
              <span style={{ ...fontText(14, 400, 20), color: T.mutedForeground }}>{`${PATIENT.sex} · ${String(PATIENT.age)} anos`}</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'stretch' }}>
            <Fact label="Quando">{PATIENT.slotLabel}</Fact>
            <FactDivider />
            <Fact label="Canal">Online · 30 min</Fact>
            <FactDivider />
            <Fact dot>R$ 180,00</Fact>
          </div>
        </div>

        <div style={{ position: 'relative', display: 'flex', gap: 22, padding: '0 20px', background: T.card, borderBottom: `${String(HAIR)}px solid ${T.border}` }}>
          {TABS.map((label, index) => (
            <div key={label} style={{ position: 'relative', height: 44, display: 'flex', alignItems: 'center', ...fontText(14, index === 0 ? 700 : FONT_MEDIUM, 18), color: index === 0 ? T.foreground : T.mutedForeground }}>
              {label}
              {index === 0 ? <span style={{ position: 'absolute', left: 0, right: 0, bottom: -HAIR, height: 2, borderRadius: 1, background: T.foreground }} /> : null}
            </div>
          ))}
        </div>

        <div style={{ paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Panel title="Respostas" action="Ver tudo">
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 8, borderRadius: WELL_RADIUS }}>
              <div data-pane="respostas" style={{ position: 'absolute', left: -4, right: -4, top: -4, height: RESPOSTAS_VISIBLE, borderRadius: WELL_RADIUS, pointerEvents: 'none' }} />
              <SummaryCard resolve={s.resolve} t={s.t} />
              <AnamneseWell />
            </div>
          </Panel>
          <Callout />
        </div>
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: `12px 16px ${String(SCREEN.bottom)}px`, boxSizing: 'border-box', background: T.card, borderTop: `${String(HAIR)}px solid ${T.border}`, zIndex: 20 }}>
        <div
          data-press="iniciar"
          style={{ height: 48, padding: '0 20px', borderRadius: 999, background: button, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transform: `scale(${String(1 - 0.02 * press)})`, ...fontText(15, FONT_MEDIUM, 20), color: '#fff' }}
        >
          <HugeIcon icon={Video01Icon} size={16} color="#fff" />
          Iniciar atendimento
        </div>
      </div>

      <StatusBar color={T.foreground} time="14:29" />
      <div style={{ position: 'absolute', inset: 0, background: T.ink950, opacity: 0.18 * clamp(s.dim), pointerEvents: 'none', zIndex: 90 }} />
    </div>
  );
}
