import type { ReactNode } from 'react';
import { Img } from 'remotion';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { ANAMNESE_ANSWERS, SHARE_COUNTS } from '../story-antes';
import { ART, Caret, Chip, INK, Icon, Panel, PillButton, Switch, TILE, VIOLET, WHITE, Well, StepPills, tx, type IconName } from './PatientBeforeKit';

export type AnamneseStep = 'sintomas' | 'inicio' | 'onde' | 'como' | 'saude' | 'share' | 'sent';

export type AnamneseFillState = {
  plantao: boolean;
  doctorName: string | null;
  step: AnamneseStep;
  enter: number;
  symptom: boolean;
  since: boolean;
  where: boolean;
  quality: boolean;
  words: boolean;
  text: string;
  caret: boolean;
  level: number | null;
  allergy: string;
  allergyCaret: boolean;
  noMeds: boolean;
  scope: 'consultation' | 'doctor';
  pressed: string | null;
};

export const ANAMNESE_IDLE: AnamneseFillState = {
  plantao: false,
  doctorName: null,
  step: 'sintomas',
  enter: 1,
  symptom: false,
  since: false,
  where: false,
  quality: false,
  words: false,
  text: '',
  caret: false,
  level: null,
  allergy: '',
  allergyCaret: false,
  noMeds: false,
  scope: 'consultation',
  pressed: null,
};

const SYMPTOMS = ['Dor de cabeça', 'Febre', 'Náusea', 'Tosse', 'Dor de garganta', 'Cansaço', 'Tontura', 'Dor no corpo', 'Falta de ar', 'Dor de barriga', 'Alergia', 'Outro'];
const SINCE = ['Hoje', 'Ontem', 'Há 2 ou 3 dias', 'Há mais de uma semana'];
const LOCATIONS = ['Cabeça', 'Garganta', 'Peito', 'Barriga', 'Costas', 'Articulações'];
const QUALITIES = ['Latejante / pulsante', 'Aperto / pressão', 'Pontada / fisgada', 'Queimação / ardor', 'Cólica / torção', 'Sensação de choque'];
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const PILLS = ['Sintomas', 'Dor', 'Saúde', 'Compartilhar seu histórico'];

const painLabel = (level: number) => (level <= 3 ? 'Leve' : level <= 6 ? 'Moderada' : level <= 8 ? 'Forte' : 'Muito forte');

const slug = (label: string) => label.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');

export const chipId = (label: string) => `chip-${slug(label)}`;

const pillOf = (step: AnamneseStep) => (step === 'sintomas' || step === 'inicio' ? 0 : step === 'onde' || step === 'como' ? 1 : step === 'saude' ? 2 : 3);

const panelTitle = (step: AnamneseStep) =>
  step === 'sintomas' || step === 'inicio' ? 'Sintomas' : step === 'onde' ? 'Dor' : step === 'como' ? `Dor · ${ANAMNESE_ANSWERS.where.toLowerCase()}` : step === 'saude' ? 'Saúde' : 'Compartilhar seu histórico';

