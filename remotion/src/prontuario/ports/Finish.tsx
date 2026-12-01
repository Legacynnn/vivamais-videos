import type { CSSProperties, ReactNode } from 'react';
import { staticFile } from 'remotion';
import { CheckmarkCircle02Icon, RefreshIcon, SignatureIcon, Tick02Icon } from '@hugeicons/core-free-icons';
import { CID, PATIENT, RECEITA } from '../../jornada/kit/story';
import { StatusIcons } from '../../jornada/ports/PhoneShell';
import { AiOrb } from './AiOrb';
import { HugeIcon } from './HugeIcon';
import { F, R, SCREEN, T } from './mobile';

export type FinishState = {
  t: number;
  scrollY: number;
  review: 'idle' | 'running' | 'done';
  findingIn: number;
  sign: 'idle' | 'signing' | 'finishing';
  step: 2 | 3;
  stepSwap: number;
  bandSlot: number;
  enterX: number;
  pushedAway: number;
  pressed: 'gerar' | 'assinar' | 'concluir' | null;
};

export const FINISH_BAND = 108;
export const FINISH_HEADER = 91;
export const FINISH_FOOTER = 91;

const STEPS = ['Encerrar chamada', 'Revisar e assinar', 'Concluída'] as const;
const FINDING = 'Sinais de alarme não foram registrados nas orientações.';
const REVIEW_NOTE = 'O que ficou faltando para o objetivo da consulta e como deixar o registro melhor.';
const RUNNING = 'A IA está revisando o prontuário. Leva até 30 segundos.';
const CERTIFICATE = 'Certificado A1, válido até 31/03/2027: a assinatura sai direto daqui.';
const DONE_MESSAGE = `Documentos assinados e enviados para o app de ${PATIENT.first}.`;
const CLOCK = '14:48';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const text = (size: number, lineHeight: number, weight: number, color: string, extra?: CSSProperties): CSSProperties => ({
  fontFamily: F.text,
  fontSize: size,
  lineHeight: `${String(lineHeight)}px`,
  fontWeight: weight,
  color,
  margin: 0,
  ...extra,
});

const caption = (color: string, weight = 500): CSSProperties => text(12, 16, weight, color, { letterSpacing: 0.1 });

const serif = (color: string, extra?: CSSProperties): CSSProperties => ({
  fontFamily: F.document,
  fontSize: 15,
  lineHeight: '22px',
  fontWeight: 400,
  color,
  margin: 0,
  ...extra,
});

const hairline = `0.5px solid ${T.border}`;

function Spinner({ t, color }: { t: number; color: string }) {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, transform: `rotate(${String(t * 14)}deg)` }}>
      <circle cx={8} cy={8} r={6.5} stroke={color} strokeOpacity={0.25} strokeWidth={2} />
      <path d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

type ButtonProps = {
  label: string;
  tone: 'primary' | 'quiet' | 'plain';
  size: 'default' | 'compact';
  icon?: ReactNode;
  loading?: boolean;
  pressed?: boolean;
  grow?: boolean;
  disabled?: boolean;
  press?: string;
  t: number;
};

function SheetButton({ label, tone, size, icon, loading, pressed, grow, disabled, press, t }: ButtonProps) {
  const compact = size === 'compact';
  const height = compact ? 32 : tone === 'plain' ? 36 : 44;
  const padding = tone === 'plain' ? 8 : compact ? 12 : 16;
  const ink = tone === 'primary' ? T.card : tone === 'quiet' ? T.foreground : T.foregroundBody;
  const background = tone === 'primary' ? T.foreground : tone === 'quiet' ? (pressed ? T.muted : T.tile) : pressed ? T.tile : 'transparent';
  const labelStyle = compact ? caption(ink, tone === 'primary' ? 700 : 500) : text(14, 20, tone === 'primary' ? 700 : 500, ink);
  return (
    <span
      data-press={press}
      style={{
        height,
        padding: `0 ${String(padding)}px`,
        boxSizing: 'border-box',
        borderRadius: R.tile,
        background,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        flex: grow ? '1 1 0' : undefined,
        flexShrink: grow ? 1 : 0,
        opacity: disabled || loading ? 0.5 : pressed && tone === 'primary' ? 0.8 : 1,
        transform: pressed && tone !== 'plain' ? 'scale(0.97)' : undefined,
        whiteSpace: 'nowrap',
      }}
    >
      {loading ? <Spinner t={t} color={tone === 'primary' ? T.card : T.mutedForeground} /> : icon}
      <span style={labelStyle}>{label}</span>
    </span>
  );
}

function Section({ title, caption: note, children }: { title: string; caption?: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
        <span style={text(14, 20, 700, T.foreground)}>{title}</span>
        {note ? <span style={{ textAlign: 'right', ...caption(T.mutedForeground, 400) }}>{note}</span> : null}
      </div>
      {children}
    </div>
  );
}

