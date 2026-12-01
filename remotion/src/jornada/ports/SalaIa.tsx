import type { ReactNode } from 'react';
import { Caret, DialogFrame, DialogHeader, Icon, Orb, ROOM_BUTTON, Shimmer, VIOLET, clamp01, cn, pressStyle, revealText, usePress } from './SalaParts';
import { MARIA, STARTERS, type AiMessage, type AiPanel, type Comparison, type DiffItem, type Evidence, type Modal, type ProposalCard, type SalaState } from './salaState';

const STARTER_ICON: Record<string, string> = {
  'starter-revisar': 'ClipboardCheckIcon',
  'starter-soap': 'FileTextIcon',
  'starter-cid': 'StethoscopeIcon',
  'starter-plano': 'PencilIcon',
  'starter-falta': 'MessageIcon',
};

export function AiPanelView({ panel, width }: { panel: AiPanel; width: number }) {
  const open = clamp01(panel.open);
  const close = usePress('ai-close');
  const expand = usePress('ai-expand');
  const listening = usePress('ai-listening');
  return (
    <section
      data-part="ai-panel"
      data-pane="ai-panel"
      aria-label="IA da consulta"
      className="bg-card relative flex h-full min-h-0 min-w-0 flex-col overflow-clip rounded-xl shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)]"
      style={{ width, opacity: clamp01(open * 1.6), transform: `translateX(${((1 - open) * -12).toFixed(2)}px)` }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit]"
        style={{ boxShadow: `inset 0 0 0 1.5px color-mix(in oklab, ${VIOLET[300]} 70%, transparent)`, opacity: open < 1 ? 1 - open : 0 }}
      />
      <header className="flex h-14 shrink-0 items-center gap-2 pr-2.5 pl-5 shadow-[inset_0_-1px_0_var(--color-muted)]">
        <Orb size={22} state={panel.listening ? 'listening' : 'idle'} />
        <h2 className="font-display text-foreground shrink-0 text-[15px] leading-5 font-semibold tracking-[-0.01em]">IA da consulta</h2>
        <span className="text-foreground-subtle flex size-5 shrink-0 items-center justify-center">
          <Icon name="HelpCircleIcon" size={14} />
        </span>
        <span className="text-muted-foreground min-w-0 grow truncate text-xs leading-4">o paciente não vê</span>
        <span
          data-press="ai-listening"
          className={cn('text-caption text-foreground-body flex h-7 shrink-0 items-center gap-1.5 rounded-lg px-2 font-medium', listening.isHover && 'bg-tile')}
          style={pressStyle(listening.isPressed)}
        >
          <span aria-hidden className="size-1.5 rounded-full" style={{ background: panel.listening ? '#e5484d' : '#a29fb0' }} />
          {panel.listening ? 'Ouvindo' : 'Pausado'}
        </span>
        {width >= 380 ? (
          <span data-press="ai-expand" className={cn(ROOM_BUTTON, 'text-foreground-body gap-1.5 px-2.5 text-[13px]', expand.isHover && 'bg-tile')} style={pressStyle(expand.isPressed)}>
            <Icon name="MaximizeIcon" size={15} />
            Expandir
          </span>
        ) : null}
        <span data-press="ai-close" className={cn(ROOM_BUTTON, 'text-muted-foreground w-8 justify-center px-0', close.isHover && 'bg-tile')} style={pressStyle(close.isPressed)}>
          <Icon name="CloseIcon" size={14} />
        </span>
      </header>
      <div className="relative min-h-0 grow overflow-hidden">
        <div className="absolute inset-x-0 bottom-0" style={{ minHeight: '100%', transform: `translateY(${String(panel.scroll ?? 0)}px)` }}>
          <ol className="flex flex-col gap-5 px-6 pt-6 pb-3">
            {panel.messages.length === 0 ? <EmptyState /> : panel.messages.map((message, index) => <Message key={String(index)} message={message} index={index} />)}
          </ol>
        </div>
      </div>
      <Composer panel={panel} />
    </section>
  );
}

function EmptyState() {
  return (
    <li data-part="ai-empty" className="flex flex-col gap-6 pt-[9vh]" style={{ paddingTop: 72 }}>
      <div className="flex flex-col gap-3">
        <Orb size={36} />
        <div className="flex flex-col gap-1.5">
          <h3 className="font-display text-foreground text-[22px] leading-7 font-semibold tracking-[-0.015em] text-balance">O que fazemos no prontuário de {MARIA.first}?</h3>
          <p className="text-muted-foreground text-sm leading-[21px] text-pretty">Peça uma mudança ou pergunte sobre o caso. Tudo chega como sugestão para você revisar.</p>
        </div>
      </div>
      <ul aria-label="Sugestões para começar" className="-mx-2 flex flex-col">
        {STARTERS.map((starter) => (
          <Starter key={starter.id} id={starter.id} label={starter.label} />
        ))}
      </ul>
    </li>
  );
}

