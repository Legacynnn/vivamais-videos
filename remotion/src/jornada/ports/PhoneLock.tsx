import { Img, staticFile } from 'remotion';
import { C, FONT } from '../kit/brand';
import { DAY, DOCTOR, PATIENT } from '../kit/story';
import { StatusIcons } from './PhoneShell';

export const NOTIF = { x: 25, w: 340, gap: 8, top: 180 };

export const PUSH = {
  title: 'Documento assinado disponível',
  body: 'Um novo documento assinado está disponível para visualização.',
};

export const WHATSAPP_NOTE = {
  app: 'WhatsApp',
  sender: 'Viva Mais',
  lines: [PATIENT.name, `${PATIENT.slot} · ${DAY.long} · ${DOCTOR.name}`, 'app.vivamaisdoc.com.br/anamnese/…'],
};

type NotifProps = { press?: number; when?: string; 'data-ledger'?: string; 'data-press'?: string };

function Shell({ press = 0, children, ...rest }: NotifProps & { children: React.ReactNode }) {
  return (
    <div
      {...rest}
      style={{
        width: NOTIF.w,
        boxSizing: 'border-box',
        padding: '12px 16px 14px',
        borderRadius: 24,
        background: 'rgb(255 255 255 / 0.94)',
        boxShadow: '0 10px 24px -8px rgb(23 21 30 / 0.35)',
        fontFamily: FONT.body,
        color: C.ink900,
        transform: `scale(${(1 - press * 0.03).toFixed(3)})`,
      }}
    >
      {children}
    </div>
  );
}

function Head({ icon, name, when }: { icon: React.ReactNode; name: string; when: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 20, fontSize: 12.5, color: '#6b6876' }}>
      {icon}
      <span style={{ flex: 1, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 500 }}>{name}</span>
      <span>{when}</span>
    </div>
  );
}

export function WhatsAppNotification({ when = 'agora', ...rest }: NotifProps) {
  return (
    <Shell {...rest}>
      <Head
        when={when}
        name={WHATSAPP_NOTE.app}
        icon={
          <span style={{ width: 20, height: 20, borderRadius: 6, background: '#d8d6de', display: 'grid', placeItems: 'center' }}>
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="#3b3846" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
              <path d="M4 5h16v11H11l-5 4v-4H4z" />
            </svg>
          </span>
        }
      />
      <div style={{ marginTop: 5, fontSize: 15.5, lineHeight: '21px', fontWeight: 600 }}>{WHATSAPP_NOTE.sender}</div>
      {WHATSAPP_NOTE.lines.map((line) => (
        <div key={line} style={{ fontSize: 14.5, lineHeight: '20px', color: '#3b3846', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {line}
        </div>
      ))}
    </Shell>
  );
}

export function PushNotification({ when = 'agora', ...rest }: NotifProps) {
  return (
    <Shell {...rest}>
      <Head when={when} name="Viva Mais" icon={<Img src={staticFile('logos/icone-app.png')} style={{ width: 20, height: 20, borderRadius: 6 }} />} />
      <div style={{ marginTop: 5, fontSize: 15.5, lineHeight: '21px', fontWeight: 600 }}>{PUSH.title}</div>
      <div style={{ fontSize: 14.5, lineHeight: '20px', color: '#3b3846' }}>{PUSH.body}</div>
    </Shell>
  );
}

export function LockScreen({ time, date, shift = 0, children }: { time: string; date: string; shift?: number; children: React.ReactNode }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.violet800, overflow: 'hidden' }}>
      <StatusIcons color="white" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 106 + shift, textAlign: 'center', color: 'rgb(255 255 255 / 0.85)', fontFamily: FONT.body, fontSize: 15, fontWeight: 600, lineHeight: '20px' }}>{date}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 124 + shift, textAlign: 'center', color: 'white', fontFamily: FONT.display, fontWeight: 500, fontSize: 46, lineHeight: '48px', letterSpacing: '-0.02em' }}>{time}</div>
      {children}
    </div>
  );
}
