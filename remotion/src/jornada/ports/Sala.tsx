import type { ReactNode } from 'react';
import * as site from '../../gen/site.cjs';
import { PatientPhoto } from '../kit/photo';
import { Finalizar } from './Finalizar';
import { SalaFicha, SheetMenu } from './SalaFicha';
import { AiPanelView, SalaModals } from './SalaIa';
import { PlanSheet } from './SalaPlano';
import {
  Caret,
  DOC_FONT,
  FilmCall,
  Grip,
  Help,
  Icon,
  Orb,
  ROOM_BUTTON,
  ROOM_ICON_BUTTON,
  SURFACE_SHADOW,
  SalaCtx,
  Shimmer,
  VIOLET,
  Wave,
  clamp01,
  cn,
  pressStyle,
  usePress,
  useSala,
} from './SalaParts';
import {
  LEGACY_HEADINGS,
  MARIA,
  ROOM_H,
  ROOM_W,
  planCount,
  type DrugSearch,
  type NoteLine,
  type PosologyMenu,
  type RecordBlock,
  type RecordSection,
  type RecordState,
  type SalaState,
  type Toast,
  type TranscriptLine,
} from './salaState';

export { ROOM_H, ROOM_W } from './salaState';
export type { SalaState } from './salaState';

const { doctorPhoto } = site as { doctorPhoto: string };

const area = (w: number, h: number) => ({ x: 12, y: 48, w: w - 24, h: h - 48 - 12 });
const GAP = 8;
const GRIP = 24;

function split(total: number, weights: number[]) {
  const free = total - GAP * (weights.length - 1);
  const sum = weights.reduce((acc, weight) => acc + weight, 0);
  return weights.map((weight) => (free * weight) / sum);
}

function layout(aiOpen: number, AREA: ReturnType<typeof area>) {
  const closed = split(AREA.w, [54, 30]);
  const open = split(AREA.w, [54, 34, 30]);
  const p = clamp01(aiOpen);
  const record = closed[0] + (open[0] - closed[0]) * p;
  const right = closed[1] + (open[2] - closed[1]) * p;
  const ai = Math.max(0, AREA.w - record - right - GAP * 2 * p);
  const [video, context] = split(AREA.h, [64, 36]);
  return { record, ai, right, video, context };
}

export function Sala({ state, size = { w: ROOM_W, h: ROOM_H } }: { state: SalaState; size?: { w: number; h: number } }) {
  const AREA = area(size.w, size.h);
  const aiOpen = state.ai ? state.ai.open : 0;
  const box = layout(aiOpen, AREA);
  const isLateral = aiOpen > 0.5;
  const panelH = AREA.h - GRIP;
  return (
    <SalaCtx.Provider value={{ frame: state.frame, pressed: state.pressed, hover: state.hover }}>
      <div
        data-part="sala"
        className="font-body text-foreground relative flex flex-col overflow-hidden bg-[#ecebef]"
        style={{ width: size.w, height: size.h, fontFamily: "'DM Sans Variable', 'DM Sans', sans-serif", ['--font-ibm-plex-serif' as string]: DOC_FONT }}
      >
        <RoomHeader state={state} />
        <div className="absolute flex" style={{ left: AREA.x, top: AREA.y, width: AREA.w, height: AREA.h }}>
          <div className="flex shrink-0 flex-col" style={{ width: box.record, height: AREA.h }}>
            <Grip name="Prontuário" part="grip-record" />
            <section
              data-part="record"
              data-pane="record"
              aria-label="Prontuário"
              className="bg-card flex min-h-0 shrink-0 flex-col overflow-clip rounded-md shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_rgb(23_21_30/0.06)]"
              style={{ height: panelH }}
            >
              <RecordPanel record={state.record} width={box.record} isLateral={isLateral} hasAi={Boolean(state.ai)} menu={state.menu} />
            </section>
          </div>
          {state.ai ? (
            <div className="flex shrink-0 flex-col overflow-hidden" style={{ width: box.ai + GAP, paddingLeft: GAP, height: AREA.h }}>
              <Grip name="IA" part="grip-ai" />
              <div style={{ height: panelH }}>
                <AiPanelView panel={state.ai} width={box.ai} />
              </div>
            </div>
          ) : null}
          <div data-pane="right" className="flex shrink-0 flex-col" style={{ width: box.right, marginLeft: GAP, height: AREA.h, gap: GAP }}>
            <div className="flex shrink-0 flex-col" style={{ height: box.video }}>
              <Grip name="Vídeo" part="grip-video" />
              <div data-part="video" data-pane="video" className="flex min-h-0 grow overflow-clip rounded-[20px] bg-black">
                <VideoCard state={state} width={box.right} height={box.video - GRIP} />
              </div>
            </div>
            <div className="flex min-h-0 grow flex-col" style={{ height: box.context }}>
              <Grip name="Anotações" part="grip-context" />
              <div className="flex min-h-0 grow flex-col gap-2">
                {state.side === 'widget' ? (
                  <>
                    <SmartWidget state={state} />
                    <NotesPanel lines={state.notes} />
                  </>
                ) : (
                  <TranscriptPanel state={state} />
                )}
              </div>
            </div>
          </div>
        </div>
        <PlanSheet plan={state.plan} />
        <SalaModals state={state} />
        <SalaFicha state={state} />
        {state.finalize ? <Finalizar state={state} /> : null}
        <Toasts toasts={state.toasts} />
      </div>
    </SalaCtx.Provider>
  );
}

