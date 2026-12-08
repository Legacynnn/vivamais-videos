import type { ReactNode } from 'react';
import { Add01Icon, ArrowRight01Icon, ArrowUp02Icon, Cancel01Icon, File01Icon, HelpCircleIcon, StethoscopeIcon, StopIcon, TaskDone01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { AiOrb } from '../../../prontuario/ports/AiOrb';
import { HugeIcon } from '../../../prontuario/ports/HugeIcon';
import { F, R, T } from '../../../prontuario/ports/mobile';
import { BandSheet, HeardLines, Markdown, SheetButton, SheetFooter, SheetHeader, cap, clamp, ink, paper, type Heard } from './DoctorSheet';

export const ROOM_AI_STARTERS = [
  { icon: TaskDone01Icon, label: 'Revisar prontuário', text: 'Revise o prontuário: o que ficou faltando para o objetivo desta consulta, o que melhorar e versões alternativas.' },
  { icon: HelpCircleIcon, label: 'O que falta perguntar?', text: 'O que ainda falta perguntar ao paciente?' },
  { icon: File01Icon, label: 'Resumir a anamnese', text: 'Escreva na Evolução clínica um resumo da anamnese em SOAP.' },
  { icon: StethoscopeIcon, label: 'Sugerir CID', text: 'Adicione no Diagnóstico o CID que melhor cabe no que foi conversado.' },
] as const;

export type StarterLabel = (typeof ROOM_AI_STARTERS)[number]['label'];

export const starterText = (label: StarterLabel) => ROOM_AI_STARTERS.find((s) => s.label === label)?.text ?? '';

export type ProposalLineState = { title: string; count: number; applied: boolean; in: number };

export type DoctorRoomAiState = {
  t: number;
  rise: number;
  top: number;
  patient: string;
  starters: number;
  user: string | null;
  userIn: number;
  answer: string;
  busy: boolean;
  answerIn: number;
  proposal: ProposalLineState | null;
  draft: string;
  pressed: string | null;
};

function Starters({ s }: { s: DoctorRoomAiState }) {
  const n = ROOM_AI_STARTERS.length;
  return (
    <div style={{ padding: '24px 20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <AiOrb size={32} state="idle" t={s.t} />
        <p style={{ fontFamily: F.brand, fontWeight: 600, fontSize: 20, lineHeight: '26px', color: T.foreground, margin: 0 }}>{`O que fazemos no prontuário de ${s.patient}?`}</p>
        <p style={ink(14, 20, 400, T.mutedForeground)}>Peça uma mudança ou pergunte sobre o caso. Tudo chega como proposta para você revisar.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {ROOM_AI_STARTERS.map((starter, index) => {
          const p = clamp(s.starters * (n + 1) - index);
          const pressed = s.pressed === `starter-${String(index)}`;
          return (
            <div key={starter.label} style={{ opacity: p, transform: `translateY(${((1 - p) * 10).toFixed(2)}px)` }}>
              <div
                data-press={`starter-${String(index)}`}
                style={{ minHeight: 48, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, borderRadius: R.tile, border: `1px solid ${T.border}`, background: pressed ? T.tile : T.card, padding: '10px 12px', transform: pressed ? 'scale(0.98)' : undefined }}
              >
                <HugeIcon icon={starter.icon} size={18} color={T.foregroundBody} />
                <span style={{ flex: 1, minWidth: 0, ...ink(15, 20, 500, T.foreground) }}>{starter.label}</span>
                <HugeIcon icon={ArrowRight01Icon} size={16} color={T.mutedForeground} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Working({ label, t }: { label: string; t: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <AiOrb size={18} state="thinking" t={t} />
      <span style={cap(T.mutedForeground)}>{label}</span>
    </div>
  );
}

export function ProposalLine({ p }: { p: ProposalLineState }) {
  const o = clamp(p.in);
  if (o <= 0) return null;
  const style = { opacity: o, transform: `translateY(${((1 - o) * 8).toFixed(2)}px)` };
  if (p.applied) {
    return (
      <div style={{ minHeight: 36, display: 'flex', alignItems: 'center', gap: 6, ...style }}>
        <HugeIcon icon={Tick02Icon} size={12} color={T.mutedForeground} />
        <span style={cap(T.mutedForeground)}>Aplicado</span>
        <span style={cap(T.mutedForeground)}>·</span>
        <span style={{ ...cap(T.foreground, 500), textDecoration: 'underline' }}>Desfazer</span>
      </div>
    );
  }
  return (
    <div data-press="ver-como-fica" style={{ minHeight: 56, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, borderRadius: R.tile, border: `1px solid ${T.border}`, background: T.card, padding: '10px 14px', ...style }}>
      <AiOrb size={18} state="idle" t={0} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ ...ink(14, 20, 700, T.foreground), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{`Proposta para ${p.title}`}</p>
        <p style={cap(T.mutedForeground)}>{p.count === 1 ? '1 alteração' : `${String(p.count)} alterações`}</p>
      </div>
      <span style={ink(14, 20, 500, T.foreground)}>Ver como fica</span>
      <HugeIcon icon={ArrowRight01Icon} size={14} color={T.foreground} />
    </div>
  );
}

function Thread({ s }: { s: DoctorRoomAiState }) {
  const u = clamp(s.userIn);
  const a = clamp(s.answerIn);
  return (
    <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingTop: 4, paddingBottom: 16 }}>
      {s.user ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 20px 16px', opacity: u, transform: `translateY(${((1 - u) * 12).toFixed(2)}px)` }}>
          <span data-ab-user style={{ maxWidth: '85%', borderRadius: R.tile, background: T.tile, padding: '10px 14px', ...ink(15, 22, 400, T.foreground) }}>{s.user}</span>
        </div>
      ) : null}
      {a > 0 ? (
        <div data-ab-answer style={{ paddingBottom: 20, opacity: a }}>
          <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>{s.answer ? <Markdown source={s.answer} caret={s.busy} /> : <Working label="Pensando…" t={s.t} />}</div>
          {s.proposal && s.proposal.in > 0 ? (
            <div data-ab-proposal style={{ padding: '12px 20px 0' }}>
              <ProposalLine p={s.proposal} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function Composer({ s }: { s: DoctorRoomAiState }) {
  const ready = s.draft.trim().length > 0;
  const has = Boolean(s.user);
  const review = has && !s.busy && !ready;
  return (
    <div style={{ margin: '0 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {review ? (
        <div style={{ display: 'flex' }}>
          <span style={{ height: 32, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 6, borderRadius: R.mark, border: `1px solid ${T.border}`, background: T.card, padding: '0 10px' }}>
            <HugeIcon icon={TaskDone01Icon} size={14} color={T.foregroundBody} />
            <span style={cap(T.foregroundBody, 500)}>Revisar prontuário</span>
          </span>
        </div>
      ) : null}
      <div style={{ minHeight: 48, boxSizing: 'border-box', display: 'flex', alignItems: 'flex-end', gap: 8, borderRadius: R.tile, border: `1px solid ${T.border}`, background: T.card, padding: '4px 4px 4px 14px' }}>
        <span style={{ flex: 1, minWidth: 0, padding: '10px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...ink(15, 21, 400, ready ? T.foreground : T.mutedForeground) }}>{ready ? s.draft : `Pergunte sobre ${s.patient}`}</span>
        {s.busy || ready ? (
          <span style={{ width: 40, height: 40, borderRadius: R.tile, background: T.foreground, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <HugeIcon icon={s.busy ? StopIcon : ArrowUp02Icon} size={s.busy ? 14 : 18} color={T.card} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function DoctorRoomAi({ s }: { s: DoctorRoomAiState }) {
  const empty = !s.user;
  return (
    <BandSheet top={s.top} rise={s.rise} pane="ia-da-consulta">
      <SheetHeader title="IA da consulta" subtitle="O paciente não vê esta conversa" accessory={<span style={{ width: 22, height: 22, flexShrink: 0 }}><AiOrb size={22} state={s.busy ? 'thinking' : 'idle'} t={s.t} /></span>} />
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>{empty ? <Starters s={s} /> : <Thread s={s} />}</div>
      <div style={{ paddingBottom: 34, flexShrink: 0 }}>
        <Composer s={s} />
      </div>
    </BandSheet>
  );
}

export type DropRow = { text: string; dropped?: boolean };

export type ProposalPreviewState = { top: number; rise: number; title: string; heard: readonly Heard[]; rows: readonly DropRow[]; pressed: string | null };

function DropButton({ kept }: { kept: boolean }) {
  return (
    <span style={{ width: 28, height: 28, borderRadius: R.mark, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <HugeIcon icon={kept ? Cancel01Icon : Add01Icon} size={13} color={T.mutedForeground} />
    </span>
  );
}

export function ProposalPreview({ s }: { s: ProposalPreviewState }) {
  const kept = s.rows.filter((row) => !row.dropped).length;
  return (
    <BandSheet top={s.top} rise={s.rise} z={45} pane="como-fica">
      <SheetHeader title="Como fica no prontuário" subtitle="O texto da IA aparece em cinza. Tire o que não quiser." />
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <div style={{ margin: '0 16px', borderRadius: R.sheet, background: T.tile, padding: 8 }}>
          <div data-ab-paper style={{ borderRadius: R.feature, background: T.card, padding: '4px 20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '16px 0' }}>
              <span style={{ fontFamily: F.brand, fontWeight: 600, fontSize: 16, lineHeight: '22px', color: T.foreground }}>{s.title}</span>
              {s.heard.length > 0 ? <HeardLines lines={s.heard} /> : null}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {s.rows.map((row) => (
                  <div key={row.text} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '2px 0', opacity: row.dropped ? 0.4 : 1 }}>
                    <span style={{ ...paper(row.dropped ? T.foregroundBody : T.mutedForeground), flex: 1, minWidth: 0, textDecoration: row.dropped ? 'line-through' : 'none' }}>{row.text}</span>
                    <DropButton kept={!row.dropped} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <p style={{ padding: '12px 20px 0', ...cap(T.mutedForeground) }}>{kept > 0 ? (kept === 1 ? '1 alteração' : `${String(kept)} alterações`) : 'Nada marcado para aplicar'}</p>
      </div>
      <SheetFooter>
        <SheetButton tone="quiet" label="Descartar" />
        <SheetButton tone="primary" grow label="Aplicar ao prontuário" press="aplicar" pressed={s.pressed === 'aplicar'} />
      </SheetFooter>
    </BandSheet>
  );
}

export function AiBlock({ label, live, t, children, footer }: { label: string; live: boolean; t: number; children: ReactNode; footer?: ReactNode }) {
  return (
    <div style={{ position: 'relative', margin: '4px -8px', borderRadius: R.tile, background: T.violet50, overflow: 'hidden' }}>
      <div style={{ position: 'relative', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <AiOrb size={14} state={live ? 'writing' : 'idle'} t={t} />
          <span style={{ ...cap('#5719B6', 500), flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
        </div>
        {children}
        {footer}
      </div>
    </div>
  );
}

export function AiSuggestionBlock({ label, text, t, pressed }: { label: string; text: string; t: number; pressed: string | null }) {
  return (
    <AiBlock
      label={label}
      live={false}
      t={t}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
          <span style={{ height: 36, padding: '0 12px', borderRadius: R.tile, display: 'flex', alignItems: 'center', ...ink(14, 20, 500, T.foregroundBody) }}>Descartar</span>
          <span data-press="aceitar-sugestao" style={{ height: 36, padding: '0 12px', borderRadius: R.tile, background: T.foreground, display: 'flex', alignItems: 'center', ...ink(14, 20, 700, T.card), opacity: pressed === 'aceitar-sugestao' ? 0.8 : 1, transform: pressed === 'aceitar-sugestao' ? 'scale(0.97)' : undefined }}>
            Aceitar
          </span>
        </div>
      }
    >
      <p style={paper(T.foreground)}>{text}</p>
    </AiBlock>
  );
}

export type SuggestionPreviewState = { top: number; rise: number; typeName: string; heard: readonly Heard[]; text: string; pressed: string | null };

export function SuggestionPreview({ s }: { s: SuggestionPreviewState }) {
  return (
    <BandSheet top={s.top} rise={s.rise} z={45} pane="sugestao">
      <SheetHeader title={`A IA sugere para ${s.typeName}`} subtitle={s.heard.length > 0 ? 'Ouviu na consulta. Revise e edite antes de inserir.' : 'Veja como fica antes de inserir.'} />
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {s.heard.length > 0 ? (
          <div style={{ padding: '0 4px' }}>
            <HeardLines lines={s.heard} />
          </div>
        ) : null}
        <div style={{ borderRadius: R.sheet, background: T.tile, padding: 8 }}>
          <div data-ab-paper style={{ display: 'flex', flexDirection: 'column', gap: 12, borderRadius: R.feature, background: T.card, padding: '16px 20px' }}>
            <span style={{ fontFamily: F.brand, fontWeight: 600, fontSize: 16, lineHeight: '22px', color: T.foreground }}>{s.typeName}</span>
            <p style={{ ...paper(T.foreground), margin: '0 -8px', borderRadius: R.tile, background: T.tile, padding: '6px 8px' }}>{s.text}</p>
            <span style={cap(T.mutedForeground)}>Toque no texto para editar. Nada entra até você inserir.</span>
          </div>
        </div>
      </div>
      <SheetFooter>
        <SheetButton tone="quiet" label="Descartar" />
        <SheetButton tone="primary" grow label="Inserir no prontuário" press="inserir" pressed={s.pressed === 'inserir'} />
      </SheetFooter>
    </BandSheet>
  );
}