function Starter({ id, label }: { id: string; label: string }) {
  const press = usePress(id);
  return (
    <li>
      <span data-press={id} className={cn('flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left', press.isHover && 'bg-tile')} style={pressStyle(press.isPressed, 0.99)}>
        <span className="bg-primary-soft text-primary-strong flex size-7 shrink-0 items-center justify-center rounded-md">
          <Icon name={STARTER_ICON[id] ?? 'SparklesIcon'} size={15} />
        </span>
        <span className="text-foreground min-w-0 grow text-sm leading-5">{label}</span>
        <Icon name="ArrowUpIcon" size={14} className="text-foreground-subtle shrink-0" style={{ transform: 'rotate(45deg)', opacity: press.isHover ? 1 : 0 }} />
      </span>
    </li>
  );
}

function Message({ message, index }: { message: AiMessage; index: number }) {
  if (message.kind === 'user')
    return (
      <li
        data-part={`ai-msg-${String(index)}`}
        className="bg-tile text-foreground max-w-[520px] self-end rounded-[10px] px-3.5 py-2.5 text-[15px] leading-[22px] whitespace-pre-wrap"
        style={{ opacity: message.fade ?? 1 }}
      >
        {message.text}
      </li>
    );
  if (message.kind === 'work')
    return (
      <li data-part="ai-working" className="text-label text-muted-foreground flex items-center gap-2">
        <Orb size={20} state="thinking" />
        <Shimmer>{message.label}</Shimmer>
      </li>
    );
  const body = revealText(message.text, message.reveal);
  const isStreaming = message.reveal !== undefined && message.reveal < 1;
  const finished = !isStreaming;
  return (
    <li data-part={`ai-msg-${String(index)}`} className="flex flex-col gap-3">
      {body ? (
        <div className="text-foreground text-[15px] leading-[24px]">
          <Cited text={body} />
          {isStreaming ? <Caret /> : null}
        </div>
      ) : null}
      {message.working ? (
        <p data-part="ai-working" className="text-label text-muted-foreground flex items-center gap-2">
          <Orb size={18} state="thinking" />
          <Shimmer>{message.working}</Shimmer>
        </p>
      ) : null}
      {message.evidence && finished ? <EvidenceList items={message.evidence} /> : null}
      {message.comparison ? <ComparisonTable comparison={message.comparison} /> : null}
      {message.differential ? <DifferentialList items={message.differential.items} note={message.differential.note} reveal={message.differential.reveal} /> : null}
      {message.proposal ? <ProposalLine card={message.proposal} /> : null}
      {message.sources && finished ? <p className="text-foreground-subtle text-xs leading-4">Fontes: {message.sources.join(' · ')}</p> : null}
    </li>
  );
}

function Cited({ text }: { text: string }) {
  const parts = text.split(/(\[\d+\]|\*\*[^*]+(?:\*\*|$))/g).filter(Boolean);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('**') ? (
          <strong key={String(index)} className="font-semibold">
            {part.replace(/\*\*/g, '')}
          </strong>
        ) : /^\[\d+\]$/.test(part) ? (
          <sup key={String(index)} data-part={`cite-${part.slice(1, -1)}`} className="text-primary-strong ml-0.5 text-[11px] font-semibold">
            {part.slice(1, -1)}
          </sup>
        ) : (
          <span key={String(index)}>{part}</span>
        ),
      )}
    </>
  );
}

