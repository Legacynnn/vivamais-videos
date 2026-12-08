import { AiOrb } from '../../../prontuario/ports/AiOrb';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { BRAND_INK, CHAT_MD, Lucide, Markdown, VIOLET, clamp, ink, type LucideName } from './DoctorSheet';

export type ChatFile = { name: string; size: string };

export type DoctorAiChatState = {
  t: number;
  patient: string;
  attach: number;
  file: ChatFile;
  draft: string;
  caret: boolean;
  sent: string | null;
  sentIn: number;
  time: string;
  thinking: boolean;
  answer: string;
  streaming: boolean;
  answerIn: number;
  pressed: string | null;
};

const PROMPTS: readonly { label: string; icon: LucideName }[] = [
  { label: 'Resuma o histórico', icon: 'history' },
  { label: 'Quais exames recentes?', icon: 'fileSearch' },
  { label: 'Medicamentos em uso', icon: 'pill' },
  { label: 'Preparar a próxima consulta', icon: 'clipboardList' },
];

function AiBadge() {
  return <span style={{ borderRadius: 999, background: VIOLET.v100, padding: '1px 6px', ...ink(10, 14, 700, VIOLET.v700), letterSpacing: 0.4 }}>IA</span>;
}

function Header({ s }: { s: DoctorAiChatState }) {
  const status = s.thinking ? 'Analisando sua pergunta' : s.streaming ? 'Escrevendo' : null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 8px 8px', background: T.card }}>
      <span style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Lucide name="chevronLeft" size={24} color={T.foreground} stroke={2.2} />
      </span>
      <AiOrb size={30} state={s.thinking ? 'thinking' : s.streaming ? 'writing' : 'idle'} t={s.t} />
      <div style={{ flex: 1, minWidth: 0, padding: '0 4px' }}>
        <p style={ink(16, 20, 500, T.foreground)}>Super Inteligência</p>
        {status ? <p style={ink(12, 16, 400, VIOLET.v600)}>{status}</p> : null}
      </div>
      <span style={{ width: 44 }} />
    </div>
  );
}

function PatientBar({ name }: { name: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px 8px' }}>
      <span style={{ flexShrink: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 6, minHeight: 44, padding: '0 14px', borderRadius: 999, background: VIOLET.v100 }}>
        <Lucide name="userRound" size={16} color={VIOLET.v700} stroke={2.2} />
        <span style={{ minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...ink(14, 20, 400, VIOLET.v900) }}>
          Paciente: <span style={{ fontWeight: 500 }}>{name}</span>
        </span>
        <Lucide name="chevronRight" size={14} color={VIOLET.v700} stroke={2.2} />
      </span>
      <span style={{ flexShrink: 0, marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, minHeight: 44, padding: '0 14px', borderRadius: 999, background: T.tile }}>
        <Lucide name="messagePlus" size={16} color={T.foregroundBody} />
        <span style={ink(13, 18, 500, T.foregroundBody)}>Nova conversa geral</span>
      </span>
    </div>
  );
}

function Empty({ name }: { name: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingBottom: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '0 20px' }}>
        <p style={{ fontFamily: F.brand, fontWeight: 700, fontSize: 28, lineHeight: '34px', letterSpacing: -0.4, color: T.foreground, margin: 0 }}>{`O que você quer saber sobre ${name}?`}</p>
        <p style={{ ...ink(15, 22, 400, T.mutedForeground), maxWidth: 320 }}>Eu leio o histórico que este paciente compartilha com você.</p>
      </div>
      <div style={{ padding: '0 20px' }}>
        {PROMPTS.map((prompt, index) => (
          <div key={prompt.label}>
            {index > 0 ? <div style={{ height: 0.5, marginLeft: 38, background: BRAND_INK.i200 }} /> : null}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 64, padding: '12px 0', boxSizing: 'border-box' }}>
              <span style={{ width: 24, display: 'flex', justifyContent: 'center' }}>
                <Lucide name={prompt.icon} size={20} color={VIOLET.v600} stroke={1.8} />
              </span>
              <span style={{ flex: 1, ...ink(16, 22, 500, T.foreground) }}>{prompt.label}</span>
              <Lucide name="arrowUpRight" size={18} color={BRAND_INK.i400} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UserBubble({ s }: { s: DoctorAiChatState }) {
  const p = clamp(s.sentIn);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, padding: '0 16px 18px', opacity: p, transform: `translateY(${((1 - p) * 14).toFixed(2)}px)` }}>
      <div data-ab-user style={{ maxWidth: '86%', boxSizing: 'border-box', background: VIOLET.v500, borderRadius: 20, borderBottomRightRadius: 8, padding: '11px 15px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderRadius: 12, padding: '8px 10px', background: 'rgb(255 255 255 / 0.16)' }}>
          <Lucide name="fileText" size={18} color="#FFFFFF" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ ...ink(13, 18, 500, '#FFFFFF'), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.file.name}</p>
            <p style={ink(12, 16, 400, 'rgb(255 255 255 / 0.7)')}>{s.file.size}</p>
          </div>
        </div>
        <p style={ink(15.5, 22, 400, '#FFFFFF')}>{s.sent}</p>
      </div>
      <span style={ink(12, 16, 400, BRAND_INK.i400)}>{s.time}</span>
    </div>
  );
}