function Dots({ view }: { view: 2 | 3 }) {
  const position = view === 2 ? 1 : 2;
  const finished = view === 3;
  const label = STEPS[Math.min(position, STEPS.length - 1)];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {STEPS.map((name, index) => {
          const done = index < position || finished;
          const active = index === position && !finished;
          return (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {index > 0 ? <span style={{ width: 16, height: 1, background: done || active ? T.foreground : T.border }} /> : null}
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: R.chip,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: done ? T.successSoft : active ? T.foreground : T.tile,
                }}
              >
                {done ? (
                  <HugeIcon icon={Tick02Icon} size={11} strokeWidth={2.5} color={T.successStrong} />
                ) : (
                  <span style={text(11, 14, 700, active ? T.card : T.mutedForeground)}>{String(index + 1)}</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <span style={{ flex: 1, minWidth: 0, ...text(13, 18, 700, T.foreground) }}>{label}</span>
    </div>
  );
}

function CheckRow({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: 44, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px' }}>
      <span style={{ width: 18, height: 18, borderRadius: R.chip, background: T.successSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <HugeIcon icon={Tick02Icon} size={10} strokeWidth={2.5} color={T.successStrong} />
      </span>
      <span style={{ flex: 1, minWidth: 0, ...text(13, 18, 400, T.foreground) }}>{children}</span>
    </div>
  );
}

function BeforeSigning() {
  return (
    <Section title="Antes de assinar">
      <div style={{ borderRadius: R.tile, background: T.tile, padding: '0 4px' }}>
        <CheckRow>{`CID principal · ${CID}`}</CheckRow>
        <div style={{ borderTop: hairline }}>
          <CheckRow>Lacunas preenchidas</CheckRow>
        </div>
      </div>
    </Section>
  );
}

function ReviewBlock({ s }: { s: FinishState }) {
  const running = s.review === 'running';
  const done = s.review === 'done';
  const landed = clamp(s.findingIn);
  return (
    <div data-pane="revisao" style={{ display: 'flex', flexDirection: 'column', gap: 8, borderRadius: R.tile, background: T.tile, padding: '12px 14px', boxSizing: 'border-box', height: running ? '100%' : undefined }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {running ? null : <AiOrb size={22} state="idle" t={s.t} />}
        <span style={{ flex: 1, ...text(14, 20, 700, T.foreground) }}>Revisão do prontuário</span>
        {done ? <SheetButton t={s.t} size="compact" tone="plain" label="Refazer" icon={<HugeIcon icon={RefreshIcon} size={14} color={T.mutedForeground} />} /> : null}
      </div>
      {running ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '0 12px' }}>
          <AiOrb size={40} state="thinking" t={s.t} />
          <p style={{ ...caption(T.mutedForeground, 400), textAlign: 'center' }}>{RUNNING}</p>
        </div>
      ) : null}
      {s.review === 'idle' ? (
        <>
          <p style={caption(T.mutedForeground, 400)}>{REVIEW_NOTE}</p>
          <div style={{ display: 'flex' }}>
            <SheetButton t={s.t} size="compact" tone="quiet" label="Gerar com IA" press="gerar" pressed={s.pressed === 'gerar'} />
          </div>
        </>
      ) : null}
      {done ? (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 0', opacity: landed, transform: `translateY(${String((1 - landed) * 8)}px)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: T.warning }} />
              <span style={caption(T.warningStrong)}>Importante · Lacuna</span>
            </div>
            <p style={serif(T.foreground)}>{FINDING}</p>
            <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
              <SheetButton t={s.t} size="compact" tone="quiet" label="Aceitar" />
              <SheetButton t={s.t} size="compact" tone="plain" label="Editar" />
              <SheetButton t={s.t} size="compact" tone="plain" label="Rejeitar" />
            </div>
          </div>
          <p style={{ ...caption(T.mutedForeground, 400), opacity: landed }}>1 em aberto</p>
        </>
      ) : null}
    </div>
  );
}

function Reviews({ s }: { s: FinishState }) {
  return (
    <Section title="Revisão da IA" caption="opcional">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'grid' }}>
          <div data-ghost="l8-revisao" style={{ gridArea: '1 / 1', visibility: 'hidden' }}>
            <ReviewBlock s={{ ...s, review: 'done', findingIn: 1, pressed: null }} />
          </div>
          <div data-lift="l8-revisao" style={{ gridArea: '1 / 1', alignSelf: s.review === 'running' ? 'stretch' : 'start', borderRadius: R.tile }}>
            <ReviewBlock s={s} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 4 }}>
          <AiOrb size={18} state="idle" t={s.t} />
          <SheetButton t={s.t} size="default" tone="plain" label="Revisar com a IA e ver versões alternativas" />
        </div>
      </div>
    </Section>
  );
}

