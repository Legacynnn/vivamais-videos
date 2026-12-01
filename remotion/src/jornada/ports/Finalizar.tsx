import type { ReactNode } from 'react';
import * as site from '../../gen/site.cjs';
import { ReviewItems } from './SalaPlano';
import { Btn, DialogHeader, Icon, Orb, Shimmer, Spinner, Switch, VIOLET, clamp01, cn, pressStyle, usePress, Backdrop } from './SalaParts';
import { MARIA, finalizeDocuments, type FinalizeState, type FinalizeStep, type SalaState, type SkillRow } from './salaState';

const STEPS: { id: string; label: string }[] = [
  { id: 'end', label: 'Encerrar chamada' },
  { id: 'review', label: 'Revisar e assinar' },
  { id: 'done', label: 'Concluída' },
];

const { LOGO } = site as { LOGO: Record<'outer' | 'inner' | 'heart' | 'sparkle', string> };

const WIDTH = 1040;
const HEIGHT = 736;

function stepIndex(step: FinalizeStep) {
  if (step === 'request' || step === 'waiting') return 0;
  return step === 'review' ? 1 : 2;
}

export function Finalizar({ state }: { state: SalaState }) {
  const sheet = state.finalize;
  if (!sheet || sheet.open <= 0) return null;
  const open = clamp01(sheet.open);
  const done = sheet.step === 'done';
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center">
      <Backdrop open={open} />
      <section
        data-part="finalize-sheet"
        data-pane="finalize"
        className="bg-card relative flex flex-col overflow-clip rounded-[16px] shadow-[0_24px_64px_-12px_rgb(23_21_30/0.35),0_0_0_1px_rgb(0_0_0/0.04)]"
        style={{ width: WIDTH, height: HEIGHT, opacity: clamp01(open * 1.4), transform: `scale(${(0.96 + 0.04 * open).toFixed(4)})` }}
      >
        <div className="px-6 pt-4 pb-3 shadow-[inset_0_-1px_0_#e6e4ec]">
          <DialogHeader title={done ? 'Consulta finalizada' : 'Finalizar consulta'} subtitle={MARIA.name} closeId="finalize-close" />
        </div>
        <div className="relative min-h-0 grow overflow-hidden">
          <div className="grid gap-6 px-6 py-5" style={{ gridTemplateColumns: 'minmax(0,400px) minmax(0,1fr)' }}>
            <div className="min-w-0" style={{ transform: `translateY(${String(-sheet.scroll)}px)` }}>
              <LeftColumn sheet={sheet} />
            </div>
            <Preview sheet={sheet} />
          </div>
        </div>
        <Footer sheet={sheet} />
      </section>
    </div>
  );
}