function Answer({ s }: { s: DoctorAiChatState }) {
  const p = clamp(s.answerIn);
  const done = !s.streaming && s.answer.length > 0;
  return (
    <div data-ab-answer style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '0 16px 18px', opacity: p }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {s.thinking ? <AiOrb size={22} state="thinking" t={s.t} /> : null}
        <span style={ink(13, 18, 500, BRAND_INK.i500)}>Super Inteligência</span>
        <AiBadge />
        {done ? <span style={ink(12, 16, 400, BRAND_INK.i400)}>{s.time}</span> : null}
      </div>
      {s.thinking ? <p style={ink(14, 20, 400, T.mutedForeground)}>Pensando…</p> : <Markdown source={s.answer} look={CHAT_MD} caret={s.streaming} />}
      {done ? (
        <div style={{ display: 'flex', gap: 8 }}>
          {(['Copiar', 'Refazer'] as const).map((label) => (
            <span key={label} style={{ height: 36, padding: '0 14px', borderRadius: 999, background: T.muted, display: 'flex', alignItems: 'center', gap: 6, ...ink(14, 18, 500, T.foreground) }}>
              <Lucide name={label === 'Copiar' ? 'copy' : 'rotate'} size={15} color={T.foreground} />
              {label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Composer({ s }: { s: DoctorAiChatState }) {
  const a = clamp(s.attach);
  const open = a > 0 || s.draft.length > 0;
  const canSend = s.draft.trim().length > 0 || a >= 1;
  const busy = s.thinking || s.streaming;
  const send = busy ? BRAND_INK.i950 : canSend ? T.primary : BRAND_INK.i100;
  const tool = (name: LucideName, press?: string) => (
    <span data-press={press} style={{ width: 40, height: 40, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: press && s.pressed === press ? T.muted : 'transparent' }}>
      <Lucide name={name} size={name === 'plus' ? 22 : 20} color={BRAND_INK.i800} stroke={1.9} />
    </span>
  );
  const sendButton = (
    <span data-press="enviar" style={{ width: 40, height: 40, borderRadius: 20, background: send, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: s.pressed === 'enviar' ? 'scale(0.92)' : undefined }}>
      {busy ? <Lucide name="square" size={13} color="#FFFFFF" fill="#FFFFFF" /> : <Lucide name="arrowUp" size={20} color={canSend ? '#FFFFFF' : BRAND_INK.i400} stroke={2.2} />}
    </span>
  );
  const text = s.draft.length > 0 ? s.draft : `Pergunte sobre ${s.patient}`;
  const caret = s.caret && Math.floor(s.t / 15) % 2 === 0 ? <span style={{ display: 'inline-block', width: 2, height: 20, marginLeft: 1, verticalAlign: 'text-bottom', background: T.primary }} /> : null;
  return (
    <div style={{ background: T.card, padding: '8px 12px 26px' }}>
      <div data-ab-composer style={{ borderRadius: 26, padding: 6, display: 'flex', flexDirection: 'column', gap: 4, background: T.card, border: `0.5px solid ${open ? 'rgb(126 59 237 / 0.3)' : 'rgb(13 12 18 / 0.08)'}`, boxShadow: '0 2px 10px rgb(13 12 18 / 0.04)' }}>
        {a > 0 ? (
          <div style={{ padding: '4px 4px 0', opacity: a }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div data-ab-attach style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, borderRadius: 14, padding: '10px 12px', background: T.card }}>
                <Lucide name="fileText" size={18} color={VIOLET.v600} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ ...ink(13, 18, 500, BRAND_INK.i900), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.file.name}</p>
                  <p style={ink(12, 16, 400, BRAND_INK.i400)}>{s.file.size}</p>
                </div>
              </div>
              <Lucide name="x" size={16} color={BRAND_INK.i500} />
            </div>
          </div>
        ) : null}
        {open ? (
          <>
            <div style={{ minHeight: 62, padding: '9px 10px 0', boxSizing: 'border-box', ...ink(17, 22, 400, s.draft.length > 0 ? BRAND_INK.i950 : BRAND_INK.i400) }}>
              {text}
              {caret}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {tool('plus', 'mais')}
              <span style={{ flex: 1 }} />
              {tool('mic')}
              {sendButton}
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {tool('plus', 'mais')}
            <span style={{ flex: 1, minWidth: 0, padding: '0 10px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...ink(17, 22, 400, BRAND_INK.i400) }}>{text}</span>
            {tool('mic')}
            {sendButton}
          </div>
        )}
      </div>
    </div>
  );
}

export function DoctorAiChat({ s }: { s: DoctorAiChatState }) {
  const has = s.sent !== null;
  return (
    <div data-pane="super-ia" style={{ position: 'absolute', inset: 0, background: T.card, display: 'flex', flexDirection: 'column', paddingTop: SCREEN.top }}>
      <Header s={s} />
      <PatientBar name={s.patient} />
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: has ? 'flex-end' : 'center', padding: '8px 0' }}>
        {has ? (
          <>
            <UserBubble s={s} />
            {s.answerIn > 0 ? <Answer s={s} /> : null}
          </>
        ) : (
          <Empty name={s.patient} />
        )}
      </div>
      <Composer s={s} />
    </div>
  );
}
