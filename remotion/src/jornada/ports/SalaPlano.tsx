import { Btn, Checkbox, DialogHeader, Icon, SheetFrame, Shimmer, Switch, cn, clamp01, pressStyle, usePress } from './SalaParts';
import { planCount, type Level, type PlanItem, type PlanKind, type PlanState, type ReviewItem, type SkillRow } from './salaState';

const KIND_LABEL: Record<PlanKind, string> = {
  question: 'Perguntar',
  watch: 'Diagnósticos a atentar',
  key_info: 'Informações importantes',
  check: 'Verificar',
};

export const LEVEL_LABEL: Record<Level, string> = { critical: 'Crítico', important: 'Importante', info: 'Informativo' };
export const LEVEL_DOT: Record<Level, string> = { critical: '#e5484d', important: '#f59e0b', info: '#a29fb0' };
export const LEVEL_TONE: Record<Level, string> = { critical: 'text-destructive-strong', important: 'text-warning-strong', info: 'text-muted-foreground' };

const REVIEW_KIND: Record<ReviewItem['kind'], string> = {
  alert: 'Alerta',
  gap: 'Lacuna',
  inconsistency: 'Inconsistência',
  question: 'Pergunta',
  finding: 'Achado',
  hypothesis: 'Hipótese',
  exam: 'Exame',
  task: 'Tarefa',
  draft: 'Rascunho',
};

const KINDS: PlanKind[] = ['question', 'watch', 'key_info', 'check'];
const SECTION_MAX = Math.round(800 * 0.45);

export function PlanSheet({ plan }: { plan: PlanState }) {
  if (plan.open <= 0) return null;
  const count = planCount(plan.items);
  return (
    <SheetFrame open={clamp01(plan.open)} width={520} part="plan-sheet">
      <div className="px-[18px] pt-3.5 pb-3 shadow-[inset_0_-1px_0_#e6e4ec]">
        <DialogHeader title="Plano da consulta" closeId="plan-close" />
      </div>
      <div className="flex min-h-0 grow flex-col overflow-hidden px-4 pt-4">
        <section className="border-border flex shrink-0 flex-col overflow-hidden border-b" style={{ maxHeight: SECTION_MAX }}>
          <div className="flex flex-col gap-2.5 px-5 pt-3 pb-3" style={{ transform: `translateY(${String(-plan.scroll)}px)` }}>
            <div className="flex items-center gap-2">
              <span className="flex min-w-0 grow items-center gap-1.5 text-left">
                <span className="text-label text-foreground font-semibold">Plano da consulta</span>
                <span data-part="plan-count" className="text-caption text-muted-foreground tabular-nums">
                  {count.covered} de {count.total}
                </span>
                <Icon name="ChevronUpIcon" size={14} className="text-foreground-subtle" />
              </span>
              <Btn id="plan-regenerar" label="Regenerar" variant="ghost" className="rounded-full" icon={<Icon name="RefreshIcon" size={14} />} />
            </div>
            <Switch id="plan-switch" on={plan.monitor} label="Acompanhar ao vivo" description="A IA confere a conversa e o prontuário a cada minuto." />
            <div className="flex flex-col gap-4">
              {plan.summary ? <p className="text-label text-foreground-body leading-5">{plan.summary}</p> : null}
              {KINDS.map((kind) => {
                const items = plan.items.filter((item) => item.kind === kind);
                if (items.length === 0) return null;
                return (
                  <section key={kind} data-part={`plan-group-${kind}`} className="flex flex-col gap-1">
                    <h3 className="text-label text-foreground flex items-baseline gap-2 font-semibold">
                      {KIND_LABEL[kind]}
                      <span className="text-caption text-muted-foreground font-normal">{items.length}</span>
                    </h3>
                    <ul className="flex flex-col">
                      {items.map((item, index) => (
                        <PlanRow key={item.id} item={item} isFirst={index === 0} />
                      ))}
                    </ul>
                  </section>
                );
              })}
              <div className="flex">
                <Btn id="plan-add" label="Adicionar" variant="ghost" className="rounded-full" icon={<Icon name="PlusIcon" size={14} />} />
              </div>
            </div>
          </div>
        </section>
        <section data-part="skills" className="border-border flex shrink-0 flex-col overflow-hidden border-b" style={{ maxHeight: SECTION_MAX }}>
          <ul className="flex flex-col px-5 pt-3 pb-1" style={{ transform: `translateY(${String(-(plan.skillsScroll ?? 0))}px)` }}>
            {plan.skills.map((skill, index) => (
              <SkillLine key={skill.id} skill={skill} isFirst={index === 0} prefix="skill" />
            ))}
          </ul>
        </section>
      </div>
    </SheetFrame>
  );
}

