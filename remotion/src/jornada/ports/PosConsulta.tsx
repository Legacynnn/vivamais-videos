import type { CSSProperties, ReactNode } from 'react';
import { PatientPhoto } from '../kit/photo';
import { EVOLUCAO, HISTORY_WITH_YOU, MARIA, PATIENT, RECEITA, CID, CALL } from '../kit/story';
import { Btn, Orb, SalaCtx, cn, icons } from './SalaParts';

const { ArrowRightIcon, CalendarIcon, CalendarClockIcon, ClipboardIcon, FileTextIcon, HeartPulseIcon, HistoryIcon, MessageIcon, PillIcon, SearchIcon, SendIcon, StethoscopeIcon, WalletIcon } = icons;

export const POS = {
  headH: 151,
  bodyTop: 171,
  padX: 24,
  leftW: 760,
  railW: 340,
  gap: 32,
};

export const TABS = [
  { id: 'resumo', label: 'Resumo' },
  { id: 'documentos', label: 'Documentos', count: 2 },
  { id: 'prontuario', label: 'Prontuário', count: 3 },
  { id: 'anamnese', label: 'Anamnese' },
  { id: 'envio', label: 'Envio ao paciente' },
  { id: 'transcricao', label: 'Transcrição', count: 7 },
] as const;

export type TabId = (typeof TABS)[number]['id'];

export const SECTION_TOP: Record<TabId, number> = {
  resumo: 0,
  documentos: 638,
  prontuario: 854,
  anamnese: 1446,
  envio: 2104,
  transcricao: 2230,
};

export const TURN_H: Record<string, number> = { l1: 58, l2: 84, l3: 60, l4: 60, l5: 60, l6: 59, l7: 84 };
export const TRANSCRIPT_BASE = 78;
export const TRANSCRIPT_COUNT = 20;

export const scrollFor = (tab: TabId) => (tab === 'resumo' ? 0 : SECTION_TOP[tab] + 29);

export const maxScroll = (content: number) => Math.max(0, POS.bodyTop + content + 32 - 732);

export const SUMMARY_ROWS = [
  { label: 'Queixa principal', text: 'Cefaleia em aperto há 3 dias, na testa e na nuca, 6/10, pior no fim da tarde após horas de tela.' },
  { label: 'História', text: 'Designer, ~9 h/dia de tela. Neurologia em maio: tensional episódica. Vitamina D baixa em março, normalizada. Óculos para tela desde nov/2025.' },
  { label: 'Achados', text: 'Sem febre, vômitos ou alteração visual referidas.' },
  { label: 'Hipóteses', text: 'Cefaleia do tipo tensional, ligada à tela e ao sono curto.' },
  { label: 'Conduta', text: 'Paracetamol 750 mg se dor (sem anti-inflamatórios: alergia a ibuprofeno). Pausas a cada hora de tela e sono.' },
  { label: 'Orientações', text: 'Pausas a cada hora, hidratação, menos café e postura.' },
  { label: 'Retorno', text: 'Retornar se a dor persistir por mais de uma semana.' },
] as const;

const TURNS = [
  { id: 'l1', who: 'Você', clock: CALL[0].stamp, text: CALL[0].text },
  { id: 'l2', who: 'Paciente', clock: CALL[1].stamp, text: CALL[1].text },
  { id: 'l3', who: 'Você', clock: CALL[2].stamp, text: CALL[2].text },
  { id: 'l4', who: 'Paciente', clock: CALL[3].stamp, text: CALL[3].text },
  { id: 'l5', who: 'Você', clock: CALL[4].stamp, text: CALL[4].text },
  { id: 'l6', who: 'Paciente', clock: CALL[5].stamp, text: CALL[5].text },
  { id: 'l7', who: 'Você', clock: CALL[6].stamp, text: `${CALL[6].text} ${CALL[7].text}` },
];

const fold = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('pt-BR');

export const matchingTurns = (query: string) => (query.trim() ? TURNS.filter((turn) => fold(turn.text).includes(fold(query.trim()))) : TURNS);

