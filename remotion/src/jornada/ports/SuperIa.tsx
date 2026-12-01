import type { CSSProperties, ReactNode } from 'react';
import * as site from '../../gen/site.cjs';
import { FONT } from '../kit/brand';
import { APP } from './DeskChrome';
import { PatientPhoto } from '../kit/photo';
import { Orb, SalaCtx } from './SalaParts';

const icons = site.icons as Record<string, (props: Record<string, unknown>) => ReactNode>;

const SOFT = '#ebe1fd';
const STRONG = '#5a1bb8';
const CHIP = '#6a24db';
const VIOLET = '#7e3bed';
const ZINC = '#27272a';
const LINE = APP.border;
const TILE = APP.tile;

export type SuperIaView = {
  frame: number;
  patient: string | null;
  pill: number;
  title: 'Nova conversa' | 'Conversa';
  rowTitle?: string;
  rowMeta?: string;
  draft: string;
  focused: boolean;
  menu: boolean;
  busy: boolean;
  user: string | null;
  thinking: boolean;
  answer: string | null;
};

const GENERAL_PROMPTS = [
  { title: 'Checar interação', message: 'Losartana com ibuprofeno tem interação relevante?', icon: 'PillIcon' },
  { title: 'Revisar conduta', message: 'Quais exames pedir para cefaleia recorrente em adulto jovem?', icon: 'StethoscopeIcon' },
  { title: 'Ajustar dose', message: 'Qual a dose de amoxicilina para uma criança de 18 kg?', icon: 'SyringeIcon' },
] as const;

const PATIENT_PROMPTS = [
  { title: 'Resuma o histórico', message: 'Resuma o histórico deste paciente.', icon: 'HistoryIcon' },
  { title: 'Quais exames recentes?', message: 'Quais exames recentes este paciente tem e o que eles mostram?', icon: 'ClipboardIcon' },
  { title: 'O que mudou desde a última consulta?', message: 'O que mudou desde a última consulta deste paciente?', icon: 'StethoscopeIcon' },
] as const;

const flex = (extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', alignItems: 'center', ...extra });

function Glyph({ name, size, style }: { name: string; size: number; style?: CSSProperties }) {
  const Icon = icons[name];
  return Icon ? <Icon size={size} style={{ flexShrink: 0, ...style }} /> : null;
}

function Circle({ size, bg, color, children, press }: { size: number; bg?: string; color: string; children: ReactNode; press?: string }) {
  return (
    <span data-press={press} style={{ display: 'grid', placeItems: 'center', flexShrink: 0, width: size, height: size, borderRadius: 999, background: bg, color }}>
      {children}
    </span>
  );
}

function Aside({ row, rowTitle = 'Cefaleia tensional: an...', rowMeta = 'Maria Lima · há 1 min' }: { row: boolean; rowTitle?: string; rowMeta?: string }) {
  return (
    <aside aria-label="Conversas" data-pane="conversations" style={{ width: 260, flexShrink: 0, boxSizing: 'border-box', borderRadius: 20, background: TILE, padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={flex({ justifyContent: 'space-between', gap: 8 })}>
        <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>Conversas</p>
        <Circle size={28} color={APP.muted}>
          <Glyph name="ChevronsLeftIcon" size={18} />
        </Circle>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0, flexGrow: 1 }}>
        <span style={flex({ justifyContent: 'center', gap: 6, height: 28, borderRadius: 999, background: APP.card, color: APP.ink, fontSize: 14, fontWeight: 500, boxShadow: `inset 0 0 0 1px ${LINE}` })}>
          <Glyph name="PlusIcon" size={16} />
          Nova conversa
        </span>
        <span style={flex({ gap: 8, height: 30, padding: '0 12px', borderRadius: 999, background: APP.card, color: APP.subtle, fontSize: 14, boxShadow: `inset 0 0 0 1px ${LINE}` })}>
          <Glyph name="SearchIcon" size={16} />
          Buscar conversas
        </span>
        <div style={flex({ gap: 2, padding: 2, height: 28, boxSizing: 'border-box', borderRadius: 999, background: '#ecebf1', fontSize: 13, fontWeight: 500 })}>
          <span style={{ flex: 1, textAlign: 'center', lineHeight: '24px', borderRadius: 999, background: APP.card, color: APP.ink }}>Todas</span>
          <span style={{ flex: 1, textAlign: 'center', lineHeight: '24px', color: APP.muted }}>Favoritas</span>
        </div>
        {row ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingTop: 4 }}>
            <p style={{ margin: 0, padding: '0 8px 4px', fontSize: 12, lineHeight: '16px', fontWeight: 500, color: APP.subtle }}>Hoje</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '8px 12px', borderRadius: 12, background: '#efe8fc' }}>
              <span data-ledger="ai.row" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: CHIP }}>{rowTitle}</span>
              <span style={flex({ gap: 4, fontSize: 12, lineHeight: '16px', color: APP.muted })}>
                <Glyph name="UserIcon" size={12} />
                {rowMeta}
              </span>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center', padding: '56px 8px 0' }}>
            <Glyph name="MessageIcon" size={26} style={{ color: APP.ink, marginBottom: 6 }} />
            <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>Nenhuma conversa ainda</p>
            <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', color: APP.muted }}>Suas conversas com a Super IA aparecem aqui.</p>
          </div>
        )}
      </div>
    </aside>
  );
}

