import type { ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { AiOrb } from '../../../prontuario/ports/AiOrb';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { INK, VIOLET } from './PatientChat';
import { Lucide } from './PatientIcons';
import { AfterIcon, type AfterIconName } from './PatientAfterIcons';
import { txt } from './PatientAfter';

const WHITE = '#FFFFFF';
const LABELS: readonly { max: number; label: string }[] = [
  { max: 2, label: 'Muito mal' },
  { max: 4, label: 'Mal' },
  { max: 6, label: 'Mais ou menos' },
  { max: 8, label: 'Bem' },
  { max: 10, label: 'Muito bem' },
];

export const wellbeingLabel = (score: number | null) => (score === null ? 'Escolha de 0 a 10' : (LABELS.find((b) => score <= b.max)?.label ?? 'Muito bem'));

export const COVER_H = 361;

export type CompanyHomeState = {
  t: number;
  name: string;
  first: string;
  company: string;
  score: number | null;
  comment: string;
  caret: boolean;
  saved: number;
  scrollY: number;
  pressed: string | null;
};

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

function Cover({ s }: { s: CompanyHomeState }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: COVER_H + 64, overflow: 'hidden', background: VIOLET[800] }}>
      <Img src={staticFile('jornada/desk-home-cover.webp')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(158deg, rgba(34,8,74,0.9) 0%, rgba(69,19,145,0.5) 55%, rgba(150,129,235,0.25) 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(120% 70% at 42% -30%, rgba(126,59,237,0.55) 0%, rgba(157,107,242,0.18) 45%, rgba(157,107,242,0) 75%)', opacity: 1 - Math.min(1, s.scrollY / 220) }} />
    </div>
  );
}