function RoomHeader({ state }: { state: SalaState }) {
  const back = usePress('room-back');
  const organizar = usePress('room-organizar');
  const finalizar = usePress('room-finalizar');
  const closed = state.finalize?.step === 'done';
  return (
    <header data-part="header" className="flex h-12 shrink-0 items-center justify-between gap-3 pr-4 pl-3">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <span data-press="room-back" className="text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg opacity-40" style={pressStyle(back.isPressed)}>
          <Icon name="ArrowLeftIcon" size={14} />
        </span>
        <h1 className="text-foreground shrink-0 truncate text-[14.5px] leading-[18px] font-semibold">{MARIA.name}</h1>
        <span className="text-muted-foreground shrink-0 text-[13px] leading-4">{MARIA.age}</span>
        <span data-part="patient-allergy" className="text-destructive-strong min-w-0 truncate text-[12.5px] leading-4 font-medium">
          · alergia a {MARIA.allergy}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span data-press="room-organizar" className={cn(ROOM_BUTTON, 'text-foreground-body gap-1.5 px-2.5 text-[13px]', organizar.isHover && 'bg-tile')} style={pressStyle(organizar.isPressed)}>
          <Icon name="GridIcon" size={15} />
          Organizar
        </span>
        <span data-part="timer" className="text-foreground-body flex items-center gap-1.5 text-[13px] leading-4">
          <span aria-hidden className="size-1.5 rounded-full" style={{ background: closed ? '#a29fb0' : '#e5484d' }} />
          {closed ? <span>Encerrada</span> : <span className="font-mono tabular-nums">{state.clock}</span>}
        </span>
        {closed ? null : (
          <span
            data-press="room-finalizar"
            className={cn(ROOM_BUTTON, 'bg-foreground text-[13px] text-white', finalizar.isHover && 'bg-[#2d2a36]')}
            style={pressStyle(finalizar.isPressed)}
          >
            Finalizar
          </span>
        )}
      </div>
    </header>
  );
}

const TAB_LABEL = { anamnese: 'Anamnese', record: 'Prontuário' } as const;

function RecordPanel({ record, width, isLateral, hasAi, menu }: { record: RecordState; width: number; isLateral: boolean; hasAi: boolean; menu: number }) {
  const more = usePress('record-more');
  const talk = usePress('falar-ia');
  const showsSaved = width >= 768;
  const fullTalk = width >= 672;
  return (
    <div className="relative flex min-h-0 grow flex-col">
      <header data-part="record-header" className="flex h-14 shrink-0 items-center justify-between gap-3 pr-3 pl-3.5 shadow-[inset_0_-1px_0_var(--color-muted)]">
        <div className="flex min-w-0 items-center gap-1">
          <div data-part="record-tabs" className="bg-tile flex gap-0.5 rounded-[10px] p-[3px]">
            {(['anamnese', 'record'] as const).map((tab) => (
              <SheetTab key={tab} id={tab === 'record' ? 'tab-prontuario' : 'tab-anamnese'} label={TAB_LABEL[tab]} current={record.tab === tab} />
            ))}
          </div>
          <Help />
        </div>
        <div className="flex min-w-0 items-center gap-1">
          <span className="text-foreground-subtle flex items-center gap-1.5 px-2 text-xs">
            <Icon name="CheckIcon" size={13} />
            {showsSaved ? <span>Salvo</span> : null}
          </span>
          <span className={cn(ROOM_BUTTON, 'gap-1.5 pr-2 pl-2.5')}>
            <Icon name="FileTextIcon" size={14} className="text-muted-foreground shrink-0" />
            <span className="text-foreground max-w-[220px] truncate text-[13px] font-medium">Consulta clínica</span>
            <Icon name="ChevronDownIcon" size={12} className="text-muted-foreground shrink-0" />
          </span>
          <span data-press="record-more" className={cn('text-foreground flex size-8 items-center justify-center rounded-lg', (more.isHover || menu > 0) && 'bg-tile')} style={pressStyle(more.isPressed)}>
            <Icon name="MoreHorizontalIcon" size={16} />
          </span>
          {hasAi ? null : (
            <>
              <span aria-hidden className="bg-border mx-1 h-[18px] w-px shrink-0" />
              <span
                data-press="falar-ia"
                className={cn(ROOM_BUTTON, 'bg-primary-soft text-primary-strong gap-1.5 pr-1.5 pl-2.5 text-[13px] font-semibold', talk.isHover && 'bg-[#ebe1fd]')}
                style={pressStyle(talk.isPressed)}
              >
                <Icon name="SparklesIcon" size={14} className="text-primary" />
                <span>{fullTalk ? 'Falar com a IA' : 'IA'}</span>
                <kbd className="bg-card text-primary rounded-sm px-[5px] py-0.5 font-mono text-[11px] leading-[14px]">⌘J</kbd>
              </span>
            </>
          )}
        </div>
      </header>
      <div className="relative min-h-0 grow overflow-hidden">
        <div style={{ transform: `translateY(${-record.scroll}px)` }}>
          <PatientBasics isLateral={isLateral} />
          {record.tab === 'anamnese' ? <AnamneseTab isLateral={isLateral} /> : <RecordPage record={record} isLateral={isLateral} />}
        </div>
      </div>
      {record.tab === 'record' && record.askBar ? <AskBar /> : null}
      <SheetMenu open={menu} right={hasAi ? 12 : fullTalk ? 172 : 100} />
    </div>
  );
}

function SheetTab({ id, label, current }: { id: string; label: string; current: boolean }) {
  const press = usePress(id);
  return (
    <span
      data-press={id}
      className={cn(
        'flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[13px] leading-4',
        current ? 'bg-card text-foreground font-semibold shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.08)]' : 'text-muted-foreground font-medium',
        press.isHover && !current && 'text-foreground',
      )}
      style={pressStyle(press.isPressed)}
    >
      {label}
    </span>
  );
}

function PatientBasics({ isLateral }: { isLateral: boolean }) {
  const press = usePress('patient-line');
  return (
    <div className={cn('flex pt-4 pb-1 pl-12', isLateral ? 'pr-5' : 'pr-12')}>
      <span
        data-press="patient-line"
        className={cn('-mx-1.5 flex max-w-full min-w-0 rounded-[6px] px-1.5 py-0.5', press.isHover && 'bg-[#f6f5f9]')}
        style={pressStyle(press.isPressed, 0.98)}
      >
        <span className="flex min-w-0 items-center gap-2">
          <PatientPhoto name={MARIA.name} size={20} />
          <span className="min-w-0 truncate text-[12.5px] leading-[18px]">
            <span className="text-foreground font-medium">{MARIA.name}</span>
            <span className="text-muted-foreground"> · </span>
            <span className="text-muted-foreground">{[MARIA.age, 'feminino'].join(' · ')}</span>
          </span>
        </span>
      </span>
    </div>
  );
}

