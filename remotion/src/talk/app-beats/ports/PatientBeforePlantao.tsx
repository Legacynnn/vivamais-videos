import type { ReactNode } from 'react';
import { Img } from 'remotion';
import { AiOrb } from '../../../prontuario/ports/AiOrb';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { PLANTAO_DOC } from '../story-antes';
import { ART, Avatar, INK, Icon, NIGHT, PUBLIC, Panel, PillButton, TILE, V900, VIOLET, WHITE, Well, pressT, tx } from './PatientBeforeKit';

export type HubState = { channel: 'video' | 'chat'; pressed: string | null };

const SHADE_LR = 'linear-gradient(90deg, rgba(34,8,74,0.75) 0%, rgba(34,8,74,0.35) 50%, rgba(34,8,74,0) 75%)';

function HubHero() {
  return (
    <div data-pane="hub-hero" style={{ position: 'relative', minHeight: 178, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16, padding: '16px 20px', borderRadius: 20, overflow: 'hidden', background: V900 }}>
      <Img src={ART.hubBg} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', inset: 0, background: SHADE_LR }} />
      <Img src={ART.hubDoctor} style={{ position: 'absolute', right: -6, bottom: 0, width: 150, height: 178, objectFit: 'contain', objectPosition: 'bottom' }} />
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 230 }}>
        <div style={{ alignSelf: 'flex-start', height: 22, display: 'flex', alignItems: 'center', gap: 4, padding: '0 9px 0 4px', borderRadius: 999, background: 'rgba(188,156,247,0.16)' }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: 'rgba(188,156,247,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: VIOLET[300] }} />
          </div>
          <span style={tx(11, 14, 700, VIOLET[200])}>Plantão aberto 24h</span>
        </div>
        <div>
          <p style={tx(20, 24, 500, WHITE, F.brand)}>Clínico geral</p>
          <p style={tx(13, 18, 400, 'rgba(255,255,255,0.72)')}>Atendimento em minutos</p>
        </div>
      </div>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 230 }}>
        <span style={{ ...tx(10, 14, 500, 'rgba(255,255,255,0.72)'), textTransform: 'uppercase', letterSpacing: 1.4 }}>Por atendimento</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={tx(22, 26, 500, WHITE, F.brand)}>R$ 59,90</span>
          <span style={{ ...tx(12, 16, 400, 'rgba(255,255,255,0.55)'), textDecoration: 'line-through' }}>R$ 79,90</span>
          <div style={{ height: 20, display: 'flex', alignItems: 'center', padding: '0 8px', borderRadius: 999, background: VIOLET[300] }}>
            <span style={tx(11, 14, 700, NIGHT)}>-25%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelCard({ photo, top, label, body, on }: { photo: string; top?: boolean; label: string; body: string; on: boolean }) {
  return (
    <div style={{ position: 'relative', flex: 1 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '6px 6px 14px', borderRadius: 16, background: WHITE, height: '100%', boxSizing: 'border-box' }}>
        <div style={{ position: 'relative', height: 138, borderRadius: 12, overflow: 'hidden', background: VIOLET[100] }}>
          <Img src={photo} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: top ? '50% 22%' : '50% 50%' }} />
          <div style={{ position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, boxSizing: 'border-box', border: `2px solid ${WHITE}`, background: 'rgba(255,255,255,0.25)' }}>
            {on ? (
              <div style={{ position: 'absolute', top: -2, left: -2, width: 22, height: 22, borderRadius: 11, boxSizing: 'border-box', border: `2px solid ${WHITE}`, background: T.primary, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="check" size={12} color={WHITE} stroke={3} />
              </div>
            ) : null}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '0 8px' }}>
          <p style={tx(16, 20, 500, T.foreground, F.brand)}>{label}</p>
          <p style={tx(12, 16, 400, T.foregroundBody)}>{body}</p>
        </div>
      </div>
      {on ? <div style={{ position: 'absolute', inset: 0, borderRadius: 16, border: `2px solid ${T.primary}` }} /> : null}
    </div>
  );
}

