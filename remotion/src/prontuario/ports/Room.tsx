import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp02Icon,
  AudioWave01Icon,
  Cancel01Icon,
  File01Icon,
  Menu01Icon,
  MoreHorizontalIcon,
  SparklesIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';
import { StatusIcons } from '../../jornada/ports/PhoneShell';
import { AiOrb } from './AiOrb';
import { HugeIcon } from './HugeIcon';
import { F, R, T } from './mobile';

export type RoomEvolucaoMode = 'empty' | 'writing' | 'suggestion' | 'accepted';

export type RoomState = {
  t: number;
  clock: string;
  timer: string;
  bandH: number;
  editing: boolean;
  keyboard: number;
  ask: { text: string; focused: boolean; sendVisible: number };
  thread: { phase: 'thinking' | 'writing'; opacity: number; text: string } | null;
  evolucao: { mode: RoomEvolucaoMode; text: string; wash?: number; settled?: boolean; final?: string };
  orientacoes: string | null;
  toast: number | null;
  pressed: string | null;
  scrollY: number;
  enterX: number;
  pushedAway: number;
};

export const ROOM_BAND_FULL = Math.round((366 * 9) / 16);
export const ROOM_BAND_COMPACT = 96;
export const ROOM_BAND_TOP = 99;

const KB_H = 291;
const INSET_TOP = 47;
const INSET_BOTTOM = 34;
const BASE_OPACITY = 0.8;

const text = (size: number, lineHeight: number, weight: 400 | 500 | 700, color: string): CSSProperties => ({
  fontFamily: F.text,
  fontSize: size,
  lineHeight: `${String(lineHeight)}px`,
  fontWeight: weight,
  color,
});

const doc = (size: number, lineHeight: number, color: string): CSSProperties => ({
  fontFamily: F.document,
  fontSize: size,
  lineHeight: `${String(lineHeight)}px`,
  fontWeight: 400,
  color,
});

const caption = (weight: 400 | 500 | 700, color: string): CSSProperties => ({ ...text(12, 16, weight, color), letterSpacing: 0.1 });

const press = (s: RoomState, id: string): CSSProperties => (s.pressed === id ? { opacity: BASE_OPACITY, transform: 'scale(0.97)' } : {});

function Caret({ s, color = '#007AFF' }: { s: RoomState; color?: string }) {
  const on = Math.floor(s.t / 15) % 2 === 0;
  return <span style={{ display: 'inline-block', width: 2, height: 18, borderRadius: 1, background: color, opacity: on ? 1 : 0, marginLeft: 1, flexShrink: 0 }} />;
}

function StatusBar({ clock }: { clock: string }) {
  return (
    <>
      <span data-statusbar style={{ position: 'absolute', left: 52, top: 14, fontFamily: "-apple-system, 'SF Pro Text', 'Helvetica Neue', sans-serif", fontSize: 16, fontWeight: 600, lineHeight: '22px', color: T.foreground, zIndex: 70 }}>{clock}</span>
      <StatusIcons color={T.foreground} />
    </>
  );
}