function AnamneseTab({ isLateral }: { isLateral: boolean }) {
  const rows: [string, string, boolean?][] = [
    ['Queixa principal', 'Estou com dor de cabeça faz três dias e piora quando passo muito tempo no computador.'],
    ['Intensidade da dor', '6 de 10'],
    ['Alergias', 'Ibuprofeno', true],
    ['Medicamentos em uso', MARIA.medication],
    ['Condições de saúde', 'Nenhuma informada'],
  ];
  return (
    <div className={cn('flex flex-col gap-1 pt-4 pb-10 pl-12', isLateral ? 'pr-5' : 'pr-12')}>
      <h3 className="font-display text-foreground pb-2 text-[15px] leading-[22px] font-semibold">Anamnese</h3>
      {rows.map(([label, value, danger]) => (
        <div key={label} className="flex flex-col gap-0.5 py-2 shadow-[inset_0_-1px_0_var(--color-muted)]">
          <span className="text-caption text-muted-foreground font-medium">{label}</span>
          <span className={cn('font-document text-[15px] leading-6', danger ? 'text-destructive-strong font-medium' : 'text-foreground')}>{value}</span>
        </div>
      ))}
    </div>
  );
}

function RecordPage({ record, isLateral }: { record: RecordState; isLateral: boolean }) {
  return (
    <div className={cn('flex flex-col pt-2 pb-10 pl-3', isLateral ? 'pr-5' : 'pr-12')}>
      {record.sections.map((section, index) => (
        <Section key={section.id} section={section} isFirst={index === 0} isLateral={isLateral} record={record} />
      ))}
      <div className="pt-3 pl-8">
        <span className="text-label text-muted-foreground flex h-8 items-center gap-1.5 font-medium">
          <Icon name="PlusIcon" size={14} />
          Adicionar seção
        </span>
      </div>
    </div>
  );
}

export function Section({ section, isFirst, isLateral, record }: { section: RecordSection; isFirst: boolean; isLateral: boolean; record: RecordState }) {
  const body = 'text-[15px] leading-5';
  const suggestion = record.suggestion && record.suggestion.section === section.id ? record.suggestion : null;
  const search = record.drugSearch && record.drugSearch.section === section.id ? record.drugSearch : null;
  const posology = record.posology && record.posology.section === section.id ? record.posology : null;
  const isPrescription = section.id === 'receita';
  let headingIndex = 0;
  return (
    <section
      data-part={`section-${section.id}`}
      aria-label={section.title}
      className={cn('relative flex py-[18px]', !isFirst && 'shadow-[inset_0_1px_0_var(--color-muted)]')}
    >
      {section.landed ? (
        <span aria-hidden className="pointer-events-none absolute inset-y-1 -right-4 -left-1 rounded-lg" style={{ background: VIOLET[100], opacity: 0.7 * section.landed }} />
      ) : null}
      <div className="w-8 shrink-0" />
      <div className="relative flex min-w-0 grow flex-col pl-1">
        <div className="flex items-center gap-1 pb-1">
          <h3 className="font-display text-foreground text-[16px] leading-[22px] font-semibold">{section.title}</h3>
          <Help size={14} />
        </div>
        <div className={cn('font-document text-foreground relative', body)}>
          {section.blocks.map((block, index) => {
            const next = section.blocks[index + 1];
            const isHeading = block.kind === 'heading';
            const emptyAfter = isHeading && (!next || next.kind === 'heading');
            const first = isHeading && headingIndex++ === 0 && index === 0;
            const cidEnd = section.id === 'diagnostico' && block.kind !== 'cid' && index === section.blocks.findIndex((row) => row.kind !== 'cid');
            const hasCid = section.blocks.some((row) => row.kind === 'cid');
            return (
              <div key={`${block.kind}-${String(index)}`}>
                {cidEnd ? <DiagnosisInput hasCid={hasCid} /> : null}
                <Block block={block} first={first && !isPrescription} isLateral={isLateral} menu={block.kind === 'drugLine' && search ? <DrugSearchMenu search={search} /> : block.kind === 'drug' && posology ? <PosologyPicker menu={posology} /> : null} />
                {emptyAfter ? <p className="text-foreground-subtle mt-2">Escrever…</p> : null}
              </div>
            );
          })}
          {section.id === 'diagnostico' && section.blocks.every((row) => row.kind === 'cid') ? <DiagnosisInput hasCid={section.blocks.length > 0} /> : null}
        </div>
        {suggestion ? <SuggestionRow text={suggestion.text} busy={suggestion.busy} /> : null}
      </div>
    </section>
  );
}

function DiagnosisInput({ hasCid }: { hasCid: boolean }) {
  return <p className="text-foreground-subtle mt-2 text-[16px] leading-6">{hasCid ? 'Adicionar diagnóstico…' : 'Diagnóstico: código ou nome…'}</p>;
}

const GHOST_INK = 'color-mix(in oklab, #726f80 72%, #ffffff)';

