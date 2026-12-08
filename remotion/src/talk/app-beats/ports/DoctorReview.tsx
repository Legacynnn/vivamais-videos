import { RefreshIcon } from '@hugeicons/core-free-icons';
import { AiOrb } from '../../../prontuario/ports/AiOrb';
import { R, T } from '../../../prontuario/ports/mobile';
import { BRAND_INK, SheetButton, cap, clamp, ink, paper } from './DoctorSheet';

export type ReviewLevel = 'critical' | 'important' | 'info';

export type ReviewItem = {
  id: string;
  level: ReviewLevel;
  kind: string | null;
  topic?: string;
  text: string;
  rationale?: string;
  evidence: readonly { quote: string; section: string }[];
};

export type ReviewSkillView = { title: string; description: string; showLevel: boolean; editable: boolean; grouped: boolean };

export type DoctorReviewState = {
  t: number;
  view: ReviewSkillView;
  phase: 'idle' | 'running' | 'done';
  items: readonly ReviewItem[];
  landed: readonly number[];
  accepted: readonly boolean[];
  pressed: string | null;
};

const LEVEL_LABEL: Record<ReviewLevel, string> = { critical: 'Crítico', important: 'Importante', info: 'Informativo' };

const LEVEL_TONE: Record<ReviewLevel, { dot: string; label: string; text: string }> = {
  critical: { dot: T.destructive, label: T.destructiveStrong, text: T.destructiveStrong },
  important: { dot: T.warning, label: T.warningStrong, text: T.foreground },
  info: { dot: BRAND_INK.i300, label: T.mutedForeground, text: T.foreground },
};

const RUNNING = 'A IA está revisando o prontuário. Leva até 30 segundos.';

export const pendingLabel = (count: number) => (count === 0 ? 'não bloqueia a assinatura' : count === 1 ? '1 em aberto' : `${String(count)} em aberto`);

function Item({ item, view, accepted, pressed, index }: { item: ReviewItem; view: ReviewSkillView; accepted: boolean; pressed: string | null; index: number }) {
  const tone = LEVEL_TONE[item.level];
  const meta = [view.showLevel ? LEVEL_LABEL[item.level] : null, item.kind].filter(Boolean).join(' · ');
  return (
    <div data-ab-finding={index} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 0', background: T.tile }}>
      {meta ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {view.showLevel ? <span style={{ width: 8, height: 8, borderRadius: 4, background: tone.dot, flexShrink: 0 }} /> : null}
          <span style={cap(tone.label, 500)}>{meta}</span>
        </div>
      ) : null}
      <p style={paper(tone.text, 22)}>{item.text}</p>
      {item.rationale ? <p style={cap(T.mutedForeground)}>{item.rationale}</p> : null}
      {item.evidence.slice(0, 2).map((ev) => (
        <p key={ev.quote} style={cap(T.mutedForeground)}>{`“${ev.quote}”${ev.section ? ` · ${ev.section}` : ''}`}</p>
      ))}
      {accepted ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 2 }}>
          <span style={cap(T.mutedForeground, 500)}>Aceita</span>
          <SheetButton size="compact" tone="plain" label="Mudar" />
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 4 }}>
          <SheetButton size="compact" tone="quiet" label="Aceitar" press={`aceitar-${String(index)}`} pressed={pressed === `aceitar-${String(index)}`} />
          {view.editable ? <SheetButton size="compact" tone="plain" label="Editar" /> : null}
          <SheetButton size="compact" tone="plain" label="Rejeitar" />
        </div>
      )}
    </div>
  );
}

export function DoctorReview({ s }: { s: DoctorReviewState }) {
  const running = s.phase === 'running';
  const done = s.phase === 'done';
  const pending = s.items.filter((_, i) => clamp(s.landed[i] ?? 0) > 0 && !s.accepted[i]).length;
  const anyLanded = s.items.some((_, i) => (s.landed[i] ?? 0) > 0);
  let topic = '';
  return (
    <div data-ab-review style={{ display: 'flex', flexDirection: 'column', gap: 8, borderRadius: R.tile, background: T.tile, padding: '12px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <AiOrb size={22} state={running ? 'thinking' : 'idle'} t={s.t} />
        <span style={{ flex: 1, ...ink(14, 20, 700, T.foreground) }}>{s.view.title}</span>
        {done && anyLanded ? <SheetButton size="compact" tone="plain" label="Refazer" icon={RefreshIcon} /> : null}
      </div>
      {running || (done && !anyLanded) ? <p style={cap(T.mutedForeground)}>{RUNNING}</p> : null}
      {s.phase === 'idle' ? (
        <>
          <p style={cap(T.mutedForeground)}>{s.view.description}</p>
          <div style={{ display: 'flex' }}>
            <SheetButton size="compact" tone="quiet" label="Gerar com IA" press="gerar" pressed={s.pressed === 'gerar'} />
          </div>
        </>
      ) : null}
      {done && anyLanded ? (
        <div>
          {s.items.map((item, index) => {
            const p = clamp(s.landed[index] ?? 0);
            if (p <= 0) return null;
            const head = s.view.grouped && item.topic && item.topic !== topic ? item.topic : null;
            if (head) topic = head;
            return (
              <div key={item.id} style={{ opacity: p, transform: `translateY(${((1 - p) * 8).toFixed(2)}px)`, borderTop: index > 0 && !head ? `0.5px solid ${T.border}` : 'none' }}>
                {head ? <p style={{ paddingTop: 8, ...cap(T.foregroundBody, 500) }}>{head}</p> : null}
                <Item item={item} view={s.view} accepted={s.accepted[index] ?? false} pressed={s.pressed} index={index} />
              </div>
            );
          })}
        </div>
      ) : null}
      {done && anyLanded && pending > 0 ? <p style={cap(T.mutedForeground)}>{pendingLabel(pending)}</p> : null}
    </div>
  );
}