function Header({ title }: { title: string }) {
  return (
    <div style={{ paddingTop: SCREEN.top, background: WHITE }}>
      <div style={{ minHeight: 56, display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px 0 20px' }}>
        <p style={{ ...tx(17, 24, 700, T.foreground), flex: 1 }}>{title}</p>
        <div style={{ width: 40, height: 40, borderRadius: 20, background: T.muted, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="x" size={18} color={T.foreground} stroke={2.2} />
        </div>
      </div>
    </div>
  );
}

function Question({ label, required = true, aside, accent, help, children, pane }: { label: string; required?: boolean; aside?: string | null; accent?: boolean; help?: string; children: ReactNode; pane?: string }) {
  return (
    <div data-pane={pane} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
          <p style={{ ...tx(16, 22, 700, T.foreground), flex: 1 }}>
            {label}
            {required ? <span style={{ color: T.destructive }}> *</span> : null}
          </p>
          {aside ? <span style={accent ? tx(14, 20, 500, VIOLET[700]) : tx(13, 18, 400, T.mutedForeground)}>{aside}</span> : null}
        </div>
        {help ? <p style={tx(14, 20, 400, T.mutedForeground)}>{help}</p> : null}
      </div>
      {children}
    </div>
  );
}

function Chips({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{children}</div>;
}

function ItemList({ items, add, none, noneOn, caret, pressed }: { items: readonly string[]; add: string; none: string; noneOn: boolean; caret: boolean; pressed: string | null }) {
  const rows = [...items, ''];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ borderRadius: 12, background: TILE, overflow: 'hidden', opacity: noneOn ? 0.5 : 1 }}>
        {rows.map((text, i) => {
          const trailing = i === rows.length - 1;
          const focused = !trailing && caret && i === items.length - 1;
          return (
            <div key={`${String(i)}-${text}`}>
              {i > 0 ? <div style={{ height: 0.5, background: T.border }} /> : null}
              <div style={{ minHeight: 48, display: 'flex', alignItems: 'center', gap: 10, padding: '0 4px 0 14px', borderRadius: 12, border: `1.5px solid ${focused ? VIOLET[500] : 'transparent'}`, background: focused ? WHITE : 'transparent', boxSizing: 'border-box' }}>
                {trailing ? <Icon name="plus" size={16} color={T.foregroundSubtle} /> : null}
                <span style={{ ...tx(16, 22, 400, trailing ? T.foregroundSubtle : T.foreground), flex: 1 }}>
                  {trailing ? add : text}
                  {focused ? <Caret on h={18} /> : null}
                </span>
                {trailing ? null : (
                  <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="x" size={16} color={INK[500]} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex' }}>
        <Chip label={none} on={noneOn} check id={chipId(none)} pressed={pressed} />
      </div>
    </div>
  );
}

function ShareRow({ icon, label, status, last }: { icon: IconName; label: string; status: string | null; last?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 60, paddingRight: 16, paddingBottom: last ? 4 : 0 }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, minHeight: 52, paddingLeft: 16 }}>
        <Icon name={icon} size={20} color={T.foregroundBody} stroke={1.75} />
        <span style={tx(15, 20, 700, T.foreground)}>{label}</span>
        {status ? <span style={tx(14, 20, 400, T.mutedForeground)}>{status}</span> : null}
        <Icon name="chevronRight" size={16} color={INK[400]} />
      </div>
      <Switch on={1} />
    </div>
  );
}

function ShareStep({ s }: { s: AnamneseFillState }) {
  const question = s.plantao ? 'O que o médico do plantão pode ver?' : s.doctorName ? `O que ${s.doctorName} pode ver?` : 'O que o médico pode ver?';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Well style={{ overflow: 'hidden' }}>
        <div data-pane="share-head" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '16px 16px 8px' }}>
          <p style={tx(16, 22, 700, T.foreground)}>{question}</p>
          <p style={tx(14, 20, 400, T.mutedForeground)}>Toque para ver os detalhes.</p>
        </div>
        <ShareRow icon="heart" label="Ficha de saúde" status={null} />
        <div style={{ height: 0.5, background: T.border, marginLeft: 16 }} />
        <ShareRow icon="fileText" label="Exames" status={String(SHARE_COUNTS.exams)} />
        <div style={{ height: 0.5, background: T.border, marginLeft: 16 }} />
        <ShareRow icon="history" label="Outras consultas" status={String(SHARE_COUNTS.consultations)} last />
      </Well>
      {s.plantao ? null : (
        <div data-pane="share-scope" style={{ display: 'flex', padding: 3, borderRadius: 999, background: INK[100] }}>
          {(['consultation', 'doctor'] as const).map((key) => {
            const on = s.scope === key;
            return (
              <div key={key} data-press={`scope-${key}`} style={{ flex: 1, height: 38, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? WHITE : 'transparent' }}>
                <span style={tx(14, 20, 500, on ? T.foreground : T.foregroundSubtle)}>{key === 'consultation' ? 'Só esta consulta' : 'Todas as consultas'}</span>
              </div>
            );
          })}
        </div>
      )}
      <p style={{ ...tx(13, 18, 400, T.mutedForeground), padding: '0 12px 6px' }}>Você muda isso quando quiser em Privacidade.</p>
    </div>
  );
}

function StepContent({ s }: { s: AnamneseFillState }) {
  const p = s.pressed;
  const well = (children: ReactNode, key: string) => (
    <Well key={key} style={{ padding: 16 }}>
      {children}
    </Well>
  );
  if (s.step === 'sintomas')
    return well(
      <Question label="O que você está sentindo?" aside="Quantos quiser" help="Escolha tudo o que se aplica." pane="q-sintomas">
        <Chips>
          {SYMPTOMS.map((label) => (
            <Chip key={label} label={label} on={label === ANAMNESE_ANSWERS.symptom && s.symptom} id={chipId(label)} pressed={p} />
          ))}
        </Chips>
      </Question>,
      'sintomas',
    );
  if (s.step === 'inicio')
    return well(
      <Question label="Desde quando?" pane="q-inicio">
        <Chips>
          {SINCE.map((label) => (
            <Chip key={label} label={label} on={label === ANAMNESE_ANSWERS.since && s.since} id={chipId(label)} pressed={p} />
          ))}
        </Chips>
      </Question>,
      'inicio',
    );
  if (s.step === 'onde')
    return well(
      <Question label="Onde dói?" pane="q-onde">
        <Chips>
          {LOCATIONS.map((label) => (
            <Chip key={label} label={label} on={label === ANAMNESE_ANSWERS.where && s.where} id={chipId(label)} pressed={p} />
          ))}
          <Chip label="Outro lugar" glyph="pencil" on={false} />
          <Chip label="Não sinto dor" on={false} />
        </Chips>
      </Question>,
      'onde',
    );
  if (s.step === 'como')
    return (
      <>
        {well(
          <Question label="Como é a sua dor?" aside="Até 3" pane="q-como">
            <Chips>
              {QUALITIES.map((label) => (
                <Chip key={label} label={label} on={label === ANAMNESE_ANSWERS.quality && s.quality} id={chipId(label)} pressed={p} />
              ))}
              <Chip label="Com minhas palavras" glyph="pencil" on={s.words} id="chip-palavras" pressed={p} />
              {s.words ? (
                <div data-pane="q-palavras" style={{ width: '100%', minHeight: 128, boxSizing: 'border-box', padding: '12px 14px', borderRadius: 12, border: `1.5px solid ${s.caret ? VIOLET[500] : 'transparent'}`, background: TILE }}>
                  <span style={tx(16, 23, 400, s.text ? T.foreground : T.foregroundSubtle)}>{s.text || 'Como você descreveria?'}</span>
                  {s.caret ? <Caret on h={19} color={VIOLET[500]} /> : null}
                </div>
              ) : null}
            </Chips>
          </Question>,
          'como',
        )}
        {well(
          <Question label="Quanto dói?" aside={s.level === null ? null : `${String(s.level)} · ${painLabel(s.level)}`} accent pane="q-nivel">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {LEVELS.map((level) => {
                  const on = s.level === level;
                  return (
                    <div key={level} data-press={`level-${String(level)}`} style={{ flex: 1, height: 32, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? VIOLET[100] : INK[100], transform: p === `level-${String(level)}` ? 'scale(0.94)' : 'none' }}>
                      <span style={tx(13, 18, on ? 700 : 500, on ? VIOLET[800] : INK[500])}>{level}</span>
                    </div>
                  );
                })}
              </div>
              <p style={tx(13, 18, 400, T.mutedForeground)}>1 é quase nada. 10 é a pior dor da sua vida.</p>
            </div>
          </Question>,
          'nivel',
        )}
      </>
    );
  if (s.step === 'saude')
    return (
      <>
        {well(
          <Question label="Tem alguma alergia?" pane="q-alergia">
            <ItemList items={s.allergy ? [s.allergy] : []} add="Adicionar alergia" none="Não tenho alergia" noneOn={false} caret={s.allergyCaret} pressed={p} />
          </Question>,
          'alergia',
        )}
        {well(
          <Question label="Usa algum remédio?" help="Um por linha. O que você digitar já fica salvo." pane="q-remedio">
            <ItemList items={[]} add="Adicionar remédio" none="Não uso remédios" noneOn={s.noMeds} caret={false} pressed={p} />
          </Question>,
          'remedio',
        )}
      </>
    );
  return <ShareStep s={s} />;
}

function Footer({ children }: { children: ReactNode }) {
  return <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', gap: 8, padding: `12px 20px ${String(SCREEN.bottom)}px`, background: WHITE }}>{children}</div>;
}

function FillNotice() {
  return (
    <Panel>
      <Well style={{ display: 'flex', gap: 12, padding: 14 }}>
        <Icon name="shieldCheck" size={20} color={T.foregroundBody} stroke={1.75} />
        <div style={{ flex: 1 }}>
          <p style={tx(15, 20, 700, T.foreground)}>Sua vaga está guardada</p>
          <p style={{ ...tx(14, 20, 400, T.mutedForeground), marginTop: 2 }}>Você continua na fila enquanto responde.</p>
        </div>
      </Well>
    </Panel>
  );
}

function Sent({ s }: { s: AnamneseFillState }) {
  const e = s.enter;
  return (
    <>
      <div style={{ paddingTop: 8, opacity: e, transform: `translateY(${((1 - e) * 12).toFixed(2)}px)` }}>
        <Panel pane="sent">
          <Well style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '28px 20px' }}>
            <Img src={ART.anamneseSent} style={{ width: 120, height: 120, objectFit: 'contain' }} />
            <p style={{ ...tx(24, 30, 500, T.foreground, F.brand), letterSpacing: -0.3, textAlign: 'center' }}>Anamnese enviada</p>
            <p style={{ ...tx(15, 22, 400, T.mutedForeground), textAlign: 'center' }}>{s.plantao ? 'O médico do plantão lê seu caso ao chamar você.' : 'O médico lê suas respostas antes da consulta. Agora é só aguardar o dia.'}</p>
          </Well>
        </Panel>
      </div>
      <Footer>
        <PillButton label={s.plantao ? 'Voltar para a fila' : 'Ver pré-consulta'} full id="sent-cta" pressed={s.pressed} />
      </Footer>
    </>
  );
}

