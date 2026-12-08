import type { CSSProperties, ReactNode } from 'react';
import { Copy01Icon, RefreshIcon } from '@hugeicons/core-free-icons';
import { AiOrb, type AiOrbState } from '../../../prontuario/ports/AiOrb';
import { HugeIcon } from '../../../prontuario/ports/HugeIcon';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { Lucide, type LucideName } from './PatientIcons';

export const INK = { 100: '#F2F1F6', 200: '#E6E4EC', 300: '#D2CFDB', 400: '#A29FB0', 500: '#726F80', 700: '#403D4A', 800: '#282632', 900: '#17151E', 950: '#0D0C12' } as const;
export const VIOLET = { 50: '#F5F0FE', 100: '#EBE1FD', 200: '#D6C3FB', 300: '#BC9CF7', 400: '#9D6BF2', 500: '#7E3BED', 600: '#6A24DB', 700: '#5719B6', 800: '#451391' } as const;
export const CANVAS = '#FAFAFE';
export const MIST = '#F3EDFF';

export const AI_NAME = 'Super Inteligência';
export const AI_DISCLOSURE = 'Você está falando com a IA da Viva Mais. Ela orienta, mas não substitui o médico.';
export const PATIENT_PLACEHOLDER = 'Pergunte sobre a consulta, o prontuário ou o histórico.';
export const ATTACH_DESCRIPTION = 'A Viva lê o que você anexar e responde na conversa.';

export const STARTERS: readonly { key: string; label: string; caption: string; icon: LucideName }[] = [
  { key: 'symptom', label: 'Entender um sintoma', caption: 'Conte o que sente e veja se precisa de médico', icon: 'heartPulse' },
  { key: 'exam', label: 'Interpretar exame', caption: 'Abre um modelo para preencher', icon: 'fileText' },
  { key: 'medication', label: 'Dúvida sobre medicamento', caption: 'Abre um modelo para preencher', icon: 'pill' },
  { key: 'prepare', label: 'Preparar para consulta', caption: 'Abre um modelo para preencher', icon: 'calendar' },
];

export const ATTACH_OPTIONS: readonly { key: string; label: string; hint: string; icon: LucideName }[] = [
  { key: 'camera', label: 'Câmera', hint: 'Tire uma foto agora · até 5 MB', icon: 'camera' },
  { key: 'gallery', label: 'Galeria', hint: 'Escolha uma foto do celular · até 5 MB', icon: 'image' },
  { key: 'document', label: 'Documento', hint: 'PDF, Word, Excel e outros · até 5 MB', icon: 'fileText' },
  { key: 'audio', label: 'Áudio', hint: 'Grave e envie · até 2 MB', icon: 'mic' },
];

export type ChatFile = { name: string; size: string };

export type ChatCard = { title: string; description: string; cta: string };

export type ChatItem =
  | { kind: 'user'; id: string; text: string; time: string; file?: ChatFile; p: number }
  | { kind: 'ai'; id: string; text: string; time: string; streaming: boolean; actions: number; citations?: readonly string[]; citeP?: number; p: number }
  | { kind: 'card'; id: string; card: ChatCard; p: number };

export type ComposerState = { text: string; caret: boolean; open: number; focus: number; file: ChatFile | null; fileP: number; ready: number; busy: boolean };

export type PatientChatState = {
  t: number;
  title: string;
  orb: AiOrbState;
  status: string | null;
  empty: number;
  items: readonly ChatItem[];
  thinking: number;
  thinkingLabel: string;
  composer: ComposerState;
  sheet: number;
  pressed: string | null;
};

export const COMPOSER_IDLE: ComposerState = { text: '', caret: false, open: 0, focus: 0, file: null, fileP: 0, ready: 0, busy: false };

const txt = (size: number, line: number | string, weight: number, color: string, family: string = F.text): CSSProperties => ({
  fontFamily: family,
  fontSize: size,
  lineHeight: typeof line === 'number' ? `${String(line)}px` : line,
  fontWeight: weight,
  color,
  margin: 0,
});

const press = (pressed: string | null, id: string) => (pressed === id ? 'scale(0.96)' : 'none');

