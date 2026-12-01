import type { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { Video01Icon } from '@hugeicons/core-free-icons';
import { PatientPhoto } from '../../jornada/kit/photo';
import { ANAMNESE, PATIENT } from '../../jornada/kit/story';
import { Spinner } from './CallLoading';
import { HugeIcon } from './HugeIcon';
import { F, R, SCREEN, T } from './mobile';
import { AnamneseWell, BackChevron, Panel, StatusBar, Well, WellDivider, fontText } from './PreConsulta';

export type PreSalaState = { starting: boolean; t: number; contentOut: number };

export const PRE_SALA_SAMPLE: PreSalaState = { starting: false, t: 0, contentOut: 0 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const HAIR = 0.5;
const FONT_MEDIUM = 500;

const POINTS = [
  { label: 'Alergia', value: PATIENT.allergy, ink: T.destructiveStrong },
  { label: `Dor ${ANAMNESE.pain}`, value: 'Cabeça', ink: T.warningStrong },
  { label: 'Em uso', value: PATIENT.medication, ink: T.primaryStrong },
];

function CalendarClock() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={T.foregroundBody} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d="M16 14v2.2l1.6 1" />
      <path d="M16 2v4" />
      <path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5" />
      <path d="M3 10h5" />
      <path d="M8 2v4" />
      <circle cx="16" cy="16" r="6" />
    </svg>
  );
}

function Identity() {
  const row: CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, minHeight: 52, padding: '10px 14px', boxSizing: 'border-box' };
  return (
    <Panel>
      <Well>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14 }}>
          <PatientPhoto name={PATIENT.name} size={58} />
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontFamily: F.brand, fontWeight: 500, fontSize: 22, lineHeight: '28px', color: T.foreground }}>{PATIENT.name}</span>
            <span style={{ ...fontText(14, 400, 20), color: T.mutedForeground }}>{`${PATIENT.sex} · ${String(PATIENT.age)} anos`}</span>
          </div>
        </div>
        <WellDivider />
        <div style={row}>
          <CalendarClock />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ ...fontText(15, FONT_MEDIUM, 20), color: T.foreground }}>{PATIENT.slotLabel}</div>
            <div style={{ ...fontText(13, 400, 18), color: T.mutedForeground }}>Online · 30 min</div>
          </div>
        </div>
        <WellDivider />
        <div style={row}>
          <div style={{ flex: 1, ...fontText(15, FONT_MEDIUM, 20), color: T.foreground }}>Valor da consulta</div>
          <span style={{ ...fontText(15, FONT_MEDIUM, 20), color: T.foreground, fontVariantNumeric: 'tabular-nums' }}>R$ 180,00</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 999, background: 'rgba(126, 59, 237, 0.12)' }}>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: T.success }} />
            <span style={{ ...fontText(12, FONT_MEDIUM, 16), color: T.foregroundBody }}>Pago</span>
          </span>
        </div>
      </Well>
    </Panel>
  );
}

function Attention() {
  return (
    <Panel title="Pontos de atenção">
      <Well>
        {POINTS.map((point, index) => (
          <div key={point.label}>
            {index > 0 ? <WellDivider /> : null}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, padding: '12px 14px' }}>
              <span style={{ width: 88, flexShrink: 0, ...fontText(14, FONT_MEDIUM, 20), color: point.ink }}>{point.label}</span>
              <span style={{ flex: 1, ...fontText(15, 400, 21), color: T.foreground }}>{point.value}</span>
            </div>
          </div>
        ))}
      </Well>
    </Panel>
  );
}

function Anamnese() {
  return (
    <Panel title="Anamnese" action="Ver tudo">
      <AnamneseWell />
    </Panel>
  );
}

function CameraAndSound() {
  const wellRadius = R.card - 8;
  return (
    <Panel title="Câmera e som">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: '4 / 3', overflow: 'hidden', borderRadius: wellRadius, background: '#17151E' }}>
          <Img src={staticFile('prontuario/julia.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', transform: 'scaleX(-1)' }} />
          <span style={{ position: 'absolute', right: 12, bottom: 12, height: 32, padding: '0 12px', borderRadius: 999, background: T.muted, display: 'flex', alignItems: 'center', ...fontText(13, FONT_MEDIUM, 18), color: T.foreground, }}>
            Trocar câmera
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 12, borderRadius: wellRadius, background: T.card }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#17151E" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <path d="M12 19v3" />
              </svg>
              <span style={{ ...fontText(15, FONT_MEDIUM, 24), color: '#17151E' }}>Microfone e som</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 24 }}>
              {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((threshold) => (
                <span key={threshold} style={{ width: 6, height: 6 + threshold * 18, borderRadius: 999, background: '#E6E4EC' }} />
              ))}
            </div>
          </div>
          <span style={{ ...fontText(14, 400, 20), color: '#726F80' }}>Grave alguns segundos e ouça para conferir microfone e alto-falante.</span>
          <span style={{ alignSelf: 'flex-start', height: 44, padding: '0 16px', borderRadius: 999, boxSizing: 'border-box', border: `${String(HAIR * 2)}px solid ${T.border}`, background: T.card, display: 'flex', alignItems: 'center', ...fontText(15, FONT_MEDIUM, 20), color: T.foreground }}>
            Testar som
          </span>
        </div>
      </div>
    </Panel>
  );
}

export function PreSala({ s }: { s: PreSalaState }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: T.card, color: T.foreground, fontFamily: F.text, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: SCREEN.top, height: 52, display: 'flex', alignItems: 'center', padding: '0 16px', boxSizing: 'border-box', zIndex: 10, background: T.card, opacity: 1 - clamp(s.contentOut) }}>
        <div style={{ width: 90, display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BackChevron />
          </div>
        </div>
        <span style={{ flex: 1, textAlign: 'center', ...fontText(16, 700, 22), color: T.foreground }}>Antes de entrar</span>
        <div style={{ width: 90 }} />
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, top: SCREEN.top + 52, bottom: 0, overflow: 'hidden', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 12, opacity: 1 - clamp(s.contentOut) }}>
        <Identity />
        <Attention />
        <Anamnese />
        <CameraAndSound />
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: `12px 16px ${String(SCREEN.bottom)}px`, boxSizing: 'border-box', background: T.card, borderTop: `${String(HAIR)}px solid ${T.border}`, zIndex: 20, opacity: 1 - clamp(s.contentOut) }}>
        <div data-press="entrar" style={{ height: 48, padding: '0 20px', borderRadius: 999, background: T.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, ...fontText(15, FONT_MEDIUM, 20), color: '#fff' }}>
          {s.starting ? <Spinner size={16} color="#fff" t={s.t} /> : <HugeIcon icon={Video01Icon} size={16} color="#fff" />}
          Entrar na chamada
        </div>
      </div>

      <StatusBar color={T.foreground} time="14:30" />
    </div>
  );
}