function PlanRow({ item, isFirst }: { item: PlanItem; isFirst: boolean }) {
  const toggle = usePress(`plan-toggle-${item.id}`);
  const fade = clamp01(item.fade ?? 1);
  const covered = Boolean(item.covered);
  return (
    <li data-part={`plan-item-${item.id}`} className={cn('flex flex-col gap-1.5 py-2', !isFirst && 'border-t border-[#e6e4ec]')}>
      <div className="flex items-start gap-2.5">
        <span className="relative mt-0.5 shrink-0">
          <Checkbox checked={covered} id={`plan-check-${item.id}`} />
          {covered && fade < 1 ? <span className="absolute inset-0 rounded-[5px] bg-white" style={{ opacity: 1 - fade }} /> : null}
        </span>
        <div className="flex min-w-0 grow flex-col gap-0.5">
          <p className="text-label relative leading-5">
            <span className={covered ? 'text-muted-foreground line-through' : 'text-foreground'} style={{ opacity: covered ? 0.4 + 0.6 * fade : 1 }}>
              {item.text}
            </span>
          </p>
          <span className="text-caption text-muted-foreground flex items-center gap-1.5">
            <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: LEVEL_DOT[item.level] }} />
            {LEVEL_LABEL[item.level]}
          </span>
        </div>
        <span data-press={`plan-toggle-${item.id}`} className={cn('text-foreground-subtle mt-0.5 shrink-0 rounded-full p-1', toggle.isHover && 'text-foreground')} style={pressStyle(toggle.isPressed)}>
          <Icon name={item.open ? 'ChevronUpIcon' : 'ChevronDownIcon'} size={14} />
        </span>
        <span className="text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-full">
          <Icon name="MoreHorizontalIcon" size={15} />
        </span>
      </div>
      {item.open && item.quote ? (
        <div className="flex flex-col gap-1.5 pl-7" style={{ opacity: fade }}>
          <blockquote data-part={`plan-quote-${item.id}`} className="text-caption text-foreground-body border-l-2 pl-2 leading-5" style={{ borderColor: '#7e3bed' }}>
            “{item.quote}”<span className="text-foreground-subtle"> · na consulta</span>
          </blockquote>
        </div>
      ) : null}
    </li>
  );
}

export function SkillLine({ skill, isFirst, prefix }: { skill: SkillRow; isFirst: boolean; prefix: 'skill' | 'review' }) {
  const done = skill.state === 'done';
  const pending = (skill.items ?? []).filter((item) => !item.decision).length;
  return (
    <li data-part={`${prefix}-${skill.id}`} className={cn('flex flex-col gap-2 py-2.5', !isFirst && 'border-t border-[#e6e4ec]')}>
      <div className="flex items-start gap-2">
        <span className="flex min-w-0 grow flex-col gap-0.5 text-left">
          <span className="flex items-center gap-1.5">
            <span className="text-label text-foreground font-semibold">{skill.title}</span>
            {pending > 0 ? <span className="text-caption text-muted-foreground">{pending} em aberto</span> : null}
            {done ? <Icon name="ChevronUpIcon" size={14} className="text-foreground-subtle" /> : null}
          </span>
          <span className="text-caption text-muted-foreground line-clamp-2">{skill.summary}</span>
        </span>
        <Btn id={`${prefix === 'skill' ? 'skill-gerar' : 'review-gerar'}-${skill.id}`} label={done ? 'Refazer' : 'Gerar'} variant={done ? 'ghost' : 'secondary'} className="rounded-full" loading={skill.state === 'running'} />
      </div>
      {skill.state === 'running' ? (
        <p className="text-label">
          <Shimmer>Gerando com IA…</Shimmer>
        </p>
      ) : null}
      {done && skill.items ? <ReviewItems items={skill.items} skillId={skill.id} /> : null}
    </li>
  );
}

