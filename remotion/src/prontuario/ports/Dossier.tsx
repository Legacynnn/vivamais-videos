import type { ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { StatusIcons } from '../../jornada/ports/PhoneShell';
import { CID, DAY, PATIENT, SUMMARY } from '../../jornada/kit/story';
import { PatientPhoto } from '../../jornada/kit/photo';
import { AiOrb } from './AiOrb';
import { F, R, SCREEN, T } from './mobile';

export type DossierState = {
  t: number;
  expand: number;
  enterX: number;
  pressed: boolean;
  fullLines?: number;
  time?: string;
};

export const DOSSIER_SAMPLE: DossierState = { t: 0, expand: 0, enterX: 1, pressed: false };

const GUTTER = 16;
const NAV_TOP = 47;
const NAV_BAR = 52;
const HAIR = 0.5;

const CONDUTA = 'Paracetamol se dor e pausas de tela a cada 50 minutos.';
const RESUME_TEXT = [SUMMARY[0].text, `${CID}.`, CONDUTA, 'Retorno em 14 dias.'].join(' ');

const STATS = [
  { key: 'time', value: PATIENT.slot, caption: 'Hoje · Online' },
  { key: 'duration', value: '18 min', caption: PATIENT.specialty },
  { key: 'price', value: 'R$ 180,00', caption: 'Pago' },
];

const TABS = ['Consulta', 'Paciente', 'Arquivos'];

const DOCS = [
  { id: 'receita', title: 'Receita Simples', icon: 'prontuario/doc-receita.webp', hue: 0 },
  { id: 'prontuario', title: 'Prontuário completo', icon: 'prontuario/doc-prontuario.webp', hue: 123 },
];

const MODULES = [
  { id: 'evolucao', title: 'Evolução clínica', lines: ['Cefaleia em pressão na testa há 3 dias, pior no fim da tarde depois de horas de tela.', 'Sem febre.'], date: '13 de ago de 2026' },
  { id: 'orientacoes', title: 'Orientações', lines: ['Pausas de tela a cada 50 minutos.', 'Aumentar a ingestão de água.', 'Retorno em 14 dias.'], date: '13 de ago de 2026' },
  { id: 'receita', title: 'Receita', lines: ['Paracetamol 750 mg'], date: null },
];

const RELEASE_MODULES = MODULES.slice(0, 2);

const rgba = (hex: string, alpha: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${String((n >> 16) & 255)}, ${String((n >> 8) & 255)}, ${String(n & 255)}, ${String(alpha)})`;
};

function Aura() {
  const fill = { position: 'absolute', inset: 0 } as const;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: 400, pointerEvents: 'none' }}>
      <div style={{ ...fill, background: `linear-gradient(180deg, ${T.violet200} 0%, ${T.violet50} 45%, #FFFFFF 100%)` }} />
      <div style={{ ...fill, background: `radial-gradient(ellipse 85% 48% at 8% 4%, ${rgba(T.violet500, 0.5)}, ${rgba(T.violet500, 0)})` }} />
      <div style={{ ...fill, background: `radial-gradient(ellipse 70% 40% at 96% 0%, ${rgba(T.iris, 0.55)}, ${rgba(T.iris, 0)})` }} />
      <div style={{ ...fill, background: `radial-gradient(ellipse 45% 22% at 86% 34%, ${rgba('#C0DAFB', 0.7)}, ${rgba('#C0DAFB', 0)})` }} />
      <div style={{ ...fill, background: 'linear-gradient(180deg, rgba(255,255,255,0) 60%, #FFFFFF 100%)' }} />
    </div>
  );
}