const ART_ICON: Record<string, (props: Record<string, unknown>) => ReactNode> = {
  diagnostico: StethoscopeIcon,
  enviado: SendIcon,
  receita: PillIcon,
  prontuario: FileTextIcon,
  'sinais-vitais': HeartPulseIcon,
  anamnese: ClipboardIcon,
  transcricao: MessageIcon,
  reconsulta: CalendarClockIcon,
};

const ART = (name: string, size: number) => {
  const Glyph = ART_ICON[name] ?? FileTextIcon;
  return (
    <span className="bg-card text-foreground grid shrink-0 place-items-center rounded-lg shadow-xs" style={{ width: size, height: size }}>
      <Glyph size={Math.round(size * 0.57)} />
    </span>
  );
};

export type PosState = {
  frame: number;
  scroll: number;
  tab: TabId;
  summary: { mode: 'loading' | 'writing' | 'done'; rows: readonly string[]; started: readonly boolean[] };
  query: string;
  searchFocus: boolean;
  recon: { picking: boolean; time: string | null; booked: boolean; open: number };
};

function Section({ id, title, count, art, aside, children, first, pane }: { id: string; title: string; count?: number; art?: ReactNode; aside?: ReactNode; children: ReactNode; first?: boolean; pane?: boolean }) {
  return (
    <section data-sec={id} data-pane={pane ? id : undefined} className={cn('-mx-4 flex flex-col gap-4 px-4', first ? 'pb-7' : 'border-border border-t py-7')}>
      <header className="flex min-h-8 items-center justify-between gap-x-4">
        <h2 className="text-foreground flex items-center gap-2.5 text-[17px] leading-6 font-semibold">
          {art}
          {title}
          {count ? <span className="text-caption text-muted-foreground font-medium tabular-nums">{count}</span> : null}
        </h2>
        {aside}
      </header>
      {children}
    </section>
  );
}

function Rail({ id, title, art, aside, children }: { id: string; title: string; art: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section data-sec={id} data-pane={id} className="bg-tile rounded-card flex flex-col gap-3 p-5">
      <header className="flex min-h-8 items-center justify-between gap-x-4">
        <h2 className="text-body text-foreground flex items-center gap-2.5 font-semibold">
          {art}
          {title}
        </h2>
        {aside}
      </header>
      {children}
    </section>
  );
}

