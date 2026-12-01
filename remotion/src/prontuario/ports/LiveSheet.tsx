import type { CSSProperties, ReactNode } from 'react';
import { Add01Icon, Mic01Icon, RefreshIcon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { CALL, PLAN, PLAN_GROUPS, type PlanItem } from '../../jornada/kit/story';
import { AiOrb } from './AiOrb';
import { HugeIcon } from './HugeIcon';
import { F, R, SCREEN, T } from './mobile';

export type LiveTab = 'ia' | 'transcricao';

export type LiveSheetState = {
  t: number;
  rise: number;
  tab: LiveTab;
  swap: number;
  lines: number;
  lastFinal: boolean;
  pressed: boolean;
};

export const LIVE_SHEET_TOP = 206;

const COVERED_BEFORE = 2600;
const LAST_CHECK = '14:30';
const STAMPS = ['00:00', '00:02', '00:05', '00:07', '00:11', '00:14', '00:18', '00:22'];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const text = (size: number, lineHeight: number, weight: number, color: string, extra?: CSSProperties): CSSProperties => ({
  fontFamily: F.text,
  fontSize: size,
  lineHeight: `${String(lineHeight)}px`,
  fontWeight: weight,
  color,
  margin: 0,
  ...extra,
});

const caption = (color: string, weight = 500): CSSProperties => text(12, 16, weight, color, { letterSpacing: 0.1 });

const serif = (color: string, extra?: CSSProperties): CSSProperties => ({
  fontFamily: F.document,
  fontSize: 15,
  lineHeight: '22px',
  fontWeight: 400,
  color,
  margin: 0,
  ...extra,
});

const LEVEL: Record<PlanItem['priority'], { dot: string; ink: string }> = {
  Crítico: { dot: T.destructive, ink: T.destructiveStrong },
  Importante: { dot: T.warning, ink: T.foreground },
  Informativo: { dot: '#D2CFDB', ink: T.foreground },
};

const covered = (item: PlanItem) => item.coveredAt !== null && item.coveredAt < COVERED_BEFORE;

const nudgeItem = PLAN.find((item) => item.group === 'Perguntar' && !covered(item)) ?? PLAN[0];

function PillButton({ label, variant, icon }: { label: string; variant: 'outline' | 'ghost'; icon?: ReactNode }) {
  return (
    <span
      style={{
        height: 32,
        padding: '0 12px',
        borderRadius: R.chip,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        boxSizing: 'border-box',
        flexShrink: 0,
        border: variant === 'outline' ? `1px solid ${T.border}` : 'none',
        background: variant === 'outline' ? T.card : 'transparent',
        ...text(13, 18, 500, T.foreground),
      }}
    >
      {icon}
      {label}
    </span>
  );
}

function PlanSwitch() {
  return (
    <span style={{ width: 44, height: 24, borderRadius: 12, background: T.primary, position: 'relative', flexShrink: 0 }}>
      <span style={{ position: 'absolute', left: 20, top: 2, width: 20, height: 20, borderRadius: 10, background: 'white', boxShadow: '0 1px 2px rgb(0 0 0 / 0.25)' }} />
    </span>
  );
}

function PlanItemRow({ item, first }: { item: PlanItem; first: boolean }) {
  const done = covered(item);
  const level = LEVEL[item.priority];
  return (
    <div style={{ padding: '10px 0', borderTop: first ? 'none' : `0.5px solid ${T.border}`, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span style={{ paddingTop: 2, flexShrink: 0 }}>
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: 6,
            boxSizing: 'border-box',
            border: `1.5px solid ${done ? T.foreground : T.borderStrong}`,
            background: done ? T.foreground : T.card,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {done ? <HugeIcon icon={Tick02Icon} size={14} color={T.card} strokeWidth={2.4} /> : null}
        </span>
      </span>
      <span
        style={{
          flex: 1,
          minWidth: 0,
          ...serif(done ? T.mutedForeground : level.ink, { textDecoration: done ? 'line-through' : 'none' }),
        }}
      >
        {item.text}
      </span>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: level.dot, marginTop: 8, flexShrink: 0 }} />
    </div>
  );
}

function PlanCard() {
  const total = PLAN.length;
  const done = PLAN.filter(covered).length;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderRadius: R.tile, background: T.tile, padding: '12px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <AiOrb size={22} state="idle" t={0} />
        <span style={{ flex: 1, ...text(14, 20, 700, T.foreground) }}>Plano da consulta</span>
        <PillButton variant="ghost" label="Regenerar" icon={<HugeIcon icon={RefreshIcon} size={14} color={T.foreground} />} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={caption(T.foreground)}>Acompanhar ao vivo</p>
          <p style={caption(T.mutedForeground, 400)}>{`A IA confere a conversa a cada minuto. Última às ${LAST_CHECK}.`}</p>
        </div>
        <PlanSwitch />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, borderRadius: R.tile, background: T.violet50, padding: '10px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={text(14, 20, 700, T.foreground)}>Sugestões da IA</span>
          <span style={{ minWidth: 20, boxSizing: 'border-box', padding: '1px 6px', borderRadius: R.chip, background: T.primary, textAlign: 'center', ...text(12, 16, 700, 'white') }}>1</span>
        </div>
        <div data-lift="l4-nudge" style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '0 -14px', padding: '10px 14px', borderRadius: R.tile, background: T.violet50 }}>
          <span style={caption('#451391')}>Lembrete do plano</span>
          <p style={serif(T.foreground)}>{nudgeItem.text}</p>
          <div style={{ display: 'flex', gap: 8, paddingTop: 2 }}>
            <PillButton variant="outline" label="Ok" />
            <PillButton variant="ghost" label="Dispensar" />
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={caption(T.mutedForeground, 400)}>{`${String(done)} de ${String(total)} abordados`}</p>
        {PLAN_GROUPS.map((group) => {
          const items = PLAN.filter((item) => item.group === group);
          return (
            <div key={group} style={{ paddingTop: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flex: 1, ...caption(T.foregroundBody) }}>{items.length > 0 ? `${group} · ${String(items.length)}` : group}</span>
                <PillButton variant="ghost" label="Adicionar" icon={<HugeIcon icon={Add01Icon} size={14} color={T.foreground} />} />
              </div>
              {items.map((item, index) => (
                <PlanItemRow key={item.n} item={item} first={index === 0} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Transcript({ lines, lastFinal }: { lines: number; lastFinal: boolean }) {
  const shown = CALL.slice(0, Math.max(0, Math.min(lines, CALL.length)));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: '100%' }}>
      <div data-press="transcricao-busca" style={{ height: 36, borderRadius: 12, background: T.tile, padding: '0 12px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <HugeIcon icon={Search01Icon} size={15} color={T.mutedForeground} />
        <span style={text(14, 20, 400, T.foregroundSubtle)}>Buscar na transcrição</span>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 10, paddingBottom: 12 }}>
        {shown.map((line, index) => {
          const final = index < shown.length - 1 || lastFinal;
          const who = line.who === 'Maria' ? 'Maria Lima' : line.who;
          return (
            <div key={line.id} style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
              <span style={caption(T.mutedForeground)}>{`${who} · ${STAMPS[index] ?? line.stamp}`}</span>
              <span style={serif(final ? T.foreground : T.mutedForeground, { fontStyle: final ? 'normal' : 'italic' })}>{line.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Listening() {
  return (
    <span style={{ height: 32, padding: '0 10px', borderRadius: 8, background: 'rgb(126 59 237 / 0.1)', display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
      <HugeIcon icon={Mic01Icon} size={14} color={T.successStrong} />
      <span style={caption(T.successStrong, 700)}>Ouvindo</span>
    </span>
  );
}

function CloseButton() {
  return (
    <span style={{ width: 36, height: 36, borderRadius: R.chip, background: T.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={T.foreground} strokeWidth={2.2} strokeLinecap="round">
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </span>
  );
}

export function LiveSheet({ s }: { s: LiveSheetState }) {
  const height = SCREEN.h - LIVE_SHEET_TOP;
  const offset = (1 - clamp(s.rise)) * height;
  const shown: LiveTab = s.swap < 1 / 3 ? (s.tab === 'ia' ? 'transcricao' : 'ia') : s.tab;
  const opacity = s.swap < 1 / 3 ? 1 - clamp(s.swap * 3) : clamp((s.swap - 1 / 3) / (2 / 3));
  const tabs: readonly { id: LiveTab | 'avisos'; label: string }[] = [
    { id: 'ia', label: 'IA' },
    { id: 'transcricao', label: 'Transcrição' },
    { id: 'avisos', label: 'Avisos' },
  ];
  return (
    <div
      data-pane="ao-vivo"
      style={{
        position: 'absolute',
        left: 0,
        top: LIVE_SHEET_TOP,
        width: SCREEN.w,
        height,
        transform: `translateY(${String(offset)}px)`,
        borderRadius: `${String(R.sheet)}px ${String(R.sheet)}px 0 0`,
        background: T.card,
        overflow: 'hidden',
        boxShadow: '0 -6px 28px rgb(13 12 18 / 0.14)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 40,
      }}
    >
      <span style={{ alignSelf: 'center', width: 36, height: 5, marginTop: 6, borderRadius: R.chip, background: T.borderStrong, flexShrink: 0 }} />
      <div style={{ height: 60, boxSizing: 'border-box', padding: '8px 20px 12px', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <span style={{ flex: 1, minWidth: 0, ...text(18, 24, 700, T.foreground) }}>Ao vivo</span>
        <Listening />
        <CloseButton />
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12, padding: '0 20px' }}>
        <div style={{ display: 'flex', gap: 20, flexShrink: 0 }}>
          {tabs.map((tab) => {
            const active = tab.id === s.tab;
            const press = tab.id === 'transcricao' && s.pressed;
            return (
              <span
                key={tab.id}
                data-press={tab.id === 'transcricao' ? 'tab-transcricao' : undefined}
                style={{
                  height: 36,
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  borderBottom: `2px solid ${active ? T.foreground : 'transparent'}`,
                  opacity: press ? 0.6 : 1,
                  ...text(15, 20, active ? 700 : 500, active ? T.foreground : T.mutedForeground),
                }}
              >
                {tab.label}
              </span>
            );
          })}
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', opacity }}>
          {shown === 'ia' ? (
            <div style={{ paddingBottom: 24 }}>
              <PlanCard />
            </div>
          ) : (
            <Transcript lines={s.lines} lastFinal={s.lastFinal} />
          )}
        </div>
      </div>
    </div>
  );
}

export const LIVE_SHEET_SAMPLE: LiveSheetState = { t: 0, rise: 1, tab: 'ia', swap: 1, lines: 4, lastFinal: false, pressed: false };

export const LIVE_SHEET_TRANSCRIPT_SAMPLE: LiveSheetState = { ...LIVE_SHEET_SAMPLE, tab: 'transcricao', lines: 8 };