function Nav() {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: NAV_TOP, height: NAV_BAR, display: 'flex', alignItems: 'center', padding: '0 16px', zIndex: 10 }}>
      <div style={{ width: 44, height: 44, display: 'grid', placeItems: 'center' }}>
        <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={T.foreground} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: -2 }}>
          <path d="m15 18-6-6 6-6" />
        </svg>
      </div>
      <div style={{ flex: 1, textAlign: 'center', fontFamily: F.text, fontWeight: 700, fontSize: 16, color: T.foreground }}>Consulta finalizada</div>
      <div style={{ width: 44 }} />
    </div>
  );
}

function Header() {
  return (
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ borderRadius: 25, padding: 2.5, background: 'rgba(255,255,255,0.7)', display: 'flex' }}>
          <PatientPhoto name={PATIENT.name} size={44} />
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontFamily: F.brand, fontWeight: 500, fontSize: 21, lineHeight: '25px', letterSpacing: -0.4, color: T.foreground }}>{PATIENT.name}</div>
          <div style={{ fontFamily: F.text, fontSize: 14, lineHeight: '20px', color: T.foregroundBody }}>{`${PATIENT.sex} · ${String(PATIENT.age)} anos`}</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {STATS.map((stat, index) => (
          <div key={stat.key} style={{ flex: 1, display: 'flex', alignItems: 'center', minWidth: 0 }}>
            {index > 0 ? <div style={{ width: HAIR, height: 26, marginRight: 14, background: 'rgba(23,21,30,0.15)', flexShrink: 0 }} /> : null}
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <div style={{ fontFamily: F.brand, fontWeight: 500, fontSize: 20, lineHeight: '24px', letterSpacing: -0.6, fontVariantNumeric: 'tabular-nums', color: T.foreground, whiteSpace: 'nowrap' }}>{stat.value}</div>
              <div style={{ fontFamily: F.text, fontSize: 12, lineHeight: '16px', color: T.mutedForeground, whiteSpace: 'nowrap' }}>{stat.caption}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResumeCard({ s }: { s: DossierState }) {
  const lines = s.fullLines ?? 4;
  const full = lines * 20;
  const clamped = s.expand <= 0;
  const open = s.expand >= 1;
  const textHeight = 40 + (full - 40) * s.expand;
  return (
    <div
      data-press="resumo"
      data-lift="l9-resumo"
      style={{
        position: 'relative',
        margin: `12px ${String(GUTTER)}px 0`,
        padding: '10px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        boxSizing: 'border-box',
        borderRadius: R.card,
        background: 'rgba(255,255,255,0.78)',
        border: `${String(HAIR)}px solid rgba(255,255,255,0.9)`,
        opacity: s.pressed ? 0.8 : 1,
      }}
    >
      <div data-pane="resumo-live" style={{ position: 'absolute', left: -HAIR, right: -HAIR, top: -HAIR, bottom: -HAIR, borderRadius: R.card, pointerEvents: 'none' }} />
      <div data-pane="resumo-card" data-ghost="l9-resumo" style={{ position: 'absolute', left: -HAIR, right: -HAIR, top: -HAIR, height: `calc(100% + ${String(2 * HAIR + (full - 40) * (1 - s.expand))}px)`, borderRadius: R.card, pointerEvents: 'none' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <AiOrb size={18} state="idle" t={s.t} />
        <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 13, color: T.violet600 }}>Resumo</span>
        <span style={{ marginLeft: 'auto', fontFamily: F.text, fontSize: 12, color: T.mutedForeground }}>Rascunho da IA</span>
      </div>
      <div
        style={{
          fontFamily: F.text,
          fontSize: 14,
          lineHeight: '20px',
          color: T.foreground,
          ...(clamped
            ? { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }
            : { height: open ? 'auto' : textHeight, overflow: 'hidden' }),
        }}
      >
        {RESUME_TEXT}
      </div>
    </div>
  );
}

function Tabs() {
  return (
    <div style={{ display: 'flex', gap: 24, padding: '0 20px', height: 44, borderBottom: `${String(HAIR)}px solid ${T.border}`, boxSizing: 'border-box' }}>
      {TABS.map((label, index) => (
        <div key={label} data-press={`tab-${label.toLowerCase()}`} style={{ position: 'relative', display: 'flex', alignItems: 'center', height: 44, fontFamily: F.text, fontWeight: 500, fontSize: 15, color: index === 0 ? T.foreground : T.mutedForeground }}>
          {label}
          {index === 0 ? <span style={{ position: 'absolute', left: 0, right: 0, bottom: -HAIR, height: 3, borderRadius: 2, background: T.primary }} /> : null}
        </div>
      ))}
    </div>
  );
}

function DocTile({ title, icon, hue }: { title: string; icon: string; hue: number }) {
  return (
    <div style={{ position: 'relative', width: 124, flexShrink: 0, borderRadius: R.card - 8, background: '#FFFFFF', boxSizing: 'border-box', padding: '12px 12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Img src={staticFile(icon)} style={{ width: 40, height: 40, objectFit: 'contain', filter: hue ? `hue-rotate(${String(hue)}deg)` : undefined }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ fontFamily: F.text, fontWeight: 500, fontSize: 14, lineHeight: '18px', color: T.foreground }}>{title}</div>
        <div style={{ fontFamily: F.text, fontSize: 12, lineHeight: '16px', color: T.mutedForeground }}>{DAY.long}</div>
      </div>
      <div style={{ position: 'absolute', top: 4, right: 4, width: 36, height: 36, display: 'grid', placeItems: 'center' }}>
        <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={T.mutedForeground} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v13" />
          <path d="m16 6-4-4-4 4" />
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
        </svg>
      </div>
    </div>
  );
}

function DocumentsPanel() {
  return (
    <div data-pane="documentos" style={{ margin: `0 ${String(GUTTER)}px`, padding: 8, borderRadius: R.card, background: T.tile, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, padding: '0 8px 4px', boxSizing: 'border-box' }}>
        <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 16, color: T.foreground }}>Documentos</span>
        <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 13, color: T.mutedForeground, fontVariantNumeric: 'tabular-nums' }}>{DOCS.length}</span>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>
        {DOCS.map((doc) => (
          <DocTile key={doc.id} title={doc.title} icon={doc.icon} hue={doc.hue} />
        ))}
      </div>
    </div>
  );
}

function PanelHead({ title, count, icon, hue, action }: { title: string; count?: number; icon: string; hue?: number; action?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, padding: '0 8px 4px', boxSizing: 'border-box' }}>
      <Img src={staticFile(icon)} style={{ width: 32, height: 32, objectFit: 'contain', filter: hue ? `hue-rotate(${String(hue)}deg)` : undefined }} />
      <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 16, color: T.foreground, whiteSpace: 'nowrap' }}>{title}</span>
      {count ? <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 13, color: T.mutedForeground, fontVariantNumeric: 'tabular-nums' }}>{count}</span> : null}
      <span style={{ flex: 1 }} />
      {action ? <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 13, color: T.mutedForeground, whiteSpace: 'nowrap' }}>{action}</span> : null}
    </div>
  );
}

