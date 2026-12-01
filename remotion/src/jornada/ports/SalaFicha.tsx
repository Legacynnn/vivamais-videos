import type { ReactNode } from 'react';
import { Btn, DialogFrame, Help, Icon, VIOLET, clamp01, cn, pressStyle, usePress } from './SalaParts';
import { MARIA_EXAMS, MARIA_HISTORY, MARIA as STORY } from '../kit/story';
import { MARIA, type Modal, type SalaState } from './salaState';

const MENU_ITEMS = [
  { id: 'menu-historico', label: 'Histórico do paciente', icon: 'HistoryIcon' },
  { id: 'menu-ficha', label: 'Ficha do paciente', icon: 'ExternalLinkIcon' },
  { id: 'menu-preview', label: 'O que o paciente recebe', icon: 'EyeIcon' },
];

export function SheetMenu({ open, right = 172 }: { open: number; right?: number }) {
  if (open <= 0) return null;
  return (
    <div
      data-part="menu"
      className="bg-card absolute z-30 flex w-[220px] flex-col rounded-[12px] p-1 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_12px_32px_-8px_rgb(23_21_30/0.25)]"
      style={{ top: 48, right, opacity: clamp01(open * 1.4), transform: `translateY(${((1 - open) * -4).toFixed(2)}px)` }}
    >
      {MENU_ITEMS.map((item) => (
        <MenuItem key={item.id} {...item} />
      ))}
    </div>
  );
}

function MenuItem({ id, label, icon }: { id: string; label: string; icon: string }) {
  const press = usePress(id);
  return (
    <span data-press={id} className={cn('text-label text-foreground flex h-9 items-center gap-2.5 rounded-lg px-2.5', press.isHover && 'bg-tile')} style={pressStyle(press.isPressed, 0.98)}>
      <Icon name={icon} size={16} className="text-muted-foreground" />
      {label}
    </span>
  );
}

export function SalaFicha({ state }: { state: SalaState }) {
  const modal = state.modal;
  if (!modal) return null;
  if (modal.kind === 'ficha') return <FichaModal modal={modal} />;
  if (modal.kind === 'history') return <HistoryModal open={modal.open} scroll={modal.scroll ?? 0} />;
  return null;
}

function ModalHead({ title, subtitle, closeId, toolbar }: { title: string; subtitle: ReactNode; closeId: string; toolbar?: ReactNode }) {
  const close = usePress(closeId);
  return (
    <header className="flex shrink-0 flex-col gap-4 px-6 pt-5 pb-4 shadow-[inset_0_-1px_0_var(--color-muted)]">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 grow flex-col gap-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-foreground text-[20px] leading-7 font-medium tracking-[-0.01em]">{title}</h2>
            <Help />
          </div>
          <div className="text-label text-muted-foreground leading-5">{subtitle}</div>
        </div>
        <span data-press={closeId} className={cn('text-muted-foreground -mr-2 flex size-8 shrink-0 items-center justify-center rounded-lg', close.isHover && 'bg-tile text-foreground')} style={pressStyle(close.isPressed)}>
          <Icon name="CloseIcon" size={16} />
        </span>
      </div>
      {toolbar}
    </header>
  );
}

const TABS = [
  ['summary', 'Resumo'],
  ['conditions', 'Condições'],
  ['habits', 'Hábitos'],
  ['exams', 'Exames'],
] as const;