export function AiBadge() {
  return <span style={{ ...txt(10, 14, 700, VIOLET[700]), letterSpacing: 0.4, background: VIOLET[100], borderRadius: 999, padding: '1px 6px' }}>IA</span>;
}

function Header({ s }: { s: PatientChatState }) {
  return (
    <div style={{ paddingTop: SCREEN.top, background: T.card, position: 'relative', zIndex: 2 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 8px 8px' }}>
        <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Lucide name="chevronLeft" size={24} strokeWidth={2.2} color={T.foreground} />
        </div>
        <div style={{ position: 'relative', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ position: 'absolute', inset: 0, borderRadius: 999, boxShadow: `inset 0 0 0 3px ${INK[100]}` }} />
          <AiOrb size={30} state={s.orb} t={s.t} />
        </div>
        <div style={{ flex: 1, minWidth: 0, padding: '0 4px' }}>
          <p style={{ ...txt(16, 20, 500, T.foreground), whiteSpace: 'nowrap' }}>{s.title}</p>
          {s.status ? <p style={txt(12, 16, 400, VIOLET[600])}>{s.status}</p> : null}
        </div>
        <div style={{ width: 44 }} />
      </div>
    </div>
  );
}

function Empty({ s }: { s: PatientChatState }) {
  return (
    <div style={{ paddingBottom: 16, display: 'flex', flexDirection: 'column', gap: 20, opacity: s.empty }}>
      <div style={{ position: 'relative', padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ position: 'absolute', top: -130, left: -110, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle closest-side, rgba(157,107,242,0.22) 0%, rgba(188,156,247,0.1) 55%, rgba(214,195,251,0) 100%)' }} />
        <p style={{ ...txt(28, 34, 700, T.foreground, F.brand), letterSpacing: -0.4, position: 'relative' }}>
          Sobre o que vamos
          <br />
          conversar hoje?
        </p>
        <p style={{ ...txt(15, 22, 400, T.mutedForeground), maxWidth: 320, position: 'relative' }}>Descreva o que está sentindo, anexe um exame ou pergunte sobre um medicamento.</p>
      </div>
      <div style={{ padding: '0 20px' }}>
        {STARTERS.map((row, i) => (
          <div key={row.key}>
            {i > 0 ? <div style={{ height: 0.5, marginLeft: 38, background: INK[200] }} /> : null}
            <div data-press={`starter-${row.key}`} style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 64, padding: '12px 0', boxSizing: 'border-box', transform: press(s.pressed, `starter-${row.key}`), opacity: s.pressed === `starter-${row.key}` ? 0.7 : 1 }}>
              <div style={{ width: 24, display: 'flex', justifyContent: 'center' }}>
                <Lucide name={row.icon} size={20} color={VIOLET[600]} strokeWidth={1.8} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <p style={txt(16, 22, 500, T.foreground)}>{row.label}</p>
                <p style={txt(13, 18, 400, T.mutedForeground)}>{row.caption}</p>
              </div>
              <Lucide name="arrowUpRight" size={18} color={INK[400]} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type Block = { kind: 'p' | 'h1' | 'h2' | 'h3' | 'quote'; text: string } | { kind: 'ul' | 'ol'; items: string[] };

export function parseMarkdown(src: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ kind: 'p', text: para.join('\n') });
    para = [];
  };
  for (const raw of src.split('\n')) {
    const last = out[out.length - 1];
    const bare = raw.replace(/▍$/, '').trim();
    const line = /^(#{1,3}|[-*]|\d+\.?|>)$/.test(bare) ? (raw.endsWith('▍') ? '▍' : '') : raw;
    if (!line.trim()) {
      flush();
      continue;
    }
    const head = /^(#{1,3}) (.*)$/.exec(line);
    const bullet = /^[-*] (.*)$/.exec(line);
    const num = /^\d+\. (.*)$/.exec(line);
    const quote = /^> ?(.*)$/.exec(line);
    if (head) {
      flush();
      out.push({ kind: (['h1', 'h2', 'h3'] as const)[head[1].length - 1], text: head[2] });
    } else if (bullet || num) {
      flush();
      const kind = bullet ? 'ul' : 'ol';
      const item = (bullet ?? num)?.[1] ?? '';
      if (last && last.kind === kind && para.length === 0) last.items.push(item);
      else out.push({ kind, items: [item] });
    } else if (quote) {
      flush();
      if (last && last.kind === 'quote') last.text += `\n${quote[1]}`;
      else out.push({ kind: 'quote', text: quote[1] });
    } else if (last && (last.kind === 'ul' || last.kind === 'ol') && para.length === 0 && /^\s+/.test(line)) {
      last.items[last.items.length - 1] += ` ${line.trim()}`;
    } else para.push(line);
  }
  flush();
  return out;
}

export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, i) =>
        i % 2 ? (
          <b key={i} style={{ fontWeight: 700 }}>
            {part}
          </b>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

const SPACE: Record<Block['kind'], readonly [number, number]> = { p: [10, 10], h1: [12, 8], h2: [10, 6], h3: [8, 4], ul: [4, 4], ol: [4, 4], quote: [8, 8] };

const BODY = txt(15.5, 23, 400, INK[950]);

function renderBlock(b: Block, i: number, mt: number) {
  const key = `${String(i)}-${b.kind}`;
  if (b.kind === 'ul' || b.kind === 'ol')
    return (
      <div key={key} data-md={i} style={{ marginTop: mt }}>
        {b.items.map((item, j) => (
          <div key={j} data-li={item.replace(/\*\*/g, '')} style={{ display: 'flex', marginTop: j ? 4 : 0, ...BODY }}>
            <span style={{ marginLeft: 10, marginRight: 10, flexShrink: 0 }}>{b.kind === 'ul' ? '•' : `${String(j + 1)}.`}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <Inline text={item} />
            </span>
          </div>
        ))}
      </div>
    );
  if (b.kind === 'quote')
    return (
      <div key={key} data-md={i} data-quote style={{ marginTop: mt, background: T.tile, borderRadius: 12, padding: '8px 12px', ...BODY, whiteSpace: 'pre-wrap' }}>
        <Inline text={b.text} />
      </div>
    );
  const size = b.kind === 'h1' ? 20 : b.kind === 'h2' ? 18 : b.kind === 'h3' ? 16 : 0;
  return (
    <p key={key} data-md={i} style={size ? { ...txt(size, 1.35, 500, INK[950]), marginTop: mt } : { ...BODY, marginTop: mt, whiteSpace: 'pre-wrap' }}>
      <Inline text={'text' in b ? b.text : ''} />
    </p>
  );
}

const isHead = (b: Block) => b.kind === 'h1' || b.kind === 'h2' || b.kind === 'h3';

export function Markdown({ source }: { source: string }) {
  const blocks = parseMarkdown(source);
  const groups: { head: Block | null; items: { b: Block; i: number; mt: number }[]; mt: number }[] = [];
  blocks.forEach((b, i) => {
    const prev = blocks[i - 1];
    const mt = prev ? SPACE[prev.kind][1] + SPACE[b.kind][0] : 0;
    if (isHead(b) || groups.length === 0) groups.push({ head: isHead(b) ? b : null, items: [], mt: isHead(b) ? mt : 0 });
    const g = groups[groups.length - 1];
    g.items.push({ b, i, mt: g.items.length === 0 && g.head ? 0 : mt });
  });
  return (
    <div>
      {groups.map((g, gi) =>
        g.head && 'text' in g.head ? (
          <div key={gi} data-section={g.head.text} style={{ marginTop: g.mt }}>
            {g.items.map(({ b, i, mt }) => renderBlock(b, i, mt))}
          </div>
        ) : (
          g.items.map(({ b, i, mt }) => renderBlock(b, i, mt))
        ),
      )}
    </div>
  );
}

function Grow({ p, est, children }: { p: number; est: number; children: ReactNode }) {
  const done = p >= 1;
  return (
    <div style={{ maxHeight: done ? undefined : est * Math.min(1, p * 1.25), overflow: done ? 'visible' : 'hidden' }}>
      <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${((1 - p) * 18).toFixed(2)}px)` }}>{children}</div>
    </div>
  );
}

export function FileRow({ file }: { file: ChatFile }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderRadius: 12, padding: '8px 10px', background: 'rgba(255,255,255,0.16)' }}>
      <Lucide name="fileText" size={18} color="#FFFFFF" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ ...txt(13, 18, 500, '#FFFFFF'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</p>
        <p style={txt(12, 16, 400, 'rgba(255,255,255,0.7)')}>{file.size}</p>
      </div>
    </div>
  );
}

export function UserBubble({ text, time, file }: { text: string; time: string; file?: ChatFile }) {
  return (
    <div style={{ padding: '0 16px 18px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
      <div data-user-bubble style={{ background: VIOLET[500], borderRadius: 20, borderBottomRightRadius: 8, padding: '11px 15px', maxWidth: '86%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {file ? <FileRow file={file} /> : null}
        {text ? <p style={txt(15.5, 22, 400, '#FFFFFF')}>{text}</p> : null}
      </div>
      <p style={txt(12, 16, 400, INK[400])}>{time}</p>
    </div>
  );
}

function ActionPill({ icon, label }: { icon: typeof Copy01Icon; label: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 12px', borderRadius: 999, background: T.muted }}>
      <HugeIcon icon={icon} size={16} color={T.foreground} strokeWidth={1.8} />
      <span style={txt(14, 18, 500, T.foreground)}>{label}</span>
    </span>
  );
}

export function Citations({ citations, p = 1 }: { citations: readonly string[]; p?: number }) {
  return (
    <div data-citations style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 4, opacity: p, transform: `translateY(${((1 - p) * 8).toFixed(2)}px)` }}>
      <p style={txt(13, 18, 500, T.mutedForeground)}>Fontes</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {citations.map((c) => (
          <span key={c} data-cite={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 32, padding: '0 12px', borderRadius: 999, background: T.muted, maxWidth: '100%', boxSizing: 'border-box' }}>
            <Lucide name="externalLink" size={13} color={T.mutedForeground} />
            <span style={{ ...txt(13, 18, 500, T.foregroundBody), whiteSpace: 'nowrap' }}>{c}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function AiBubble({ item }: { item: Extract<ChatItem, { kind: 'ai' }> }) {
  const body = item.streaming ? `${item.text}▍` : item.text;
  return (
    <div data-ai-bubble={item.id} style={{ padding: '0 16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={txt(13, 18, 500, INK[500])}>{AI_NAME}</span>
        <AiBadge />
        {!item.streaming && item.text ? <span style={txt(12, 16, 400, INK[400])}>{item.time}</span> : null}
      </div>
      {body ? <Markdown source={body} /> : null}
      {!item.streaming && item.citations && (item.citeP ?? 1) > 0 ? <Citations citations={item.citations} p={item.citeP ?? 1} /> : null}
      {item.actions > 0 ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: item.actions }}>
          <ActionPill icon={Copy01Icon} label="Copiar" />
          <ActionPill icon={RefreshIcon} label="Refazer" />
        </div>
      ) : null}
    </div>
  );
}

export function ActionCard({ card, pressed }: { card: ChatCard; pressed?: boolean }) {
  return (
    <div style={{ padding: '0 16px 16px' }}>
      <div data-action-card style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 16, borderRadius: 20, border: `0.5px solid ${T.border}`, background: '#FFFFFF' }}>
        <p style={txt(16, 22, 500, T.foreground, F.brand)}>{card.title}</p>
        <p style={txt(14, 20, 400, T.mutedForeground)}>{card.description}</p>
        <div data-press="action-cta" style={{ marginTop: 4, height: 44, padding: '0 16px', borderRadius: 22, alignSelf: 'flex-start', display: 'flex', alignItems: 'center', background: INK[900], opacity: pressed ? 0.7 : 1 }}>
          <span style={txt(15, 20, 500, '#FFFFFF')}>{card.cta}</span>
        </div>
      </div>
    </div>
  );
}

function Thinking({ s }: { s: PatientChatState }) {
  return (
    <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 8, opacity: s.thinking }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <AiOrb size={22} state="thinking" t={s.t} />
        <span style={txt(13, 18, 500, T.mutedForeground)}>{AI_NAME}</span>
        <AiBadge />
      </div>
      <p style={txt(14, 20, 400, T.mutedForeground)}>{s.thinkingLabel}</p>
    </div>
  );
}

const TOOL = 40;

function Composer({ s }: { s: PatientChatState }) {
  const c = s.composer;
  const o = c.open;
  const showTop = c.file !== null && c.fileP > 0;
  const border = `rgba(${String(Math.round(13 + (126 - 13) * c.focus))},${String(Math.round(12 + (59 - 12) * c.focus))},${String(Math.round(18 + (237 - 18) * c.focus))},${(0.08 + 0.22 * c.focus).toFixed(3)})`;
  const sendBg = c.busy ? INK[950] : INK[100];
  return (
    <div style={{ background: T.card, padding: '8px 12px 0', position: 'relative', zIndex: 2 }}>
      <div data-composer style={{ position: 'relative', borderRadius: 26, padding: 6, display: 'flex', flexDirection: 'column', gap: 4, background: T.card, border: `0.5px solid ${border}`, boxShadow: `0 0 ${(12 + 2 * c.focus).toFixed(1)}px rgba(${c.focus > 0.5 ? '126,59,237' : '13,12,18'},${(0.05 + 0.09 * c.focus).toFixed(3)})` }}>
        {showTop && c.file ? (
          <div style={{ padding: '4px 4px 0', opacity: c.fileP }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div data-composer-file style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, borderRadius: 14, padding: '10px 12px', background: T.card, boxShadow: `inset 0 0 0 0.5px ${T.border}` }}>
                <Lucide name="fileText" size={18} color={VIOLET[600]} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ ...txt(13, 18, 500, INK[900]), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.file.name}</p>
                  <p style={txt(12, 16, 400, INK[400])}>{c.file.size}</p>
                </div>
              </div>
              <Lucide name="x" size={16} color={INK[500]} />
            </div>
          </div>
        ) : null}
        <div style={{ paddingLeft: (1 - o) * TOOL, paddingRight: (1 - o) * (TOOL * 2 + 4), paddingBottom: o * (TOOL + 2), minHeight: TOOL + o * 22 + o * (TOOL + 2), boxSizing: 'border-box' }}>
          <p style={{ ...txt(17, 22, 400, c.text ? INK[950] : INK[400]), letterSpacing: c.text ? 0 : -0.2, padding: `${String((TOOL - 22) / 2)}px 8px`, whiteSpace: 'pre-wrap' }}>
            {c.text || PATIENT_PLACEHOLDER}
            {c.caret ? <span style={{ display: 'inline-block', width: 2, height: 20, marginLeft: 1, marginBottom: -4, background: VIOLET[500] }} /> : null}
          </p>
        </div>
        <div style={{ position: 'absolute', left: 6, right: 6, bottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
          <div data-press="plus" style={{ width: TOOL, height: TOOL, borderRadius: TOOL / 2, display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.pressed === 'plus' ? T.muted : 'transparent', opacity: c.busy ? 0.4 : 1 }}>
            <Lucide name="plus" size={22} color={INK[800]} strokeWidth={1.9} />
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ width: TOOL, height: TOOL, borderRadius: TOOL / 2, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: c.busy ? 0.4 : 1 }}>
            <Lucide name="mic" size={20} color={INK[800]} strokeWidth={1.9} />
          </div>
          <div data-press="send" style={{ position: 'relative', width: TOOL, height: TOOL, borderRadius: TOOL / 2, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: sendBg, transform: s.pressed === 'send' ? 'scale(0.94)' : 'none' }}>
            {c.busy ? null : <span style={{ position: 'absolute', inset: 0, background: T.primary, opacity: c.ready }} />}
            {c.busy ? <span style={{ width: 13, height: 13, borderRadius: 2.5, background: '#FFFFFF', position: 'relative' }} /> : <Lucide name="arrowUp" size={20} color={c.ready > 0.5 ? '#FFFFFF' : INK[400]} strokeWidth={2.2} style={{ position: 'relative', transform: `scale(${(0.9 + 0.1 * c.ready).toFixed(3)})` }} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function Disclosure() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 6, padding: '6px 16px 14px', background: T.card }}>
      <Lucide name="info" size={13} color={T.mutedForeground} style={{ marginTop: 1.5 }} />
      <p style={{ ...txt(12, 16, 400, T.mutedForeground), textAlign: 'center' }}>{AI_DISCLOSURE}</p>
    </div>
  );
}

function Sheet({ s }: { s: PatientChatState }) {
  const p = s.sheet;
  if (p <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(13,12,18,0.32)', opacity: p, zIndex: 20 }} />
      <div data-sheet style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 21, background: T.card, borderRadius: '28px 28px 0 0', transform: `translateY(${((1 - p) * 420).toFixed(1)}px)`, padding: `10px 20px ${String(SCREEN.bottom + 16)}px`, boxShadow: '0 -12px 40px rgba(13,12,18,0.12)' }}>
        <div style={{ width: 36, height: 5, borderRadius: 3, background: INK[200], margin: '0 auto 16px' }} />
        <p style={{ ...txt(20, 26, 500, INK[950], F.brand), textAlign: 'center', marginBottom: 14 }}>Anexar</p>
        <p style={{ ...txt(13.5, 19, 400, INK[500]), paddingBottom: 18 }}>{ATTACH_DESCRIPTION}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {ATTACH_OPTIONS.map((o) => {
            const on = s.pressed === `attach-${o.key}`;
            return (
              <div key={o.key} data-press={`attach-${o.key}`} style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 60, padding: 8, borderRadius: 16, background: on ? VIOLET[100] : 'transparent' }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: MIST, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Lucide name={o.icon} size={20} color={T.primaryStrong} />
                </div>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <p style={txt(15.5, 21, 500, INK[950])}>{o.label}</p>
                  <p style={{ ...txt(12.5, 17, 400, INK[500]), whiteSpace: 'nowrap' }}>{o.hint}</p>
                </div>
                <Lucide name="chevronRight" size={16} color={INK[300]} />
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

const EST = { user: 110, card: 190 };

export function PatientChat({ s }: { s: PatientChatState }) {
  const hasItems = s.items.some((i) => i.p > 0);
  return (
    <div style={{ position: 'absolute', inset: 0, background: T.card, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Header s={s} />
      <div data-pane="thread" style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
        {s.empty > 0 ? (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: 8, paddingBottom: 8 }}>
            <Empty s={s} />
          </div>
        ) : null}
        {hasItems || s.thinking > 0 ? (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 8, paddingBottom: 8, display: 'flex', flexDirection: 'column' }}>
            {s.items.map((item) => {
              if (item.p <= 0) return null;
              if (item.kind === 'user')
                return (
                  <Grow key={item.id} p={item.p} est={EST.user + (item.file ? 60 : 0) + Math.ceil(item.text.length / 34) * 22}>
                    <UserBubble text={item.text} time={item.time} file={item.file} />
                  </Grow>
                );
              if (item.kind === 'card')
                return (
                  <Grow key={item.id} p={item.p} est={EST.card}>
                    <ActionCard card={item.card} pressed={s.pressed === 'action-cta'} />
                  </Grow>
                );
              return (
                <div key={item.id} style={{ opacity: Math.min(1, item.p * 1.4), transform: `translateY(${((1 - item.p) * 14).toFixed(2)}px)` }}>
                  <AiBubble item={item} />
                </div>
              );
            })}
            {s.thinking > 0 ? (
              <Grow p={s.thinking} est={80}>
                <Thinking s={s} />
              </Grow>
            ) : null}
          </div>
        ) : null}
      </div>
      <Composer s={s} />
      <Disclosure />
      <Sheet s={s} />
    </div>
  );
}

export const PATIENT_CHAT_SAMPLE: PatientChatState = {
  t: 0,
  title: AI_NAME,
  orb: 'idle',
  status: null,
  empty: 0,
  items: [
    { kind: 'user', id: 'q', text: 'Posso tomar ibuprofeno com a losartana?', time: '21:40', p: 1 },
    { kind: 'ai', id: 'a', text: 'Melhor **não tomar por conta própria**.', time: '21:40', streaming: false, actions: 1, p: 1 },
  ],
  thinking: 0,
  thinkingLabel: 'Pensando…',
  composer: COMPOSER_IDLE,
  sheet: 0,
  pressed: null,
};