type DocState = 'signed' | 'signing' | 'unsigned';

const STATE_LABEL: Record<DocState, string> = { signed: 'Assinado', signing: 'Assinando…', unsigned: 'Ver prévia' };

function DocRow({ icon, name, detail, state, trailing, first }: { icon: string; name: string; detail: string; state: DocState; trailing?: ReactNode; first: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: first ? 'none' : hairline }}>
      <div style={{ flex: 1, minWidth: 0, minHeight: 60, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
        <img src={staticFile(icon)} width={36} height={36} style={{ display: 'block', flexShrink: 0, objectFit: 'contain' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ ...text(13, 18, 700, T.foreground), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</p>
          <p style={{ ...caption(T.mutedForeground, 400), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{detail}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          {state === 'signed' ? <HugeIcon icon={Tick02Icon} size={12} strokeWidth={2.5} color={T.successStrong} /> : null}
          <span style={caption(state === 'signed' ? T.successStrong : T.mutedForeground)}>{STATE_LABEL[state]}</span>
        </div>
      </div>
      {trailing}
    </div>
  );
}

function Documents({ state, cancel, t }: { state: DocState; cancel: boolean; t: number }) {
  return (
    <div style={{ borderRadius: R.tile, background: T.tile, padding: '0 12px' }}>
      <DocRow
        first
        icon="prontuario/doc-receita.webp"
        name="Receita Simples"
        detail={RECEITA.drug}
        state={state}
        trailing={cancel ? <SheetButton t={t} size="compact" tone="plain" label="Cancelar" disabled={state === 'signing'} /> : null}
      />
      <DocRow first={false} icon="prontuario/doc-prontuario.png" name="Prontuário completo" detail="Com a evolução; vai ao paciente só se você enviar" state={state} />
    </div>
  );
}

function NativeSwitch() {
  return (
    <span style={{ width: 51, height: 31, borderRadius: 16, background: T.foregroundSubtle, position: 'relative', flexShrink: 0 }}>
      <span style={{ position: 'absolute', left: 2, top: 2, width: 27, height: 27, borderRadius: 14, background: 'white', boxShadow: '0 2px 4px rgb(0 0 0 / 0.2)' }} />
    </span>
  );
}

function PatientBlock() {
  return (
    <Section title="Paciente">
      <div style={{ borderRadius: R.tile, background: T.tile }}>
        <p style={{ padding: '10px 14px', ...text(13, 18, 400, T.foreground) }}>
          <span style={{ color: T.mutedForeground }}>Recebe no app: </span>
          Receita Simples, Orientações
        </p>
        <div style={{ minHeight: 48, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderTop: hairline }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={text(13, 18, 500, T.foreground)}>Enviar prontuário completo</p>
            <p style={caption(T.mutedForeground, 400)}>Com a evolução, depois de assinado</p>
          </div>
          <NativeSwitch />
        </div>
      </div>
    </Section>
  );
}

function ReviewBody({ s }: { s: FinishState }) {
  return (
    <>
      <Dots view={2} />
      <BeforeSigning />
      <Reviews s={s} />
      <Section title="Saem como PDF assinado" caption={s.sign === 'finishing' ? 'todos assinados' : '2 de 2 sem assinatura'}>
        <Documents state={s.sign === 'idle' ? 'unsigned' : s.sign === 'signing' ? 'signing' : 'signed'} cancel t={s.t} />
      </Section>
      <PatientBlock />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <HugeIcon icon={SignatureIcon} size={14} color={T.mutedForeground} />
        <span style={{ flex: 1, ...text(13, 18, 400, T.mutedForeground) }}>{CERTIFICATE}</span>
      </div>
    </>
  );
}

function DoneBody({ t }: { t: number }) {
  return (
    <>
      <Dots view={3} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <HugeIcon icon={CheckmarkCircle02Icon} size={20} color={T.successStrong} />
        <span style={{ flex: 1, ...text(15, 22, 400, T.foregroundBody) }}>{DONE_MESSAGE}</span>
      </div>
      <Section title="Documentos" caption="toque para abrir">
        <Documents state="signed" cancel={false} t={t} />
      </Section>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderRadius: R.control, background: T.tile, padding: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span style={text(13, 18, 400, T.mutedForeground)}>Duração</span>
          <span style={text(13, 18, 500, T.foreground)}>18 min</span>
        </div>
      </div>
      <p style={text(13, 18, 400, T.mutedForeground)}>Para corrigir, faça uma retificação pelo histórico da consulta. O original fica guardado.</p>
    </>
  );
}

function Header({ title, opacity }: { title: string; opacity: number }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: FINISH_HEADER, background: T.card, zIndex: 5 }}>
      <div style={{ position: 'absolute', left: 16, right: 16, top: SCREEN.top, height: 44, display: 'flex', alignItems: 'center' }}>
        <span style={{ width: 90, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={T.foreground} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: -6 }}>
            <path d="m15 18-6-6 6-6" />
          </svg>
        </span>
        <span style={{ flex: 1, textAlign: 'center', opacity, ...text(17, 22, 500, T.foreground) }}>{title}</span>
        <span style={{ width: 90, flexShrink: 0 }} />
      </div>
    </div>
  );
}

export function Finish({ s }: { s: FinishState }) {
  const swap = clamp(s.stepSwap);
  const view: 2 | 3 = s.step === 3 && swap >= 0.2 ? 3 : 2;
  const oldOut = s.step === 3 ? clamp(swap / 0.2) : 0;
  const oldOpacity = view === 2 ? 1 - oldOut : 0;
  const newOpacity = view === 3 ? 1 - (1 - clamp((swap - 0.2) / 0.667)) ** 3 : 0;
  const rise = (1 - newOpacity) * 12;
  const band = FINISH_BAND * clamp(s.bandSlot);
  const top = FINISH_HEADER;
  const bottom = SCREEN.h - FINISH_FOOTER;
  const enter = clamp(s.enterX);
  const shift = (1 - enter) * SCREEN.w - clamp(s.pushedAway) * 0.3 * SCREEN.w;
  const label =
    view === 3 ? 'Concluir' : s.sign === 'signing' ? 'Assinando…' : s.sign === 'finishing' ? 'Finalizando…' : 'Assinar e finalizar';
  const busy = s.sign !== 'idle' && view === 2;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: T.card,
        overflow: 'hidden',
        transform: `translateX(${String(shift)}px)`,
        boxShadow: enter < 1 ? '-8px 0 28px rgb(13 12 18 / 0.1)' : undefined,
        fontFamily: F.text,
      }}
    >
      <span data-statusbar style={{ position: 'absolute', left: 36, top: 14, zIndex: 70, ...text(16, 22, 600, T.foreground) }}>{CLOCK}</span>
      <StatusIcons color={T.foreground} />
      <Header title={view === 3 ? 'Consulta finalizada' : 'Finalizar consulta'} opacity={1} />
      <div style={{ position: 'absolute', left: 0, right: 0, top, height: bottom - top, overflow: 'hidden' }}>
        {oldOpacity > 0 ? (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${String(band - s.scrollY - oldOut * 8)}px)`, opacity: oldOpacity, paddingTop: 20, paddingBottom: 48 }}>
            <p style={text(14, 20, 400, T.foregroundBody, { margin: '0 20px 16px' })}>{`${PATIENT.name} · 18 min`}</p>
            <div style={{ margin: '0 20px', display: 'flex', flexDirection: 'column', gap: 24 }}>
              <ReviewBody s={s} />
            </div>
          </div>
        ) : null}
        {newOpacity > 0 ? (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${String(rise)}px)`, opacity: newOpacity, paddingTop: 20, paddingBottom: 48 }}>
            <p style={text(14, 20, 400, T.foregroundBody, { margin: '0 20px 16px' })}>{`${PATIENT.name} · 18 min`}</p>
            <div style={{ margin: '0 20px', display: 'flex', flexDirection: 'column', gap: 24 }}>
              <DoneBody t={s.t} />
            </div>
          </div>
        ) : null}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: FINISH_FOOTER,
          boxSizing: 'border-box',
          background: T.background,
          borderTop: hairline,
          padding: '12px 20px 34px',
          display: 'flex',
          gap: 10,
          zIndex: 5,
        }}
      >
        <div style={{ flex: 1, display: 'flex' }}>
          <SheetButton
            t={s.t}
            size="default"
            tone="primary"
            grow
            label={label}
            press={view === 3 ? 'concluir' : 'assinar'}
            pressed={s.pressed === (view === 3 ? 'concluir' : 'assinar')}
            loading={busy}
            icon={view === 2 && !busy ? <HugeIcon icon={SignatureIcon} size={16} color={T.card} /> : undefined}
          />
        </div>
      </div>
    </div>
  );
}

export const FINISH_SAMPLE: FinishState = {
  t: 0,
  scrollY: 0,
  review: 'idle',
  findingIn: 1,
  sign: 'idle',
  step: 2,
  stepSwap: 1,
  bandSlot: 1,
  enterX: 1,
  pushedAway: 0,
  pressed: null,
};

export const FINISH_REVIEW_SAMPLE: FinishState = { ...FINISH_SAMPLE, scrollY: 260, review: 'done' };

export const FINISH_DONE_SAMPLE: FinishState = { ...FINISH_SAMPLE, step: 3, bandSlot: 0 };
