import type { ReactNode } from 'react';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { CALL_CHAT, PA_DIARY } from '../story-antes';
import { Avatar, DANGER, INK, Icon, VIOLET, WHITE, pressT, tx, type IconName } from './PatientBeforeKit';

export type CallChatState = {
  t: number;
  remote: ReactNode;
  self: ReactNode;
  doctorName: string;
  doctorPhoto: string;
  patientName: string;
  unread: number;
  sheet: number;
  picker: number;
  ask: number;
  file: number;
  read: boolean;
  reply: number;
  typing: boolean;
  pressed: string | null;
};

const CONTROLS = 20 + 56 + 12;
const STAGE_H = SCREEN.h - SCREEN.bottom - CONTROLS;
const SHEET_H = Math.round(SCREEN.h * 0.68);
const PRIMARY_STRONG = T.primaryStrong;

function Control({ icon, danger }: { icon: IconName; danger?: boolean }) {
  return (
    <div style={{ width: 56, height: 56, borderRadius: 28, background: danger ? DANGER : 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={22} color={WHITE} />
    </div>
  );
}

function PdfPage({ name }: { name: string }) {
  return (
    <div style={{ width: 220, height: 264, borderRadius: 10, overflow: 'hidden', background: WHITE, boxSizing: 'border-box', padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <p style={tx(13, 16, 700, INK[900])}>Medidas de pressão</p>
      <p style={tx(9, 12, 400, INK[500])}>{`${name} · em casa, braço esquerdo`}</p>
      <div style={{ height: 0.5, background: INK[200], margin: '4px 0' }} />
      <div style={{ display: 'flex', ...tx(8.5, 12, 700, INK[500]) }}>
        <span style={{ width: 52 }}>Dia</span>
        <span style={{ width: 52 }}>Hora</span>
        <span>PA (mmHg)</span>
      </div>
      {PA_DIARY.map((row) => (
        <div key={row.dia} style={{ display: 'flex', ...tx(10, 15, 400, INK[800]), fontVariantNumeric: 'tabular-nums' }}>
          <span style={{ width: 52 }}>{row.dia}</span>
          <span style={{ width: 52 }}>{row.hora}</span>
          <span style={{ fontWeight: 600 }}>{row.pa}</span>
        </div>
      ))}
    </div>
  );
}

const enterMsg = (p: number) => ({ opacity: p, transform: `translateY(${((1 - p) * 10).toFixed(2)}px)` });

function Incoming({ text, time, photo, name, p }: { text: string; time: string; photo: string; name: string; p: number }) {
  if (p <= 0) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, padding: '0 56px 0 12px', marginBottom: 12, ...enterMsg(p) }}>
      <div style={{ width: 28 }}>
        <Avatar name={name} src={photo} size={28} />
      </div>
      <div style={{ flexShrink: 1, background: WHITE, border: `1px solid ${INK[100]}`, borderRadius: 18, borderBottomLeftRadius: 6, padding: '8px 12px' }}>
        <p style={tx(15, 21, 400, INK[950])}>{text}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 2 }}>
          <span style={{ ...tx(11, 16, 400, INK[400]), fontVariantNumeric: 'tabular-nums' }}>{time}</span>
        </div>
      </div>
    </div>
  );
}

function FileBubble({ s }: { s: CallChatState }) {
  if (s.file <= 0) return null;
  const meta = 'rgba(255,255,255,0.7)';
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 12px 0 56px', marginBottom: 12, ...enterMsg(s.file) }}>
      <div data-pane="chat-file" style={{ background: PRIMARY_STRONG, borderRadius: 18, borderBottomRightRadius: 6, padding: '8px 12px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <PdfPage name={s.patientName} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="fileText" size={18} color={WHITE} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={tx(14, 20, 700, WHITE)}>{CALL_CHAT.file.name}</p>
              <p style={{ ...tx(12, 16, 400, meta), marginTop: 1 }}>{`PDF · ${CALL_CHAT.file.size}`}</p>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 3, marginTop: 2 }}>
          <span style={{ ...tx(11, 16, 400, meta), fontVariantNumeric: 'tabular-nums' }}>{CALL_CHAT.file.time}</span>
          <Icon name={s.read ? 'checkCheck' : 'check'} size={14} color={s.read ? VIOLET[200] : meta} />
        </div>
      </div>
    </div>
  );
}