function Well({ children }: { children: ReactNode }) {
  return <div style={{ padding: 14, borderRadius: R.card - 8, background: '#FFFFFF', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>;
}

function PdfButton() {
  return (
    <span style={{ height: 32, padding: '0 12px', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', borderRadius: R.chip, border: `1px solid ${T.borderStrong}`, fontFamily: F.text, fontWeight: 500, fontSize: 13, lineHeight: '18px', color: T.foreground, whiteSpace: 'nowrap' }}>Ver PDF</span>
  );
}

function ModuleBlock({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 15, color: T.foreground, whiteSpace: 'nowrap' }}>{title}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: R.chip, background: rgba(T.violet500, 0.12), fontFamily: F.text, fontWeight: 500, fontSize: 12, lineHeight: '16px', color: T.foreground }}>
          <span style={{ width: 6, height: 6, borderRadius: 3, background: T.violet500 }} />
          Assinado
        </span>
      </div>
      <div style={{ fontFamily: F.text, fontSize: 15, lineHeight: '21px', color: T.foreground, whiteSpace: 'pre-line' }}>{lines.join('\n')}</div>
    </div>
  );
}

function RecordPanel() {
  return (
    <div data-pane="prontuario" style={{ margin: `0 ${String(GUTTER)}px`, padding: 8, borderRadius: R.card, background: T.tile, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <PanelHead title="Prontuário" count={MODULES.length} icon="prontuario/doc-prontuario.webp" hue={123} action="Ver completo" />
      <Well>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 6, height: 6, borderRadius: 3, background: T.success }} />
          <span style={{ flex: 1, fontFamily: F.text, fontWeight: 500, fontSize: 15, color: T.foreground }}>Prontuário finalizado</span>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={T.mutedForeground} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </div>
        <span style={{ fontFamily: F.text, fontSize: 13, color: T.mutedForeground }}>1 receita</span>
      </Well>
      <Well>
        {MODULES.map((module) => (
          <ModuleBlock key={module.id} title={module.title} lines={module.lines} />
        ))}
      </Well>
    </div>
  );
}