export function PlantaoHub({ s }: { s: HubState }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, paddingTop: SCREEN.top, fontFamily: F.text }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, padding: '8px 20px 4px' }}>
          <div>
            <p style={tx(14, 20, 400, T.mutedForeground)}>Clínico geral · 24h</p>
            <p style={{ ...tx(28, 34, 500, T.foreground, F.brand), letterSpacing: -0.56 }}>Plantão</p>
          </div>
          <PillButton label="Ver como funciona" variant="muted" size="compact" icon={<Icon name="play" size={14} color={T.foreground} stroke={1.6} />} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '0 8px' }}>
          <HubHero />
          <div data-pane="hub-choice" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 8, borderRadius: 20, background: TILE }}>
            <p style={{ ...tx(14, 20, 400, T.mutedForeground), padding: '6px 12px 0' }}>Como quer ter sua consulta?</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <ChannelCard photo={ART.channelVideo} label="Vídeo" body="Voz, vídeo e mensagens em tempo real com o médico." on={s.channel === 'video'} />
              <ChannelCard photo={ART.channelChat} top label="Chat" body="Troca de mensagens ao vivo com o médico, sem câmera." on={s.channel === 'chat'} />
            </div>
            <PillButton label="Entrar" full id="entrar" pressed={s.pressed} iconRight icon={<Icon name="arrowRight" size={16} color={WHITE} stroke={2} />} />
          </div>
        </div>
      </div>
    </div>
  );
}

export type QueueState = { t: number; from: number; to: number; roll: number; wait: string; reserved: boolean };

const FIGURE = 104;

function Rolling({ from, to, p }: { from: number; to: number; p: number }) {
  const style = { ...tx(112, FIGURE, 400, WHITE, F.brand), letterSpacing: -5, fontVariantNumeric: 'tabular-nums' as const, display: 'block', height: FIGURE, whiteSpace: 'nowrap' as const };
  if (p <= 0 || from === to) return <span style={style}>{`${String(from)}º`}</span>;
  return (
    <div style={{ position: 'relative', height: FIGURE, overflow: 'hidden' }}>
      <span style={{ ...style, visibility: 'hidden' }}>{`${String(to)}º`}</span>
      <span style={{ ...style, position: 'absolute', left: 0, top: 0, transform: `translateY(${(-FIGURE * p).toFixed(2)}px)` }}>{`${String(from)}º`}</span>
      <span style={{ ...style, position: 'absolute', left: 0, top: 0, transform: `translateY(${(FIGURE * (1 - p)).toFixed(2)}px)` }}>{`${String(to)}º`}</span>
    </div>
  );
}

function StoryCard({ label, photo }: { label: string; photo: string | null }) {
  return (
    <div style={{ width: 100, height: 148, padding: 2, boxSizing: 'border-box', borderRadius: 18, background: `linear-gradient(150deg, ${VIOLET[300]} 0%, ${VIOLET[400]} 60%, ${VIOLET[600]} 100%)`, boxShadow: '0 14px 26px rgba(34,8,74,0.45)', flexShrink: 0 }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 16, border: `2px solid ${NIGHT}`, overflow: 'hidden', background: photo ? NIGHT : `linear-gradient(180deg, ${VIOLET[100]}, ${VIOLET[200]})`, display: 'flex', flexDirection: 'column', justifyContent: photo ? 'flex-end' : 'space-between' }}>
        {photo ? (
          <>
            <Img src={photo} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 80, background: 'linear-gradient(180deg, rgba(34,8,74,0), rgba(34,8,74,0.85))' }} />
          </>
        ) : (
          <Img src={PUBLIC('pos-record/receita.webp')} style={{ alignSelf: 'center', marginTop: 18, width: 66, height: 66, objectFit: 'contain', transform: 'rotate(-6deg)' }} />
        )}
        <span style={{ ...tx(13, 16, 500, photo ? WHITE : V900), position: 'relative', padding: 10 }}>{label}</span>
      </div>
    </div>
  );
}