function Typing({ on, photo, name, t }: { on: boolean; photo: string; name: string; t: number }) {
  if (!on) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, padding: '0 56px 0 12px', marginBottom: 12 }}>
      <div style={{ width: 28 }}>
        <Avatar name={name} src={photo} size={28} />
      </div>
      <div style={{ display: 'flex', gap: 4, background: WHITE, border: `1px solid ${INK[100]}`, borderRadius: 18, borderBottomLeftRadius: 6, padding: '14px 14px' }}>
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ width: 6, height: 6, borderRadius: 3, background: INK[400], opacity: 0.4 + 0.6 * (Math.floor(t / 6) % 3 === i ? 1 : 0) }} />
        ))}
      </div>
    </div>
  );
}

const ATTACH: readonly { key: string; icon: IconName; label: string; hint: string }[] = [
  { key: 'camera', icon: 'camera', label: 'Câmera', hint: 'Tire uma foto agora · até 10 MB' },
  { key: 'video', icon: 'video', label: 'Vídeo', hint: 'Grave um vídeo agora · até 50 MB' },
  { key: 'gallery', icon: 'image', label: 'Galeria', hint: 'Fotos até 10 MB · vídeos até 50 MB' },
  { key: 'document', icon: 'fileText', label: 'Documento', hint: 'PDF, Word, texto e outros · até 10 MB' },
  { key: 'audio', icon: 'mic', label: 'Áudio', hint: 'Grave e envie · até 10 MB' },
];