function Pill({ name, opacity }: { name: string; opacity: number }) {
  return (
    <span data-ledger="ai.pill" style={flex({ gap: 6, height: 28, padding: '0 12px', borderRadius: 999, background: SOFT, color: CHIP, fontSize: 14, lineHeight: '20px', fontWeight: 500, opacity, minWidth: 0 })}>
      <Glyph name="UserIcon" size={14} />
      <span style={{ whiteSpace: 'nowrap' }}>Paciente · {name}</span>
    </span>
  );
}

function Header({ view }: { view: SuperIaView }) {
  return (
    <header style={flex({ flexShrink: 0, justifyContent: 'space-between', gap: 12, padding: '12px 16px', borderBottom: `1px solid ${LINE}` })}>
      <div style={flex({ gap: 8, minWidth: 0 })}>
        <Glyph name="SparklesIcon" size={18} style={{ color: VIOLET }} />
        <h2 style={{ margin: 0, flexShrink: 0, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>{view.title}</h2>
        {view.patient ? <Pill name={view.patient} opacity={view.pill} /> : null}
      </div>
      {view.patient ? (
        <span style={{ ...flex({ gap: 6, height: 28, padding: '0 12px', borderRadius: 999, background: APP.card, color: APP.ink, fontSize: 14, fontWeight: 500, flexShrink: 0, boxShadow: `inset 0 0 0 1px ${LINE}`, opacity: view.pill }), marginLeft: 'auto' }}>
          <Glyph name="PlusIcon" size={16} />
          Nova conversa geral
        </span>
      ) : null}
    </header>
  );
}

function EmptyState({ patient }: { patient: string | null }) {
  const prompts = patient ? PATIENT_PROMPTS : GENERAL_PROMPTS;
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '8px 0', maxWidth: 576, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
        <Orb size={40} />
        <h2 style={{ margin: 0, fontFamily: FONT.display, fontSize: 24, lineHeight: '30px', fontWeight: 600, letterSpacing: '-0.02em', color: APP.ink }}>{patient ? `O que quer saber sobre ${patient}?` : 'Como posso ajudar?'}</h2>
        <p style={{ margin: 0, maxWidth: 448, fontSize: 14, lineHeight: '20px', color: APP.body }}>{patient ? 'Eu leio o histórico que o paciente compartilha com você.' : 'Cheque interações, revise condutas e ajuste doses.'}</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 12, background: APP.card }}>
        {prompts.map((prompt, index) => (
          <div key={prompt.title} style={flex({ gap: 12, padding: '12px 16px', borderTop: index > 0 ? `1px solid ${LINE}` : undefined })}>
            <Circle size={36} bg={SOFT} color={STRONG}>
              <Glyph name={prompt.icon} size={17} />
            </Circle>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>{prompt.title}</span>
              <span style={{ fontSize: 12, lineHeight: '16px', color: APP.muted }}>{prompt.message}</span>
            </span>
            <Glyph name="ArrowRightIcon" size={16} style={{ marginLeft: 'auto', color: APP.muted }} />
          </div>
        ))}
      </div>
      {patient ? null : <p style={{ margin: 0, padding: '0 4px', fontSize: 12, lineHeight: '16px', color: APP.muted }}>Digite @ para conversar sobre um paciente.</p>}
    </section>
  );
}

function Inline({ text }: { text: string }) {
  const parts = text.replace(/\*$/, '').split('**');
  return (
    <>
      {parts.map((part, index) => (index % 2 === 1 ? <strong key={String(index)} style={{ fontWeight: 600, color: APP.ink }}>{part}</strong> : part))}
    </>
  );
}

function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let items: string[] = [];
  const flush = () => {
    if (items.length === 0) return;
    blocks.push(
      <ul key={`ul-${String(blocks.length)}`} style={{ margin: '0 0 8px', paddingLeft: 20, listStyle: 'disc' }}>
        {items.map((item) => (
          <li key={item} style={{ marginBottom: 2 }}>
            <Inline text={item} />
          </li>
        ))}
      </ul>,
    );
    items = [];
  };
  for (const line of text.split('\n')) {
    if (line.startsWith('- ')) items.push(line.slice(2));
    else {
      flush();
      if (line) blocks.push(<p key={`p-${String(blocks.length)}`} style={{ margin: '0 0 8px' }}><Inline text={line} /></p>);
    }
  }
  flush();
  return <div style={{ fontSize: 14, lineHeight: '20px', color: ZINC }}>{blocks}</div>;
}

function Bubble({ user, ledger, children }: { user?: boolean; ledger?: string; children: ReactNode }) {
  return (
    <li style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: user ? 'flex-end' : 'flex-start' }}>
      <div data-ledger={ledger} style={{ maxWidth: '88%', boxSizing: 'border-box', borderRadius: 12, padding: '12px 16px', background: user ? SOFT : APP.card }}>
        {children}
      </div>
    </li>
  );
}