function Dot({ tone = 'on' }: { tone?: 'on' | 'off' | 'warn' }) {
  return <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', tone === 'on' ? 'bg-primary' : tone === 'warn' ? 'bg-[#f59e0b]' : 'bg-foreground-subtle')} />;
}

function Skeleton({ width, frame, index }: { width: string; frame: number; index: number }) {
  const pulse = 0.55 + 0.25 * Math.sin(frame * 0.18 - index * 0.9);
  return <span className="block h-4 rounded-md bg-[#e6e4ec]" style={{ width, opacity: pulse }} />;
}

const ICON_CHIP = (icon: ReactNode) => <span className="bg-card text-foreground grid size-7 place-items-center rounded-lg shadow-xs">{icon}</span>;

const RAISED: CSSProperties = { boxShadow: '0 0 0 1px #e6e4ec, 0 1px 2px rgb(23 21 30 / 0.06)' };

function Summary({ state }: { state: PosState }) {
  const { mode, rows, started } = state.summary;
  return (
    <Section id="resumo" title="Resumo" first>
      <div className="bg-tile rounded-card grid gap-2 p-2" data-pane="resumo" style={{ gridTemplateColumns: 'minmax(0,3fr) minmax(0,2fr)' }}>
        <div className="bg-card rounded-tile flex min-w-0 flex-col gap-4 p-5">
          <p className="text-label text-foreground flex items-center gap-2.5 font-medium">
            <Orb size={28} state={mode === 'loading' ? 'thinking' : mode === 'writing' ? 'writing' : 'idle'} />
            Resumo da IA
            <span className="text-caption text-muted-foreground font-normal">Rascunho · não revisado</span>
          </p>
          <div className="relative">
            <dl className="flex flex-col gap-3" data-part="summary-text">
              {SUMMARY_ROWS.map((row, index) => (
                <div key={row.label} className="flex flex-col gap-0.5" style={{ opacity: started[index] ? 1 : 0 }}>
                  <dt className="text-caption text-muted-foreground">{row.label}</dt>
                  <dd className="font-document text-body text-foreground relative">
                    <span style={{ visibility: 'hidden' }}>{row.text}</span>
                    <span className="absolute inset-0">{rows[index]}</span>
                  </dd>
                </div>
              ))}
            </dl>
            {mode === 'loading' ? (
              <div aria-busy className="absolute inset-x-0 top-0 flex flex-col gap-2" data-part="summary-skeleton">
                <Skeleton width="90%" frame={state.frame} index={0} />
                <Skeleton width="75%" frame={state.frame} index={1} />
                <Skeleton width="60%" frame={state.frame} index={2} />
              </div>
            ) : null}
          </div>
        </div>
        <div className="bg-card rounded-tile flex min-w-0 flex-col gap-4 p-5">
          <p className="text-label text-foreground flex items-center gap-2.5 font-medium">
            {ART('diagnostico', 28)}
            Do prontuário
          </p>
          <dl className="flex min-w-0 flex-col gap-1">
            <dt className="text-caption text-muted-foreground">Diagnóstico</dt>
            <dd className="text-label text-foreground-body">
              <span className="text-foreground font-semibold tabular-nums">{CID.split(' ')[0]}</span> {CID.split(' ').slice(1).join(' ')}
            </dd>
          </dl>
        </div>
      </div>
    </Section>
  );
}

function Documents() {
  const head = 'text-caption text-muted-foreground flex h-9 items-center border-b border-[#e6e4ec] px-3 font-medium';
  const cell = 'text-label flex h-[37px] items-center border-b border-[#e6e4ec] px-3';
  return (
    <Section id="documentos" title="Documentos" count={2} art={ART('enviado', 28)} pane>
      <div className="rounded-tile overflow-hidden">
        <div className="grid" style={{ minWidth: 680, gridTemplateColumns: '136px minmax(0,2fr) 136px 104px 80px 132px' }}>
          <span className={head}>Tipo</span>
          <span className={head}>Documento</span>
          <span className={head}>Status</span>
          <span className={head}>Paciente</span>
          <span className={cn(head, 'justify-end')}>Horário</span>
          <span className={head} />
          <span className={cn(cell, 'text-muted-foreground gap-2')}>
            {ART('receita', 24)}
            Receita
          </span>
          <span className={cn(cell, 'text-foreground font-medium')}>
            <span className="underline decoration-[#d2cfdb] underline-offset-4" data-part="doc-name">
              Receita Simples
            </span>
          </span>
          <span className={cn(cell, 'text-foreground gap-1.5')} data-part="doc-status">
            <Dot />
            Assinado
          </span>
          <span className={cn(cell, 'text-foreground')} data-part="doc-sent">
            Recebeu
          </span>
          <span className={cn(cell, 'text-muted-foreground justify-end')}>—</span>
          <span className={cn(cell, 'justify-end')}>
            <span className="text-foreground flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium">
              <FileTextIcon size={14} />
              Ver PDF
            </span>
          </span>
          <span className={cn(cell, 'text-muted-foreground gap-2')}>
            {ART('prontuario', 24)}
            Prontuário
          </span>
          <span className={cn(cell, 'text-foreground font-medium')}>
            <span className="underline decoration-[#d2cfdb] underline-offset-4">Prontuário completo</span>
          </span>
          <span className={cn(cell, 'text-foreground gap-1.5')}>
            <Dot />
            Assinado
          </span>
          <span className={cn(cell, 'text-muted-foreground whitespace-nowrap')}>Não recebeu</span>
          <span className={cn(cell, 'text-muted-foreground justify-end')}>—</span>
          <span className={cn(cell, 'justify-end')}>
            <span className="text-foreground flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium">
              <FileTextIcon size={14} />
              Ver PDF
            </span>
          </span>
        </div>
      </div>
    </Section>
  );
}

const MODULES = [
  { id: 'evolucao', title: 'Evolução clínica', art: 'sinais-vitais', summary: 'Cefaleia há três dias, em aperto,…' },
  { id: 'diagnostico', title: 'Diagnóstico', art: 'diagnostico', summary: 'Cefaleia em aperto, bilateral,…' },
  { id: 'receita', title: 'Receita', art: 'receita', summary: `${RECEITA.drug} · ${RECEITA.dose}` },
];

const SOAP = [
  { title: 'Subjetivo', text: EVOLUCAO, part: 'evolucao-text' },
  { title: 'Avaliação', text: 'Quadro compatível com cefaleia tensional. Sem sinais de alarme.' },
  { title: 'Plano', text: `${RECEITA.drug} se dor (evitar AINEs: alergia a ibuprofeno). Pausas a cada hora de tela e ajuste de postura.` },
];

function Record() {
  return (
    <Section id="prontuario" title="Prontuário" count={3} art={ART('prontuario', 28)}>
      <div className="bg-tile rounded-card grid gap-2 p-2" style={{ gridTemplateColumns: 'minmax(0,280px) minmax(0,1fr)' }}>
        <ul className="flex flex-col gap-0.5 self-start">
          {MODULES.map((module, index) => (
            <li key={module.id} className={cn('rounded-tile flex items-center gap-3 px-3 py-2.5', index === 0 && 'bg-card shadow-xs')}>
              {ART(module.art, 32)}
              <span className="flex min-w-0 grow flex-col gap-0.5">
                <span className={cn('text-label text-foreground truncate', index === 0 ? 'font-semibold' : 'font-medium')}>{module.title}</span>
                <span className="text-caption text-muted-foreground truncate">{module.summary}</span>
              </span>
            </li>
          ))}
        </ul>
        <article className="bg-card rounded-tile flex min-w-0 flex-col shadow-xs" data-part="evolucao" data-pane="evolucao">
          <header className="border-border flex items-center gap-x-3 border-b px-4 py-4">
            {ART('sinais-vitais', 40)}
            <div className="flex min-w-0 grow flex-col gap-0.5">
              <h3 className="text-body text-foreground truncate font-semibold">Evolução clínica</h3>
              <span data-part="evolucao-state" className="text-caption text-muted-foreground flex items-center gap-1.5">
                <Dot />
                Assinado
                <span className="tabular-nums">· 13/08/2026, 14:34</span>
              </span>
            </div>
            <span className="text-label text-foreground flex h-8 items-center gap-1.5 rounded-full px-3 font-medium" style={RAISED}>
              <FileTextIcon size={14} />
              Ver PDF
            </span>
          </header>
          <div className="flex flex-col px-6 py-3">
            {SOAP.map((block, index) => (
              <div key={block.title} className={cn('py-4', index > 0 && 'border-t border-[#e6e4ec]')}>
                <h4 className="font-body text-primary mb-1.5 text-[13px] leading-5 font-semibold">{block.title}</h4>
                <p className="font-document text-foreground text-[15px] leading-6" data-part={'part' in block ? block.part : undefined}>
                  {block.text}
                </p>
              </div>
            ))}
          </div>
        </article>
      </div>
    </Section>
  );
}

function Anamnese() {
  const group = 'text-caption text-muted-foreground font-medium';
  const q = 'text-caption text-muted-foreground';
  const a = 'text-label text-foreground';
  return (
    <Section id="anamnese" title="Anamnese" art={ART('anamnese', 28)}>
      <article className="flex flex-col gap-3">
        <header className="flex items-center gap-x-3">
          <h3 className="text-label text-foreground grow font-semibold">Anamnese Viva Mais</h3>
          <span className="text-caption text-muted-foreground tabular-nums">13/08/2026</span>
          <span className="text-caption bg-primary-soft text-primary-strong flex h-6 items-center rounded-full px-2.5 font-medium">Respondida</span>
        </header>
        <div className="flex flex-col gap-2">
          <span className={group}>Motivo</span>
          <span className={q}>O que você está sentindo?</span>
          <span className={a}>Dor de cabeça há três dias, pior no fim da tarde, quando fico muito tempo no computador.</span>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-[#e6e4ec] pt-3">
          <span className={group}>Linha do tempo</span>
          <span className={q}>Quando começou?</span>
          <span className={a}>3 dias</span>
          <span className={q}>Como está evoluindo?</span>
          <span className={a}>Igual</span>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-[#e6e4ec] pt-3">
          <span className={group}>Dor</span>
          <span className={q}>Onde dói?</span>
          <span className="flex justify-between">
            <span className={a}>Cabeça, Nuca</span>
            <span className="text-label font-medium text-[#b45309]">6/10 · Moderada</span>
          </span>
          <span className="h-1 rounded-full bg-[#ebe9f1]">
            <span className="block h-1 w-[60%] rounded-full bg-[#f59e0b]" />
          </span>
          <span className="bg-tile text-caption text-foreground w-fit rounded-md px-2 py-0.5">Aperto</span>
          <span className={q}>Como uma faixa apertando a cabeça</span>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-[#e6e4ec] pt-3">
          <span className={group}>Contexto</span>
          <span className={q}>Remédios que você usa</span>
          <span className={a}>{MARIA.medications.map((item) => item.name).join('; ')}</span>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-[#e6e4ec] pt-3">
          <span className={group}>Alergias</span>
          <span className="flex items-center gap-2"><span className="text-label w-fit rounded-full bg-[#fde8e8] px-2.5 py-0.5 text-[#c2262b]">{MARIA.allergy.name}</span><span className={q}>{MARIA.allergy.detail}</span></span>
        </div>
      </article>
    </Section>
  );
}

function Release() {
  return (
    <Section
      id="envio"
      title="Envio ao paciente"
      art={ART('sinais-vitais', 28)}
      aside={
        <span data-press="enviar-prontuario" className="text-label text-foreground flex h-8 items-center gap-1.5 rounded-full px-3 font-medium" style={RAISED}>
          <SendIcon size={14} />
          Enviar ao paciente
        </span>
      }
    >
      <p className="text-label text-foreground-body" data-part="release-text">
        Fica só com você. O paciente pode pedir, ou você envia agora.
      </p>
    </Section>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const needle = fold(query.trim());
  if (!needle) return <>{text}</>;
  const haystack = fold(text);
  const parts: ReactNode[] = [];
  let from = 0;
  let at = haystack.indexOf(needle, from);
  while (at !== -1) {
    if (at > from) parts.push(<span key={`t${String(from)}`}>{text.slice(from, at)}</span>);
    parts.push(
      <mark key={`m${String(at)}`} className="bg-warning-soft text-foreground rounded-[3px] px-0.5">
        {text.slice(at, at + needle.length)}
      </mark>,
    );
    from = at + needle.length;
    at = haystack.indexOf(needle, from);
  }
  if (from < text.length) parts.push(<span key="end">{text.slice(from)}</span>);
  return <>{parts}</>;
}

function Transcript({ state }: { state: PosState }) {
  const matches = matchingTurns(state.query);
  const searching = state.query.trim().length > 0;
  const caret = state.searchFocus && Math.floor(state.frame / 15) % 2 === 0;
  return (
    <Section
      id="transcricao"
      pane
      title="Transcrição"
      count={7}
      art={ART('transcricao', 28)}
      aside={
        <div className="w-64">
          <div data-press="search" className="text-label flex h-8 items-center gap-2 rounded-lg px-2.5" style={{ boxShadow: state.searchFocus ? '0 0 0 2px #7e3bed' : '0 0 0 1px #e6e4ec' }}>
            <SearchIcon size={14} className="text-muted-foreground shrink-0" />
            <span className={cn('min-w-0 grow truncate', state.query ? 'text-foreground' : 'text-muted-foreground')}>
              {state.query || 'Buscar na transcrição'}
              {caret ? <span className="ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[0.15em] rounded-full bg-[#7e3bed]" /> : null}
            </span>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-1">
        {searching ? (
          <p className="text-caption text-muted-foreground tabular-nums" data-part="match-count">
            {matches.length === 0 ? 'Nenhum trecho com esse termo.' : matches.length === 1 ? '1 trecho encontrado' : `${String(matches.length)} trechos encontrados`}
          </p>
        ) : null}
        <ol className="flex flex-col">
          {matches.map((turn, index) => (
            <li key={turn.id} data-part={`turn-${turn.id}`} className={cn('grid gap-x-3 py-2', index > 0 && 'border-border border-t')} style={{ gridTemplateColumns: '52px minmax(0,1fr)' }}>
              <span className="text-caption text-muted-foreground self-start pt-0.5 text-left tabular-nums">{turn.clock}</span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className={cn('text-caption font-semibold', turn.who === 'Você' ? 'text-muted-foreground' : 'text-foreground')}>{turn.who}</span>
                <p className="text-body text-foreground-body">
                  <Highlight text={turn.text} query={state.query} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

const PILLS = ['08:00', '08:30', '09:00', '09:30', '10:30', '11:00', '11:30', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];

export const PICKER_H = 340;

function Reconsulta({ state }: { state: PosState }) {
  const { picking, time, booked, open } = state.recon;
  return (
    <Rail id="reconsulta" title="Reconsulta" art={ART('reconsulta', 28)}>
      {booked ? (
        <div data-part="recon-booked" className="rounded-tile -mx-2 flex items-center gap-3 px-2 py-2">
          <span className="text-label text-foreground grow">
            Marcada para <span className="font-medium tabular-nums">qui., 27/08, {time}</span>
          </span>
          <ArrowRightIcon size={14} className="text-muted-foreground" />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-label text-foreground-body">
            Retorno sem custo para o paciente, <span className="text-foreground font-medium tabular-nums">até 90 dias · até 11/11</span>.
          </p>
          {picking ? null : (
            <span data-press="marcar" className="text-label text-foreground flex h-8 w-fit items-center rounded-full bg-white px-4 font-medium" style={RAISED}>
              Marcar reconsulta
            </span>
          )}
        </div>
      )}
      {open > 0 ? (
        <div style={{ height: PICKER_H * open, overflow: 'hidden' }}>
          <div className="flex flex-col gap-3" data-part="recon-picker" style={{ height: PICKER_H }}>
            <div className="flex flex-col gap-1">
              <span className="text-label text-muted-foreground font-medium">Dia do retorno</span>
              <span className="text-caption text-muted-foreground">Horários livres na sua agenda (vídeo), até 11/11.</span>
              <span className="text-label text-foreground mt-1 flex h-9 items-center gap-2 rounded-full bg-white px-3 tabular-nums" style={RAISED}>
                <CalendarIcon size={15} className="text-muted-foreground" />
                27 de agosto de 2026
              </span>
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="text-label text-foreground mb-2 font-medium">Horário</legend>
              <div className="grid grid-cols-4 gap-2">
                {PILLS.map((pill) => (
                  <span
                    key={pill}
                    data-press={`time-${pill.replace(':', '')}`}
                    className={cn('text-label flex h-8 items-center justify-center rounded-full border px-3 font-medium tabular-nums', pill === time ? 'bg-primary border-primary text-white' : 'text-foreground border-[#e6e4ec] bg-white')}
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </fieldset>
            <div className="flex items-center justify-end gap-2">
              <span className="text-label text-foreground flex h-8 items-center px-3 font-medium">Cancelar</span>
              <span data-press="confirmar" className="bg-primary text-label flex h-8 items-center rounded-full px-4 font-medium text-white">
                Marcar reconsulta
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </Rail>
  );
}

function Billing() {
  const row = 'grid items-baseline gap-x-3';
  return (
    <Rail
      id="pagamento"
      title="Pagamento"
      art={ICON_CHIP(<WalletIcon size={16} />)}
      aside={
        <span className="text-label text-muted-foreground flex items-center gap-1">
          Ver no Financeiro
          <ArrowRightIcon size={14} />
        </span>
      }
    >
      <dl className="text-label flex flex-col gap-3">
        <div className={row} style={{ gridTemplateColumns: '88px 1fr' }}>
          <dt className="text-muted-foreground">Valor</dt>
          <dd className="text-foreground tabular-nums">R$ 180,00</dd>
        </div>
        <div className={row} style={{ gridTemplateColumns: '88px 1fr' }}>
          <dt className="text-muted-foreground">Pagamento</dt>
          <dd className="text-foreground">Pago</dd>
        </div>
        <div className={row} style={{ gridTemplateColumns: '88px 1fr' }}>
          <dt className="text-muted-foreground">Avaliação</dt>
          <dd className="text-muted-foreground">Paciente ainda não avaliou.</dd>
        </div>
      </dl>
    </Rail>
  );
}

function History() {
  return (
    <Rail id="historico" title="Histórico com você" art={ICON_CHIP(<HistoryIcon size={16} />)}>
      <p className="text-label text-muted-foreground py-2" data-part="visit-empty">
        {HISTORY_WITH_YOU}
      </p>
    </Rail>
  );
}

export function PosConsulta({ state }: { state: PosState }) {
  const stuck = state.scroll > 4;
  return (
    <SalaCtx.Provider value={{ frame: state.frame, pressed: null, hover: null }}>
      <div className="bg-card absolute inset-0 overflow-hidden" data-part="pos-page">
        <div className="absolute inset-x-0 top-0 z-20" style={{ height: POS.headH }}>
          <div className="bg-card absolute inset-0" style={{ boxShadow: stuck ? 'inset 0 -1px 0 #e6e4ec' : 'none' }} />
          <div className="relative flex flex-col px-6" style={{ paddingTop: 34, gap: 12 }}>
            <header className="flex items-center gap-x-4" style={{ minHeight: 60 }}>
              <PatientPhoto name={PATIENT.name} size={48} />
              <div className="flex min-w-0 grow flex-col gap-1">
                <h1 className="font-display text-foreground truncate text-[34px] leading-9 tracking-[-0.02em]">{PATIENT.name}</h1>
                <p className="text-label text-muted-foreground flex items-center gap-x-2 tabular-nums">
                  <span>Quinta, 13 de agosto</span>
                  <span>·</span>
                  <span>14:30 – 14:34</span>
                  <span>·</span>
                  <span>3 min</span>
                  <span>·</span>
                  <span>Agendada</span>
                  <span>·</span>
                  <span>Clínica Geral</span>
                  <span>·</span>
                  <span className="text-foreground flex items-center gap-1.5 font-medium">
                    <Dot />
                    Encerrada
                  </span>
                </p>
              </div>
              <span className="text-label text-foreground flex h-9 shrink-0 items-center rounded-full bg-white px-4 font-medium" style={RAISED}>
                Abrir prontuário
              </span>
            </header>
            <nav data-part="tabs" aria-label="Seções da consulta" className="overflow-hidden">
              <ol className="flex w-max gap-1">
                {TABS.map((tab) => {
                  const on = tab.id === state.tab;
                  return (
                    <li key={tab.id}>
                      <span data-press={`tab-${tab.id}`} className={cn('text-label flex h-8 items-center gap-1.5 rounded-full px-3.5', on ? 'bg-foreground text-white font-medium' : 'text-muted-foreground')}>
                        {tab.label}
                        {'count' in tab ? <span className={cn('text-caption tabular-nums', on ? 'text-white/70' : 'text-muted-foreground')}>{tab.count}</span> : null}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
        </div>
        <div className="absolute" style={{ left: POS.padX, right: POS.padX, top: POS.bodyTop, transform: `translateY(${String(-state.scroll)}px)` }}>
          <div className="grid items-start" style={{ gridTemplateColumns: `${String(POS.leftW)}px ${String(POS.railW)}px`, columnGap: POS.gap }}>
            <div className="flex min-w-0 flex-col" data-part="left">
              <Summary state={state} />
              <Documents />
              <Record />
              <Anamnese />
              <Release />
              <Transcript state={state} />
            </div>
            <aside className="flex min-w-0 flex-col gap-3" data-part="aside">
              <Reconsulta state={state} />
              <Billing />
              <History />
            </aside>
          </div>
        </div>
      </div>
    </SalaCtx.Provider>
  );
}

export const POS_CHROME = {
  close: { title: 'Pós-consulta', crumbs: ['Agenda', PATIENT.name], meta: `hoje, ${PATIENT.slot} · Clínica Geral` },
} as const;
