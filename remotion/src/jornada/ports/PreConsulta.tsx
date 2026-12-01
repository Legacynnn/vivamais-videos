import type { CSSProperties, ReactNode } from 'react';
import { FONT } from '../kit/brand';
import { ANAMNESE, ANAMNESE_QA, MARIA, PATIENT, RESUMO_IA, type PlanGroup, type PlanItem, type PlanPriority } from '../kit/story';
import { PatientPhoto } from '../kit/photo';
import { APP } from './DeskChrome';
import { Caret, Icon, Orb, SalaCtx, Shimmer, VIOLET, clamp01, usePress } from './SalaParts';

export const PRE_LEFT = { x: 48, y: 128, w: 508 };
export const PRE_PLAN = { x: 596, y: 104, w: 560, h: 628 };

const PRIMARY_STRONG = VIOLET[700];
const WARNING = { soft: '#fef3c7', strong: '#b45309', base: '#f59e0b' };
const DANGER = { soft: '#fee2e2', strong: '#b91c1c', base: '#ef4444' };

const KIND_SHORT: Record<PlanGroup, string> = {
  Perguntar: 'Perguntar',
  'Diagnósticos a atentar': 'Atentar',
  'Informações importantes': 'Saber',
  Verificar: 'Examinar',
};

const LEVEL: Record<PlanPriority, { text: string; dot: string }> = {
  Crítico: { text: DANGER.strong, dot: DANGER.base },
  Importante: { text: WARNING.strong, dot: WARNING.base },
  Informativo: { text: APP.muted, dot: '#d2cfdb' },
};

export type PreRow = { item: PlanItem; arrive: number };

export type PrePlan = {
  rows: readonly PreRow[];
  generating: boolean;
  summary?: string;
  summaryArrive?: number;
  sources: string;
  scroll: number;
};

export type PreProps = {
  frame: number;
  answered: boolean;
  sent: boolean;
  paid: boolean;
  tip: number;
  summaryText: string | null;
  answeredAt: string;
  roomLine: string;
  plan: PrePlan;
  hover?: string | null;
  pressed?: string | null;
  ai?: PreAi;
};

export type PreAi = { open: number; draft: string; focused: boolean; asked: boolean; thinking: boolean; reveal: number };

const text = (size: number, line: number, weight = 400, color: string = APP.ink): CSSProperties => ({ margin: 0, fontSize: size, lineHeight: `${String(line)}px`, fontWeight: weight, color });
const display = (size: number, line: number): CSSProperties => ({ ...text(size, line, 600), fontFamily: FONT.display, letterSpacing: '-0.01em' });
const flex = (gap = 0): CSSProperties => ({ display: 'flex', alignItems: 'center', gap });