export function AnamneseFill({ s }: { s: AnamneseFillState }) {
  const title = s.plantao ? 'Anamnese do plantão' : 'Anamnese';
  const lead = s.plantao ? 'Leva poucos minutos. O médico lê antes de chamar você.' : 'Leva poucos minutos. O médico lê antes da consulta.';
  if (s.step === 'sent')
    return (
      <div style={{ position: 'absolute', inset: 0, background: WHITE, fontFamily: F.text }}>
        <Header title={title} />
        <Sent s={s} />
      </div>
    );
  const index = ['sintomas', 'inicio', 'onde', 'como', 'saude', 'share'].indexOf(s.step);
  const last = s.step === 'share';
  const e = s.enter;
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, fontFamily: F.text, overflow: 'hidden' }}>
      <Header title={title} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 8 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ ...tx(14, 20, 400, T.mutedForeground), padding: '0 20px 4px' }}>{lead}</p>
          <StepPills labels={PILLS} current={pillOf(s.step)} />
          {s.plantao && index === 0 ? <FillNotice /> : null}
        </div>
        <div style={{ opacity: e, transform: `translateX(${((1 - e) * 25).toFixed(2)}px)` }}>
          <Panel title={panelTitle(s.step)} style={{ margin: '0 8px' }} pane="step">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <StepContent s={s} />
            </div>
          </Panel>
        </div>
      </div>
      <Footer>
        {index > 0 ? <PillButton label="Voltar" variant="muted" /> : null}
        <PillButton label={last ? 'Enviar anamnese' : 'Continuar'} grow id={last ? 'enviar' : 'continuar'} pressed={s.pressed} />
      </Footer>
    </div>
  );
}