function CoverContent({ s }: { s: CompanyHomeState }) {
  return (
    <div style={{ paddingTop: SCREEN.top + 12, paddingBottom: 68, display: 'flex', flexDirection: 'column', gap: 24, opacity: 1 - Math.min(1, Math.max(0, s.scrollY) / (COVER_H * 0.55)) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px' }}>
        <div style={{ width: 40, height: 40, borderRadius: 20, background: VIOLET[100], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: F.text, fontWeight: 700, fontSize: 16, color: T.primaryStrong }}>{initials(s.name)}</span>
        </div>
        <p style={{ ...txt(18, 22, 700, WHITE), flex: 1 }}>Olá, {s.first}</p>
        <Lucide name="bell" size={24} color={WHITE} strokeWidth={2} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <p style={{ fontFamily: F.brand, fontWeight: 700, fontSize: 30, lineHeight: '36px', letterSpacing: -0.6, color: WHITE, margin: 0 }}>Com quem você quer falar hoje?</p>
          <p style={txt(15, 20, 400, 'rgba(255,255,255,0.78)')}>Escolha a especialidade e veja os horários</p>
        </div>
        <div style={{ padding: '0 16px' }}>
          <div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 10, padding: '0 6px 0 16px', borderRadius: 12, background: WHITE }}>
            <AfterIcon name="search" size={20} color={T.mutedForeground} />
            <p style={{ ...txt(15, 20, 400, T.mutedForeground), flex: 1 }}>Especialidade ou sintoma</p>
            <div style={{ width: 40, height: 40, borderRadius: 999, background: T.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AfterIcon name="arrowRight" size={18} color={WHITE} strokeWidth={2.2} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, children, id, fade = 1 }: { title?: string; children: ReactNode; id?: string; fade?: number }) {
  return (
    <div data-clima={id} style={{ margin: '0 16px', padding: 8, borderRadius: 20, background: T.tile }}>
      {title ? (
        <div style={{ minHeight: 36, display: 'flex', alignItems: 'center', padding: '0 12px 4px', opacity: fade }}>
          <p style={txt(14, 20, 500, T.foregroundBody)}>{title}</p>
        </div>
      ) : null}
      {children}
    </div>
  );
}

function Checkin({ s }: { s: CompanyHomeState }) {
  const c01 = (v: number) => Math.min(1, Math.max(0, v));
  const form = 1 - c01(s.saved / 0.4);
  const shrink = c01((s.saved - 0.3) / 0.5);
  const maxH = 460 - (460 - 96) * (shrink * shrink * (3 - 2 * shrink));
  const done = c01((s.saved - 0.6) / 0.4);
  const ready = s.score !== null;
  return (
    <div style={{ maxHeight: s.saved > 0 ? maxH : undefined, overflow: s.saved > 0 ? 'hidden' : 'visible' }}>
      {s.saved >= 0.5 ? (
        <Panel id="card">
          <div data-clima="saved" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, background: WHITE, opacity: done, transform: `translateY(${((1 - done) * 6).toFixed(2)}px)` }}>
            <p style={{ ...txt(14, 20, 400, INK[800]), flex: 1 }}>
              Hoje você marcou <b style={{ fontWeight: 700, color: INK[900] }}>{String(s.score)}</b> de 10 · {wellbeingLabel(s.score)}
            </p>
            <div style={{ height: 44, padding: '0 16px', borderRadius: 12, display: 'flex', alignItems: 'center' }}>
              <span style={txt(14, 20, 500, VIOLET[700])}>Alterar</span>
            </div>
          </div>
        </Panel>
      ) : (
        <Panel id="card" title="Como você está hoje?" fade={form}>
          <div style={{ display: 'flex', padding: 16, borderRadius: 12, background: WHITE, opacity: form }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p data-clima="privacy" style={txt(13, 18, 400, T.mutedForeground)}>
                De 0 (muito mal) a 10 (muito bem). {s.company} vê a sua nota de cada dia com o seu nome; o comentário aparece sem o seu nome.
              </p>
              <div data-clima="scores" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {Array.from({ length: 11 }, (_, n) => {
                  const on = s.score === n;
                  return (
                    <div key={n} data-press={`score-${String(n)}`} style={{ width: 38, height: 38, borderRadius: 19, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${on ? VIOLET[600] : VIOLET[100]}`, background: on ? VIOLET[600] : WHITE, transform: s.pressed === `score-${String(n)}` ? 'scale(0.94)' : 'none' }}>
                      <span style={txt(14, 20, 500, on ? WHITE : T.foreground)}>{String(n)}</span>
                    </div>
                  );
                })}
              </div>
              <p style={txt(13, 18, 500, INK[800])}>{wellbeingLabel(s.score)}</p>
              <div>
                <p style={{ ...txt(13, 18, 500, INK[800]), marginBottom: 8 }}>Quer comentar? (opcional)</p>
                <div data-press="comment" style={{ minHeight: 72, boxSizing: 'border-box', padding: 16, borderRadius: 12, background: T.tile }}>
                  <p style={txt(15, 20, 400, T.foreground)}>
                    {s.comment}
                    {s.caret ? <span style={{ display: 'inline-block', width: 2, height: 18, marginLeft: 1, verticalAlign: -3, background: T.primary }} /> : null}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <div data-press="enviar" style={{ height: 52, padding: '0 24px', borderRadius: 16, display: 'flex', alignItems: 'center', background: ready ? T.primary : INK[100], transform: s.pressed === 'enviar' ? 'scale(0.97)' : 'none' }}>
                  <span style={txt(16, 22, 500, ready ? WHITE : INK[400])}>Enviar</span>
                </div>
              </div>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}

const ACTIONS: readonly { key: string; label: string; icon: AfterIconName | null }[] = [
  { key: 'agendar', label: 'Agendar', icon: 'calendarPlus' },
  { key: 'plantao', label: 'Plantão', icon: 'siren' },
  { key: 'documentos', label: 'Documentos', icon: 'folderOpen' },
  { key: 'ia', label: 'Super IA', icon: null },
];

function QuickActions({ t }: { t: number }) {
  return (
    <Panel>
      <div style={{ display: 'flex', gap: 8 }}>
        {ACTIONS.map((a) => (
          <div key={a.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '12px 2px 10px', borderRadius: 12, background: WHITE }}>
            {a.icon ? (
              <div style={{ width: 40, height: 40, borderRadius: 12.8, background: T.tile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AfterIcon name={a.icon} size={21} color={T.foregroundBody} strokeWidth={1.9} />
              </div>
            ) : (
              <AiOrb size={40} state="idle" t={t} />
            )}
            <p style={{ ...txt(13, 18, 500, T.foregroundBody), whiteSpace: 'nowrap' }}>{a.label}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function Assistant({ t }: { t: number }) {
  return (
    <Panel title="Super Inteligência">
      <div style={{ borderRadius: 12, background: WHITE, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 64, padding: '12px 14px' }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: T.primarySoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AiOrb size={24} state="idle" t={t} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={txt(15, 20, 500, T.foreground)}>Tire dúvidas sobre sua saúde</p>
            <p style={txt(13, 18, 400, T.mutedForeground)}>Consultas, exames e remédios, a qualquer hora.</p>
          </div>
          <Lucide name="chevronRight" size={16} color={T.mutedForeground} />
        </div>
        <div style={{ display: 'flex', gap: 8, padding: '0 12px 12px', overflow: 'hidden' }}>
          {['Entenda sua consulta', 'Agende por mensagem', 'Explique um exame'].map((chip) => (
            <span key={chip} style={{ ...txt(14, 20, 400, T.foregroundBody), whiteSpace: 'nowrap', padding: '8px 14px', borderRadius: 999, background: T.muted }}>
              {chip}
            </span>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function Benefits() {
  const cards = [
    { key: 'credit', tag: 'Crédito', bg: '#F0F6FE', fg: '#2150AA', value: 'R$ 300,00', caption: 'de R$ 300,00 no mês', title: 'Crédito da empresa', icon: 'building' as AfterIconName },
    { key: 'discount', tag: 'Desconto', bg: VIOLET[50], fg: VIOLET[700], value: '25%', caption: 'de desconto em especialidades', title: 'Especialistas', icon: 'tag' as AfterIconName },
  ];
  return (
    <div style={{ margin: '0 16px', padding: 8, borderRadius: 20, background: T.tile }}>
      <div style={{ minHeight: 36, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0 12px 4px' }}>
        <p style={txt(14, 20, 500, T.foregroundBody)}>Viva+ Empresarial</p>
        <p style={txt(13, 18, 500, T.mutedForeground)}>Ver plano</p>
      </div>
      <div style={{ display: 'flex', gap: 12, overflow: 'hidden' }}>
        {cards.map((card) => (
          <div key={card.key} style={{ width: 232, flexShrink: 0, boxSizing: 'border-box', padding: 16, display: 'flex', flexDirection: 'column', gap: 14, borderRadius: 12, background: WHITE }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: T.tile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AfterIcon name={card.icon} size={20} color={card.fg} />
              </div>
              <span style={{ ...txt(12, 16, 500, card.fg), padding: '4px 10px', borderRadius: 999, background: card.bg }}>{card.tag}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <p style={{ fontFamily: F.brand, fontWeight: 700, fontSize: 26, lineHeight: '32px', letterSpacing: -0.5, color: T.foreground, margin: 0 }}>{card.value}</p>
              <p style={txt(13, 18, 400, T.mutedForeground)}>{card.caption}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 12, borderTop: `0.5px solid ${T.border}` }}>
              <p style={{ ...txt(14, 20, 500, T.foreground), flex: 1 }}>{card.title}</p>
              <Lucide name="chevronRight" size={16} color={T.foregroundSubtle} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CompanyHome({ s }: { s: CompanyHomeState }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${(-s.scrollY).toFixed(2)}px)` }}>
        <Cover s={s} />
        <div style={{ position: 'relative' }}>
          <CoverContent s={s} />
          <div style={{ marginTop: -28, paddingTop: 22, paddingBottom: 140, display: 'flex', flexDirection: 'column', gap: 12, background: WHITE, borderRadius: '28px 28px 0 0' }}>
            <Checkin s={s} />
            <QuickActions t={s.t} />
            <Assistant t={s.t} />
            <Benefits />
          </div>
        </div>
      </div>
    </div>
  );
}