function RecordHeader({ s }: { s: RoomState }) {
  return (
    <div style={{ position: 'relative', zIndex: 10, background: T.card, paddingTop: INSET_TOP, flexShrink: 0 }}>
      <StatusBar clock={s.clock} />
      <div style={{ height: 48, display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 6, paddingRight: 8 }}>
        <span style={{ width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <HugeIcon icon={ArrowLeft01Icon} size={20} color={T.foreground} />
        </span>
        <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span style={{ ...text(15, 20, 700, T.foreground), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Maria Lima</span>
          <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: T.destructive }} />
              <span style={{ ...text(12, 16, 500, T.foregroundBody), fontVariantNumeric: 'tabular-nums' }}>{s.timer}</span>
            </span>
            <span style={{ ...text(12, 16, 400, T.mutedForeground), minWidth: 0, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {' · 34 anos · '}
              <span style={{ color: T.warningStrong }}>alergia a ibuprofeno</span>
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <span style={{ position: 'relative', width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AiOrb size={22} state="idle" t={s.t} />
          </span>
          <span style={{ width: 36, height: 36, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HugeIcon icon={MoreHorizontalIcon} size={20} color={T.foreground} />
          </span>
          <span
            data-press="finalizar"
            style={{ marginLeft: 4, height: 32, padding: '0 12px', borderRadius: 12, background: T.foreground, display: 'flex', alignItems: 'center', ...text(13, 16, 700, T.card), ...press(s, 'finalizar') }}
          >
            Finalizar
          </span>
        </div>
      </div>
    </div>
  );
}

const TABS = ['Anamnese', 'Prontuário', 'Anotações'] as const;

function SheetTabs() {
  return (
    <div style={{ position: 'relative', display: 'flex', gap: 20, padding: '0 20px', background: T.card, borderBottom: `1px solid ${T.muted}`, flexShrink: 0 }}>
      {TABS.map((label) => {
        const active = label === 'Prontuário';
        return (
          <span key={label} data-press={`tab-${label.toLowerCase()}`} style={{ position: 'relative', height: 40, display: 'flex', alignItems: 'center', ...text(14, 18, active ? 700 : 500, active ? T.foreground : T.mutedForeground) }}>
            {label}
            {active ? <span style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, background: T.foreground }} /> : null}
          </span>
        );
      })}
    </div>
  );
}

function ModelRow() {
  return (
    <div style={{ margin: '0 20px', padding: '10px 0 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderBottom: `1px solid ${T.muted}`, flexShrink: 0 }}>
      <span style={{ height: 32, display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
        <HugeIcon icon={File01Icon} size={14} color={T.mutedForeground} />
        <span style={{ ...text(13, 16, 500, T.foregroundBody), whiteSpace: 'nowrap' }}>Consulta clínica</span>
        <HugeIcon icon={ArrowDown01Icon} size={12} color={T.mutedForeground} />
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <HugeIcon icon={Tick02Icon} size={12} color={T.foregroundSubtle} />
        <span style={caption(400, T.foregroundSubtle)}>Tudo salvo</span>
      </span>
    </div>
  );
}

function SectionHead({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
      <span style={{ fontFamily: F.brand, fontWeight: 600, fontSize: 15, lineHeight: '20px', color: T.foreground, flexShrink: 1 }}>{title}</span>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'flex-start' }}>{aside}</span>
      <span style={{ width: 28, height: 28, borderRadius: 8, alignSelf: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <HugeIcon icon={MoreHorizontalIcon} size={16} color={T.foregroundSubtle} />
      </span>
    </div>
  );
}

const Vazio = () => <span style={doc(14, 20, T.foregroundSubtle)}>vazio</span>;

function Block({ children }: { children: ReactNode }) {
  return <div style={{ padding: '2px 0' }}>{children}</div>;
}

const Heading = ({ label }: { label: string }) => (
  <Block>
    <span style={{ ...text(13, 20, 500, T.mutedForeground), display: 'block' }}>{label}</span>
  </Block>
);

const Paragraph = ({ children }: { children: ReactNode }) => (
  <Block>
    <span style={{ ...doc(15, 23, T.foreground), display: 'block' }}>{children}</span>
  </Block>
);

function AiBlock({ label, live, wash, aside, footer, children }: { label: string; live: boolean; wash: number; aside?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <div style={{ position: 'relative', margin: '4px -8px', borderRadius: R.tile, background: T.violet50, overflow: 'hidden' }}>
      <span style={{ position: 'absolute', inset: 0, background: '#F0F6FE', opacity: wash }} />
      <div style={{ position: 'relative', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <AiOrb size={14} state={live ? 'writing' : 'idle'} t={0} />
          <span style={{ ...caption(500, '#5719B6'), flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
          {aside}
        </div>
        {children}
        {footer}
      </div>
    </div>
  );
}

function SheetButton({ label, tone, press: pressed }: { label: string; tone: 'primary' | 'plain'; press: CSSProperties & { id: string } }) {
  const { id, ...style } = pressed;
  return (
    <span
      data-press={id}
      style={{
        height: 36,
        padding: '0 12px',
        borderRadius: R.tile,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: tone === 'primary' ? T.foreground : 'transparent',
        ...text(14, 20, tone === 'primary' ? 700 : 500, tone === 'primary' ? T.card : T.foregroundBody),
        ...style,
      }}
    >
      {label}
    </span>
  );
}

function EvolucaoSection({ s }: { s: RoomState }) {
  const { mode, text: body } = s.evolucao;
  const accepted = mode === 'accepted';
  const wash = s.evolucao.wash ?? (mode === 'writing' ? 1 : 0);
  return (
    <div data-pane="evolucao" style={{ borderRadius: 0, padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <SectionHead title="Evolução clínica" aside={accepted ? null : <Vazio />} />
      {mode !== 'empty' ? (
      <div data-lift="l3-evolucao-ai" style={{ margin: '0 -8px', padding: '0 8px', display: 'flow-root', borderRadius: R.tile }}>
      {accepted ? (
        <div style={{ display: 'grid' }}>
          <div style={{ gridArea: '1 / 1', visibility: 'hidden', display: s.evolucao.settled ? 'none' : undefined }}>
            <AiBlock label="Sugestão da IA · do seu pedido" live={false} wash={0} footer={<div style={{ height: 40 }} />}>
              <span style={doc(15, 23, T.foreground)}>{body}</span>
            </AiBlock>
          </div>
          <div style={{ gridArea: '1 / 1' }}>
            <Paragraph>{body}</Paragraph>
          </div>
        </div>
      ) : null}
      {mode === 'writing' ? (
        <div style={{ display: 'grid' }}>
          {s.evolucao.final ? (
            <div style={{ gridArea: '1 / 1', visibility: 'hidden' }}>
              <AiBlock label="Sugestão da IA · do seu pedido" live={false} wash={0} footer={<div style={{ height: 40 }} />}>
                <span style={doc(15, 23, T.foreground)}>{s.evolucao.final}</span>
              </AiBlock>
            </div>
          ) : null}
          <div style={{ gridArea: '1 / 1', alignSelf: 'start' }}>
        <AiBlock label="Escrevendo Evolução clínica…" live wash={wash}>
          {body ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <span style={doc(15, 23, T.foregroundBody)}>{body}</span>
              <span style={{ width: 2, height: 16, marginTop: 2, borderRadius: 1, background: '#9D6BF2', flexShrink: 0 }} />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '4px 0' }}>
              {['100%', '72%'].map((width) => (
                <span key={width} style={{ width, height: 12, borderRadius: 4, background: T.muted }} />
              ))}
            </div>
          )}
        </AiBlock>
          </div>
        </div>
      ) : null}
      {mode === 'suggestion' ? (
        <AiBlock
          label="Sugestão da IA · do seu pedido"
          live={false}
          wash={wash}
          footer={
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 4 }}>
              <SheetButton label="Descartar" tone="plain" press={{ id: 'descartar' }} />
              <SheetButton label="Aceitar" tone="primary" press={{ id: 'aceitar', ...press(s, 'aceitar') }} />
            </div>
          }
        >
          <span style={doc(15, 23, T.foreground)}>{body}</span>
        </AiBlock>
      ) : null}
      </div>
      ) : null}
    </div>
  );
}

function OrientacoesSection({ s }: { s: RoomState }) {
  const filled = s.orientacoes !== null && s.orientacoes.length > 0;
  return (
    <div data-pane="orientacoes" style={{ borderRadius: 0, padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <SectionHead title="Orientações" aside={filled ? null : <Vazio />} />
      {filled ? <Paragraph>{s.orientacoes}</Paragraph> : null}
    </div>
  );
}

const Rule = () => <div style={{ margin: '0 20px', height: 1, background: T.muted }} />;

function DashedRule() {
  return (
    <div style={{ margin: '0 20px', height: 1, overflow: 'hidden' }}>
      <div style={{ height: 2, border: `1px dashed ${T.border}` }} />
    </div>
  );
}

function Paper({ s }: { s: RoomState }) {
  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <div style={{ transform: `translateY(${String(-s.scrollY)}px)`, paddingBottom: 24 }}>
        <EvolucaoSection s={s} />
        <Rule />
        <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <SectionHead title="Diagnóstico" aside={<Vazio />} />
        </div>
        <Rule />
        <OrientacoesSection s={s} />
        <DashedRule />
        <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <SectionHead title="Receita" aside={<Vazio />} />
        </div>
      </div>
    </div>
  );
}

function Working({ label, t, phase }: { label: string; t: number; phase: 'thinking' | 'writing' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <AiOrb size={16} state={phase === 'thinking' ? 'thinking' : 'writing'} t={t} />
      <span style={caption(400, T.mutedForeground)}>{label}</span>
    </div>
  );
}

function ThreadCard({ s }: { s: RoomState }) {
  const thread = s.thread;
  if (!thread) return null;
  return (
    <div style={{ paddingBottom: 8, opacity: thread.opacity, transform: `translateY(${String((1 - thread.opacity) * 8)}px)` }}>
      <div style={{ borderRadius: R.feature, border: `1px solid ${T.border}`, background: T.card, overflow: 'hidden' }}>
        <div style={{ height: 44, display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 14, paddingRight: 4 }}>
          <span style={{ ...caption(700, T.foreground), flex: 1 }}>IA do prontuário</span>
          <span style={{ height: 36, padding: '0 8px', borderRadius: R.tile, display: 'flex', alignItems: 'center', gap: 4, ...caption(500, T.foregroundBody) }}>
            Continuar no chat
            <HugeIcon icon={ArrowRight01Icon} size={14} color={T.foregroundBody} />
          </span>
          <span style={{ width: 36, height: 36, borderRadius: R.tile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HugeIcon icon={Cancel01Icon} size={16} color={T.mutedForeground} />
          </span>
        </div>
        <div style={{ padding: '2px 14px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ alignSelf: 'flex-end', maxWidth: '85%', borderRadius: R.tile, background: T.tile, padding: '6px 12px', ...caption(400, T.foregroundBody) }}>{thread.text}</span>
          <Working label={thread.phase === 'writing' ? 'Escrevendo em Evolução clínica…' : 'Pensando…'} t={s.t} phase={thread.phase} />
        </div>
      </div>
    </div>
  );
}

function AskBar({ s }: { s: RoomState }) {
  const hasText = s.ask.text.length > 0;
  const k = s.keyboard;
  const orb = s.thread ? 'thinking' : hasText ? 'asking' : 'idle';
  const placeholder = s.thread ? 'Responda ou peça outra coisa' : 'Peça à IA';
  return (
    <div
      style={{
        position: 'relative',
        zIndex: 5,
        flexShrink: 0,
        background: T.card,
        borderTop: `1px solid ${T.muted}`,
        padding: `8px 12px ${String(8 + k * INSET_BOTTOM)}px`,
        transform: `translateY(${String(-k * (KB_H - INSET_BOTTOM))}px)`,
      }}
    >
      <ThreadCard s={s} />
      <div data-lift="l2-ask" style={{ display: 'flex', alignItems: 'flex-end', gap: 8, borderRadius: R.control }}>
        <div data-press="ask" style={{ flex: 1, minWidth: 0, borderRadius: R.control, background: T.tile, overflow: 'hidden', ...press(s, 'ask') }}>
          <div style={{ minHeight: 44, display: 'flex', alignItems: 'flex-end', gap: 8, padding: '4px 4px 4px 12px' }}>
            <span style={{ height: 36, display: 'flex', alignItems: 'center' }}>
              <AiOrb size={20} state={orb} t={s.t} />
            </span>
            <span style={{ flex: 1, minWidth: 0, minHeight: 36, padding: '8px 0', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden', ...text(15, 20, 400, hasText ? T.foreground : T.mutedForeground) }}>
              {hasText ? s.ask.text : placeholder}
              {s.ask.focused ? <Caret s={s} /> : null}
            </span>
            {s.ask.sendVisible > 0 ? (
              <span
                data-press="send"
                style={{ width: 36, height: 36, borderRadius: R.tile, background: T.foreground, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${String(s.ask.sendVisible)})`, opacity: Math.min(1, s.ask.sendVisible * 1.4), ...(s.pressed === 'send' ? { filter: 'brightness(1.4)' } : {}) }}
              >
                <HugeIcon icon={ArrowUp02Icon} size={16} color={T.card} />
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function BottomBar({ s }: { s: RoomState }) {
  const fold = s.keyboard;
  const full = 11 + 40 + INSET_BOTTOM;
  return (
    <div style={{ flexShrink: 0, overflow: 'hidden', height: full * (1 - fold), opacity: 1 - fold }}>
      <div style={{ height: full, boxSizing: 'border-box', display: 'flex', alignItems: 'center', alignContent: 'flex-start', gap: 8, borderTop: `1px solid ${T.muted}`, background: T.card, padding: `10px 12px ${String(INSET_BOTTOM)}px` }}>
        <span style={{ height: 40, padding: '0 12px', borderRadius: 8, background: T.tile, display: 'flex', alignItems: 'center', gap: 8, ...text(14, 18, 500, T.foreground) }}>
          <HugeIcon icon={Menu01Icon} size={16} color={T.foregroundBody} />
          Seções
        </span>
        <span data-press="ao-vivo" style={{ width: 40, height: 40, borderRadius: 8, background: s.pressed === 'ao-vivo' ? T.muted : T.tile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <HugeIcon icon={AudioWave01Icon} size={16} color={T.foregroundBody} />
        </span>
        <span style={{ flex: 1 }} />
        <span style={{ height: 40, padding: '0 14px', borderRadius: 8, background: T.primarySoft, boxShadow: 'inset 0 0 0 1px rgba(126,59,237,0.18)', display: 'flex', alignItems: 'center', gap: 8, ...text(14, 18, 700, T.primaryStrong) }}>
          <HugeIcon icon={SparklesIcon} size={16} color={T.primary} />
          Falar com a IA
        </span>
      </div>
    </div>
  );
}

const KEY_FONT = "-apple-system, 'SF Pro Text', 'Helvetica Neue', sans-serif";
const KB_BG = '#D1D3D9';
const KB_FN = '#AEB3BE';
const KEY_W = 33;
const KEY_GAP = 6;

function Key({ x, y, w, label, fn, size = 22, children, style }: { x: number; y: number; w: number; label?: string; fn?: boolean; size?: number; children?: ReactNode; style?: CSSProperties }) {
  return (
    <span
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: 42,
        borderRadius: 5,
        background: fn ? KB_FN : '#FFFFFF',
        boxShadow: '0 1px 0 rgba(0,0,0,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: KEY_FONT,
        fontSize: size,
        color: '#000',
        ...style,
      }}
    >
      {label}
      {children}
    </span>
  );
}

const ROW1 = 'qwertyuiop';
const ROW2 = 'asdfghjkl';
const ROW3 = 'zxcvbnm';

function Keyboard({ s }: { s: RoomState }) {
  const caps = s.ask.text.length === 0;
  const letter = (ch: string) => (caps ? ch.toUpperCase() : ch);
  const top = 45 + 6;
  const rowY = (row: number) => top + row * 54;
  const row2x = (390 - (9 * KEY_W + 8 * KEY_GAP)) / 2;
  const row3x = (390 - (7 * KEY_W + 6 * KEY_GAP)) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: KB_H, background: KB_BG, zIndex: 20, transform: `translateY(${String((1 - s.keyboard) * KB_H)}px)` }}>
      <span style={{ position: 'absolute', left: 130, top: 12, width: 1, height: 22, background: 'rgba(60,60,67,0.18)' }} />
      <span style={{ position: 'absolute', left: 260, top: 12, width: 1, height: 22, background: 'rgba(60,60,67,0.18)' }} />
      {ROW1.split('').map((ch, index) => (
        <Key key={ch} x={3 + index * (KEY_W + KEY_GAP)} y={rowY(0)} w={KEY_W} label={letter(ch)} />
      ))}
      {ROW2.split('').map((ch, index) => (
        <Key key={ch} x={row2x + index * (KEY_W + KEY_GAP)} y={rowY(1)} w={KEY_W} label={letter(ch)} />
      ))}
      <Key x={3} y={rowY(2)} w={45} fn={!caps} style={caps ? { background: '#FFFFFF' } : undefined}>
        <svg width={20} height={20} viewBox="0 0 24 24" fill={caps ? '#000' : 'none'} stroke="#000" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
          <path d="M12 4 4 13h4.5v6h7v-6H20z" />
        </svg>
      </Key>
      {ROW3.split('').map((ch, index) => (
        <Key key={ch} x={row3x + index * (KEY_W + KEY_GAP)} y={rowY(2)} w={KEY_W} label={letter(ch)} />
      ))}
      <Key x={342} y={rowY(2)} w={45} fn>
        <svg width={24} height={20} viewBox="0 0 26 20" fill="none" stroke="#000" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
          <path d="M8.5 2.5h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-14L1.5 10z" />
          <path d="m12.5 7 6 6m0-6-6 6" />
        </svg>
      </Key>
      <Key x={3} y={rowY(3)} w={45} fn size={16} label="123" />
      <Key x={54} y={rowY(3)} w={45} fn>
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={1.7} strokeLinecap="round">
          <circle cx={12} cy={12} r={9} />
          <path d="M8.5 14.2c.9 1.4 2.1 2 3.5 2s2.6-.6 3.5-2" />
          <circle cx={9} cy={9.6} r={0.6} fill="#000" />
          <circle cx={15} cy={9.6} r={0.6} fill="#000" />
        </svg>
      </Key>
      <Key x={105} y={rowY(3)} w={180} size={16} label="espaço" />
      <Key x={291} y={rowY(3)} w={96} fn={false} size={16} label="enviar" style={{ background: '#007AFF', color: '#FFFFFF', boxShadow: '0 1px 0 rgba(0,0,0,0.3)' }} />
      <span style={{ position: 'absolute', left: 22, top: KB_H - 31, display: 'flex' }}>
        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={1.6} strokeLinecap="round">
          <circle cx={12} cy={12} r={9.5} />
          <ellipse cx={12} cy={12} rx={4} ry={9.5} />
          <path d="M2.5 12h19M4 7h16M4 17h16" />
        </svg>
      </span>
      <span style={{ position: 'absolute', right: 22, top: KB_H - 31, display: 'flex' }}>
        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
          <rect x={9} y={3} width={6} height={11} rx={3} />
          <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
        </svg>
      </span>
    </div>
  );
}

function Toast({ progress }: { progress: number }) {
  return (
    <div style={{ position: 'absolute', left: 16, right: 16, top: INSET_TOP + 12, zIndex: 50, opacity: progress, transform: `translateY(${String((1 - progress) * -16)}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#FFFFFF', border: `1px solid ${T.border}`, borderRadius: R.control, boxShadow: '0 8px 24px rgba(13,12,18,0.1)' }}>
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={T.violet500} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <circle cx={12} cy={12} r={10} />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
        <span style={{ flex: 1, ...text(13.5, 19, 400, T.foreground) }}>Sugestão da IA no prontuário</span>
        <span data-press="desfazer" style={{ minHeight: 36, padding: '0 12px', borderRadius: 9999, background: T.violet50, display: 'flex', alignItems: 'center', ...text(13, 18, 700, '#5719B6') }}>
          Desfazer
        </span>
      </div>
    </div>
  );
}

export function Room({ s }: { s: RoomState }) {
  const dx = (1 - s.enterX) * 390 - s.pushedAway * 390 * 0.3;
  return (
    <div
      data-pane="screen-room"
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 44, background: T.card, display: 'flex', flexDirection: 'column', transform: `translateX(${String(dx)}px)`, boxShadow: s.enterX < 1 ? '-12px 0 32px rgba(13,12,18,0.18)' : undefined }}
    >
      <RecordHeader s={s} />
      <div data-slot="band" style={{ flexShrink: 0, height: 4 + s.bandH + 8 }} />
      {s.editing ? null : <SheetTabs />}
      <ModelRow />
      <Paper s={s} />
      <AskBar s={s} />
      <BottomBar s={s} />
      {s.keyboard > 0 ? <Keyboard s={s} /> : null}
      {s.toast !== null && s.toast > 0 ? <Toast progress={s.toast} /> : null}
      {s.pushedAway > 0 ? <span style={{ position: 'absolute', inset: 0, background: T.scrim, opacity: 0.12 * s.pushedAway, zIndex: 60 }} /> : null}
    </div>
  );
}

export const ROOM_SAMPLE: RoomState = {
  t: 0,
  clock: '14:42',
  timer: '11:49',
  bandH: ROOM_BAND_FULL,
  editing: false,
  keyboard: 0,
  ask: { text: '', focused: false, sendVisible: 0 },
  thread: null,
  evolucao: { mode: 'empty', text: '' },
  orientacoes: null,
  toast: null,
  pressed: null,
  scrollY: 0,
  enterX: 1,
  pushedAway: 0,
};
