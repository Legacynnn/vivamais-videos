import type { CSSProperties, ReactNode } from 'react';
import * as site from '../../gen/site.cjs';
import { PatientPhoto } from '../kit/photo';
import { clamp01 } from '../kit/motion';
import { CREATE_PATIENT, MARIA_FILES, PATIENT } from '../kit/story';
import { APP } from './DeskChrome';

const icons = site.icons as Record<string, (props: Record<string, unknown>) => ReactNode>;
const { CheckCircleIcon, FileTextIcon } = icons;

const MUTED = '#726f80';
const row: CSSProperties = { display: 'flex', alignItems: 'center' };

export type ActionsState = { chips: number; attachHot: boolean; reading: number; a1: number; a1Done: number; a1Down: boolean };

export const ACTIONS_IDLE: ActionsState = { chips: 0, attachHot: false, reading: 0, a1: 0, a1Done: 0, a1Down: false };

export const ATTACH_BOX = { left: 320, top: 636, size: 36 };

function Chips({ count }: { count: number }) {
  return (
    <div style={{ position: 'absolute', left: 304, bottom: 168, right: 40, ...row, gap: 8, zIndex: 6 }}>
      {MARIA_FILES.slice(0, count).map((name) => (
        <span key={name} data-part="file-chip" style={{ ...row, gap: 6, height: 28, padding: '0 10px', borderRadius: 999, background: '#ffffff', boxShadow: 'inset 0 0 0 1px #e6e4ec', fontSize: 12, lineHeight: '16px', fontWeight: 500, color: APP.ink, whiteSpace: 'nowrap' }}>
          <FileTextIcon size={14} style={{ color: APP.primary }} />
          {name}
        </span>
      ))}
    </div>
  );
}

function Reading({ t }: { t: number }) {
  return (
    <div style={{ maxWidth: '88%' }}>
      <div style={{ display: 'inline-block', borderRadius: 12, padding: '12px 16px', background: '#ffffff', fontSize: 14, lineHeight: '20px', fontWeight: 500, color: MUTED, opacity: 0.55 + 0.45 * Math.cos(t * 0.21) }}>{CREATE_PATIENT.reading}</div>
    </div>
  );
}

function Approval({ down }: { down: boolean }) {
  return (
    <aside data-part="ap1-card" style={{ margin: '12px 0', padding: 16, borderRadius: 12, border: '1px solid #e6e4ec', background: 'rgb(240 239 245 / 0.4)' }}>
      <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>{CREATE_PATIENT.card.title}</p>
      <div style={{ ...row, gap: 12, marginTop: 10 }}>
        <PatientPhoto name={PATIENT.name} size={48} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>{PATIENT.name}</span>
          <span style={{ fontSize: 13, lineHeight: '18px', color: APP.body }}>{CREATE_PATIENT.card.meta}</span>
          <span style={{ fontSize: 13, lineHeight: '18px', color: MUTED }}>{`${PATIENT.email} · ${PATIENT.phone}`}</span>
        </div>
      </div>
      <p style={{ margin: '10px 0 0', ...row, gap: 6, fontSize: 13, lineHeight: '18px', color: APP.body }}>
        <FileTextIcon size={14} style={{ color: APP.primary }} />
        {CREATE_PATIENT.card.docs}
      </p>
      <div style={{ ...row, justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
        <span data-press="ap1-deny" style={{ ...row, height: 36, padding: '0 14px', borderRadius: 12, background: '#ffffff', boxShadow: 'inset 0 0 0 1px #e6e4ec', fontSize: 14, fontWeight: 500, color: APP.ink }}>
          Recusar
        </span>
        <span data-press="ap1-approve" style={{ ...row, height: 36, padding: '0 14px', borderRadius: 12, background: APP.primary, fontSize: 14, fontWeight: 500, color: '#ffffff', transform: down ? 'scale(0.97)' : 'none' }}>
          {CREATE_PATIENT.card.approve}
        </span>
      </div>
    </aside>
  );
}

function PatientDone() {
  return (
    <div data-part="patient-done" style={{ ...row, gap: 12, margin: '12px 0', padding: 12, borderRadius: 12, background: '#f6f5f9' }}>
      <PatientPhoto name={PATIENT.name} size={48} />
      <div style={{ minWidth: 0, flexGrow: 1 }}>
        <p style={{ margin: 0, ...row, gap: 6, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: APP.ink }}>
          <CheckCircleIcon size={16} style={{ color: APP.primary }} />
          {CREATE_PATIENT.done}
        </p>
        <p style={{ margin: 0, fontSize: 12, lineHeight: '16px', color: MUTED, whiteSpace: 'nowrap' }}>{`${PATIENT.email} · ${CREATE_PATIENT.card.meta} · ${PATIENT.phone}`}</p>
        <p style={{ margin: 0, fontSize: 12, lineHeight: '16px', color: MUTED }}>{CREATE_PATIENT.card.docs}</p>
      </div>
    </div>
  );
}

export function SuperIaActions({ state, frame }: { state: ActionsState; frame: number }) {
  const wrap = (progress: number, children: ReactNode, key: string) => (
    <div key={key} style={{ opacity: clamp01(progress), transform: `translateY(${String((1 - clamp01(progress)) * 10)}px)`, maxWidth: '88%' }}>
      {children}
    </div>
  );
  return (
    <>
      {state.chips > 0 ? <Chips count={state.chips} /> : null}
      <span data-press="attach" style={{ position: 'absolute', left: ATTACH_BOX.left, top: ATTACH_BOX.top, width: ATTACH_BOX.size, height: ATTACH_BOX.size, borderRadius: 999, background: state.attachHot ? 'rgb(23 21 30 / 0.06)' : 'transparent', zIndex: 6 }} />
      {state.reading > 0 ? <Reading t={frame} /> : null}
      {state.a1 > 0 ? wrap(state.a1, state.a1Done > 0 ? <PatientDone /> : <Approval down={state.a1Down} />, 'a1') : null}
    </>
  );
}