function EvidenceList({ items }: { items: Evidence[] }) {
  return (
    <ol data-part="evidence" aria-label="Fontes" className="flex flex-col">
      {items.map((item, index) => (
        <li key={item.id} data-part={`evidence-${String(index)}`} className="grid grid-cols-[20px_1fr] gap-x-2 py-1 text-xs leading-[18px]">
          <span className="text-foreground-subtle tabular-nums">{index + 1}</span>
          <p className="min-w-0">
            <span className="text-foreground underline decoration-[#e6e4ec] underline-offset-2">{item.title}</span>
            <span className="text-muted-foreground"> · {[item.locator, item.id].filter(Boolean).join(' · ')}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}

function ComparisonTable({ comparison }: { comparison: Comparison & { reveal?: number } }) {
  const shown = clamp01(comparison.reveal ?? 1);
  return (
    <figure data-part="comparison" className="flex flex-col gap-2" style={{ opacity: shown }}>
      <figcaption className="text-muted-foreground text-xs leading-4">{comparison.question}</figcaption>
      <table className="w-full border-collapse text-left text-[13px] leading-[18px]">
        <thead>
          <tr className="border-border border-b">
            <th scope="col" className="w-[132px] px-1 py-2" />
            {comparison.drugs.map((drug) => (
              <th key={drug.name} scope="col" className="text-foreground px-2 py-2 align-bottom font-semibold">
                {drug.name}
                {drug.allergy ? (
                  <span data-part="comparison-allergy" className="text-destructive-strong block text-xs font-medium">
                    Alergia: {drug.allergy}
                  </span>
                ) : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison.rows.map((row) => (
            <tr key={row} className="border-b border-[#e6e4ec]/70 last:border-b-0">
              <th scope="row" className="text-muted-foreground px-1 py-2 align-top text-xs font-normal">
                {row}
              </th>
              {comparison.drugs.map((drug) => (
                <td key={drug.name} className="text-foreground px-2 py-2 align-top">
                  {drug.cells[row] || '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {comparison.verdict ? (
        <p className="text-foreground text-sm leading-5">
          <span className="font-semibold">Para este paciente: </span>
          {comparison.verdict}
        </p>
      ) : null}
      <p className="text-foreground-subtle text-xs leading-4">{comparison.source ?? 'Fonte: bula do catálogo quando há; o resto é da IA, confira'}</p>
    </figure>
  );
}

function DifferentialList({ items, note, reveal }: { items: DiffItem[]; note?: string; reveal?: number }) {
  const count = reveal === undefined ? items.length : Math.ceil(items.length * clamp01(reveal));
  return (
    <figure data-part="differential" className="flex flex-col gap-1">
      <figcaption className="text-muted-foreground text-xs leading-4">Diagnóstico diferencial</figcaption>
      <ol className="flex flex-col">
        {items.slice(0, count).map((item, index) => (
          <li key={item.name} data-part={`differential-${String(index)}`} className="grid grid-cols-[20px_1fr] gap-x-2 border-b border-[#e6e4ec]/70 py-2.5 last:border-b-0">
            <span className="text-foreground-subtle pt-px text-xs leading-5 tabular-nums">{index + 1}</span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-foreground text-sm leading-5">
                <span className="font-semibold">{item.name}</span>
                {item.code ? <span className="text-muted-foreground font-mono text-xs"> {item.code}</span> : null}
                <span className="text-muted-foreground text-xs"> · {item.likelihood}</span>
              </p>
              {item.favor ? (
                <p className="text-foreground text-[13px] leading-[18px]">
                  <span className="text-muted-foreground">A favor: </span>
                  {item.favor}
                </p>
              ) : null}
              {item.against ? (
                <p className="text-foreground text-[13px] leading-[18px]">
                  <span className="text-muted-foreground">Contra: </span>
                  {item.against}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {note ? <p className="text-foreground text-[13px] leading-[18px]">{note}</p> : null}
    </figure>
  );
}

function ProposalLine({ card }: { card: ProposalCard }) {
  const press = usePress('proposal-card');
  const undo = usePress('proposal-undo');
  if (card.stage !== 'card')
    return (
      <p data-part="proposal-done" className="text-muted-foreground flex items-center gap-1.5 text-[13px] leading-[18px]">
        <Icon name={card.stage === 'applied' ? 'CheckIcon' : 'CloseIcon'} size={12} />
        {card.stage === 'applied' ? 'Aplicado ao prontuário' : 'Descartado'}
        {card.stage === 'applied' ? (
          <>
            <span aria-hidden>·</span>
            <span data-press="proposal-undo" className="text-foreground font-medium" style={pressStyle(undo.isPressed)}>
              Desfazer
            </span>
          </>
        ) : null}
      </p>
    );
  return (
    <span
      data-press="proposal-card"
      className={cn('flex items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-left', press.isHover && 'ring-1 ring-[#e6e4ec]')}
      style={{
        backgroundColor: '#fff',
        backgroundImage: `linear-gradient(115deg, color-mix(in oklab, ${VIOLET[200]} 34%, transparent) 0%, color-mix(in oklab, ${VIOLET[100]} 30%, transparent) 100%)`,
        boxShadow: `0 0 0 1px color-mix(in oklab, ${VIOLET[300]} 40%, transparent)`,
        ...pressStyle(press.isPressed, 0.99),
      }}
    >
      <Orb size={18} />
      <span className="flex min-w-0 grow flex-col">
        <span className="text-foreground truncate text-[13px] leading-[18px] font-semibold">Proposta para {card.section}</span>
        <span className="text-muted-foreground text-xs leading-4">{card.count === 1 ? '1 alteração' : `${String(card.count)} alterações`}</span>
      </span>
      <span className="text-foreground shrink-0 text-[13px] font-medium">Ver como fica</span>
    </span>
  );
}

function Composer({ panel }: { panel: AiPanel }) {
  const send = usePress('ai-send');
  const review = usePress('ai-review');
  const hasDraft = panel.draft.trim().length > 0;
  const focused = hasDraft || Boolean(panel.caret) || Boolean(panel.busy);
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 pt-2 pb-5">
      <div
        data-part="ai-composer"
        data-press="ai-composer"
        className="bg-card relative flex w-full flex-col rounded-2xl"
        style={{
          boxShadow: focused
            ? `0 0 0 4px color-mix(in oklab, ${VIOLET[200]} 45%, transparent), 0 0 0 1.5px ${VIOLET[400]}, 0 1px 2px rgb(0 0 0 / 0.04)`
            : '0 0 0 1px #e6e4ec, 0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px -16px rgb(23 21 30 / 0.18)',
        }}
      >
        <div className="flex min-w-0 items-center gap-1.5 px-3 pt-2.5">
          <Orb size={22} state={panel.busy ? 'thinking' : panel.listening ? 'listening' : 'idle'} />
          {panel.busy ? (
            <Shimmer className="text-caption min-w-0 truncate font-medium">{panel.busy}</Shimmer>
          ) : (
            <span className="flex min-w-0 items-center gap-1 overflow-hidden">
              <Chip>{MARIA.first}</Chip>
              {panel.listening ? (
                <Chip>
                  <span aria-hidden className="size-1.5 rounded-full" style={{ background: VIOLET[500] }} />
                  ouvindo a consulta
                </Chip>
              ) : null}
            </span>
          )}
          {panel.busy ? null : (
            <span data-press="ai-review" className={cn('text-caption text-foreground-body ml-auto flex h-6 shrink-0 items-center gap-1.5 rounded-md px-2 font-medium', review.isHover && 'bg-tile')}>
              <Icon name="ClipboardCheckIcon" size={13} />
              Revisar prontuário
            </span>
          )}
        </div>
        <div className="flex items-end gap-3 pr-2 pb-2 pl-4">
          <p className={cn('min-w-0 grow self-center py-2 text-[15px] leading-[22px]', hasDraft ? 'text-foreground' : 'text-foreground-subtle')}>
            {hasDraft ? panel.draft : null}
            {panel.caret ? <Caret /> : null}
            {hasDraft ? null : `Peça uma mudança ou pergunte sobre ${MARIA.first}…`}
          </p>
          <span
            data-press="ai-send"
            className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg text-white', panel.busy || hasDraft ? 'bg-foreground' : 'bg-border')}
            style={pressStyle(send.isPressed)}
          >
            <Icon name={panel.busy ? 'StopIcon' : 'ArrowUpIcon'} size={panel.busy ? 14 : 16} />
          </span>
        </div>
      </div>
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="bg-tile text-foreground-body text-caption flex h-6 shrink-0 items-center gap-1.5 rounded-md px-2 font-medium">{children}</span>;
}

export function SalaModals({ state }: { state: SalaState }) {
  const modal = state.modal;
  if (!modal) return null;
  if (modal.kind === 'proposal') return <ProposalDialog modal={modal} />;
  if (modal.kind === 'proactive') return <ProactiveDialog modal={modal} />;
  return null;
}

function ProposalDialog({ modal }: { modal: Extract<Modal, { kind: 'proposal' }> }) {
  return (
    <DialogFrame open={modal.open} width={680} part="proposal-modal" className="p-6">
      <DialogHeader title="Como fica no prontuário" subtitle="O texto da IA aparece em cinza. Tire o que não quiser antes de aplicar." closeId="proposal-close" />
      <div className="bg-tile mt-4 overflow-hidden rounded-[12px] p-3">
        <figure className="bg-card rounded-[10px] shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.04),0_10px_28px_-14px_rgb(23_21_30/0.16)]">
          <div className="px-7 py-1">
            <section className="flex flex-col gap-1.5 py-[18px]">
              <header className="flex items-center gap-2">
                <h3 className="font-display text-foreground min-w-0 grow text-[15px] leading-[22px] font-semibold">{modal.section}</h3>
              </header>
              {modal.heard ? <blockquote className="text-muted-foreground font-sans text-[13px] leading-5">Ouvido na consulta: “{modal.heard}”</blockquote> : null}
              <div className="font-document text-foreground-body flex flex-col gap-1 text-[15px] leading-[24px]">
                {modal.lines.map((line, index) =>
                  line.heading ? (
                    <h4 key={String(index)} className="text-foreground pt-1.5 font-semibold first:pt-0">
                      {line.text}
                    </h4>
                  ) : (
                    <p key={String(index)} style={line.ghost ? { color: 'color-mix(in oklab, #726f80 72%, #ffffff)' } : undefined}>
                      {line.text}
                    </p>
                  ),
                )}
              </div>
            </section>
          </div>
          <figcaption className="flex items-center gap-2 py-2.5 pr-2.5 pl-7 shadow-[inset_0_1px_0_var(--color-muted)]">
            <span className="text-muted-foreground min-w-0 grow text-xs leading-4">{modal.count === 1 ? '1 alteração' : `${String(modal.count)} alterações`}</span>
            <DialogAction id="proposal-discard" label="Descartar" quiet />
            <DialogAction id="proposal-apply" label="Aplicar ao prontuário" />
          </figcaption>
        </figure>
      </div>
    </DialogFrame>
  );
}

function DialogAction({ id, label, quiet = false, kbd, tall = false }: { id: string; label: string; quiet?: boolean; kbd?: string; tall?: boolean }) {
  const press = usePress(id);
  return (
    <span
      data-press={id}
      className={cn(
        'flex items-center rounded-lg px-3 text-[13px]',
        tall ? 'h-9 px-3.5' : 'h-8',
        quiet ? cn('text-muted-foreground font-medium', press.isHover && 'bg-tile text-foreground') : cn('bg-foreground font-semibold text-white', press.isHover && 'bg-[#2d2a36]'),
      )}
      style={pressStyle(press.isPressed)}
    >
      {label}
      {kbd ? <kbd className="ml-2 rounded-[4px] bg-white/15 px-1 font-sans text-[11px] font-medium">{kbd}</kbd> : null}
    </span>
  );
}

function ProactiveDialog({ modal }: { modal: Extract<Modal, { kind: 'proactive' }> }) {
  const writing = modal.reveal < 1;
  const visible = revealText(modal.text, modal.reveal);
  return (
    <DialogFrame open={modal.open} width={620} part="proactive-modal" className="p-6">
      <DialogHeader
        title={`A IA sugere para ${modal.typeName}`}
        subtitle={modal.quote ? 'Ouviu na consulta. Revise e edite antes de inserir.' : 'Veja como fica no prontuário antes de inserir.'}
        closeId="proactive-close"
      />
      {modal.quote ? (
        <figure className="bg-tile mt-4 flex items-start gap-3 rounded-[10px] px-3.5 py-2.5">
          <span className="text-caption text-muted-foreground mt-0.5 flex shrink-0 flex-col font-medium tabular-nums">
            {modal.quote.at}
            <span>{modal.quote.who}</span>
          </span>
          <blockquote className="text-foreground-body text-[14px] leading-5">“{modal.quote.text}”</blockquote>
        </figure>
      ) : null}
      <div className="mt-3 rounded-[10px] bg-[#ecebef] p-3">
        <article className="bg-card flex flex-col gap-2 rounded-lg px-6 py-5 shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_10px_28px_-14px_rgb(23_21_30/0.16)]">
          <h3 className="font-display text-foreground text-[15px] leading-[22px] font-semibold">{modal.typeName}</h3>
          <div
            className="flex flex-col gap-2 overflow-hidden rounded-lg px-3 py-2.5"
            style={{
              backgroundColor: '#fff',
              backgroundImage: `linear-gradient(115deg, color-mix(in oklab, ${VIOLET[200]} 46%, transparent) 0%, color-mix(in oklab, ${VIOLET[100]} 40%, transparent) 100%)`,
            }}
          >
            <span className="text-foreground flex items-center gap-1.5 font-sans text-[12px] leading-4 font-semibold">
              <Orb size={16} state={writing ? 'writing' : 'idle'} />
              {writing ? 'IA escrevendo…' : 'Entra assim · clique para editar'}
            </span>
            {modal.heading ? <span className="text-muted-foreground block font-sans text-[12px] leading-5 font-medium">{modal.heading}</span> : null}
            <p className="font-document text-foreground text-[15px] leading-6 whitespace-pre-wrap">
              {visible}
              {writing && visible.length > 0 ? <Caret /> : null}
            </p>
          </div>
        </article>
      </div>
      <footer className="mt-4 flex items-center gap-2">
        <span className="grow" />
        <DialogAction id="proactive-discard" label="Descartar" quiet tall />
        <DialogAction id="proactive-insert" label="Inserir no prontuário" kbd="⌘↵" tall />
      </footer>
    </DialogFrame>
  );
}