function LeftColumn({ sheet }: { sheet: FinalizeState }) {
  const done = sheet.step === 'done';
  const docs = finalizeDocuments(sheet);
  const notice =
    sheet.step === 'request'
      ? `A chamada ainda está aberta. Peça para ${MARIA.first} encerrar antes de assinar.`
      : sheet.step === 'waiting'
        ? `Aguardando ${MARIA.first} confirmar o encerramento.`
        : null;
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Steps step={sheet.step} />
      {notice ? (
        <p data-part="finalize-notice" className="bg-tile text-foreground rounded-[12px] px-3.5 py-3 text-[13px] leading-[18px]">
          {notice}
        </p>
      ) : null}
      {done ? (
        <p data-part="finalize-done" className="text-foreground flex items-center gap-2 text-[13px] leading-[18px]">
          <Icon name="CheckCircleIcon" size={18} className="shrink-0" style={{ color: VIOLET[600] }} />
          {`Documentos assinados e enviados para o app de ${MARIA.first}.`}
        </p>
      ) : (
        <Block title="Pendências" part="finalize-pendencias">
          <ul className="bg-tile flex flex-col rounded-[12px] p-1">
            <CheckRow>CID principal · G44.2</CheckRow>
            <CheckRow>Lacunas preenchidas</CheckRow>
          </ul>
        </Block>
      )}
      <Block title="Documentos" part="finalize-docs" aside={done ? String(docs.length) : `${String(docs.length)} de ${String(docs.length)} sem assinatura`}>
        <ul className="bg-tile flex flex-col gap-0.5 rounded-[12px] p-1">
          {docs.map((doc, index) => (
            <li key={doc.name} data-part={`finalize-doc-${String(index)}`}>
              <span
                className={cn('flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 text-left', index === 0 && 'bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.06)]')}
              >
                <span className="flex size-8 shrink-0 items-center justify-center" style={{ color: doc.kind === 'receita' ? VIOLET[500] : VIOLET[400] }}>
                  <Icon name={doc.kind === 'receita' ? 'PillIcon' : 'ClipboardIcon'} size={22} />
                </span>
                <span className="flex min-w-0 grow flex-col">
                  <span className="text-foreground truncate text-[13px] leading-[18px] font-semibold">{doc.name}</span>
                  <span className="text-muted-foreground truncate text-xs leading-4">{doc.detail}</span>
                </span>
                <span className={cn('flex shrink-0 items-center gap-1 text-xs leading-4 font-medium', done ? '' : 'text-muted-foreground')} style={done ? { color: VIOLET[600] } : undefined}>
                  {done ? <Icon name="CheckIcon" size={12} strokeWidth={2.5} /> : null}
                  {done ? 'Assinado' : sheet.signing ? 'Assinando…' : 'Sem assinatura'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Block>
      {done ? null : (
        <Block title="Paciente" part="finalize-paciente">
          <div className="bg-tile flex flex-col rounded-[12px] p-1">
            <p className="text-foreground px-2.5 py-2 text-[13px] leading-[18px]">
              <span className="text-muted-foreground">Recebe no app: </span>
              {`${sheet.document.name}, Orientações, Prontuário completo e evolução`}
            </p>
            <div className="px-2.5 py-2.5">
              <Switch id="finalize-share" on={false} label="Enviar prontuário completo" description="Com a evolução, depois de assinado" />
            </div>
            <div className="px-2.5 py-2.5">
              <Switch id="finalize-reconsulta" on={sheet.reconsulta} label="Liberar reconsulta" description="Retorno sem custo" />
            </div>
          </div>
        </Block>
      )}
      {done ? (
        <>
          <dl className="bg-tile flex flex-col gap-2 rounded-[12px] px-3.5 py-3 text-[13px] leading-[18px]">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Prontuário</dt>
              <dd className="text-foreground font-mono font-medium">000342</dd>
            </div>
          </dl>
          <p className="text-muted-foreground px-1 text-xs leading-4">Para corrigir, faça uma retificação pelo histórico da consulta. O original fica guardado.</p>
        </>
      ) : (
        <ul className="flex flex-col">
          <Disclosure open={sheet.reviewOpen}>
            {sheet.reviews.map((skill) => (
              <ReviewSection key={skill.id} skill={skill} />
            ))}
            <span className="text-foreground flex h-9 w-fit items-center gap-2 rounded-lg px-3 text-[13px] font-medium shadow-[0_0_0_1px_var(--color-border)]">
              <Orb size={16} />
              Revisar no chat da IA
            </span>
          </Disclosure>
        </ul>
      )}
    </div>
  );
}

function Steps({ step }: { step: FinalizeStep }) {
  const current = stepIndex(step);
  return (
    <ol data-part="finalize-steps" className="flex items-center gap-2">
      {STEPS.map((item, index) => {
        const isDone = index < current || step === 'done';
        const isCurrent = index === current && step !== 'done';
        return (
          <li key={item.id} data-part={`finalize-step-${item.id}`} className="flex min-w-0 items-center gap-2">
            {index > 0 ? <span aria-hidden className="bg-border h-px w-5 shrink-0" /> : null}
            <span
              aria-hidden
              className={cn(
                'flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] leading-none font-semibold tabular-nums',
                isCurrent ? 'bg-foreground text-white' : isDone ? '' : 'bg-tile text-muted-foreground',
              )}
              style={isDone ? { background: VIOLET[100], color: VIOLET[700] } : undefined}
            >
              {isDone ? <Icon name="CheckIcon" size={11} strokeWidth={2.5} /> : index + 1}
            </span>
            <span className={cn('truncate text-[13px] leading-[18px]', isCurrent ? 'text-foreground font-semibold' : 'text-muted-foreground')}>{item.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Block({ title, aside, part, children }: { title: string; aside?: string; part: string; children: ReactNode }) {
  return (
    <section data-part={part} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h3 className="text-foreground text-[13px] leading-[18px] font-semibold">{title}</h3>
        {aside ? <span className="text-muted-foreground text-xs leading-4">{aside}</span> : null}
      </div>
      {children}
    </section>
  );
}

function CheckRow({ children }: { children: ReactNode }) {
  return (
    <li className="flex min-h-10 items-center gap-2.5 px-2.5 py-2">
      <span aria-hidden className="flex size-[18px] shrink-0 items-center justify-center rounded-full" style={{ background: VIOLET[100], color: VIOLET[700] }}>
        <Icon name="CheckIcon" size={10} strokeWidth={2.5} />
      </span>
      <span className="text-foreground min-w-0 grow text-[13px] leading-[18px]">{children}</span>
    </li>
  );
}

function Disclosure({ open, children }: { open: boolean; children: ReactNode }) {
  const press = usePress('finalize-review-toggle');
  return (
    <li data-part="finalize-review" className="flex flex-col">
      <span data-press="finalize-review-toggle" className="flex min-h-10 items-center gap-2.5 px-1 py-2.5 text-left" style={pressStyle(press.isPressed, 0.99)}>
        <span className="text-foreground shrink-0 text-[13px] leading-[18px] font-semibold">Revisão da IA</span>
        <span className="text-muted-foreground min-w-0 grow truncate text-xs leading-4">opcional</span>
        <Icon name="ChevronDownIcon" size={14} className="text-muted-foreground shrink-0" style={{ transform: open ? 'rotate(180deg)' : undefined }} />
      </span>
      {open ? <div className="flex flex-col gap-3 px-1 pb-4">{children}</div> : null}
    </li>
  );
}

function ReviewSection({ skill }: { skill: SkillRow }) {
  const done = skill.state === 'done';
  const pending = (skill.items ?? []).filter((item) => !item.decision).length;
  return (
    <section data-part={`review-${skill.id}`} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-2">
          <h3 className="text-label text-foreground font-semibold">{skill.title}</h3>
          <span className="text-caption text-muted-foreground truncate">{pending > 0 ? `${String(pending)} em aberto` : 'não bloqueia a assinatura'}</span>
        </div>
        <Btn id={`review-gerar-${skill.id}`} label={done ? 'Refazer' : 'Gerar com IA'} variant={done ? 'ghost' : 'secondary'} className="rounded-full" loading={skill.state === 'running'} />
      </div>
      {skill.state === 'running' ? (
        <p className="text-label">
          <Shimmer>Gerando com IA…</Shimmer>
        </p>
      ) : done && skill.items ? (
        <ReviewItems items={skill.items} skillId={skill.id} />
      ) : (
        <p className="text-caption text-muted-foreground">{skill.summary}</p>
      )}
    </section>
  );
}

function Preview({ sheet }: { sheet: FinalizeState }) {
  const signed = sheet.step === 'done';
  return (
    <aside data-part="finalize-preview" className="bg-tile flex min-h-0 flex-col gap-2 self-start rounded-[12px] p-3">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <span className="text-foreground truncate text-[13px] leading-[18px] font-semibold">{sheet.document.name}</span>
        <span className="text-muted-foreground shrink-0 text-xs leading-4">{signed ? 'Assinado' : 'Prévia sem assinatura'}</span>
      </div>
      <div className="bg-card flex flex-col gap-5 rounded-[6px] px-9 py-8 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.04)]" style={{ height: 528 }}>
        <div className="flex items-center justify-between gap-6 border-b border-[#e6e4ec] pb-4">
          <span className="text-foreground flex items-center gap-2">
            <svg viewBox="0 0 90 90" className="size-5" aria-hidden>
              <path d={LOGO.outer} fill="currentColor" />
              <path d={LOGO.inner} fill="#ffffff" />
              <path d={LOGO.heart} fill="currentColor" />
              <path d={LOGO.sparkle} fill="currentColor" />
            </svg>
            <span className="text-label font-semibold tracking-[-0.01em]">Viva Mais</span>
          </span>
          <span className="text-caption text-muted-foreground tabular-nums">13/08/2026</span>
        </div>
        <dl className="flex items-start justify-between gap-6">
          {[
            ['Paciente', MARIA.name],
            ['Profissional', MARIA.doctor],
          ].map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col gap-0.5 last:items-end last:text-right">
              <dt className="text-caption text-muted-foreground">{label}</dt>
              <dd className="text-label text-foreground truncate font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="font-document text-foreground flex flex-col gap-2 text-[14px] leading-6">
          <h4 className="font-display text-[15px] font-semibold">{sheet.document.name}</h4>
          {sheet.document.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-3 border-t border-[#e6e4ec] pt-4">
          <span className="text-caption text-muted-foreground">{signed ? `Assinado digitalmente por ${MARIA.doctor} · ICP-Brasil` : `${MARIA.doctor} · assinatura pendente`}</span>
        </div>
      </div>
    </aside>
  );
}

function signLabel(sheet: FinalizeState) {
  const count = finalizeDocuments(sheet).length;
  return count === 1 ? 'Assinar 1 documento' : `Assinar ${String(count)} documentos`;
}

function Footer({ sheet }: { sheet: FinalizeState }) {
  const step = sheet.step;
  return (
    <footer className="flex shrink-0 items-center justify-end gap-2 px-6 py-3 shadow-[inset_0_1px_0_var(--color-muted)]">
      {step === 'done' ? (
        <Btn id="finalize-primary" label="Voltar para a agenda" variant="primary" size="md" className="rounded-lg" />
      ) : (
        <>
          <p data-part="finalize-certificate" className="text-muted-foreground mr-auto flex items-center gap-1.5 text-xs leading-4">
            <Icon name="SignatureIcon" size={14} className="shrink-0" />
            A1 · válido até 31/03/2027
          </p>
          {step === 'request' ? (
            <>
              <Btn id="finalize-secondary" label="Voltar" variant="secondary" size="md" className="rounded-lg" />
              <Btn id="finalize-primary" label="Pedir ao paciente para encerrar" variant="primary" size="md" className="rounded-lg" />
            </>
          ) : step === 'waiting' ? (
            <>
              <Btn id="finalize-secondary" label="Cancelar encerramento" variant="secondary" size="md" className="rounded-lg" />
              <Btn id="finalize-primary" label={signLabel(sheet)} variant="primary" size="md" className="rounded-lg" disabled />
            </>
          ) : (
            <>
              <Btn id="finalize-secondary" label="Voltar" variant="secondary" size="md" className="rounded-lg" disabled={sheet.signing} />
              <Btn
                id="finalize-primary"
                label={sheet.signing ? 'Assinando…' : signLabel(sheet)}
                variant="primary"
                size="md"
                className="rounded-lg"
                icon={sheet.signing ? <Spinner size={14} light /> : undefined}
              />
            </>
          )}
        </>
      )}
    </footer>
  );
}