function VivaTrigger({ t }: { t: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '16px 0', borderRadius: 24, overflow: 'hidden', background: `linear-gradient(150deg, ${VIOLET[50]}, ${VIOLET[100]})`, boxShadow: '0 0 0 1px rgba(126,59,237,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px' }}>
        <AiOrb size={44} state="idle" t={t} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <p style={{ ...tx(18, 22, 400, INK[900], F.brand), letterSpacing: -0.36 }}>Super inteligência Viva</p>
          <p style={tx(13, 18, 400, INK[600])}>Converse enquanto espera</p>
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 18, background: WHITE, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 3px rgba(87,25,182,0.12)' }}>
          <Icon name="chevronUp" size={16} color={VIOLET[500]} stroke={1.8} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '0 16px', overflow: 'hidden' }}>
        {[
          { icon: 'listChecks' as const, label: 'Organizar o que sinto' },
          { icon: 'pencil' as const, label: 'Posso tomar algo?' },
        ].map((chip) => (
          <div key={chip.label} style={{ height: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px 0 10px', borderRadius: 999, background: WHITE, boxShadow: '0 1px 2px rgba(87,25,182,0.08)', flexShrink: 0 }}>
            <Icon name={chip.icon} size={16} color={VIOLET[500]} stroke={1.6} />
            <span style={{ ...tx(14, 20, 400, VIOLET[800]), whiteSpace: 'nowrap' }}>{chip.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuizTrigger() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14, borderRadius: 24, background: WHITE, boxShadow: '0 0 0 1px rgba(23,21,30,0.05), 0 8px 24px rgba(87,25,182,0.06)' }}>
      <div style={{ position: 'relative', width: 56, height: 56 }}>
        <div style={{ position: 'absolute', top: 4, left: 10, width: 44, height: 50, borderRadius: 12, background: VIOLET[200], transform: 'rotate(10deg)' }} />
        <div style={{ position: 'absolute', top: 4, left: 2, width: 44, height: 50, borderRadius: 12, background: VIOLET[500], transform: 'rotate(-6deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 14px rgba(126,59,237,0.3)' }}>
          <span style={tx(26, 26, 400, WHITE, F.brand)}>?</span>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <p style={{ ...tx(18, 22, 400, INK[900], F.brand), letterSpacing: -0.36 }}>Mito ou verdade</p>
        <p style={tx(13, 18, 400, INK[500])}>5 perguntas · Nível 1</p>
      </div>
      <PillButton label="Jogar" size="compact" />
    </div>
  );
}

const NOTICE_WAIT = ['Pode sair desta tela: avisamos por push e WhatsApp quando for a sua vez.'];
const NOTICE_RESERVED = ['Um médico aceitou seu atendimento.', 'A consulta começa em instantes. Fique nesta tela.'];

export function PlantaoQueue({ s }: { s: QueueState }) {
  const sheetTop = 560;
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, fontFamily: F.text, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: sheetTop + 74, overflow: 'hidden', background: V900 }}>
        <Img src={ART.hubBg} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(34,8,74,0.85) 0%, rgba(34,8,74,0.45) 50%, rgba(34,8,74,0) 78%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(34,8,74,0.4) 0%, rgba(34,8,74,0) 30%, rgba(34,8,74,0) 70%, rgba(34,8,74,0.8) 100%)' }} />
        <Img src={ART.hubDoctor} style={{ position: 'absolute', right: -18, top: SCREEN.top + 70, width: 230, height: 264, objectFit: 'contain', objectPosition: 'bottom' }} />
      </div>
      <div style={{ position: 'relative', paddingTop: SCREEN.top }}>
        <div style={{ paddingTop: 6 }}>
          <div style={{ marginLeft: 20, alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px 8px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.18)' }}>
            <div style={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
              <span style={{ position: 'absolute', width: 16, height: 16, borderRadius: 8, background: 'rgba(188,156,247,0.3)' }} />
              <span style={{ width: 8, height: 8, borderRadius: 4, background: VIOLET[300] }} />
            </div>
            <span style={tx(14, 20, 500, WHITE)}>Plantão 24h · ao vivo</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '40px 24px 0' }}>
            <div data-pane="queue-position" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
              <span style={tx(15, 20, 400, 'rgba(255,255,255,0.8)')}>Você é o</span>
              <Rolling from={s.from} to={s.to} p={s.roll} />
              <div style={{ marginTop: 8, padding: '6px 14px 6px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.14)' }}>
                <span style={tx(15, 20, 500, WHITE)}>{s.wait}</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 300 }}>
              {(s.reserved ? NOTICE_RESERVED : NOTICE_WAIT).map((line) => (
                <span key={line} style={tx(15, 20, 400, 'rgba(255,255,255,0.8)')}>
                  {line}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p style={tx(16, 22, 500, WHITE)}>Enquanto você espera</p>
              <div style={{ display: 'flex', gap: 8, paddingBottom: 18 }}>
                <StoryCard label="Como é a chamada" photo={ART.channelVideo} />
                <StoryCard label="Só médicos com CRM" photo={ART.storyDoctor} />
                <StoryCard label="Receita no app" photo={null} />
                <StoryCard label="Cuide da família" photo={ART.storyFamily} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: sheetTop + 16, bottom: 0, display: 'flex', flexDirection: 'column', gap: 12, padding: '0 16px', borderTopLeftRadius: 28, borderTopRightRadius: 28, background: WHITE }}>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 4px' }}>
          <span style={{ width: 36, height: 5, borderRadius: 3, background: VIOLET[200] }} />
        </div>
        <VivaTrigger t={s.t} />
        <QuizTrigger />
      </div>
      <div style={{ position: 'absolute', right: 16, top: SCREEN.top + 8, width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="x" size={18} color={WHITE} stroke={1.5} />
      </div>
    </div>
  );
}

export type CalledState = { ready: boolean; hero: number; copy: number; panels: number; countdown: number; pressed: string | null };

function Milestones({ ready }: { ready: boolean }) {
  const items = [
    { label: 'Médico encontrado', state: 'done' },
    { label: 'Leitura do seu caso', state: ready ? 'done' : 'now' },
    { label: ready ? 'Chamada de vídeo aberta' : 'Chamada de vídeo', state: ready ? 'now' : 'next' },
  ] as const;
  return (
    <div>
      {items.map((item, i) => (
        <div key={item.label} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, minHeight: 34 }}>
          <div style={{ width: 20, alignSelf: 'stretch', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: 20, height: 20, boxSizing: 'border-box', borderRadius: 10, border: `${item.state === 'now' ? 6 : 2}px solid ${item.state === 'done' ? VIOLET[500] : item.state === 'now' ? VIOLET[500] : INK[200]}`, background: item.state === 'done' ? VIOLET[500] : WHITE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {item.state === 'done' ? <Icon name="check" size={12} color={WHITE} stroke={3} /> : null}
            </div>
            {i < items.length - 1 ? <div style={{ flex: 1, width: 2, margin: '2px 0', background: item.state === 'done' ? VIOLET[500] : INK[200] }} /> : null}
          </div>
          <span style={tx(15, 20, item.state === 'now' ? 700 : 400, item.state === 'next' ? T.mutedForeground : T.foreground)}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

const rise = (p: number, y = 12) => ({ opacity: p, transform: `translateY(${((1 - p) * y).toFixed(2)}px)` });

export function PlantaoCalled({ s }: { s: CalledState }) {
  const name = PLANTAO_DOC.name;
  const photo = PUBLIC(PLANTAO_DOC.photo);
  const body = s.ready ? `${name} está esperando você na chamada. Entre agora para começar.` : `${name} está lendo o seu caso. Fique por perto: avisamos quando for a hora de entrar.`;
  const footer: ReactNode = s.ready ? <PillButton label="Entrar na chamada" full id="entrar-chamada" pressed={s.pressed} /> : null;
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, fontFamily: F.text, overflow: 'hidden' }}>
      <div style={{ paddingTop: SCREEN.top, background: WHITE }}>
        <div style={{ position: 'relative', height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={tx(17, 22, 700, T.foreground)}>Plantão 24h</p>
          <div style={{ position: 'absolute', right: 12, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="x" size={22} color={T.foreground} />
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 20 }}>
        <div style={{ alignSelf: 'center', opacity: s.hero, transform: `scale(${(0.92 + 0.08 * s.hero).toFixed(4)}) rotate(${(-4 + 2 * s.hero).toFixed(3)}deg)` }}>
          <div data-pane="called-hero" style={{ position: 'relative', width: 210, height: 280, borderRadius: 28, overflow: 'hidden', background: VIOLET[50], boxShadow: '0 18px 40px rgba(87,25,182,0.22)' }}>
            <Img src={ART.channelVideo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', top: 12, right: 12, height: 28, display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', borderRadius: 999, background: WHITE }}>
              <div style={{ position: 'relative', width: 12, height: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ position: 'absolute', width: 12, height: 12, borderRadius: 6, background: 'rgba(126,59,237,0.3)' }} />
                <span style={{ width: 7, height: 7, borderRadius: 4, background: VIOLET[500] }} />
              </div>
              <span style={tx(12, 16, 700, T.foreground)}>{s.ready ? 'Chamando você' : 'Preparando'}</span>
            </div>
            <div style={{ position: 'absolute', left: 10, right: 10, bottom: 10, height: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px 0 6px', borderRadius: 999, background: WHITE }}>
              <Avatar name={name} src={photo} size={28} tone="soft" />
              <span style={{ ...tx(13, 18, 700, T.foreground), whiteSpace: 'nowrap' }}>{name}</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 24px', ...rise(s.copy) }}>
          <p style={{ ...tx(32, 38, 500, T.foreground, F.brand), letterSpacing: -0.64 }}>{s.ready ? 'É a sua vez!' : 'Encontramos seu médico'}</p>
          <p style={tx(15, 22, 400, T.foregroundBody)}>{body}</p>
        </div>
        {s.ready ? (
          <div style={rise(s.panels)}>
            <Panel style={{ margin: '0 8px' }} pane="countdown">
              <Well style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '8px 8px 8px 16px' }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={tx(15, 22, 500, T.foreground)}>Entrando na chamada em</span>
                  <span style={{ ...tx(15, 22, 700, T.foreground), width: 24, fontVariantNumeric: 'tabular-nums' }}>{s.countdown}</span>
                </div>
                <PillButton label="Cancelar" variant="muted" size="small" />
              </Well>
            </Panel>
          </div>
        ) : null}
        <div style={rise(s.panels)}>
          <Panel title="Seu atendimento" style={{ margin: '0 8px' }} pane="atendimento">
            <Well style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={name} src={photo} size={44} tone="soft" />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <p style={tx(16, 22, 700, T.foreground)}>{name}</p>
                  <p style={tx(13, 18, 400, T.mutedForeground)}>{PLANTAO_DOC.line}</p>
                </div>
              </div>
              <Milestones ready={s.ready} />
            </Well>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 12px 0' }}>
              <Icon name="bell" size={14} color={T.mutedForeground} />
              <span style={tx(13, 18, 400, T.mutedForeground)}>Se você sair do app, avisamos por notificação.</span>
            </div>
          </Panel>
        </div>
      </div>
      {footer ? <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: `12px 16px ${String(SCREEN.bottom)}px`, background: WHITE, ...pressT(false) }}>{footer}</div> : null}
    </div>
  );
}