function Block({ block, first, isLateral: _lateral, menu }: { block: RecordBlock; first: boolean; isLateral: boolean; menu: ReactNode }) {
  if (block.kind === 'heading')
    return (
      <h2 className={cn('text-muted-foreground text-[16px] leading-6 font-normal tracking-normal', first ? 'mt-1.5' : 'mt-4')}>
        {LEGACY_HEADINGS[block.text as keyof typeof LEGACY_HEADINGS] ?? block.text}
      </h2>
    );
  if (block.kind === 'text')
    return (
      <p className="mt-2" style={{ opacity: block.fade ?? 1, color: block.ghost ? GHOST_INK : undefined }}>
        {block.text}
      </p>
    );
  if (block.kind === 'cid')
    return (
      <p data-part="cid-row" className="mt-2 flex items-baseline gap-0 text-[16px] leading-6" style={{ opacity: block.fade ?? 1, color: block.ghost ? GHOST_INK : undefined }}>
        <span className="w-[72px] shrink-0 font-semibold" style={block.ghost ? undefined : { color: '#17151e' }}>
          {block.code}
        </span>
        <span>{block.name}</span>
        {block.principal === false ? null : <span className="text-muted-foreground ml-1.5 font-sans text-[12px]">· principal</span>}
      </p>
    );
  if (block.kind === 'drug')
    return (
      <div data-part="drug-block" className="relative flex min-h-7 min-w-0 items-baseline gap-2" style={{ opacity: block.fade ?? 1 }}>
        <span aria-hidden className="text-muted-foreground absolute top-0 -left-5 font-sans text-[12px] leading-7 tabular-nums">1.</span>
        <span className="font-document text-foreground shrink-0 text-[15px] leading-7 font-semibold">{block.name}</span>
        <span data-press="posology-field" className={cn('min-w-0 grow text-[15px] leading-7', block.posology ? 'text-foreground' : 'text-foreground-subtle')}>
          {block.posology || '1 cp · 8/8 h · 5 dias'}
          {block.caret ? <Caret /> : null}
        </span>
        {menu}
      </div>
    );
  return <DrugLine query={block.query} caret={block.caret} menu={menu} />;
}

function DrugLine({ query, caret, menu }: { query: string; caret?: boolean; menu: ReactNode }) {
  const press = usePress('drug-line');
  return (
    <div data-press="drug-line" className="relative flex min-h-7 items-baseline gap-2" style={pressStyle(press.isPressed, 0.99)}>
      <span className={cn('font-document text-[15px] leading-7', query ? 'text-foreground' : 'text-foreground-subtle')}>
        {query || (caret ? '' : 'Digite o remédio…')}
        {caret ? <Caret /> : null}
        {!query && caret ? <span className="text-foreground-subtle">Digite o remédio…</span> : null}
      </span>
      {menu}
    </div>
  );
}

function MenuShell({ part, children, footer, width = 440 }: { part: string; children: ReactNode; footer?: ReactNode; width?: number }) {
  return (
    <div
      data-part={part}
      className="absolute top-full left-0 z-20 mt-1 flex flex-col overflow-hidden rounded-[12px] font-sans"
      style={{ width, background: '#fff', boxShadow: '0 0 0 1px rgb(0 0 0 / 0.06), 0 12px 32px -8px rgb(23 21 30 / 0.22)' }}
    >
      <div className="flex flex-col p-1.5">{children}</div>
      {footer}
    </div>
  );
}

function MenuGroup({ title }: { title: string }) {
  return <p className="text-caption text-muted-foreground px-2.5 pt-1.5 pb-1 font-medium">{title}</p>;
}

function DrugSearchMenu({ search }: { search: DrugSearch }) {
  return (
    <MenuShell
      part="drug-search"
      footer={
        <div className="text-foreground-subtle flex gap-3 px-3 py-2 text-[11.5px] leading-4 shadow-[inset_0_1px_0_var(--color-muted)]">
          {[
            ['↑↓', 'escolher'],
            ['↵', 'adicionar'],
            ['⇥', 'bula'],
            ['Esc', 'fechar'],
          ].map(([key, label]) => (
            <span key={key} className="flex items-center gap-1">
              <kbd className="bg-tile text-foreground-body rounded-[4px] px-1 font-sans text-[11px] leading-4 font-medium">{key}</kbd>
              {label}
            </span>
          ))}
        </div>
      }
    >
      {search.renewals && search.renewals.length > 0 ? (
        <>
          <MenuGroup title="Em uso pelo paciente · renovar?" />
          {search.renewals.map((label, index) => (
            <div key={label} data-part={`drug-renewal-${String(index)}`} className={cn('text-label flex items-center gap-2.5 rounded-lg px-2.5 py-2', search.active === -1 - index && 'bg-tile')}>
              <span className="text-foreground-body min-w-0 grow truncate">{label}</span>
            </div>
          ))}
        </>
      ) : null}
      {search.results && search.results.length > 0 ? (
        <>
          <MenuGroup title="Medicamentos" />
          {search.results.map((row, index) => (
            <div
              key={row.name}
              data-part={`drug-result-${String(index)}`}
              data-press={`drug-row-${String(index)}`}
              className={cn('text-label flex items-center gap-2.5 rounded-lg px-2.5 py-2', search.active === index && (row.allergy ? 'bg-destructive-soft' : 'bg-tile'))}
            >
              <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: row.dot === 'control' ? '#d9a21b' : '#bdbac6' }} />
              <span className="flex min-w-0 grow flex-col">
                <span className={cn('truncate font-medium', row.allergy ? 'text-destructive-strong' : 'text-foreground')}>{row.name}</span>
                {row.confirm ? (
                  <span className="text-destructive-strong text-[12px] leading-4 font-medium">Alergia registrada. Adicionar mesmo assim? ↵</span>
                ) : (
                  <span className="text-muted-foreground truncate text-[12px] leading-4">{row.detail}</span>
                )}
              </span>
              {row.allergy ? <span className="text-destructive-strong shrink-0 text-[12px]">alergia a {row.allergy}</span> : null}
            </div>
          ))}
        </>
      ) : null}
      {search.status ? <p className="text-label text-muted-foreground px-2.5 py-2">{search.status}</p> : null}
    </MenuShell>
  );
}

