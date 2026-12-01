import type { CSSProperties, ReactNode } from 'react';
import { C, FONT } from '../kit/brand';
import { DOCTOR } from '../kit/story';
import { StatusIcons } from './PhoneShell';

export type AnamneseStage = 'sintomas' | 'dor' | 'share';

const SYMPTOMS = ['Dor de cabeça', 'Febre', 'Náusea', 'Tosse', 'Dor de garganta', 'Cansaço', 'Tontura', 'Dor no corpo', 'Falta de ar', 'Dor de barriga', 'Alergia', 'Outro'];
const QUALITIES = ['Latejante / pulsante', 'Aperto / pressão', 'Pontada / fisgada', 'Queimação / ardor', 'Cólica / torção', 'Sensação de choque'];
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const MUTED = '#726f80';

const painBand = (level: number) => (level <= 3 ? 'Leve' : level <= 6 ? 'Moderada' : level <= 8 ? 'Forte' : 'Muito forte');

export type AnamneseView = {
  stage: AnamneseStage;
  symptom: boolean;
  quality: boolean;
  words: boolean;
  text: string;
  caret: boolean;
  pain: number | null;
  press: number;
};

export const ANAMNESE_IDLE: AnamneseView = { stage: 'sintomas', symptom: false, quality: false, words: false, text: '', caret: false, pain: null, press: 0 };

function Chip({ label, on, id, icon }: { label: string; on?: boolean; id?: string; icon?: ReactNode }) {
  return (
    <span
      data-press={id}
      style={{ height: 36, padding: '0 14px', borderRadius: 18, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 500, background: on ? C.violet100 : '#f1f0f4', color: on ? C.violet800 : '#4d4a58' }}
    >
      {icon}
      {label}
    </span>
  );
}

function Pencil() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20l4-1 11-11-3-3L5 16z" />
    </svg>
  );
}

