import type { ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { SCREEN, T } from '../../../prontuario/ports/mobile';
import { CANVAS, INK, VIOLET } from './PatientChat';
import { Lucide } from './PatientIcons';
import { txt } from './PatientAfter';

const WHITE = '#FFFFFF';
const press = (on: boolean) => (on ? 'scale(0.97)' : 'none');

export const RENEWAL_NOTE = 'O valor é cobrado agora. Se o médico recusar ou não responder em 72 h, ele volta para você.';

export type RenewalCheckoutState = {
  doctor: { name: string; photo: string };
  classLabel: string;
  anchor: string;
  item: { title: string; dosage: string };
  note: string;
  caret: boolean;
  ready: number;
  price: string;
  scrollY: number;
  pressed: string | null;
};

function NavHeader({ title }: { title: string }) {
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, paddingTop: SCREEN.top, background: WHITE, zIndex: 5 }}>
      <div style={{ height: 52, display: 'flex', alignItems: 'center', padding: '0 16px' }}>
        <div style={{ width: 90, display: 'flex', alignItems: 'center' }}>
          <Lucide name="chevronLeft" size={24} color={T.foreground} strokeWidth={2.2} />
        </div>
        <p style={{ ...txt(16, 22, 700, T.foreground), flex: 1, textAlign: 'center' }}>{title}</p>
        <div style={{ width: 90 }} />
      </div>
    </div>
  );
}

function Panel({ title, footer, children, id }: { title?: string; footer?: string; children: ReactNode; id?: string }) {
  return (
    <div data-renew={id} style={{ margin: '0 16px', padding: 8, borderRadius: 20, background: T.tile }}>
      {title ? (
        <div style={{ minHeight: 36, display: 'flex', alignItems: 'center', padding: '0 12px 4px' }}>
          <p style={txt(14, 20, 500, T.foregroundBody)}>{title}</p>
        </div>
      ) : null}
      {children}
      {footer ? <p style={{ ...txt(13, 18, 400, T.mutedForeground), padding: '8px 12px 4px' }}>{footer}</p> : null}
    </div>
  );
}

function Section({ title, children, gap = 14, id }: { title: string; children: ReactNode; gap?: number; id?: string }) {
  return (
    <div data-renew={id} style={{ margin: '0 16px', padding: 16, borderRadius: 20, background: T.tile, display: 'flex', flexDirection: 'column', gap }}>
      <p style={txt(16, 22, 700, T.foreground)}>{title}</p>
      {children}
    </div>
  );
}

function Radio({ on }: { on: boolean }) {
  return <span style={{ width: 20, height: 20, borderRadius: 10, boxSizing: 'border-box', border: on ? `6px solid ${VIOLET[600]}` : `1.5px solid ${INK[300]}`, flexShrink: 0 }} />;
}

function Line({ label, amount, total }: { label: string; amount: string; total?: boolean }) {
  const w = total ? 700 : 400;
  const size = total ? 15 : 14;
  const color = total ? T.foreground : T.foregroundBody;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: total ? 2 : 0, paddingTop: total ? 10 : 0, borderTop: total ? `0.5px solid ${T.border}` : 'none' }}>
      <p style={{ ...txt(size, 20, w, color), flex: 1 }}>{label}</p>
      <p style={{ ...txt(size, 20, w, color), fontVariantNumeric: 'tabular-nums' }}>{amount}</p>
    </div>
  );
}

export function PillButton({ id, label, disabled = false, pressed = false }: { id: string; label: string; disabled?: boolean; pressed?: boolean }) {
  return (
    <div data-press={id} style={{ height: 48, padding: '0 20px', borderRadius: 999, background: disabled ? T.muted : T.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: press(pressed) }}>
      <span style={txt(15, 20, 500, disabled ? T.mutedForeground : WHITE)}>{label}</span>
    </div>
  );
}

