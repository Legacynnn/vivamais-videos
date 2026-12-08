import { Add01Icon, ArrowUp01Icon, BubbleChatQuestionIcon, CheckListIcon, InformationCircleIcon, RefreshIcon, StethoscopeIcon, Tick02Icon } from '@hugeicons/core-free-icons';
import { AiOrb } from '../../../prontuario/ports/AiOrb';
import { HugeIcon, type IconData } from '../../../prontuario/ports/HugeIcon';
import { R, T } from '../../../prontuario/ports/mobile';
import { BRAND_INK, GhostPill, cap, clamp, ink, paper } from './DoctorSheet';

export type PlanKind = 'question' | 'watch' | 'key_info' | 'check';

export type PlanLevel = 'critical' | 'important' | 'info';

export type DoctorPlanItem = { id: string; kind: PlanKind; level: PlanLevel; text: string };

export type DoctorPlanState = { t: number; summary: string; items: readonly DoctorPlanItem[]; reveal: number; covered: readonly string[] };

const KIND: Record<PlanKind, { label: string; icon: IconData }> = {
  question: { label: 'Perguntar', icon: BubbleChatQuestionIcon },
  watch: { label: 'Diagnósticos a atentar', icon: StethoscopeIcon },
  key_info: { label: 'Informações importantes', icon: InformationCircleIcon },
  check: { label: 'Verificar', icon: CheckListIcon },
};

const ORDER: readonly PlanKind[] = ['question', 'watch', 'key_info', 'check'];

const DOT: Record<PlanLevel, string> = { critical: T.destructive, important: T.warning, info: BRAND_INK.i300 };

const WELL = { padding: 14, borderRadius: R.card - 8, background: T.card } as const;