function PosologyPicker({ menu }: { menu: PosologyMenu }) {
  let rowIndex = -1;
  return (
    <MenuShell part="posology-menu" width={400}>
      {menu.groups.map((group) => (
        <div key={group.title}>
          <MenuGroup title={group.title} />
          {group.rows.map((row) => {
            rowIndex += 1;
            return (
              <div
                key={row.text}
                data-press={`posology-${String(rowIndex)}`}
                className={cn('text-label flex items-center gap-2.5 rounded-lg px-2.5 py-2', menu.active === row.text && 'bg-tile')}
              >
                <span className="flex min-w-0 grow flex-col">
                  <span className="text-foreground line-clamp-2">{row.text}</span>
                  {row.hint ? <span className="text-muted-foreground truncate text-[12px] leading-4">{row.hint}</span> : null}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </MenuShell>
  );
}

function SuggestionRow({ text, busy }: { text: string; busy?: boolean }) {
  const press = usePress('suggestion-row');
  return (
    <div className="pt-2">
      <div
        data-press="suggestion-row"
        data-part="suggestion-row"
        className="rounded-tile flex w-full items-center gap-2.5 py-1.5 pr-2 pl-2 font-sans"
        style={{
          backgroundColor: '#fff',
          backgroundImage: `linear-gradient(115deg, color-mix(in oklab, ${VIOLET[200]} 40%, transparent) 0%, color-mix(in oklab, ${VIOLET[100]} 30%, transparent) 100%)`,
          boxShadow: `0 0 0 1px color-mix(in oklab, ${VIOLET[300]} 45%, transparent)`,
          ...pressStyle(press.isPressed, 0.99),
        }}
      >
        <Orb size={20} state={busy ? 'thinking' : 'idle'} />
        <span className="text-label min-w-0 grow truncate">
          <Shimmer tone="soft">{text}</Shimmer>
        </span>
        <span className={cn('text-caption flex h-7 shrink-0 items-center gap-0.5 rounded-lg px-1.5 font-medium', press.isHover ? 'text-foreground' : 'text-muted-foreground')}>
          {press.isHover ? <span>{busy ? 'Abrindo…' : 'Abrir'}</span> : null}
          <Icon name="ChevronRightIcon" size={14} />
        </span>
      </div>
    </div>
  );
}

function AskBar() {
  const press = usePress('askbar');
  return (
    <div className="shrink-0 px-6 pt-4 pb-5">
      <div
        data-press="askbar"
        data-part="askbar"
        className="relative z-10 flex h-[52px] items-center gap-2.5 rounded-full pr-2 pl-3.5"
        style={{ background: '#fff', boxShadow: '0 0 0 1px #e6e4ec, 0 8px 24px -12px rgb(23 21 30 / 0.18)', ...pressStyle(press.isPressed, 0.99) }}
      >
        <Orb size={22} state="listening" />
        <span className="text-foreground-subtle min-w-0 grow truncate text-[15px] leading-[18px]">Pergunte à IA: “o que ainda falta perguntar?”</span>
        <span className="bg-border flex size-9 shrink-0 items-center justify-center rounded-full text-white">
          <Icon name="ArrowUpIcon" size={16} />
        </span>
      </div>
    </div>
  );
}

function VideoCard({ state, width, height }: { state: SalaState; width: number; height: number }) {
  const sair = usePress('video-sair');
  const mic = usePress('video-mic');
  const camera = usePress('video-camera');
  const ended = state.call.ended;
  return (
    <div className="bg-brand-ink-900 rounded-card relative flex size-full flex-col justify-between overflow-clip p-3" style={{ background: '#17151e', borderRadius: 20 }}>
      {ended ? (
        <div className="absolute inset-0 flex items-end justify-center overflow-clip">
          <svg viewBox="0 0 520 560" aria-hidden className="w-auto" style={{ height: Math.min(430, height * 0.62), fill: '#282632' }}>
            <circle cx="260" cy="190" r="110" />
            <path d="M40 560C40 430 140 340 260 340C380 340 480 430 480 560Z" />
          </svg>
        </div>
      ) : (
        <div className="absolute inset-0 overflow-clip">
          <FilmCall seconds={state.call.seconds} />
        </div>
      )}
      <div className="relative z-20 flex items-start justify-between gap-3">
        <span data-part="call-name" className="flex h-8 min-w-0 items-center gap-2 rounded-full pr-3 pl-1.5 text-[13px] font-medium text-white" style={{ background: 'rgb(13 12 18 / 0.55)' }}>
          <PatientPhoto name={MARIA.name} size={22} />
          <span className="truncate">
            {MARIA.first} · {state.clock}
          </span>
          <SignalBars />
        </span>
        <div className="flex items-center gap-2">
          {state.call.recording ? (
            <span className="text-caption flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-2.5 font-medium text-white" style={{ background: 'rgb(13 12 18 / 0.7)' }}>
              <span aria-hidden className="size-1.5 rounded-full bg-[#e5484d]" />
              Gravando
            </span>
          ) : null}
          <span className="flex size-8 items-center justify-center rounded-full text-white" style={{ background: 'rgb(13 12 18 / 0.55)' }}>
            <Icon name="MaximizeIcon" size={16} />
          </span>
        </div>
      </div>
      <div className="relative z-20 flex items-end justify-start gap-4">
        {ended ? null : (
          <div className="flex items-center gap-2">
            {[
              ['video-mic', 'MicIcon', mic.isPressed],
              ['video-camera', 'VideoIcon', camera.isPressed],
              ['video-share', 'ScreenShareIcon', false],
            ].map(([id, icon, isPressed]) => (
              <span key={String(id)} data-press={String(id)} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/12 text-white" style={pressStyle(Boolean(isPressed))}>
                <Icon name={String(icon)} size={16} />
              </span>
            ))}
            <span data-press="video-sair" className="bg-destructive-strong text-label flex h-9 items-center rounded-full px-3.5 font-semibold text-white" style={pressStyle(sair.isPressed)}>
              Sair
            </span>
          </div>
        )}
      </div>
      {ended ? null : (
        <div
          data-part="self-tile"
          className="absolute z-30 overflow-clip rounded-[16px] shadow-[0_12px_32px_-8px_rgb(0_0_0/0.5)]"
          style={{ width: 140, height: 100, left: width - 140 - 16, top: height - 100 - 16, background: '#403d4a' }}
        >
          <img src={doctorPhoto} alt="" className="absolute inset-0 size-full object-cover object-[50%_25%]" />
          <span className="text-caption absolute bottom-2 left-2 flex h-[22px] items-center rounded-full px-2 text-white" style={{ background: 'rgb(13 12 18 / 0.6)' }}>
            Você
          </span>
        </div>
      )}
    </div>
  );
}

function SignalBars() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0">
      {[
        { x: 3, y: 15, h: 5 },
        { x: 9, y: 11, h: 9 },
        { x: 15, y: 7, h: 13 },
      ].map((bar) => (
        <rect key={bar.x} x={bar.x} y={bar.y} width="3" height={bar.h} rx="1" fill={VIOLET[300]} />
      ))}
    </svg>
  );
}

const TEXT_BUTTON = 'text-caption flex h-7 shrink-0 items-center gap-1.5 rounded-lg px-2 font-medium';
const LEAD = 'flex h-full min-w-0 grow items-center gap-2.5 rounded-lg pr-1 pl-2.5 text-[13px] leading-[18px]';

function SmartWidget({ state }: { state: SalaState }) {
  const { lead, line } = state.widget;
  const count = planCount(state.plan.items);
  const plan = usePress('widget-plan');
  const chat = usePress('widget-chat');
  const transcricao = usePress('widget-transcricao');
  const bell = usePress('widget-bell');
  const isTip = lead?.kind === 'tip' || lead?.kind === 'suggestion';
  const enter = clamp01(state.widget.leadEnter ?? 1);
  return (
    <section data-part="widget" data-pane="widget" aria-label="Assistente da sala" className={cn('bg-card relative flex h-12 shrink-0 items-center gap-1 rounded-xl p-1.5', SURFACE_SHADOW)}>
      <div data-part="widget-lead" className="flex h-full min-w-0 grow overflow-hidden" style={{ opacity: enter, transform: `translateY(${((1 - enter) * 3).toFixed(2)}px)` }}>
        {lead?.kind === 'next' ? (
          <NextLead title={lead.title} />
        ) : lead?.kind === 'tip' ? (
          <TipLead title={lead.title} text={lead.text} />
        ) : lead?.kind === 'suggestion' ? (
          <SuggestionLead title={lead.title} text={lead.text} />
        ) : lead?.kind === 'alert' ? (
          <AlertLead title={lead.title} text={lead.text} critical={lead.critical} />
        ) : (
          <BodyLine line={line} speaking={state.call.speaking} />
        )}
      </div>
      <span aria-hidden className="bg-border mx-1 h-5 w-px shrink-0" />
      <nav aria-label="Painéis da sala" className="flex shrink-0 items-center gap-0.5">
        <span
          data-press="widget-plan"
          className={cn(TEXT_BUTTON, 'tabular-nums', isTip ? 'text-primary-strong font-semibold' : plan.isHover ? 'text-foreground' : 'text-muted-foreground', plan.isHover && 'bg-tile')}
          style={pressStyle(plan.isPressed)}
        >
          {`Plano ${String(count.covered)}/${String(count.total)}`}
        </span>
        <span data-press="widget-chat" className={cn(TEXT_BUTTON, chat.isHover ? 'bg-tile text-foreground' : 'text-muted-foreground')} style={pressStyle(chat.isPressed)}>
          Chat
        </span>
        <span data-press="widget-transcricao" className={cn(TEXT_BUTTON, transcricao.isHover ? 'bg-tile text-foreground' : 'text-muted-foreground')} style={pressStyle(transcricao.isPressed)}>
          Transcrição
        </span>
        <span
          data-press="widget-bell"
          aria-label="Notificações da IA"
          className={cn('relative flex size-8 shrink-0 items-center justify-center rounded-lg', bell.isHover || state.bell.open > 0 ? 'bg-tile text-foreground' : 'text-muted-foreground')}
          style={pressStyle(bell.isPressed)}
        >
          <Icon name="BellIcon" size={16} />
          <span aria-hidden className="absolute top-[6px] right-[7px] size-2 rounded-full ring-2 ring-white" style={{ background: VIOLET[500], opacity: state.bell.dot ? 1 : 0, transform: `scale(${state.bell.dot ? 1 : 0.5})` }} />
        </span>
      </nav>
      <NoticesPopover state={state} />
    </section>
  );
}

function BodyLine({ line, speaking }: { line: TranscriptLine | null; speaking: boolean }) {
  const press = usePress('widget-line');
  return (
    <div data-press="widget-line" className={cn(LEAD, press.isHover && 'bg-tile')}>
      <Wave on={speaking} />
      <span className="text-foreground-body min-w-0 grow truncate">
        {line ? (
          <>
            <span className="text-foreground font-semibold">{line.who === 'patient' ? MARIA.first : 'Você'}</span>
            {` — ${line.text}`}
          </>
        ) : (
          'Ouvindo a consulta. As falas aparecem em Transcrição.'
        )}
      </span>
    </div>
  );
}

function NextLead({ title }: { title: string }) {
  const press = usePress('widget-next');
  return (
    <div data-press="widget-next" className={cn(LEAD, press.isHover && 'bg-tile')}>
      <Orb size={18} />
      <span className="text-foreground-body min-w-0 grow truncate">
        <span className="text-foreground font-semibold">Comece por: </span>
        {title}
      </span>
    </div>
  );
}

function TipLead({ title, text }: { title: string; text: string }) {
  const feito = usePress('widget-feito');
  const { frame } = useSala();
  const pulse = (frame % 60) / 60;
  return (
    <div data-part="widget-tip" className={cn(LEAD, 'bg-primary-soft pl-3.5')}>
      <span aria-hidden className="relative size-2 shrink-0 rounded-full" style={{ background: VIOLET[500], boxShadow: `0 0 0 4px ${VIOLET[200]}` }}>
        <span className="absolute inset-0 rounded-full" style={{ background: VIOLET[400], opacity: 0.55 * (1 - pulse), transform: `scale(${1 + 2.2 * pulse})` }} />
      </span>
      <span className="min-w-0 grow truncate">
        <span className="text-foreground font-semibold">{title}</span>
        <span className="text-foreground-body">{` — ${text}`}</span>
      </span>
      <span data-press="widget-feito" className={cn(TEXT_BUTTON, 'text-primary-strong', feito.isHover && 'bg-black/5')} style={pressStyle(feito.isPressed)}>
        Feito
      </span>
    </div>
  );
}

function SuggestionLead({ title, text }: { title: string; text: string }) {
  const ver = usePress('widget-ver');
  return (
    <div data-press="widget-ver" className={cn(LEAD, 'bg-primary-soft pr-2.5', ver.isHover && 'bg-[#ebe1fd]')} style={pressStyle(ver.isPressed, 0.99)}>
      <Orb size={18} />
      <span className="min-w-0 grow truncate">
        <span className="text-foreground font-semibold">{title}</span>
        {text ? <span className="text-foreground-body">{` — ${text}`}</span> : null}
      </span>
      <span className="text-caption text-primary-strong shrink-0 font-semibold">Ver</span>
    </div>
  );
}

function AlertLead({ title, text, critical }: { title: string; text: string; critical?: boolean }) {
  const tone = critical ? 'text-destructive-strong' : 'text-warning-strong';
  return (
    <div className={cn(LEAD, critical ? 'bg-destructive-soft' : 'bg-warning-soft')}>
      <Icon name="AlertTriangleIcon" size={15} className={cn('shrink-0', tone)} />
      <span className={cn('min-w-0 grow truncate text-left', tone)}>
        <span className="font-semibold">{title}</span>
        {text ? <span className="opacity-80">{` — ${text}`}</span> : null}
      </span>
      <span data-press="widget-dismiss" className={cn(TEXT_BUTTON, 'w-7 justify-center px-0', tone)}>
        <Icon name="CloseIcon" size={14} />
      </span>
    </div>
  );
}

function NoticesPopover({ state }: { state: SalaState }) {
  const open = state.bell.open;
  if (open <= 0) return null;
  const notices = state.bell.notices;
  return (
    <div
      data-part="notices"
      className="bg-card absolute z-30 flex flex-col overflow-hidden rounded-[14px] shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_18px_40px_-12px_rgb(23_21_30/0.35)]"
      style={{ width: 380, right: 0, bottom: 'calc(100% + 8px)', opacity: clamp01(open * 1.4), transform: `translateY(${((1 - open) * 6).toFixed(2)}px) scale(${0.97 + 0.03 * open})`, transformOrigin: '100% 100%' }}
    >
      <header className="border-muted flex items-center gap-2 border-b px-4 py-3">
        <h2 className="text-label text-foreground grow font-semibold">Notificações</h2>
        <span className="text-caption text-muted-foreground tabular-nums">
          {notices.length === 0 ? 'Nada pendente' : `${String(notices.length)} ${notices.length === 1 ? 'pendente' : 'pendentes'}`}
        </span>
      </header>
      {notices.length === 0 ? (
        <p className="text-label text-muted-foreground px-4 py-6 text-center">Nenhuma notificação agora. Alertas da IA e o que não entrou no prontuário aparecem aqui.</p>
      ) : (
        <ul className="flex flex-col p-1.5">
          {notices.map((notice) => (
            <li key={notice.id} data-part={`notice-${notice.id}`} className="flex items-start gap-2.5 rounded-[12px] px-2.5 py-2.5">
              {notice.critical ? <Icon name="AlertCircleIcon" size={14} className="text-destructive-strong mt-[3px] shrink-0" /> : <Orb size={18} className="mt-px" />}
              <div className="flex min-w-0 grow flex-col gap-1">
                <span className="text-caption text-muted-foreground font-medium">
                  {notice.title}
                  {notice.ago ? ` · ${notice.ago}` : ''}
                </span>
                <p className="text-label text-foreground leading-5">{notice.text}</p>
                {notice.openLabel ? (
                  <span className="flex flex-wrap gap-1.5 pt-0.5">
                    <span data-press="notice-ver-plano" className="bg-tile text-caption text-foreground flex h-7 items-center rounded-lg px-3 font-medium">
                      {notice.openLabel}
                    </span>
                  </span>
                ) : null}
              </div>
              <span data-press="notice-dismiss" className="text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-lg">
                <Icon name="CloseIcon" size={14} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NotesPanel({ lines }: { lines: NoteLine[] }) {
  return (
    <div className="flex min-h-0 grow flex-col">
      <section data-part="notes" data-pane="notes" aria-label="Anotações" className={cn('bg-card flex min-h-0 grow flex-col overflow-hidden rounded-xl pt-3', SURFACE_SHADOW)}>
        <div className="flex min-h-0 grow flex-col px-4 pt-2 pb-4">
          <div className="flex items-center gap-1 pb-2">
            <p className="text-caption text-muted-foreground">Só você vê.</p>
            <Help size={14} />
          </div>
          {lines.length === 0 ? (
            <p className="font-document text-foreground-subtle text-[15px] leading-6">Escreva o que quiser guardar desta consulta. Use / para títulos e listas.</p>
          ) : (
            <div className="font-document text-foreground flex flex-col text-[15px] leading-6">
              {lines.map((line, index) => (
                <p key={`${String(index)}-${line.text.slice(0, 8)}`} data-part={`notes-line-${String(index)}`} className="my-1" style={{ opacity: line.fade ?? 1 }}>
                  {line.text}
                  {line.caret ? <Caret /> : null}
                  {line.ai ? (
                    <span data-part={`notes-stamp-${String(index)}`} className="text-foreground-subtle ml-1.5 font-sans text-[11px] whitespace-nowrap">
                      {line.ai}
                    </span>
                  ) : null}
                </p>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function TranscriptPanel({ state }: { state: SalaState }) {
  const { lines, pending, query } = state.transcript;
  const close = usePress('transcript-close');
  const chat = usePress('panel-chat');
  const ia = usePress('panel-ia');
  const enter = clamp01(state.transcript.enter ?? 1);
  const shown = query ? lines.filter((line) => line.text.toLowerCase().includes(query.toLowerCase())) : lines;
  const speakerName = (who: TranscriptLine['who']) => (who === 'patient' ? MARIA.first : 'Você');
  return (
    <section
      data-part="transcript"
      data-pane="transcript"
      aria-label="Transcrição"
      className={cn('bg-card flex min-h-0 grow flex-col overflow-clip rounded-xl', SURFACE_SHADOW)}
      style={{ opacity: enter, transform: `translateY(${((1 - enter) * 6).toFixed(2)}px)` }}
    >
      <header className="flex h-13 shrink-0 items-center gap-2.5 pr-2 pl-4 shadow-[inset_0_-1px_0_var(--color-muted)]">
        <h2 className="text-foreground shrink-0 text-sm leading-[18px] font-semibold">Transcrição</h2>
        <span className="min-w-0 grow" />
        <div className="flex items-center gap-0.5">
          <span data-press="panel-chat" className={cn(ROOM_BUTTON, 'text-foreground-body px-2.5 text-[13px]', chat.isHover && 'bg-tile')} style={pressStyle(chat.isPressed)}>
            Chat
          </span>
          <span data-press="panel-ia" className={cn(ROOM_BUTTON, 'text-foreground-body px-2.5 text-[13px]', ia.isHover && 'bg-tile')} style={pressStyle(ia.isPressed)}>
            IA
          </span>
        </div>
        <span data-press="transcript-close" className={cn(ROOM_ICON_BUTTON, close.isHover && 'bg-tile text-foreground')} style={pressStyle(close.isPressed)}>
          <Icon name="CloseIcon" size={14} />
        </span>
      </header>
      <label data-press="transcript-search" className="bg-tile mx-4 mt-3 flex h-9 shrink-0 items-center gap-2 rounded-lg px-3">
        <Icon name="SearchIcon" size={14} className="text-muted-foreground shrink-0" />
        <span className={cn('text-label min-w-0 grow truncate', query ? 'text-foreground' : 'text-foreground-subtle')}>{query || 'Buscar na conversa'}</span>
      </label>
      <div className="relative min-h-0 grow overflow-hidden px-2.5 pt-3 pb-4">
        <ol className="absolute inset-x-2.5 bottom-4 flex flex-col gap-1">
          {shown.map((line, index) => (
            <li key={`${line.at}-${line.who}`} data-part={`transcript-row-${String(index)}`} className="rounded-tile flex gap-3 px-2.5 py-2">
              <span data-part={`transcript-at-${String(index)}`} className="text-caption text-foreground-subtle w-10 shrink-0 pt-0.5 font-mono tabular-nums">
                {line.at}
              </span>
              <span className="flex min-w-0 grow flex-col gap-0.5">
                <span className="text-caption text-foreground-body font-semibold">{speakerName(line.who)}</span>
                <span className={cn('text-label break-words', line.partial ? 'text-muted-foreground italic' : 'text-foreground')}>{line.text}</span>
              </span>
            </li>
          ))}
          {query
            ? null
            : pending.map((who) => (
                <li key={`pending-${who}`} data-part="transcript-pending" className="flex gap-3 px-2.5 py-2">
                  <span className="w-10 shrink-0" />
                  <span className="flex min-w-0 grow flex-col gap-1.5">
                    <span className="text-caption text-foreground-body font-semibold">
                      {speakerName(who)} <span className="font-normal">transcrevendo…</span>
                    </span>
                    <span className="h-3 w-[70%] rounded-md bg-[#f2f1f6]" />
                  </span>
                </li>
              ))}
        </ol>
      </div>
      <footer data-part="transcript-footer" className="border-muted mx-4 flex shrink-0 items-center gap-2 border-t py-3">
        <span aria-hidden className="size-1.5 rounded-full bg-[#e5484d]" />
        <span className="text-caption text-muted-foreground grow tabular-nums">{`Ao vivo · ${state.clock}`}</span>
        <span data-press="transcript-now" className="text-caption text-primary-strong flex items-center gap-1 font-medium">
          Ir para o agora
          <Icon name="ArrowDownIcon" size={12} />
        </span>
      </footer>
    </section>
  );
}

function Toasts({ toasts }: { toasts: Toast[] }) {
  if (toasts.length === 0) return null;
  return (
    <div className="absolute right-6 bottom-6 z-50 flex w-[356px] flex-col items-stretch gap-3.5">
      {toasts.map((toast) => {
        const enter = clamp01(toast.enter);
        const leave = clamp01(toast.leave ?? 0);
        const style = { opacity: enter * (1 - leave), transform: `translateY(${((1 - enter) * 12 + leave * 6).toFixed(2)}px)` };
        if (toast.kind === 'undo')
          return (
            <div key={toast.id} data-part={`toast-${toast.id}`} className="bg-card relative flex items-center gap-3 overflow-hidden rounded-[12px] py-2.5 pr-2 pl-3.5 text-sm shadow-[0_8px_24px_rgb(23_21_30/0.1),0_0_0_1px_var(--color-border)]" style={style}>
              <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] origin-left bg-[#17151e]/25" style={{ transform: `scaleX(${(1 - leave).toFixed(3)})` }} />
              <span className="text-foreground min-w-0 grow leading-5">{toast.text}</span>
              <span data-press={`toast-undo-${toast.id}`} className="text-foreground h-7 shrink-0 rounded-full px-2.5 text-xs leading-7 font-semibold">
                Desfazer
              </span>
            </div>
          );
        return (
          <div
            key={toast.id}
            data-part={`toast-${toast.id}`}
            className="flex items-start gap-2.5 rounded-[12px] px-3.5 py-3 text-sm shadow-[0_8px_24px_rgb(23_21_30/0.1)]"
            style={{ ...style, background: toast.kind === 'done' ? VIOLET[50] : '#fff', color: toast.kind === 'done' ? VIOLET[700] : '#17151e', boxShadow: `0 0 0 1px ${toast.kind === 'done' ? VIOLET[200] : '#e6e4ec'}, 0 8px 24px rgb(23 21 30 / 0.1)` }}
          >
            <Icon name={toast.kind === 'done' ? 'CheckCircleIcon' : 'InfoIcon'} size={18} className="mt-px shrink-0" />
            <span className="font-medium">{toast.text}</span>
          </div>
        );
      })}
    </div>
  );
}