function Card({ title, hint, help, required = true, children }: { title: string; hint?: ReactNode; help?: string; required?: boolean; children: ReactNode }) {
  return (
    <div style={{ borderRadius: 16, background: 'white', padding: '14px 16px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 16.5, lineHeight: '22px', fontWeight: 600 }}>{title}</span>
        {required ? <span style={{ color: C.red, fontSize: 15 }}>*</span> : null}
        <span style={{ flex: 1 }} />
        {hint ? <span style={{ fontSize: 13.5, color: MUTED }}>{hint}</span> : null}
      </div>
      {help ? <div style={{ marginTop: 4, fontSize: 14, color: MUTED }}>{help}</div> : null}
      <div style={{ marginTop: 12 }}>{children}</div>
    </div>
  );
}

function Pill({ label, state }: { label: string; state: 'done' | 'current' | 'next' }) {
  const look: CSSProperties =
    state === 'current' ? { background: C.violet500, color: 'white' } : state === 'done' ? { background: C.violet100, color: C.violet700 } : { background: '#f1f0f4', color: MUTED };
  return (
    <span style={{ height: 28, minWidth: 28, padding: '0 12px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 13.5, fontWeight: 500, ...look }}>
      {state === 'done' ? (
        <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12l5 5 9-10" />
        </svg>
      ) : null}
      {label}
    </span>
  );
}

function Bar({ w }: { w: number }) {
  return <span style={{ display: 'block', height: 10, width: w, borderRadius: 5, background: '#dedce4' }} />;
}

export function PhoneAnamnese({ view }: { view: AnamneseView }) {
  const { stage } = view;
  const share = stage === 'share';
  const pills =
    stage === 'sintomas'
      ? [{ label: 'Sintomas', state: 'current' as const }, { label: '2', state: 'next' as const }, { label: '3', state: 'next' as const }, { label: '4', state: 'next' as const }]
      : stage === 'dor'
        ? [{ label: '1', state: 'done' as const }, { label: 'Dor', state: 'current' as const }, { label: '3', state: 'next' as const }, { label: '4', state: 'next' as const }]
        : [{ label: '1', state: 'done' as const }, { label: '2', state: 'done' as const }, { label: '3', state: 'done' as const }, { label: 'Compartilhar seu histórico', state: 'current' as const }];
  const section = stage === 'sintomas' ? 'Sintomas' : stage === 'dor' ? 'Dor · cabeça' : 'Compartilhar seu histórico';
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'white', fontFamily: FONT.body, color: C.ink900 }}>
      <StatusIcons color={C.ink900} />
      <div style={{ position: 'absolute', left: 20, right: 16, top: 58, height: 44, display: 'flex', alignItems: 'center' }}>
        <span style={{ flex: 1, fontSize: 17, fontWeight: 600 }}>Anamnese</span>
        <span style={{ width: 40, height: 40, borderRadius: 20, background: '#f1f0f4', display: 'grid', placeItems: 'center' }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={C.ink900} strokeWidth={2.4} strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </span>
      </div>
      <div style={{ position: 'absolute', left: 20, right: 16, top: 112, fontSize: 14, lineHeight: '20px', color: MUTED }}>Leva poucos minutos. O médico lê antes da consulta.</div>
      <div style={{ position: 'absolute', left: 16, right: 16, top: 146, display: 'flex', gap: 6 }}>
        {pills.map((pill) => (
          <Pill key={pill.label} {...pill} />
        ))}
      </div>
      <div data-ledger="phone.form" style={{ position: 'absolute', left: 8, right: 8, top: 188, borderRadius: 22, background: '#f4f3f7', padding: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ padding: '6px 12px 0', fontSize: 14, color: MUTED }}>{section}</div>
        {stage === 'sintomas' ? (
          <Card title="O que você está sentindo?" hint="Quantos quiser" help="Escolha tudo o que se aplica.">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {SYMPTOMS.map((label) => (
                <Chip key={label} label={label} on={label === 'Dor de cabeça' && view.symptom} id={label === 'Dor de cabeça' ? 'chip-cabeca' : undefined} />
              ))}
            </div>
          </Card>
        ) : null}
        {stage === 'dor' ? (
          <>
            <Card title="Como é a sua dor?" hint="Até 3">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {QUALITIES.map((label) => (
                  <Chip key={label} label={label} on={label === 'Aperto / pressão' && view.quality} id={label === 'Aperto / pressão' ? 'chip-aperto' : undefined} />
                ))}
                <Chip label="Com minhas palavras" on={view.words} id="chip-palavras" icon={<Pencil />} />
              </div>
              {view.words ? (
                <div data-answer style={{ marginTop: 10, minHeight: 78, boxSizing: 'border-box', padding: '10px 12px', borderRadius: 12, background: '#f1f0f4', border: `1.5px solid ${C.violet500}`, fontSize: 14.5, lineHeight: '21px' }}>
                  {view.text || <span style={{ color: '#8a8696' }}>Como você descreveria?</span>}
                  {view.caret ? <span style={{ display: 'inline-block', width: 2, height: 17, marginLeft: 1, verticalAlign: -3, background: C.violet500 }} /> : null}
                </div>
              ) : null}
            </Card>
            <Card title="Quanto dói?" hint={view.pain === null ? undefined : <span style={{ color: C.violet700, fontWeight: 500 }}>{`${String(view.pain)} · ${painBand(view.pain)}`}</span>}>
              <div style={{ display: 'flex', gap: 3 }}>
                {LEVELS.map((level) => (
                  <span
                    key={level}
                    data-press={level === 6 ? 'dor-6' : undefined}
                    style={{ flex: 1, height: 30, borderRadius: 15, display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: view.pain === level ? 600 : 500, background: view.pain === level ? C.violet100 : '#f1f0f4', color: view.pain === level ? C.violet800 : '#4d4a58' }}
                  >
                    {level}
                  </span>
                ))}
              </div>
              <div style={{ marginTop: 10, fontSize: 13, color: MUTED }}>1 é quase nada. 10 é a pior dor da sua vida.</div>
            </Card>
          </>
        ) : null}
        {share ? (
          <Card title={`O que ${DOCTOR.name} pode ver?`} required={false} help="Toque para ver os detalhes. Desligue tudo para não compartilhar agora.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[150, 120, 170].map((w) => (
                <div key={w} style={{ height: 52, borderRadius: 12, background: '#f4f3f7', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px' }}>
                  <Bar w={w} />
                  <span style={{ width: 38, height: 22, borderRadius: 11, background: C.violet500, position: 'relative' }}>
                    <span style={{ position: 'absolute', right: 3, top: 3, width: 16, height: 16, borderRadius: 8, background: 'white' }} />
                  </span>
                </div>
              ))}
            </div>
          </Card>
        ) : null}
      </div>
      <div style={{ position: 'absolute', left: 16, right: 16, top: 748, display: 'flex', gap: 8 }}>
        {stage === 'sintomas' ? null : <span style={{ width: 92, height: 48, borderRadius: 24, background: '#f1f0f4', display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 500 }}>Voltar</span>}
        <span
          data-press={share ? 'enviar-anamnese' : 'continuar'} data-cta="footer"
          style={{ flex: 1, height: 48, borderRadius: 24, background: C.violet500, color: 'white', display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 500, transform: `scale(${(1 - view.press * 0.04).toFixed(3)})` }}
        >
          {share ? 'Enviar anamnese' : 'Continuar'}
        </span>
      </div>
    </div>
  );
}