function Row({ item, covered }: { item: DoctorPlanItem; covered: boolean }) {
  return (
    <div data-ab-plan-item={item.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0' }}>
      <span style={{ paddingTop: 2, flexShrink: 0 }}>
        <span style={{ width: 20, height: 20, boxSizing: 'border-box', borderRadius: 6, border: `1.5px solid ${covered ? T.foreground : T.borderStrong}`, background: covered ? T.foreground : T.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {covered ? <HugeIcon icon={Tick02Icon} size={14} color={T.card} strokeWidth={2.4} /> : null}
        </span>
      </span>
      <span style={{ flex: 1, minWidth: 0, ...paper(covered ? T.mutedForeground : item.level === 'critical' ? T.destructiveStrong : T.foreground, 22, { textDecoration: covered ? 'line-through' : 'none' }) }}>{item.text}</span>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: DOT[item.level], marginTop: 8, flexShrink: 0 }} />
    </div>
  );
}

export function DoctorPlanPanel({ s }: { s: DoctorPlanState }) {
  const covered = new Set(s.covered);
  const total = s.items.length;
  const done = s.items.filter((item) => covered.has(item.id)).length;
  const critical = s.items.filter((item) => item.level === 'critical' && !covered.has(item.id)).length;
  const groups = ORDER.map((kind) => ({ kind, items: s.items.filter((item) => item.kind === kind) }));
  const filled = groups.filter((g) => g.items.length > 0);
  const openCrit = (g: (typeof groups)[number]) => g.items.filter((i) => i.level === 'critical' && !covered.has(i.id)).length;
  const ordered = [...filled.filter((g) => openCrit(g) > 0), ...filled.filter((g) => openCrit(g) === 0)];
  const empty = groups.filter((g) => g.items.length === 0);
  const blocks = ordered.length + 1 + (empty.length > 0 ? 1 : 0);
  const show = (index: number) => clamp(s.reveal * (blocks + 1) - index);
  const enter = (index: number) => {
    const p = show(index);
    return { opacity: p, transform: `translateY(${((1 - p) * 10).toFixed(2)}px)` };
  };
  return (
    <div data-pane="plano" style={{ margin: '0 16px', padding: 8, borderRadius: R.card, background: T.tile }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 36, padding: '0 12px 4px' }}>
        <span style={ink(14, 20, 500, T.foregroundBody)}>Plano da consulta</span>
        <GhostPill label="Regenerar" icon={RefreshIcon} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div data-ab-plan-overview style={{ ...WELL, display: 'flex', flexDirection: 'column', gap: 12, ...enter(0) }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <AiOrb size={20} state="idle" t={s.t} />
            <p style={{ flex: 1, ...paper(T.foreground, 22) }}>{s.summary}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ ...cap(T.foregroundBody, 500), fontVariantNumeric: 'tabular-nums' }}>{`${String(done)} de ${String(total)} abordados`}</span>
              {critical > 0 ? <span style={{ ...cap(T.destructiveStrong, 500), fontVariantNumeric: 'tabular-nums' }}>{critical === 1 ? '1 crítico em aberto' : `${String(critical)} críticos em aberto`}</span> : null}
            </div>
            <div style={{ height: 4, borderRadius: 999, overflow: 'hidden', background: BRAND_INK.i100, display: 'flex' }}>
              <div style={{ flex: done, background: T.violet500 }} />
              <div style={{ flex: total - done }} />
            </div>
          </div>
        </div>
        {ordered.map((group, gi) => {
          const kind = KIND[group.kind];
          const crit = openCrit(group);
          const count = group.items.length;
          const got = group.items.filter((i) => covered.has(i.id)).length;
          const detail = [got > 0 ? `${String(got)} de ${String(count)} abordados` : `${String(count)} ${count === 1 ? 'item' : 'itens'}`, crit > 0 ? (crit === 1 ? '1 crítico' : `${String(crit)} críticos`) : ''].filter(Boolean).join(' · ');
          return (
            <div key={group.kind} data-ab-plan-group={group.kind} style={{ ...WELL, ...enter(gi + 1) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 32, height: 32, borderRadius: 10, background: crit > 0 ? 'rgb(239 68 68 / 0.1)' : T.tile, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <HugeIcon icon={kind.icon} size={18} strokeWidth={1.8} color={crit > 0 ? T.destructive : T.foreground} />
                </span>
                <div style={{ flex: 1 }}>
                  <p style={ink(15, 20, 700, T.foreground)}>{kind.label}</p>
                  <p style={{ ...cap(crit > 0 ? T.destructiveStrong : T.mutedForeground), fontVariantNumeric: 'tabular-nums' }}>{detail}</p>
                </div>
                <HugeIcon icon={ArrowUp01Icon} size={18} strokeWidth={1.8} color={T.mutedForeground} />
              </div>
              <div style={{ paddingTop: 4 }}>
                {group.items.map((item) => (
                  <Row key={item.id} item={item} covered={covered.has(item.id)} />
                ))}
                <div style={{ display: 'flex', paddingTop: 4 }}>
                  <GhostPill label="Adicionar" icon={Add01Icon} />
                </div>
              </div>
            </div>
          );
        })}
        {empty.length > 0 ? (
          <div style={{ ...WELL, ...enter(ordered.length + 1) }}>
            {empty.map((group, index) => (
              <div key={group.kind} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: index > 0 ? 8 : 0, paddingTop: index > 0 ? 8 : 0, borderTop: index > 0 ? `0.5px solid ${T.border}` : 'none' }}>
                <span style={{ width: 32, height: 32, borderRadius: 10, background: T.tile, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <HugeIcon icon={KIND[group.kind].icon} size={18} strokeWidth={1.8} color={T.foreground} />
                </span>
                <div style={{ flex: 1 }}>
                  <p style={ink(15, 20, 500, T.foreground)}>{KIND[group.kind].label}</p>
                  <p style={cap(T.mutedForeground)}>Nada sugerido pela IA</p>
                </div>
                <GhostPill label="Adicionar" icon={Add01Icon} />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