function Messages({ view }: { view: SuperIaView }) {
  const pulse = 0.55 + 0.45 * Math.cos(view.frame * 0.21);
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Bubble user>
        <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', color: APP.ink, whiteSpace: 'pre-wrap' }}>{view.user}</p>
      </Bubble>
      {view.thinking || view.answer ? (
        <Bubble ledger="ai.answer">
          {view.answer ? <Markdown text={view.answer} /> : <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.muted, opacity: pulse }}>Pensando…</p>}
        </Bubble>
      ) : null}
    </ol>
  );
}

function MentionMenu({ patient }: { patient: string }) {
  return (
    <div style={{ position: 'absolute', left: 0, bottom: '100%', marginBottom: 8, width: 384, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 4, padding: 6, borderRadius: 12, background: APP.card, boxShadow: '0 8px 24px rgb(0 0 0 / 0.10), 0 0 0 1px rgb(0 0 0 / 0.04)', zIndex: 10 }}>
      <p style={{ margin: 0, padding: '4px 8px 0', fontSize: 12, lineHeight: '16px', color: APP.muted }}>Conversar sobre um paciente · ↑↓ e Enter</p>
      <div data-ledger="ai.mention" style={flex({ gap: 12, padding: 8, borderRadius: 12, background: TILE })}>
        <PatientPhoto name={patient} size={36} />
        <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>{patient}</span>
          <span style={{ fontSize: 12, lineHeight: '16px', color: APP.muted }}>Sem consultas ainda</span>
        </span>
      </div>
    </div>
  );
}

function Composer({ view, mentionName }: { view: SuperIaView; mentionName: string }) {
  const placeholder = view.patient ? `Pergunte sobre ${view.patient}…` : 'Pergunte algo ou digite @ para falar de um paciente…';
  const caret = view.focused && Math.floor(view.frame / 15) % 2 === 0;
  const canSend = view.draft.trim().length > 0 && !view.busy;
  const iconBtn = { color: APP.muted };
  return (
    <div style={{ flexShrink: 0, padding: '12px 16px' }}>
      <div data-ledger="E.to" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 4, padding: 8, borderRadius: 24, background: APP.card }}>
        {view.menu ? <MentionMenu patient={mentionName} /> : null}
        <div style={flex({ minHeight: 36, padding: '6px 8px', boxSizing: 'border-box', fontSize: 14, lineHeight: '20px', color: APP.ink })}>
          {view.draft ? <span style={{ whiteSpace: 'pre-wrap' }}>{view.draft}</span> : null}
          {caret ? <span aria-hidden style={{ display: 'inline-block', width: 1.5, height: 18, background: APP.ink, marginLeft: view.draft ? 1 : 0, marginRight: view.draft ? 0 : -1.5 }} /> : null}
          {view.draft ? null : <span style={{ color: APP.muted }}>{placeholder}</span>}
        </div>
        <div style={flex({ gap: 4 })}>
          <Circle size={36} color={iconBtn.color}>
            <Glyph name="PaperclipIcon" size={18} />
          </Circle>
          <Circle size={36} color={iconBtn.color}>
            <Glyph name="MicIcon" size={18} />
          </Circle>
          <span style={flex({ gap: 6, height: 32, padding: '0 12px', borderRadius: 999, color: APP.muted, fontSize: 13, fontWeight: 500 })}>
            <Glyph name="UserIcon" size={16} />
            Paciente
          </span>
          <span style={{ flexGrow: 1 }} />
          <Circle size={36} bg={VIOLET} color="#ffffff" press="send">
            <span style={{ display: 'grid', placeItems: 'center', opacity: canSend || view.busy ? 1 : 0.4 }}>
              <Glyph name={view.busy ? 'StopIcon' : 'SendIcon'} size={18} />
            </span>
          </Circle>
        </div>
      </div>
      <p style={{ margin: 0, padding: '8px 4px 0', textAlign: 'center', fontSize: 12, lineHeight: '16px', color: APP.muted }}>Super Inteligência. As respostas apoiam a sua decisão e não a substituem. Enter envia, Shift+Enter quebra a linha.</p>
    </div>
  );
}

export function SuperIaPage({ view, mentionName, extra }: { view: SuperIaView; mentionName: string; extra?: ReactNode }) {
  const conversing = view.user !== null;
  return (
    <SalaCtx.Provider value={{ frame: view.frame, pressed: null, hover: null }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', padding: '16px 24px', display: 'flex', gap: 12, fontFamily: FONT.body, color: APP.ink }}>
        <Aside row={view.title === 'Conversa'} rowTitle={view.rowTitle} rowMeta={view.rowMeta} />
        <section aria-label="Conversa" data-pane="thread" style={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 20, background: TILE }}>
          <Header view={view} />
          <div style={{ flexGrow: 1, minHeight: 0, overflow: 'hidden', padding: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', maxWidth: 768, margin: '0 auto' }}>{conversing ? <Messages view={view} /> : <EmptyState patient={view.patient} />}{extra}</div>
          </div>
          <Composer view={view} mentionName={mentionName} />
        </section>
      </div>
    </SalaCtx.Provider>
  );
}
