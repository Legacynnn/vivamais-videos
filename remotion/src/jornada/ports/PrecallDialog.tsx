import type { CSSProperties, ReactNode } from 'react';
import * as site from '../../gen/site.cjs';
import { FONT } from '../kit/brand';
import { PatientPhoto } from '../kit/photo';
import { DOCTOR, PATIENT } from '../kit/story';
import { APP, DESK } from './DeskChrome';
import { DialogFrame, Icon, SalaCtx, VIOLET, clamp01, usePress } from './SalaParts';

const { doctorPhoto } = site as { doctorPhoto: string };

export const PRECALL = { w: 560, h: 752, head: 88, scrollMax: 58 };

export type PrecallProps = {
  frame: number;
  open: number;
  scroll: number;
  level: number;
  loading: boolean;
  hover?: string | null;
  pressed?: string | null;
};

const text = (size: number, line: number, weight = 400, color: string = APP.ink): CSSProperties => ({ margin: 0, fontSize: size, lineHeight: `${String(line)}px`, fontWeight: weight, color });
const flex = (gap = 0): CSSProperties => ({ display: 'flex', alignItems: 'center', gap });

function Toggle({ icon }: { icon: string }) {
  return (
    <span style={{ ...flex(), justifyContent: 'center', width: 48, height: 48, borderRadius: 999, background: 'rgb(13 12 18 / 0.55)', color: '#ffffff' }}>
      <Icon name={icon} size={20} />
    </span>
  );
}

function Select({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={text(13, 16, 500)}>{label}</span>
      <span style={{ ...flex(8), height: 40, padding: '0 12px', borderRadius: 12, border: `1px solid ${APP.border}`, background: '#ffffff', ...text(14, 20, 400, APP.subtle) }}>
        <span style={{ flexGrow: 1 }}>{value}</span>
        <Icon name="ChevronDownIcon" size={16} style={{ color: APP.muted }} />
      </span>
    </div>
  );
}

function Check({ level }: { level: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 12, background: '#ffffff' }}>
      <div style={flex(12)}>
        <Icon name="MicIcon" size={16} />
        <span style={{ ...text(14, 20, 500), flexShrink: 0 }}>Fale para testar</span>
        <span style={{ position: 'relative', flexGrow: 1, height: 6, borderRadius: 999, background: APP.tile, overflow: 'hidden' }}>
          <span style={{ position: 'absolute', inset: 0, borderRadius: 999, background: VIOLET[500], transformOrigin: 'left', transform: `scaleX(${clamp01(level).toFixed(3)})` }} />
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Select label="Câmera" value="Câmera padrão" />
        <Select label="Microfone" value="Microfone padrão" />
        <Select label="Alto-falante" value="Alto-falante padrão" />
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <span style={{ ...flex(), justifyContent: 'center', height: 40, padding: '0 18px', borderRadius: 999, background: '#ffffff', boxShadow: '0 0 0 1px #e6e4ec, 0 1px 2px rgb(0 0 0 / 0.04)', ...text(14, 20, 500) }}>Testar som</span>
        </div>
      </div>
      <div style={{ ...flex(12), paddingTop: 12, borderTop: `1px solid ${APP.border}` }}>
        <span style={{ ...flex(8), height: 40, padding: '0 14px', borderRadius: 999, ...text(14, 20, 500) }}>
          <Icon name="ScreenShareIcon" size={16} />
          Testar compartilhamento de tela
        </span>
      </div>
    </div>
  );
}

function Body({ s }: { s: PrecallProps }) {
  const press = usePress('entrar-chamada');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, transform: `translateY(${String(-PRECALL.scrollMax * clamp01(s.scroll))}px)` }}>
      <div data-ledger="I.from" style={{ position: 'relative', width: '100%', aspectRatio: '16 / 10', flexShrink: 0, borderRadius: 16, overflow: 'hidden', background: '#403d4a' }}>
        <img src={doctorPhoto} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', transform: 'scaleX(-1)' }} />
        <span style={{ position: 'absolute', left: 12, top: 12, ...flex(), height: 26, padding: '0 10px', borderRadius: 999, background: 'rgb(13 12 18 / 0.6)', ...text(12, 16, 500, '#ffffff') }}>Você · {DOCTOR.name}</span>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 16, ...flex(8), justifyContent: 'center' }}>
          <Toggle icon="MicIcon" />
          <Toggle icon="VideoIcon" />
        </div>
      </div>
      <Check level={s.level} />
      <div style={{ ...flex(14), padding: '14px 14px 14px 16px', borderRadius: 12, background: '#ffffff' }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: '#d2cfdb', flexShrink: 0 }} />
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flexGrow: 1 }}>
          <p style={text(14, 20, 600)}>{PATIENT.first} ainda não chegou</p>
          <p style={text(13, 20, 400, APP.muted)}>O paciente é avisado quando você entrar.</p>
        </div>
        <span
          data-ledger="I.point"
          data-press="entrar-chamada"
          style={{
            ...flex(8),
            justifyContent: 'center',
            height: 48,
            padding: '0 24px',
            flexShrink: 0,
            borderRadius: 999,
            background: press.isHover ? VIOLET[600] : VIOLET[500],
            color: '#ffffff',
            ...text(14, 20, 500, '#ffffff'),
            whiteSpace: 'nowrap',
            transform: press.isPressed ? 'scale(0.97)' : undefined,
          }}
        >
          {s.loading ? <span style={{ width: 16, height: 16, borderRadius: 999, border: '2px solid rgb(255 255 255 / 0.3)', borderTopColor: '#ffffff', transform: `rotate(${String(s.frame * 18)}deg)` }} /> : null}
          Entrar na chamada
        </span>
      </div>
    </div>
  );
}

export function PrecallDialog(props: PrecallProps): ReactNode {
  if (props.open <= 0) return null;
  return (
    <SalaCtx.Provider value={{ frame: props.frame, pressed: props.pressed ?? null, hover: props.hover ?? null }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: DESK.w, height: DESK.h, fontFamily: FONT.body, color: APP.ink }}>
        <DialogFrame open={props.open} width={PRECALL.w} height={PRECALL.h} part="precall">
          <header style={{ ...flex(12), height: PRECALL.head, flexShrink: 0, boxSizing: 'border-box', padding: '20px 20px 16px' }}>
            <PatientPhoto name={PATIENT.name} size={48} />
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flexGrow: 1 }}>
              <h2 style={{ ...text(20, 28, 600), fontFamily: FONT.display, letterSpacing: '-0.01em' }}>{PATIENT.name}</h2>
              <p style={{ ...text(14, 20, 400, APP.muted), fontVariantNumeric: 'tabular-nums' }}>Consulta às {PATIENT.slot}</p>
            </div>
            <span style={{ ...flex(), justifyContent: 'center', width: 36, height: 36, alignSelf: 'flex-start', borderRadius: 999, color: APP.muted }}>
              <Icon name="CloseIcon" size={18} />
            </span>
          </header>
          <div style={{ flexGrow: 1, minHeight: 0, overflow: 'hidden', background: APP.tile }}>
            <Body s={props} />
          </div>
        </DialogFrame>
      </div>
    </SalaCtx.Provider>
  );
}