function PShimmer({ children, frame, base = PRIMARY_STRONG, style }: { children: ReactNode; frame: number; base?: string; style?: CSSProperties }) {
  const position = 160 - ((frame * 4) % 260);
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(100deg, ${base} 0%, ${base} 40%, ${VIOLET[300]} 50%, ${base} 60%, ${base} 100%)`,
        backgroundSize: '250% 100%',
        backgroundPosition: `${String(position)}% 0`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        color: 'transparent',
        ...style,
      }}
    >
      {children}
    </span>
  );
}

function Skeleton({ frame, w, h, index = 0, style }: { frame: number; w: number | string; h: number; index?: number; style?: CSSProperties }) {
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin((frame + index * 7) * 0.09));
  return <span style={{ display: 'block', width: w, height: h, borderRadius: 6, background: '#ebe9f0', opacity: pulse, flexShrink: 0, ...style }} />;
}

function Button({ id, label, icon, variant = 'ghost', size = 'sm', disabled, loading, frame, style }: { id: string; label: ReactNode; icon?: ReactNode; variant?: 'ghost' | 'primary' | 'plain'; size?: 'sm' | 'md'; disabled?: boolean; loading?: boolean; frame: number; style?: CSSProperties }) {
  const press = usePress(id);
  const look: CSSProperties =
    variant === 'primary'
      ? { background: press.isHover ? VIOLET[600] : VIOLET[500], color: '#ffffff', opacity: disabled ? 0.5 : 1 }
      : variant === 'plain'
        ? { background: '#ffffff', color: press.isHover ? VIOLET[500] : APP.ink }
        : { background: press.isHover ? APP.tile : 'transparent', color: APP.ink };
  return (
    <span
      data-press={id}
      style={{
        ...flex(size === 'sm' ? 6 : 8),
        justifyContent: 'center',
        flexShrink: 0,
        borderRadius: 999,
        height: 32,
        padding: size === 'sm' ? '0 12px' : '0 16px',
        fontSize: size === 'sm' ? 13 : 14,
        lineHeight: '16px',
        fontWeight: 500,
        whiteSpace: 'nowrap',
        transform: press.isPressed ? 'scale(0.97)' : undefined,
        ...look,
        ...style,
      }}
    >
      {loading ? <span style={{ width: 14, height: 14, borderRadius: 999, border: '2px solid rgb(255 255 255 / 0.3)', borderTopColor: '#ffffff', transform: `rotate(${String(frame * 18)}deg)` }} /> : icon}
      {label}
    </span>
  );
}

function Chip({ label, done, suffix, action, frame, tip }: { label: string; done?: boolean; suffix?: string; action?: string; frame: number; tip?: { text: string; show: number } }) {
  const tone = done ? { bg: VIOLET[100], fg: VIOLET[700] } : { bg: WARNING.soft, fg: WARNING.strong };
  return (
    <li data-part={`chip-${label.toLowerCase()}`} style={{ ...flex(6), position: 'relative', height: 32, borderRadius: 999, padding: action ? '0 4px 0 10px' : '0 12px 0 10px', background: tone.bg, color: tone.fg, ...text(12, 16, 500, tone.fg), listStyle: 'none' }}>
      <Icon name={done ? 'CheckIcon' : 'AlertCircleIcon'} size={13} />
      {label}
      {suffix ? <span style={{ fontWeight: 400, opacity: 0.8 }}>· {suffix}</span> : null}
      {action ? <Button id={action} label="Lembrar" variant="plain" frame={frame} style={{ height: 24, padding: '0 10px', marginLeft: 4, fontSize: 12 }} /> : null}
      {tip && tip.show > 0 ? (
        <span
          style={{
            position: 'absolute',
            left: 0,
            top: 40,
            zIndex: 20,
            whiteSpace: 'nowrap',
            padding: '4px 8px',
            borderRadius: 5,
            background: '#f6f6f8',
            border: '1px solid rgb(0 0 0 / 0.18)',
            boxShadow: '0 2px 8px rgb(0 0 0 / 0.18)',
            color: '#1d1d1f',
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
            fontSize: 12,
            lineHeight: '16px',
            fontWeight: 400,
            opacity: clamp01(tip.show),
          }}
        >
          {tip.text}
        </span>
      ) : null}
    </li>
  );
}

function Strip({ s }: { s: PreProps }) {
  const pending = !s.answered;
  return (
    <section data-ledger="B.to" style={{ position: 'absolute', left: 24, top: 24, width: 1132, height: 80, boxSizing: 'border-box', ...flex(16), paddingBottom: 12, borderBottom: `1px solid ${APP.border}` }}>
      <PatientPhoto name={PATIENT.name} size={36} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flexGrow: 1 }}>
        <h2 style={{ ...display(17, 22), whiteSpace: 'nowrap' }}>{PATIENT.name}</h2>
        <p style={{ ...text(13, 20, 400, APP.muted), whiteSpace: 'nowrap' }}>{[`${String(PATIENT.age)} anos`, PATIENT.sex, PATIENT.specialty, PATIENT.mode].join(' · ')}</p>
      </div>
      {!s.paid || pending ? (
        <ul style={{ ...flex(6), margin: 0, padding: 0 }}>
          {!s.paid ? <Chip label="Pagamento" frame={s.frame} /> : null}
          {pending ? <Chip label="Anamnese" suffix={s.sent ? 'enviado' : undefined} action={s.sent ? undefined : 'lembrar'} frame={s.frame} tip={{ text: 'Sem anamnese a consulta é cancelada no horário', show: s.tip }} /> : null}
        </ul>
      ) : null}
      <div style={{ ...flex(12), flexShrink: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <span style={text(13, 20, 600)}>Hoje, {PATIENT.slot}</span>
          <span style={text(12, 16, 400, APP.muted)}>{s.roomLine}</span>
        </div>
        <Button id="entrar-sala" label="Entrar na sala" variant="primary" size="md" disabled={!s.paid} icon={<Icon name="VideoIcon" size={16} />} frame={s.frame} />
      </div>
    </section>
  );
}

function FactRow({ icon, label, danger, children, last }: { icon: string; label: string; danger?: boolean; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: last ? 'none' : `1px solid ${APP.tile}` }}>
      <span style={{ ...flex(), justifyContent: 'center', width: 28, height: 28, flexShrink: 0, borderRadius: 999, background: danger ? DANGER.soft : APP.tile, color: danger ? DANGER.strong : APP.ink }}>
        <Icon name={icon} size={14} />
      </span>
      <div style={{ display: 'flex', gap: 16, minWidth: 0, flexGrow: 1, paddingTop: 4 }}>
        <span style={{ ...text(15, 20, danger ? 500 : 400, danger ? DANGER.strong : APP.muted), width: 104, flexShrink: 0 }}>{label}</span>
        <div style={{ ...text(16, 22, 500), minWidth: 0, flexGrow: 1 }}>{children}</div>
      </div>
    </div>
  );
}

function Summary({ s }: { s: PreProps }) {
  const loading = s.summaryText === null;
  const done = !loading && s.summaryText === RESUMO_IA;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <p data-part="summary-label" style={{ ...flex(6), ...text(13, 16, 500, PRIMARY_STRONG), alignSelf: 'flex-start' }}>
        <Orb size={16} state={done ? 'idle' : 'thinking'} />
        {done ? 'Resumo da IA' : <PShimmer frame={s.frame}>Resumo da IA</PShimmer>}
      </p>
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '5px 0' }}>
          <Skeleton frame={s.frame} w="96%" h={14} index={0} />
          <Skeleton frame={s.frame} w="92%" h={14} index={1} />
          <Skeleton frame={s.frame} w="88%" h={14} index={2} />
          <Skeleton frame={s.frame} w="94%" h={14} index={3} />
          <Skeleton frame={s.frame} w="54%" h={14} index={4} />
        </div>
      ) : (
        <p data-part="summary-text" style={{ ...text(15, 21, 400), minHeight: 126, textWrap: 'pretty' }}>{s.summaryText}</p>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 2 }}>
        <p style={text(13, 16, 400, APP.muted)}>Nas palavras do paciente</p>
        <blockquote data-part="quote" style={{ ...text(15, 22, 400, APP.body), margin: 0, paddingLeft: 12, borderLeft: `2px solid ${APP.border}`, display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>“{ANAMNESE.answer}”</blockquote>
      </div>
    </div>
  );
}

function Facts() {
  return (
    <dl data-part="facts" style={{ margin: 0, display: 'flex', flexDirection: 'column', borderTop: `1px solid ${APP.border}` }}>
      <FactRow icon="FirstAidIcon" label="Dor">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
            <span style={{ fontWeight: 500 }}>Cabeça, Nuca</span>
            <span style={{ fontWeight: 600, color: WARNING.strong, fontVariantNumeric: 'tabular-nums' }}>6/10 · Moderada</span>
          </div>
          <div style={{ height: 6, borderRadius: 999, background: APP.tile, overflow: 'hidden' }}>
            <div style={{ width: '60%', height: '100%', borderRadius: 999, background: WARNING.base }} />
          </div>
          <span style={{ alignSelf: 'flex-start', padding: '3px 12px', borderRadius: 999, background: APP.tile, ...text(13, 16, 500) }}>Aperto</span>
          <span style={text(13, 18, 400, APP.muted)}>Como uma faixa apertando a cabeça</span>
        </div>
      </FactRow>
      <div data-part="fact-allergy">
        <FactRow icon="AlertTriangleIcon" label="Alergias" danger>
          <span style={{ fontWeight: 600, color: DANGER.strong }}>{MARIA.allergy.name}</span>
          <span style={{ fontWeight: 400, color: 'rgb(185 28 28 / 0.8)' }}> {MARIA.allergy.detail}</span>
        </FactRow>
      </div>
      <FactRow icon="PillIcon" label="Medicamentos" last>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {MARIA.medications.map((item) => (
            <span key={item.name}>
              <span style={{ fontWeight: 600 }}>{item.name}</span>
              {item.name.length < 30 ? <span style={{ fontWeight: 400, color: APP.body }}> {item.detail}</span> : null}
            </span>
          ))}
        </div>
      </FactRow>
    </dl>
  );
}

function Pills({ s }: { s: PreProps }) {
  const pill: CSSProperties = { ...flex(6), height: 36, padding: '0 14px', borderRadius: 999, background: APP.tile, ...text(15, 20, 500) };
  return (
    <div style={{ ...flex(8) }}>
      <span data-part="pill-ficha" style={pill}>
        <Icon name="HeartPulseIcon" size={14} style={{ color: APP.subtle }} />
        Ficha e exames
      </span>
      <span data-part="pill-historico" style={pill}>
        <Icon name="HistoryIcon" size={14} style={{ color: APP.subtle }} />
        Histórico
        <span style={{ fontWeight: 400, color: APP.muted, fontVariantNumeric: 'tabular-nums' }}>5</span>
      </span>
    </div>
  );
}

function AnamneseColumn({ s }: { s: PreProps }) {
  return (
    <div style={{ position: 'absolute', left: PRE_LEFT.x, top: PRE_LEFT.y, width: PRE_LEFT.w, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section data-ledger="E.subject" style={{ display: 'flex', flexDirection: 'column', gap: 20, height: s.answered ? 272 : undefined }}>
        <header data-part="anam-head" style={{ ...flex(12), height: 26 }}>
          <h2 style={{ ...display(20, 26), flexGrow: 1 }}>Anamnese</h2>
          {s.answered ? <span style={text(12, 16, 400, APP.muted)}>respondida {s.answeredAt}</span> : null}
          {s.answered ? <Button id="anamnese-ia" label="Perguntar à IA" icon={<Icon name="SparklesIcon" size={14} />} frame={s.frame} /> : null}
          <Button id="anamnese-abrir" label={s.answered ? 'Ver completa' : 'Abrir'} frame={s.frame} />
        </header>
        {s.answered ? <Summary s={s} /> : <p style={text(15, 20, 400, APP.muted)}>O paciente ainda não respondeu a anamnese.</p>}
      </section>
      {s.answered ? <Facts /> : null}
      <div data-part="anam-pills">
        <Pills s={s} />
      </div>
    </div>
  );
}

function LevelTag({ level, id }: { level: PlanPriority; id: string }) {
  return (
    <span data-part={id} style={{ ...flex(6), height: 28, padding: '0 8px', flexShrink: 0, borderRadius: 999, ...text(13, 16, 500, LEVEL[level].text) }}>
      <span style={{ width: 7, height: 7, borderRadius: 999, background: LEVEL[level].dot, flexShrink: 0 }} />
      {level}
      <Icon name="ChevronDownIcon" size={14} style={{ color: APP.muted }} />
    </span>
  );
}

function PlanRowView({ row, first }: { row: PreRow; first: boolean }) {
  const a = clamp01(row.arrive);
  return (
    <li style={{ listStyle: 'none', padding: '0 8px', borderRadius: 12, opacity: a, transform: `translateY(${String((1 - a) * 6)}px)`, filter: a < 1 ? `blur(${String((1 - a) * 4)}px)` : undefined }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: first ? '0 0 9px' : '9px 0' }}>
        <span style={{ ...flex(), justifyContent: 'center', width: 20, height: 24, marginLeft: -4, flexShrink: 0, color: APP.subtle, opacity: 0.6 }}>
          <Icon name="GripVerticalIcon" size={14} />
        </span>
        <span style={{ ...text(13, 16, 400, APP.muted), width: 76, flexShrink: 0, paddingTop: 4 }}>{KIND_SHORT[row.item.group]}</span>
        <span style={{ ...text(16, 24, 400), flexGrow: 1, minWidth: 0, textWrap: 'pretty' }}>{row.item.text}</span>
        <LevelTag level={row.item.priority} id={`level-${String(row.item.n)}`} />
      </div>
    </li>
  );
}

function Generating({ plan, frame }: { plan: PrePlan; frame: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ ...flex(12), position: 'relative', padding: '12px 16px', borderRadius: 12, background: VIOLET[100], boxShadow: '0 8px 28px -12px rgb(126 59 237 / 0.35)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <PShimmer frame={frame} style={{ fontSize: 14, lineHeight: '20px', fontWeight: 600 }}>
            Montando o plano com o caso de {PATIENT.first}
          </PShimmer>
          {plan.sources ? <p style={text(12, 16, 400, 'rgb(87 25 182 / 0.8)')}>Lendo {plan.sources}</p> : null}
        </div>
      </div>
      <ul style={{ margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
        {[0, 1, 2, 3].map((index) => (
          <li key={index} style={{ ...flex(12), listStyle: 'none', padding: '14px 8px', borderBottom: `1px solid ${APP.tile}` }}>
            <Skeleton frame={frame} w={56} h={10} index={index} />
            <Skeleton frame={frame} w={`${String(70 - index * 12)}%`} h={12} index={index} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function PlanColumn({ s }: { s: PreProps }) {
  const { plan } = s;
  const count = plan.rows.length;
  const quick: CSSProperties = { ...text(13, 16, 500, APP.body), padding: '6px 12px', borderRadius: 999, background: APP.tile, whiteSpace: 'nowrap' };
  return (
    <section data-ledger="pre.plan" data-part="plan-col" style={{ position: 'absolute', left: PRE_PLAN.x, top: PRE_PLAN.y, width: PRE_PLAN.w, height: PRE_PLAN.h, boxSizing: 'border-box', paddingLeft: 28, paddingTop: 20, paddingRight: 0, paddingBottom: 4, borderLeft: `1px solid ${APP.border}`, display: 'flex', flexDirection: 'column' }}>
      <header style={{ ...flex(10), flexShrink: 0, paddingBottom: 12 }}>
        <Orb size={22} state={plan.generating ? 'thinking' : 'idle'} />
        <span style={{ ...flex(4), flexGrow: 1, minWidth: 0 }}>
          <h2 style={display(18, 26)}>Plano da consulta</h2>
          <span style={{ ...flex(), justifyContent: 'center', width: 24, height: 24, color: APP.subtle }}>
            <Icon name="HelpCircleIcon" size={15} />
          </span>
        </span>
        {plan.generating ? (
          <PShimmer frame={s.frame} base={APP.muted} style={{ fontSize: 12, lineHeight: '16px', fontWeight: 400 }}>
            Montando…
          </PShimmer>
        ) : (
          <>
            {count > 0 ? <span style={{ ...text(12, 16, 400, APP.muted), fontVariantNumeric: 'tabular-nums' }}>{count === 1 ? '1 item' : `${String(count)} itens`}</span> : null}
            <Button id="regenerar" label="Regenerar" icon={<Icon name="RefreshIcon" size={14} />} frame={s.frame} />
          </>
        )}
      </header>
      {plan.summary && !plan.generating ? <p style={{ ...text(14, 20, 400, APP.body), flexShrink: 0, marginBottom: 12, opacity: clamp01(plan.summaryArrive ?? 1) }}>{plan.summary}</p> : null}
      <div style={{ flexGrow: 1, minHeight: 0, overflow: 'hidden', margin: '0 -8px', padding: '0 8px' }}>
        <div style={{ transform: `translateY(${String(-plan.scroll)}px)` }}>
          {plan.generating ? (
            <Generating plan={plan} frame={s.frame} />
          ) : (
            <>
              <ul style={{ margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                {plan.rows.map((row, index) => (
                  <PlanRowView key={row.item.n} row={row} first={index === 0} />
                ))}
              </ul>
              <div style={{ paddingTop: 4 }}>
                <Button id="plano-adicionar" label="Adicionar item" icon={<Icon name="PlusIcon" size={14} />} frame={s.frame} />
              </div>
            </>
          )}
        </div>
      </div>
      <footer style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0, paddingTop: 8 }}>
        <div data-part="plan-ask" style={{ ...flex(8), alignItems: 'flex-end', padding: '8px 8px 8px 10px', borderRadius: 12, border: `1px solid ${APP.border}`, background: '#ffffff', opacity: plan.generating ? 0.6 : 1 }}>
          <span style={{ marginBottom: 4, display: 'flex' }}>
            <Orb size={24} />
          </span>
          <span style={{ ...text(14, 20, 400, APP.subtle), flexGrow: 1, padding: '6px 0', minHeight: 20 }}>{plan.generating ? 'Peça uma mudança quando o plano estiver pronto…' : 'Pergunte ou peça uma mudança no plano…'}</span>
          <span style={{ ...flex(), justifyContent: 'center', width: 32, height: 32, flexShrink: 0, borderRadius: 999, background: VIOLET[500], color: '#ffffff', opacity: 0.5 }}>
            <Icon name="ArrowUpIcon" size={16} />
          </span>
        </div>
        {plan.generating ? null : (
          <ul style={{ ...flex(6), margin: 0, padding: 0, flexWrap: 'wrap' }}>
            {['Mais curto', 'Tirar o que a anamnese já respondeu', 'Foco em exames'].map((label) => (
              <li key={label} style={{ ...quick, listStyle: 'none' }}>
                {label}
              </li>
            ))}
          </ul>
        )}
      </footer>
    </section>
  );
}

const AI_W = 468;

function Answer({ reveal }: { reveal: number }) {
  const total = ANAMNESE_QA.intro.length + ANAMNESE_QA.bullets.reduce((sum, row) => sum + row.label.length + row.text.length, 0) + ANAMNESE_QA.close.length;
  let budget = Math.floor(total * clamp01(reveal));
  const take = (value: string) => {
    const out = value.slice(0, Math.max(0, budget));
    budget -= value.length;
    return out;
  };
  const intro = take(ANAMNESE_QA.intro);
  const rows = ANAMNESE_QA.bullets.map((row) => ({ label: take(row.label), text: take(row.text) }));
  const close = take(ANAMNESE_QA.close);
  const streaming = reveal < 1;
  return (
    <li data-part="pre-ai-answer" style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, ...text(15, 23, 400, APP.ink) }}>
      {intro ? <p style={{ margin: 0 }}>{intro}</p> : null}
      <ul style={{ margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {rows
          .filter((row) => row.label)
          .map((row) => (
            <li key={row.label} style={{ listStyle: 'none', display: 'flex', gap: 8 }}>
              <span style={{ width: 5, height: 5, borderRadius: 3, background: VIOLET[400], marginTop: 9, flexShrink: 0 }} />
              <span>
                <strong style={{ fontWeight: 600 }}>{row.label}</strong> {row.text}
              </span>
            </li>
          ))}
      </ul>
      {close ? <p style={{ margin: 0, color: APP.body }}>{close}</p> : null}
      {streaming ? <Caret /> : null}
    </li>
  );
}

function AiSide({ ai, frame }: { ai: PreAi; frame: number }) {
  const close = usePress('pre-ai-close');
  const open = clamp01(ai.open);
  if (open <= 0) return null;
  const caret = ai.focused && Math.floor(frame / 15) % 2 === 0;
  return (
    <section
      data-pane="pre-ai"
      aria-label="IA da consulta"
      style={{ position: 'absolute', top: 8, right: 8, bottom: 8, width: AI_W, zIndex: 20, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', borderRadius: 16, overflow: 'hidden', background: '#ffffff', boxShadow: '0 24px 64px -12px rgb(23 21 30 / 0.28), 0 0 0 1px rgb(0 0 0 / 0.05)', transform: `translateX(${((1 - open) * (AI_W + 24)).toFixed(2)}px)` }}
    >
      <header style={{ ...flex(10), height: 56, flexShrink: 0, padding: '0 10px 0 20px', boxShadow: `inset 0 -1px 0 ${APP.border}` }}>
        <Orb size={22} state={ai.thinking ? 'thinking' : 'idle'} />
        <h2 style={{ ...display(15, 20), flexShrink: 0 }}>IA da consulta</h2>
        <span style={{ ...text(12, 16, 400, APP.muted), flexGrow: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>sobre a anamnese de {PATIENT.first}</span>
        <span data-press="pre-ai-close" style={{ ...flex(), justifyContent: 'center', width: 32, height: 32, borderRadius: 8, color: APP.muted, background: close.isHover ? APP.tile : 'transparent', transform: close.isPressed ? 'scale(0.94)' : undefined }}>
          <Icon name="CloseIcon" size={14} />
        </span>
      </header>
      <ol style={{ margin: 0, padding: '22px 22px 12px', flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 18, overflow: 'hidden' }}>
        {ai.asked ? (
          <>
            <li style={{ listStyle: 'none', alignSelf: 'flex-end', maxWidth: 380, padding: '10px 14px', borderRadius: 10, background: APP.tile, ...text(15, 22) }}>{ANAMNESE_QA.question}</li>
            {ai.thinking ? (
              <li style={{ listStyle: 'none', ...flex(8), ...text(14, 20, 400, APP.muted) }}>
                <Orb size={20} state="thinking" />
                <Shimmer>Lendo anamnese, ficha e histórico…</Shimmer>
              </li>
            ) : (
              <Answer reveal={ai.reveal} />
            )}
          </>
        ) : (
          <li style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 40 }}>
            <Orb size={34} />
            <h3 style={{ ...display(21, 27) }}>Alguma dúvida na anamnese de {PATIENT.first}?</h3>
            <p style={text(14, 21, 400, APP.muted)}>A IA lê a anamnese, a ficha, os exames e o histórico. O que ela responder pode entrar no plano.</p>
          </li>
        )}
      </ol>
      <footer style={{ padding: '8px 16px 16px', flexShrink: 0 }}>
        <div data-press="pre-ai-composer" style={{ ...flex(8), alignItems: 'flex-end', padding: '8px 8px 8px 12px', borderRadius: 12, border: `1px solid ${ai.focused ? VIOLET[300] : APP.border}`, background: '#ffffff' }}>
          <span style={{ ...text(14, 20, 400, ai.draft ? APP.ink : APP.subtle), flexGrow: 1, padding: '6px 0', minHeight: 20 }}>
            {ai.draft || 'Pergunte sobre a anamnese…'}
            {caret ? <span style={{ display: 'inline-block', width: 1.5, height: 16, marginLeft: 1, verticalAlign: -3, background: APP.ink }} /> : null}
          </span>
          <span data-press="pre-ai-send" style={{ ...flex(), justifyContent: 'center', width: 32, height: 32, flexShrink: 0, borderRadius: 999, background: VIOLET[500], color: '#ffffff', opacity: ai.draft ? 1 : 0.5 }}>
            <Icon name="ArrowUpIcon" size={16} />
          </span>
        </div>
      </footer>
    </section>
  );
}

export function PreConsulta(props: PreProps) {
  return (
    <SalaCtx.Provider value={{ frame: props.frame, pressed: props.pressed ?? null, hover: props.hover ?? null }}>
      <div style={{ position: 'absolute', inset: 0, fontFamily: FONT.body, color: APP.ink }}>
        <span data-pane="header" style={{ position: 'absolute', left: 8, top: 8, width: 1164, height: 96, borderRadius: 16, pointerEvents: 'none' }} />
        <span data-pane="anamnese" style={{ position: 'absolute', left: 8, top: 104, width: 584, height: 628, borderRadius: 16, pointerEvents: 'none' }} />
        <span data-pane="plano" style={{ position: 'absolute', left: 592, top: 104, width: 580, height: 628, borderRadius: 16, pointerEvents: 'none' }} />
        <Strip s={props} />
        <AnamneseColumn s={props} />
        <PlanColumn s={props} />
        {props.ai ? <AiSide ai={props.ai} frame={props.frame} /> : null}
      </div>
    </SalaCtx.Provider>
  );
}