export function RenewalCheckout({ s }: { s: RenewalCheckoutState }) {
  const methodsOn = s.ready > 0.5;
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: SCREEN.top + 52 + 8, display: 'flex', flexDirection: 'column', gap: 12, transform: `translateY(${(-s.scrollY).toFixed(2)}px)` }}>
        <div data-renew="subject" style={{ margin: '0 16px', display: 'flex', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, background: T.tile }}>
          <Img src={staticFile(s.doctor.photo)} style={{ width: 58, height: 58, borderRadius: 17, objectFit: 'cover' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={txt(12, 16, 400, T.mutedForeground)}>Renovação · {s.classLabel}</p>
            <p style={txt(16, 20, 400, T.foreground)}>{s.doctor.name}</p>
            <p style={{ ...txt(13, 18, 400, T.mutedForeground), marginTop: 4 }}>Consulta de {s.anchor}</p>
          </div>
        </div>
        <Panel id="meds" title="Medicamentos" footer="O médico revisa a receita e pode ajustar a posologia.">
          <div style={{ borderRadius: 12, background: WHITE, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 52, padding: '10px 14px' }}>
              <div style={{ width: 36, height: 36, borderRadius: 11.5, background: T.tile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Lucide name="pill" size={19} color={T.foregroundBody} strokeWidth={1.9} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={txt(15, 20, 500, T.foreground)}>{s.item.title}</p>
                <p style={{ ...txt(13, 17, 400, T.mutedForeground), marginTop: 1 }}>{s.item.dosage}</p>
              </div>
            </div>
          </div>
        </Panel>
        <Panel id="note" title="Como você está?">
          <div data-press="note" style={{ borderRadius: 12, background: WHITE, padding: '12px 16px' }}>
            <p style={{ ...txt(16.5, 23, 400, s.note ? T.foreground : INK[400]), minHeight: 132 }}>
              {s.note || 'Conte como está o tratamento, se teve algum efeito ou mudança.'}
              {s.caret ? <span style={{ display: 'inline-block', width: 2, height: 20, marginLeft: 1, verticalAlign: -4, background: T.primary }} /> : null}
            </p>
            <p style={{ ...txt(12.5, 16, 400, INK[500]), textAlign: 'right', marginTop: 6 }}>{`${String(s.note.length)}/1000`}</p>
          </div>
        </Panel>
        <Section id="methods" title="Como você quer pagar" gap={2}>
          <div style={{ opacity: methodsOn ? 1 : 0.5 }}>
            {[
              { key: 'pix', title: 'Pix', sub: 'Aprovação em segundos' },
              { key: 'card', title: 'Cartão de crédito', sub: 'Aprovação imediata' },
            ].map((m, i) => (
              <div key={m.key} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i === 0 ? `0.5px solid ${T.border}` : 'none' }}>
                <div style={{ flex: 1 }}>
                  <p style={txt(14, 18, 500, T.foreground)}>{m.title}</p>
                  <p style={{ ...txt(13, 16, 400, T.mutedForeground), marginTop: 2 }}>{m.sub}</p>
                </div>
                <Radio on={i === 0} />
              </div>
            ))}
          </div>
          {methodsOn ? null : <p style={{ ...txt(13, 18, 400, T.mutedForeground), paddingBottom: 8 }}>Conte como você está para escolher a forma de pagamento.</p>}
        </Section>
        <Section id="values" title="Valores" gap={8}>
          <Line label="Renovação de receita" amount={s.price} />
          <Line label="Total" amount={s.price} total />
          <p style={{ ...txt(13, 18, 400, T.mutedForeground), marginTop: 4 }}>{RENEWAL_NOTE}</p>
        </Section>
        <div style={{ height: 24 }} />
      </div>
      <NavHeader title="Confirmar" />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '12px 20px 34px', background: WHITE, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{ ...txt(12, 16, 400, T.mutedForeground), textAlign: 'center' }}>
          Ao continuar, você aceita os <span style={{ fontWeight: 500, color: T.primary }}>Termos de uso</span>. Pagamento processado pelo Asaas.
        </p>
        <PillButton id="pay" label={`Pagar · ${s.price}`} disabled={!methodsOn} pressed={s.pressed === 'pay'} />
      </div>
    </div>
  );
}

export type RenewalSuccessState = { doctor: string; items: string; mark: number; pressed: string | null };

