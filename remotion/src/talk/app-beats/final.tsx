import type { CSSProperties, ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { Dossier } from '../../prontuario/ports/Dossier';
import { PHONE_W } from '../../jornada/ports/PhoneShell';
import { ACCENT_GRADIENT, COLOR, EASE, FONT, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';
import { PhoneBeat } from './kit';
import { PORT_RESUME, SUMMARIES } from './story';

const W = { gratis: 24, sempre: 33, sem: 50, cadastrar: 58, cartao: 70, logo: 98, cta: 106, phone: [0, 22] as const };

const QUICK = { ...W, gratis: 8, sempre: 14, sem: 24, cadastrar: 30, cartao: 36, logo: 50 };

function Word({ f, at, children, accent }: { f: number; at: number; children: string; accent?: boolean }) {
  const p = ramp(f, at, at + 14, EASE.out);
  const style: CSSProperties = accent ? { backgroundImage: ACCENT_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' } : {};
  return (
    <span style={{ display: 'inline-block', opacity: p, transform: `translateY(${((1 - p) * 0.42).toFixed(3)}em)`, ...style }}>{children}</span>
  );
}

function Line({ size, children }: { size: number; children: ReactNode }) {
  return <div style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.04em', color: COLOR.ink900, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.24 }}>{children}</div>;
}

const RECURSOS = [
  ['Transcrição ao vivo', 'Prontuário preenchido pela IA', 'Receita pronta para assinar', 'Atestado e pedido de exame', 'Laudo médico', 'Resumo para o médico', 'Resumo para o paciente', 'Plano de ação e follow-up'],
  ['IA que conhece o paciente', 'Estudos do PubMed', 'Alerta de interação', 'Sugestão de CID', 'O que falta perguntar', 'Plano da consulta', 'Análise de exames', 'Revisão antes de assinar'],
] as const;

function Faixa({ f, from, width, size }: { f: number; from: number; width: number; size: number }) {
  const p = ramp(f, from, from + 20, EASE.out);
  if (p <= 0) return null;
  const fade = 'linear-gradient(90deg, transparent 0%, #000 9%, #000 91%, transparent 100%)';
  return (
    <div style={{ width, display: 'flex', flexDirection: 'column', gap: size * 0.5, opacity: p, transform: `translateY(${((1 - p) * 22).toFixed(2)}px)`, overflow: 'hidden', padding: `${size * 0.5}px 0`, WebkitMaskImage: fade, maskImage: fade }}>
      {RECURSOS.map((row, i) => {
        const t = (((f - from) * (i ? 0.0021 : 0.0026) + i * 0.37) % 1 + 1) % 1;
        const x = i ? -50 * (1 - t) : -50 * t;
        return (
          <div key={row[0]} style={{ display: 'flex', width: 'max-content', transform: `translateX(${x.toFixed(4)}%)` }}>
            {[...row, ...row].map((label, k) => (
              <span key={`${label}-${String(k)}`} style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.4, marginRight: size * 0.5, padding: `${size * 0.42}px ${size * 0.85}px`, borderRadius: 999, background: COLOR.white, boxShadow: '0 8px 24px rgba(34,8,74,.10)', fontFamily: FONT.body, fontWeight: 500, fontSize: size, letterSpacing: '-0.01em', color: COLOR.ink900, whiteSpace: 'nowrap' }}>
                <span style={{ width: size * 0.34, height: size * 0.34, borderRadius: 999, backgroundImage: ACCENT_GRADIENT, flexShrink: 0 }} />
                {label}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Final({ c }: { c: BeatCtx }) {
  const f = c.f;
  const wide = c.w > c.h;
  const colW = wide ? c.w * 0.5 : c.w - 140;
  const size = Math.min(wide ? 92 : 104, colW / (21 * 0.5));
  const B = c.cue('graca', -1) >= 0 ? W : QUICK;
  const cartao = c.cue('cartao', B.cartao);
  const t = { gratis: c.cue('graca', B.gratis), sempre: c.cue('sempre', B.sempre), sem: c.cue('sem', B.sem), cadastrar: c.cue('cadastrar', B.cadastrar), cartao, logo: Math.max(B.logo, cartao + 14) };
  const logo = ramp(f, t.logo, t.logo + 16, EASE.pop);
  const cta = ramp(f, t.logo + 8, t.logo + 24, EASE.pop);
  const rise = ramp(f, W.phone[0], W.phone[1], EASE.out);
  const k = wide ? Math.min(1.22, (c.h * 0.95) / 864) : Math.min(1.58, (c.w * 0.6) / PHONE_W);
  const device = wide
    ? { k, ox: c.w * 0.75 - (PHONE_W * k) / 2, oy: c.h * 0.12 }
    : { k, ox: (c.w - PHONE_W * k) / 2, oy: c.h * 0.49 };
  const col: CSSProperties = wide
    ? { position: 'absolute', left: c.w * 0.08, top: 0, bottom: 0, width: colW, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' }
    : { position: 'absolute', left: 0, right: 0, top: c.h * 0.075, display: 'flex', flexDirection: 'column', alignItems: 'center' };
  const logoW = wide ? 330 : 380;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${((1 - rise) * c.h * 0.32).toFixed(1)}px)`, opacity: Math.min(1, rise * 2.5) }}>
        <PhoneBeat c={{ ...c, f: f + 40 }} device={device} time="14:49" retext={[[PORT_RESUME, SUMMARIES[1].text], ['Rascunho da IA', SUMMARIES[1].label]]}>
          <Dossier s={{ t: f, expand: 1, enterX: 1, pressed: false, fullLines: 4, time: '14:49' }} />
        </PhoneBeat>
      </div>
      <div style={col}>
        <div style={{ height: logoW * (88.82 / 343.95), marginBottom: wide ? 64 : 72, opacity: logo, transform: `translateY(${((1 - logo) * 18).toFixed(2)}px) scale(${(0.94 + 0.06 * logo).toFixed(4)})`, transformOrigin: wide ? '0 50%' : '50% 50%' }}>
          <Img src={staticFile('logos/lockup-violeta.svg')} style={{ width: logoW, height: '100%', display: 'block' }} />
        </div>
        <Line size={size}>
          <Word f={f} at={t.gratis} accent>
            Grátis
          </Word>
          <Word f={f} at={t.sempre}>
            pra
          </Word>
          <Word f={f} at={t.sempre + 4}>
            sempre.
          </Word>
        </Line>
        <Line size={size}>
          <Word f={f} at={t.sem}>
            Sem
          </Word>
          <Word f={f} at={t.cadastrar}>
            cadastrar
          </Word>
          <Word f={f} at={t.cartao}>
            cartão.
          </Word>
        </Line>
        <div style={{ marginTop: wide ? 56 : 60, display: 'flex', alignItems: 'center', gap: 20, padding: '16px 34px 16px 16px', borderRadius: 999, background: COLOR.white, boxShadow: '0 18px 48px rgba(34,8,74,.14)', opacity: cta, transform: `translateY(${((1 - cta) * 18).toFixed(2)}px) scale(${(0.94 + 0.06 * cta).toFixed(4)})`, transformOrigin: wide ? '0 50%' : '50% 50%' }}>
          <Img src={staticFile('logos/icone-app.png')} style={{ width: 64, height: 64, borderRadius: 16, display: 'block' }} />
          <span style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: wide ? 34 : 38, letterSpacing: '-0.01em', color: COLOR.ink900, whiteSpace: 'nowrap' }}>Comece hoje no app Viva Mais</span>
        </div>
        <div style={{ marginTop: wide ? 40 : 44, marginLeft: wide ? -c.w * 0.08 : 0 }}>
          <Faixa f={f} from={t.logo + 22} width={wide ? c.w * 0.58 : c.w} size={wide ? 26 : 34} />
        </div>
      </div>
    </>
  );
}

export const FINAL_BEATS: BeatDef[] = [
  { id: 'final', label: 'Tela final', hint: 'Grátis pra sempre, sem cadastrar cartão; logo e chamada para o app. Use com o layout Só app.', group: 'Final', render: (c) => <Final c={c} /> },
];