function FichaModal({ modal }: { modal: Extract<Modal, { kind: 'ficha' }> }) {
  return (
    <DialogFrame open={modal.open} width={880} part="ficha-modal" className="rounded-lg">
      <ModalHead
        title={MARIA.name}
        closeId="ficha-close"
        subtitle={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{[`${String(STORY.age)} anos`, STORY.sex, `nasceu em ${STORY.birth}`].join(' · ')}</span>
            <span className="text-foreground-body flex flex-wrap gap-x-3 tabular-nums">
              <span>{MARIA.phone}</span>
              <span>{MARIA.email}</span>
            </span>
          </span>
        }
        toolbar={
          <div role="tablist" className="bg-tile flex w-fit gap-0.5 rounded-[10px] p-[3px]">
            {TABS.map(([tab, label]) => (
              <FichaTab key={tab} id={`ficha-tab-${tab}`} label={label} current={modal.tab === tab} />
            ))}
          </div>
        }
      />
      <div className="min-h-0 grow overflow-hidden px-6 py-5" style={{ height: 420 }}>
        <div className="flex h-full min-h-0 flex-col gap-3">
          {modal.tab === 'summary' ? (
            <>
              <div data-part="ficha-measures" className="grid grid-cols-4 gap-2">
                <Measure label="Peso" value={STORY.measures.weight} />
                <Measure label="Altura" value={STORY.measures.height} />
                <Measure label="IMC" value={STORY.measures.bmi.replace('IMC ', '')} hint="Peso adequado" />
                <Measure label="Pressão média" value={STORY.measures.bp.replace('PA ', '')} hint="mmHg" />
              </div>
              <div className="grid min-h-0 grow grid-cols-2 gap-3">
                <Panel part="ficha-alergias" title="Alergias" count={1} danger>
                  <Rows items={[`${STORY.allergy.name} · ${STORY.allergy.detail.toLowerCase()}`]} danger />
                </Panel>
                <Panel part="ficha-remedios" title="Remédios em uso" count={STORY.medications.length}>
                  <Rows items={STORY.medications.map((row) => `${row.name} · ${row.detail.toLowerCase()}`)} />
                </Panel>
              </div>
            </>
          ) : null}
          {modal.tab === 'conditions' ? (
            <Panel part="ficha-condicoes" title="Condições de saúde" count={STORY.conditions.length} className="grow">
              <Rows items={STORY.conditions.map((row) => (row.detail ? `${row.name} · ${row.detail.toLowerCase()}` : row.name))} columns={2} />
            </Panel>
          ) : null}
          {modal.tab === 'habits' ? (
            <div data-part="ficha-habitos" className="grid grid-cols-2 gap-3">
              <Habit part="ficha-fuma" title="Fuma" value="Não" />
              <Habit part="ficha-alcool" title="Álcool e drogas" value="Não" />
              <Habit part="ficha-sono" title="Sono" value={STORY.habits.sleep.replace('Sono ', '')} detail="por noite" />
              <Habit part="ficha-cafe" title="Café" value={STORY.habits.coffee.replace('/dia', '')} detail="por dia" />
              <Habit part="ficha-tela" title="Tempo de tela" value={STORY.screen.replace(' de tela', '')} detail={STORY.job} />
              <Habit part="ficha-atividade" title="Atividade física" value={STORY.habits.exercise.replace('Atividade física ', '')} />
            </div>
          ) : null}
          {modal.tab === 'exams' ? (
            <ul data-part="ficha-exams" className="flex min-h-0 flex-col">
              {MARIA_EXAMS.map((exam, index) => (
                <li key={`${exam.name}-${exam.date}`} data-part={`ficha-exam-${String(index)}`} className="flex flex-col gap-0.5 py-2 shadow-[inset_0_-1px_0_var(--color-muted)] last:shadow-none">
                  <span className="flex items-center gap-3">
                    <span className="text-label text-foreground min-w-0 grow truncate">
                      {exam.name}
                      <span className="text-foreground-body"> · {exam.result}</span>
                    </span>
                    <span className="text-caption text-muted-foreground shrink-0 tabular-nums">{exam.date} · PDF</span>
                    <span className="text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-lg">
                      <Icon name="ExternalLinkIcon" size={14} />
                    </span>
                  </span>
                  <span data-part={`ficha-exam-ai-${String(index)}`} className="text-caption flex items-center gap-1.5">
                    <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: FLAG[exam.flag].dot }} />
                    <span className="font-medium" style={{ color: FLAG[exam.flag].ink }}>
                      {FLAG[exam.flag].label}
                    </span>
                    <span className="text-foreground-body">· {exam.analysis}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      <footer className="flex shrink-0 items-center justify-end gap-2 px-6 py-3 shadow-[inset_0_1px_0_var(--color-muted)]">
        <div className="flex w-full items-center gap-3">
          <SharedStatus className="min-w-0 grow bg-transparent px-0 py-0" />
          <Btn id="ficha-ask" label="Perguntar à IA" variant="secondary" size="md" className="rounded-lg" icon={<Icon name="SparklesIcon" size={16} className="text-primary-strong" />} />
        </div>
      </footer>
    </DialogFrame>
  );
}

function FichaTab({ id, label, current }: { id: string; label: string; current: boolean }) {
  const press = usePress(id);
  return (
    <span
      data-press={id}
      className={cn(
        'flex h-7 items-center rounded-[7px] px-3 text-[13px] leading-4',
        current ? 'bg-card text-foreground font-semibold shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.08)]' : 'text-muted-foreground font-medium',
        press.isHover && !current && 'text-foreground',
      )}
      style={pressStyle(press.isPressed)}
    >
      {label}
    </span>
  );
}

const FLAG = {
  normal: { label: 'Normal', dot: '#a29fb0', ink: '#726f80' },
  melhorou: { label: 'Melhorou', dot: '#7e3bed', ink: '#6a24db' },
  baixo: { label: 'Fora da referência', dot: '#f59e0b', ink: '#b45309' },
  limitrofe: { label: 'Limítrofe', dot: '#f59e0b', ink: '#b45309' },
} as const;

function Habit({ part, title, value, detail }: { part: string; title: string; value: string; detail?: string }) {
  return (
    <Panel part={part} title={title}>
      <p className="text-foreground text-[18px] leading-6 font-medium">{value}</p>
      {detail ? <p className="text-label text-foreground-body leading-5">{detail}</p> : null}
    </Panel>
  );
}

function Measure({ label, value, hint }: { label: string; value: string | null; hint?: string }) {
  return (
    <div className="bg-tile flex flex-col gap-1 rounded-[12px] px-4 py-3">
      <span className="text-caption text-muted-foreground">{label}</span>
      <span className={cn('text-[18px] leading-6 font-medium tabular-nums', value ? 'text-foreground' : 'text-muted-foreground')}>{value ?? '—'}</span>
      <span className="text-caption text-muted-foreground min-h-4">{hint ?? ''}</span>
    </div>
  );
}

function Panel({ title, count, danger = false, className, part, children }: { title: string; count?: number; danger?: boolean; className?: string; part: string; children: ReactNode }) {
  return (
    <section data-part={part} className={cn('flex min-h-0 flex-col gap-2 rounded-[12px] p-4', danger ? 'bg-destructive-soft' : 'bg-tile', className)}>
      <h3 className={cn('flex items-baseline gap-1.5 text-[13px] leading-4 font-semibold', danger ? 'text-destructive-strong' : 'text-foreground')}>
        {title}
        {count ? <span className="text-muted-foreground font-medium tabular-nums">{count}</span> : null}
      </h3>
      {children}
    </section>
  );
}

function Rows({ items, danger = false, columns = 1 }: { items: string[]; danger?: boolean; columns?: 1 | 2 }) {
  return (
    <ul className={cn('grid min-h-0 gap-x-6', columns === 2 && 'grid-cols-2')}>
      {items.map((item) => (
        <li key={item} className={cn('text-label py-1.5 leading-5 shadow-[inset_0_-1px_0_rgb(0_0_0/0.06)] last:shadow-none', danger ? 'text-destructive-strong font-medium' : 'text-foreground')}>
          {item}
        </li>
      ))}
    </ul>
  );
}

function SharedStatus({ className }: { className?: string }) {
  return (
    <div className={cn('bg-tile rounded-tile flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5', className)}>
      <ul className="flex flex-wrap gap-1.5">
        {['Ficha', 'Exames', 'Consultas passadas'].map((label) => (
          <li key={label} className="text-caption flex h-7 items-center gap-1 rounded-full px-2.5 font-medium" style={{ background: VIOLET[50], color: VIOLET[700] }}>
            <Icon name="CheckIcon" size={12} />
            {label}
          </li>
        ))}
      </ul>
      <span className="text-caption text-muted-foreground min-w-0 grow">O paciente compartilha tudo com você.</span>
    </div>
  );
}

const AGO: Record<string, string> = {
  '18/05/2026': 'há 3 meses',
  '03/03/2026': 'há 5 meses',
  '21/11/2025': 'há 9 meses',
  '12/07/2025': 'há 1 ano',
  '03/02/2025': 'há 1 ano',
};

function HistoryModal({ open, scroll }: { open: number; scroll: number }) {
  return (
    <DialogFrame open={open} width={820} height={736} part="history-modal" className="rounded-lg">
      <ModalHead title="Histórico do paciente" closeId="history-close" subtitle={`Consultas de ${MARIA.name}: data, profissional, motivo, diagnóstico e documentos.`} />
      <div className="min-h-0 grow overflow-hidden px-6 py-5">
        <div style={{ transform: `translateY(${String(-scroll)}px)` }}>
          <SharedStatus className="mb-3" />
          <ol aria-label="Histórico do paciente" className="flex flex-col">
            {MARIA_HISTORY.map((item, index) => (
              <li key={item.date} data-part={`history-row-${String(index)}`} className="relative grid grid-cols-[96px_20px_1fr] gap-x-3">
                <span className="flex flex-col pt-3 text-right">
                  <span className="text-label text-foreground font-medium tabular-nums">{item.date}</span>
                  <span className="text-caption text-muted-foreground">{AGO[item.date] ?? ''}</span>
                </span>
                <span aria-hidden className="relative flex justify-center">
                  <span className={cn('absolute top-0 w-px bg-[#f2f1f6]', index === MARIA_HISTORY.length - 1 ? 'h-5' : 'bottom-0')} />
                  <span className="relative mt-[18px] size-2.5 rounded-full bg-[#a29fb0] ring-4 ring-white" />
                </span>
                <span className="my-1 flex min-w-0 items-start gap-3 rounded-lg px-3 py-2 text-left">
                  <span className="flex min-w-0 grow flex-col">
                    <span className="flex items-baseline gap-2">
                      <span className="text-foreground min-w-0 truncate text-[15px] leading-5 font-semibold">{item.doctor}</span>
                      <span className="text-caption text-muted-foreground min-w-0 truncate">{item.specialty}</span>
                    </span>
                    <span className="flex flex-col gap-1 pt-1.5">
                      <Fact label="Diagnóstico">{item.cid ? `${item.cid} ${item.diagnosis}` : `Sem CID · ${item.diagnosis}`}</Fact>
                      {item.note ? <Fact label="Conduta">{item.note}</Fact> : null}
                      <Fact label="Documentos">Prontuário assinado</Fact>
                    </span>
                  </span>
                  <span className="text-caption text-primary-strong flex shrink-0 items-center gap-0.5 pt-0.5 font-medium">
                    Abrir prontuário
                    <Icon name="ChevronRightIcon" size={14} />
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </DialogFrame>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="text-label flex min-w-0 gap-2 leading-5">
      <span className="text-muted-foreground w-[88px] shrink-0">{label}</span>
      <span className="text-foreground-body min-w-0">{children}</span>
    </p>
  );
}