export function RenewalSuccess({ s }: { s: RenewalSuccessState }) {
  const k = 0.86 + 0.14 * s.mark;
  return (
    <div style={{ position: 'absolute', inset: 0, background: WHITE, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: SCREEN.top, bottom: SCREEN.bottom + 8 + 48 + 12, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12, padding: '24px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 24px 12px' }}>
          <Img src={staticFile('logos/simbolo-violeta.svg')} style={{ width: 104, height: 104, objectFit: 'contain', opacity: s.mark, transform: `scale(${k.toFixed(4)})` }} />
          <p style={{ ...txt(14, 20, 500, VIOLET[700]), marginTop: 24 }}>Pagamento confirmado</p>
          <p style={{ ...txt(28, 34, 500, T.foreground, "'Space Grotesk Variable', 'Space Grotesk', sans-serif"), marginTop: 8, letterSpacing: -0.42, textAlign: 'center' }}>Pedido enviado</p>
        </div>
        <Panel id="summary" footer="O médico tem 72 h para responder. Avisamos você quando a receita assinada estiver pronta.">
          <div style={{ borderRadius: 12, background: WHITE, padding: 16 }}>
            <p style={txt(18, 24, 700, INK[900])}>Renovação de receita</p>
            <p style={{ ...txt(14, 20, 400, INK[500]), marginTop: 4 }}>
              {s.doctor} · {s.items}
            </p>
          </div>
        </Panel>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: SCREEN.bottom, padding: '12px 20px 8px' }}>
        <PillButton id="track" label="Acompanhar pedido" pressed={s.pressed === 'track'} />
      </div>
    </div>
  );
}

export type RenewalStatus = 'pending' | 'approved' | 'issued';

const STATUS: Record<RenewalStatus, { label: string; detail: string; bg: string; ink: string }> = {
  pending: { label: 'Com o médico', detail: '', bg: VIOLET[50], ink: VIOLET[700] },
  approved: { label: 'Em assinatura', detail: 'Aprovada. O médico está assinando a receita.', bg: VIOLET[50], ink: VIOLET[700] },
  issued: { label: 'Receita pronta', detail: 'A receita assinada já está nos seus documentos.', bg: T.successSoft, ink: T.successStrong },
};

export type RenewalListState = { doctor: { name: string; photo: string }; meta: string; items: string; status: RenewalStatus; deadline: string; pressed: string | null };

function SmallButton({ id, label, tone }: { id: string; label: string; tone: 'primary' | 'secondary' }) {
  const primary = tone === 'primary';
  return (
    <div data-press={id} style={{ height: 44, borderRadius: 12, padding: '0 16px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: primary ? T.primary : WHITE, border: primary ? 'none' : `1px solid ${INK[200]}` }}>
      <span style={txt(14, 20, 500, primary ? WHITE : INK[900])}>{label}</span>
    </div>
  );
}

export function RenewalList({ s }: { s: RenewalListState }) {
  const look = STATUS[s.status];
  return (
    <div style={{ position: 'absolute', inset: 0, background: CANVAS, overflow: 'hidden' }}>
      <div style={{ paddingTop: SCREEN.top }}>
        <div style={{ position: 'relative', height: 44, display: 'flex', alignItems: 'center', padding: '0 16px' }}>
          <Lucide name="chevronLeft" size={24} color={T.primaryStrong} strokeWidth={2.2} />
          <span style={{ ...txt(17, 22, 400, T.primaryStrong), marginLeft: -2 }}>Voltar</span>
          <p style={{ ...txt(17, 22, 500, T.foreground), position: 'absolute', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>Renovações de receita</p>
        </div>
      </div>
      <div style={{ paddingTop: 16 }}>
        <div data-renew="row" style={{ margin: '0 20px', padding: 16, borderRadius: 20, background: WHITE, border: `1px solid ${VIOLET[300]}` }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Img src={staticFile(s.doctor.photo)} style={{ width: 40, height: 40, borderRadius: 12, objectFit: 'cover' }} />
            <div style={{ marginLeft: 12, flex: 1, minWidth: 0 }}>
              <p style={txt(15, 20, 500, INK[900])}>{s.doctor.name}</p>
              <p style={txt(13, 18, 400, INK[500])}>{s.meta}</p>
            </div>
            <span data-renew="chip" style={{ alignSelf: 'flex-start', borderRadius: 999, padding: '4px 10px', background: look.bg }}>
              <span style={txt(12, 16, 500, look.ink)}>{look.label}</span>
            </span>
          </div>
          <p style={{ ...txt(15, 20, 500, INK[900]), marginTop: 12 }}>{s.items}</p>
          <p style={{ ...txt(14, 20, 400, T.foregroundBody), marginTop: 4 }}>{look.detail || s.deadline}</p>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {s.status === 'issued' ? <SmallButton id="open-signed" label="Ver receita assinada" tone="primary" /> : null}
            {s.status === 'pending' ? <SmallButton id="cancel" label="Cancelar pedido" tone="secondary" /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