export function ReviewItems({ items, skillId }: { items: ReviewItem[]; skillId: string }) {
  const topics = Array.from(new Set(items.map((item) => item.topic ?? '')));
  const hasTopics = topics.some(Boolean);
  if (!hasTopics)
    return (
      <ul data-part={`skill-items-${skillId}`} className="flex flex-col gap-1.5">
        {items.map((item) => (
          <ReviewRow key={item.id} item={item} />
        ))}
      </ul>
    );
  return (
    <div data-part={`skill-items-${skillId}`} className="flex flex-col gap-3">
      {topics.map((topic) => (
        <div key={topic || '-'} className="flex flex-col gap-1.5">
          {topic ? <h4 className="text-caption text-foreground font-semibold">{topic}</h4> : null}
          <ul className="flex flex-col gap-1.5">
            {items
              .filter((item) => (item.topic ?? '') === topic)
              .map((item) => (
                <ReviewRow key={item.id} item={item} />
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const DECISION = { accepted: 'Aceita', edited: 'Editada', rejected: 'Rejeitada' } as const;

export function ReviewRow({ item }: { item: ReviewItem }) {
  const decided = Boolean(item.decision);
  const isCritical = item.level === 'critical';
  const isQuiet = item.kind === 'finding' && item.level === 'info';
  const fade = clamp01(item.fade ?? 1);
  return (
    <li
      data-part={`review-item-${item.id}`}
      className={cn('rounded-tile flex flex-col gap-2 px-3 py-2.5', isCritical && !decided ? 'bg-destructive-soft' : 'bg-tile')}
      style={{ opacity: (decided ? 0.7 : 1) * fade }}
    >
      <div className="flex items-start gap-2.5">
        <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full" style={{ background: LEVEL_DOT[item.level] }} />
        <div className="flex min-w-0 grow flex-col gap-0.5">
          {isQuiet ? null : (
            <span className={cn('text-caption font-medium', LEVEL_TONE[item.level])}>
              {LEVEL_LABEL[item.level]} · {REVIEW_KIND[item.kind]}
            </span>
          )}
          <p className={cn('text-label text-foreground leading-5', item.kind === 'draft' && 'whitespace-pre-wrap', item.decision === 'rejected' && 'text-muted-foreground line-through')}>{item.text}</p>
          {item.decision ? <span className="text-caption text-muted-foreground">{DECISION[item.decision]}</span> : null}
        </div>
        <span className="text-foreground-subtle mt-0.5 shrink-0 rounded-full p-1">
          <Icon name="ChevronDownIcon" size={14} />
        </span>
      </div>
      {item.kind === 'draft' ? (
        <div className="flex pl-4">
          <Btn id={`review-copiar-${item.id}`} label="Copiar" variant="ghost" className="rounded-full" icon={<Icon name="CopyIcon" size={14} />} />
        </div>
      ) : null}
      {decided ? null : (
        <div className="flex flex-wrap gap-1.5 pl-4">
          <Btn id={`review-aceitar-${item.id}`} label="Aceitar" variant="secondary" className="rounded-full" />
          <Btn id={`review-editar-${item.id}`} label="Editar" variant="ghost" className="rounded-full" />
          <Btn id={`review-rejeitar-${item.id}`} label="Rejeitar" variant="ghost" className="rounded-full" />
        </div>
      )}
    </li>
  );
}