function AttachSheet({ p, pressed }: { p: number; pressed: string | null }) {
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 20 }}>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(13,12,18,${(0.32 * p).toFixed(3)})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: WHITE, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: SCREEN.bottom + 8, transform: `translateY(${((1 - p) * 520).toFixed(2)}px)` }}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0 4px' }}>
          <span style={{ width: 36, height: 5, borderRadius: 3, background: INK[200] }} />
        </div>
        <p style={{ ...tx(20, 26, 500, INK[950], F.brand), padding: '10px 20px 4px' }}>Anexar</p>
        <div style={{ padding: '0 20px' }}>
          <p style={{ ...tx(13.5, 19, 400, INK[500]), paddingBottom: 18 }}>O que você enviar entra na conversa e fica salvo na consulta.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {ATTACH.map((o) => {
              const id = `attach-${o.key}`;
              const on = pressed === id;
              return (
                <div key={o.key} data-press={id} style={{ minHeight: 60, display: 'flex', alignItems: 'center', gap: 14, padding: 8, borderRadius: 16, background: on ? VIOLET[100] : 'transparent' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: '#F3EDFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={o.icon} size={20} color={PRIMARY_STRONG} />
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <span style={tx(15.5, 21, 500, INK[950])}>{o.label}</span>
                    <span style={tx(12.5, 17, 400, INK[500])}>{o.hint}</span>
                  </div>
                  <Icon name="chevronRight" size={16} color={INK[300]} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatSheet({ s }: { s: CallChatState }) {
  if (s.sheet <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(13,12,18,${(0.32 * s.sheet).toFixed(3)})` }} />
      <div data-pane="call-chat" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: SHEET_H, display: 'flex', flexDirection: 'column', background: '#FAFAFE', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden', transform: `translateY(${((1 - s.sheet) * SHEET_H).toFixed(2)}px)` }}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '6px 0 4px' }}>
          <span style={{ width: 40, height: 4, borderRadius: 2, background: INK[200] }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px 12px', borderBottom: `1px solid ${INK[100]}` }}>
          <Avatar name={s.doctorName} src={s.doctorPhoto} size={36} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={tx(15, 20, 700, INK[950])}>{s.doctorName}</p>
            <p style={{ ...tx(12, 16, 400, INK[500]), whiteSpace: 'nowrap' }}>{s.typing ? 'Digitando...' : 'Chat da consulta · a chamada segue ao fundo'}</p>
          </div>
          <div style={{ width: 36, height: 36, borderRadius: 18, background: INK[100], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="x" size={16} color={INK[900]} />
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '12px 0', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0' }}>
            <div style={{ padding: '4px 12px', borderRadius: 999, background: WHITE, border: `1px solid ${INK[100]}` }}>
              <span style={tx(12, 16, 500, INK[500])}>Hoje</span>
            </div>
          </div>
          <Incoming text={CALL_CHAT.ask.text} time={CALL_CHAT.ask.time} photo={s.doctorPhoto} name={s.doctorName} p={s.ask} />
          <FileBubble s={s} />
          <Typing on={s.typing} photo={s.doctorPhoto} name={s.doctorName} t={s.t} />
          <Incoming text={CALL_CHAT.reply.text} time={CALL_CHAT.reply.time} photo={s.doctorPhoto} name={s.doctorName} p={s.reply} />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, padding: '8px 8px', borderTop: `1px solid ${INK[100]}`, background: WHITE }}>
          <div data-press="attach" style={{ width: 44, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.pressed === 'attach' ? INK[100] : 'transparent' }}>
            <Icon name="paperclip" size={21} color={INK[500]} stroke={1.75} />
          </div>
          <div style={{ flex: 1, minHeight: 44, borderRadius: 22, background: INK[50], display: 'flex', alignItems: 'center', padding: '0 16px' }}>
            <span style={tx(15, 20, 400, INK[400])}>Digite uma mensagem...</span>
          </div>
          <div style={{ width: 44, height: 44, borderRadius: 22, background: VIOLET[100], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="mic" size={20} color={VIOLET[700]} />
          </div>
        </div>
        <div style={{ height: SCREEN.bottom, background: WHITE }} />
      </div>
    </div>
  );
}

export function PatientCall({ s }: { s: CallChatState }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000000', fontFamily: F.text, overflow: 'hidden' }}>
      <div data-pane="remote" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: STAGE_H, overflow: 'hidden', background: INK[900] }}>
        {s.remote}
        <div style={{ position: 'absolute', right: 16, top: SCREEN.top + 12 + 44 + 16, width: 100, height: 140, borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.3)', background: INK[900] }}>{s.self}</div>
      </div>
      <div style={{ position: 'absolute', left: 16, right: 16, top: SCREEN.top + 12, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="minimize" size={20} color={WHITE} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 32, padding: '0 12px', borderRadius: 999, background: 'rgba(23,21,30,0.64)' }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: DANGER }} />
            <span style={tx(13, 18, 500, WHITE)}>Gravando</span>
          </div>
        </div>
        <div data-press="chat" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', borderRadius: 999, background: 'rgba(13,12,18,0.5)', ...pressT(s.pressed === 'chat') }}>
          <Icon name="message" size={16} color={WHITE} />
          <span style={tx(14, 18, 500, WHITE)}>Chat</span>
          {s.unread > 0 ? (
            <div style={{ position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, boxSizing: 'border-box', padding: '0 4px', borderRadius: 9, background: DANGER, border: `1.5px solid ${WHITE}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={tx(11, 14, 700, WHITE)}>{s.unread}</span>
            </div>
          ) : null}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: SCREEN.bottom + 20, display: 'flex', justifyContent: 'center', gap: 14 }}>
        <Control icon="mic" />
        <Control icon="video" />
        <Control icon="switchCamera" />
        <Control icon="volume" />
        <Control icon="phoneOff" danger />
      </div>
      <ChatSheet s={s} />
      <AttachSheet p={s.picker} pressed={s.pressed} />
    </div>
  );
}