function ReleasePanel() {
  const row = { display: 'flex', alignItems: 'center', gap: 8 } as const;
  const title = { flex: 1, fontFamily: F.text, fontWeight: 500, fontSize: 15, color: T.foreground, whiteSpace: 'nowrap' } as const;
  return (
    <div data-pane="envio" style={{ margin: `0 ${String(GUTTER)}px`, padding: 8, borderRadius: R.card, background: T.tile, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <PanelHead title="Envio ao paciente" icon="prontuario/doc-encaminhamento.webp" />
      <Well>
        <div style={row}>
          <span style={{ fontFamily: F.text, fontSize: 15, lineHeight: '21px', color: T.foreground }}>
            O paciente já vê o prontuário e a evolução no app.
            <span style={{ color: T.foregroundBody }}>{` · Enviado em ${RELEASE_MODULES[0].date}`}</span>
          </span>
        </div>
        <div style={row}>
          <span style={title}>Prontuário completo</span>
          <PdfButton />
        </div>
        {RELEASE_MODULES.map((module) => (
          <div key={module.id} style={row}>
            <span style={title}>{module.title}</span>
            <span style={{ fontFamily: F.text, fontSize: 13, color: T.foregroundBody, whiteSpace: 'nowrap' }}>{module.date}</span>
            <PdfButton />
          </div>
        ))}
      </Well>
    </div>
  );
}

export function Dossier({ s }: { s: DossierState }) {
  const shift = (1 - s.enterX) * SCREEN.w;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        background: '#FFFFFF',
        fontFamily: F.text,
        color: T.foreground,
        transform: `translateX(${String(shift)}px)`,
        boxShadow: s.enterX < 1 ? '-10px 0 30px rgba(13,12,18,0.12)' : undefined,
      }}
    >
      <Aura />
      <StatusIcons color={T.foreground} />
      <span data-statusbar style={{ position: 'absolute', left: 36, top: 14, fontFamily: F.text, fontWeight: 600, fontSize: 16, lineHeight: '22px', color: T.foreground, zIndex: 70 }}>{s.time ?? '14:49'}</span>
      <Nav />
      <div style={{ position: 'absolute', left: 0, right: 0, top: NAV_TOP + NAV_BAR }}>
        <Header />
        <ResumeCard s={s} />
        <div style={{ marginTop: 4 }}>
          <Tabs />
        </div>
        <div style={{ paddingTop: 12 }}>
          <DocumentsPanel />
        </div>
        <div style={{ paddingTop: 12 }}>
          <RecordPanel />
        </div>
        <div style={{ paddingTop: 12 }}>
          <ReleasePanel />
        </div>
      </div>
    </div>
  );
}
