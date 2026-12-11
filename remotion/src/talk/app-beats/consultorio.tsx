import type { CSSProperties, ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { streamed } from '../../jornada/kit/stream';
import { AiOrb, type AiOrbState } from '../../prontuario/ports/AiOrb';
import { F, T } from '../../prontuario/ports/mobile';
import { COLOR, EASE, FONT, lerp, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';
import { SHADOW } from './fx';
import { DX, RETORNO, SUMMARIES, TRANSCRIPT } from './story';

const isTall = (c: BeatCtx) => c.h >= c.w * 1.4;
const isWide = (c: BeatCtx) => c.w >= c.h * 1.5;

function areaOf(c: BeatCtx) {
  if (isTall(c)) return { x: 48, y: 112, w: c.w - 96, h: c.h * 0.7 };
  if (isWide(c)) return { x: 90, y: 56, w: c.w - 540, h: c.h - 240 };
  if (c.format === '9:16') return { x: 40, y: 34, w: c.w - 80, h: c.h - 118 };
  return { x: 36, y: 60, w: c.w - 72, h: c.h - 120 };
}

function Board({ c, w, h, children }: { c: BeatCtx; w: number; h: number; children: ReactNode }) {
  const a = areaOf(c);
  const k = Math.min(a.w / w, a.h / h);
  const left = a.x + (a.w - w * k) / 2;
  const top = isTall(c) ? (h <= 900 ? (c.h - h * k) / 2 - 30 : a.y) : a.y + (a.h - h * k) / 2;
  const rise = ramp(c.f, 0, 18, EASE.out);
  return (
    <div style={{ position: 'absolute', left, top: top + (1 - rise) * 36, width: w, height: h, transform: `scale(${k.toFixed(5)})`, transformOrigin: '0 0' }}>
      {children}
    </div>
  );
}

const tx = (size: number, weight: 400 | 500 = 400, color: string = COLOR.ink900, display = false): CSSProperties => ({
  fontFamily: display ? FONT.display : FONT.body,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1.3,
  letterSpacing: display ? '-0.03em' : '-0.005em',
  color,
  margin: 0,
});

const serif = (size: number, color: string = T.foreground, line = 1.45): CSSProperties => ({ fontFamily: F.document, fontSize: size, lineHeight: line, color, margin: 0 });

const sheet = (style: CSSProperties): CSSProperties => ({ position: 'absolute', background: COLOR.white, borderRadius: 36, boxShadow: SHADOW, boxSizing: 'border-box', overflow: 'hidden', ...style });

const ICONS = {
  activity: ['M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2'],
  flask: ['M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2', 'M8.5 2h7', 'M7 16h10'],
  alert: ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01'],
  pill: ['m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z', 'm8.5 8.5 7 7'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  history: ['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5', 'M12 7v5l4 2'],
  mic: ['M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z', 'M19 10v2a7 7 0 0 1-14 0v-2', 'M12 19v3'],
  check: ['M20 6 9 17l-5-5'],
  book: ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
  out: ['M7 7h10v10', 'M7 17 17 7'],
  calendar: ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  arrow: ['M5 12h14', 'm13 6 6 6-6 6'],
  salt: ['M12 2v2', 'M7 8h10l-1 13H8z', 'M7 8a5 5 0 0 1 10 0'],
} as const;

type IconName = keyof typeof ICONS;

function Ico({ name, size, color, stroke = 2 }: { name: IconName; size: number; color: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', flexShrink: 0 }}>
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function Orb({ size, state, f }: { size: number; state: AiOrbState; f: number }) {
  return (
    <span style={{ width: size, height: size, flexShrink: 0, display: 'block' }}>
      <AiOrb size={size} state={state} t={f} />
    </span>
  );
}

function Caret({ f, h = '1em' }: { f: number; h?: string }) {
  return <span style={{ display: 'inline-block', width: 3, height: h, borderRadius: 2, background: COLOR.violet500, marginLeft: 3, verticalAlign: '-0.14em', opacity: Math.floor(f / 7) % 2 ? 1 : 0.35 }} />;
}

function Typed({ text, shown, f, caret = true }: { text: string; shown: string; f: number; caret?: boolean }) {
  const live = shown.length > 0 && shown.length < text.length;
  return (
    <>
      {shown}
      {live && caret ? <Caret f={f} /> : null}
      <span style={{ opacity: 0 }}>{text.slice(shown.length)}</span>
    </>
  );
}

function Bars({ f, size = 30, color = COLOR.violet500 }: { f: number; size?: number; color?: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.16, height: size }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ width: size * 0.17, borderRadius: size * 0.1, background: color, height: size * (0.3 + 0.7 * Math.abs(Math.sin(f * 0.42 + i * 1.7))) }} />
      ))}
    </span>
  );
}

function Tick({ p, size = 34 }: { p: number; size?: number }) {
  return (
    <span style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <span style={{ position: 'absolute', inset: 0, borderRadius: 999, boxShadow: `inset 0 0 0 2.5px ${COLOR.violet200}` }} />
      <span style={{ position: 'absolute', inset: 0, borderRadius: 999, background: COLOR.violet600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p.toFixed(4)})`, opacity: p > 0 ? 1 : 0 }}>
        <Ico name="check" size={size * 0.6} color={COLOR.white} stroke={2.8} />
      </span>
    </span>
  );
}

const pop = (f: number, at: number, dur = 14) => ramp(f, at, at + dur, EASE.pop);

const FALAS = TRANSCRIPT.slice(0, 6);
const FALA_AT = [-40, -20, 6, 34, 62, 90];
const FALA_STAMP = ['04:02', '04:06', '04:11', '04:14', '04:19', '04:23'];

function Falas({ c }: { c: BeatCtx }) {
  const f = c.f;
  const clock = `04:${String(Math.min(59, 25 + Math.floor(f / 30))).padStart(2, '0')}`;
  return (
    <Board c={c} w={1000} h={880}>
      <div style={sheet({ left: 0, top: 0, width: 1000, height: 880 })}>
        <div style={{ height: 104, display: 'flex', alignItems: 'center', gap: 18, padding: '0 36px', borderBottom: `1.5px solid ${T.border}` }}>
          <Orb size={40} state="listening" f={f} />
          <span style={{ ...tx(38, 500, COLOR.ink900, true), flex: 1 }}>Transcrição</span>
          <Bars f={f} size={32} />
          <span style={{ width: 14, height: 14, borderRadius: 999, background: T.destructive, marginLeft: 10 }} />
          <span style={{ ...tx(26, 500, COLOR.ink500), fontVariantNumeric: 'tabular-nums' }}>{`Ao vivo · ${clock}`}</span>
        </div>
        <div style={{ padding: '14px 18px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {FALAS.map((line, i) => {
            const at = FALA_AT[i];
            const p = ramp(f, at, at + 14, EASE.out);
            if (p <= 0) return null;
            const shown = streamed(line, f, at, at + 24);
            const live = shown.length < line.length;
            const medico = i % 2 === 0;
            return (
              <div key={line} style={{ display: 'flex', gap: 18, padding: '13px 18px', borderRadius: 22, background: live ? T.violet50 : 'transparent', opacity: p, transform: `translateY(${((1 - p) * 16).toFixed(2)}px)` }}>
                <span style={{ ...tx(23, 400, COLOR.ink500), width: 72, flexShrink: 0, paddingTop: 10, fontVariantNumeric: 'tabular-nums' }}>{FALA_STAMP[i]}</span>
                <p style={{ ...tx(34, 400, COLOR.ink900), lineHeight: 1.34, flex: 1 }}>
                  <span style={{ fontWeight: 500, color: medico ? COLOR.violet600 : COLOR.ink900 }}>{medico ? 'Médico: ' : 'Paciente: '}</span>
                  <Typed text={line} shown={shown} f={f} />
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </Board>
  );
}

const EVOL = 'Cefaleia ao fim do dia há 2 semanas. PA domiciliar em torno de 150/95 mmHg. Nega febre, dispneia e dor torácica. Refere consumo elevado de sal.';

const CAMPOS = [
  { label: 'Evolução clínica', text: EVOL, from: 0, len: 140 },
  { label: 'Diagnóstico', text: DX, from: 3, len: 26 },
  { label: 'Conduta', text: 'Losartana 50 mg, 1 comprimido ao dia, pela manhã. Solicito creatinina, potássio, perfil lipídico e glicemia.', from: 6, len: 56 },
  { label: 'Orientações', text: 'Medir e anotar a pressão em casa. Dieta com pouco sal. Retorno em 30 dias com exames.', from: 9, len: 48 },
] as const;

const ZOOM = 2.04;

function CamposIa({ c }: { c: BeatCtx }) {
  const f = c.f;
  const tall = isTall(c);
  const t0 = c.cue('preenche', 6);
  const tz = Math.max(t0 + 60, c.cue('campos', 56) + 6);
  const zp = ramp(f, tz, tz + 30, EASE.inOut);
  const z = lerp(1, ZOOM, zp);
  const ch = tall ? 392 : 290;
  const cardH = 116 + ch * 2 + 24 + 26;
  const fs = tall ? 27 : 22;
  const done = CAMPOS.filter((row) => f >= t0 + row.from + row.len).length;
  const all = done === CAMPOS.length;
  const heard = TRANSCRIPT[1];
  const heardShown = streamed(heard, f, 2, 60);
  return (
    <Board c={c} w={1000} h={tall ? 1340 : 880}>
      <div style={sheet({ left: 0, top: 0, width: 1000, height: cardH })}>
        <div style={{ position: 'absolute', left: 36, right: 36, top: 0, height: 104, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={tx(38, 500, COLOR.ink900, true)}>Prontuário</div>
            <div style={tx(23, 400, COLOR.ink500)}>Maria Lima · Consulta clínica</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 999, background: all ? COLOR.violet600 : T.violet50 }}>
            {all ? <Ico name="check" size={24} color={COLOR.white} stroke={2.8} /> : <Orb size={26} state="writing" f={f} />}
            <span style={tx(24, 500, all ? COLOR.white : COLOR.violet700)}>{all ? '4 campos preenchidos' : 'IA escrevendo em 4 campos'}</span>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 104, bottom: 0, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 36, top: 12, width: 928, transform: `scale(${z.toFixed(4)})`, transformOrigin: '0 0' }}>
            {CAMPOS.map((row, i) => {
              const from = t0 + row.from;
              const end = from + row.len;
              const shown = streamed(row.text, f, from, end);
              const writing = f >= from && f < end;
              const ok = pop(f, end + 2);
              const p = ramp(f, i * 4, i * 4 + 16, EASE.out);
              const col = i % 2;
              const line = Math.floor(i / 2);
              return (
                <div
                  key={row.label}
                  style={{ position: 'absolute', left: col * 476, top: line * (ch + 24), width: 452, height: ch, boxSizing: 'border-box', borderRadius: 22, border: `1.5px solid ${writing ? COLOR.violet300 : T.border}`, padding: 18, opacity: p * (i === 0 ? 1 : 1 - zp) }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <span style={{ ...tx(tall ? 24 : 21, 500, COLOR.ink900), flex: 1 }}>{row.label}</span>
                    {writing ? (
                      <>
                        <Orb size={18} state="writing" f={f} />
                        <span style={tx(tall ? 18 : 16, 500, COLOR.violet600)}>IA escrevendo…</span>
                      </>
                    ) : ok > 0 ? (
                      <span style={{ transform: `scale(${ok.toFixed(3)})`, display: 'flex' }}>
                        <Ico name="check" size={tall ? 24 : 20} color={COLOR.violet600} stroke={2.8} />
                      </span>
                    ) : null}
                  </div>
                  <div style={{ borderRadius: 14, padding: '10px 12px', background: f >= from ? (ok > 0.5 ? T.tile : T.violet50) : T.tile, minHeight: fs * 1.45 }}>
                    <p style={serif(fs)}>
                      <Typed text={row.text} shown={shown} f={f} />
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {tall ? (
        <div style={sheet({ left: 0, top: cardH + 28, width: 640, height: 290, padding: '26px 30px' })}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
            <Orb size={34} state="listening" f={f} />
            <span style={{ ...tx(28, 500, COLOR.ink900), flex: 1 }}>Ouvindo a consulta</span>
            <Bars f={f} size={30} />
          </div>
          <p style={{ ...tx(28, 400, COLOR.ink600), lineHeight: 1.38 }}>
            <span style={{ fontWeight: 500, color: COLOR.ink900 }}>Paciente: </span>
            <Typed text={heard} shown={heardShown} f={f} caret={false} />
          </p>
        </div>
      ) : (
        <div style={sheet({ left: 0, top: cardH + 20, width: 1000, height: 880 - cardH - 20, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 14, padding: '0 28px' })}>
          <Orb size={30} state="listening" f={f} />
          <span style={{ ...tx(24, 500, COLOR.ink900), whiteSpace: 'nowrap' }}>Ouvindo a consulta</span>
          <Bars f={f} size={26} />
          <span style={{ ...tx(22, 400, COLOR.ink500), flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{`“${heardShown}”`}</span>
        </div>
      )}
    </Board>
  );
}

const RX = {
  heard: TRANSCRIPT[6],
  drug: 'Losartana potássica 50 mg',
  dose: '1 comprimido',
  freq: '1 vez ao dia, pela manhã',
  use: 'Tomar 1 comprimido por via oral, 1 vez ao dia, pela manhã. Uso contínuo.',
  note: 'Medir e anotar a pressão em casa. Reduzir o sal. Não suspender sem falar com o médico.',
} as const;

function Wpp({ size }: { size: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: 999, background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24">
        <path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.7l4.8-1.3A9.8 9.8 0 1 0 12 2.2z" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M8.6 7.2c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.6-.5.5c-.2.2-.2.4 0 .6.5.8 1.1 1.6 1.8 2.2.8.7 1.6 1.1 2.4 1.5.2.1.4.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3 0 .2 0 .9-.3 1.5-.3.6-1.5 1.2-2.1 1.2-.5.1-1.2.1-3.6-.9-2.9-1.2-4.6-4.1-4.8-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4z" fill="#fff" />
      </svg>
    </span>
  );
}

function Field({ s, label, tag, live, children, h, grow }: { s: number; label: string; tag?: string; live: boolean; children: ReactNode; h: number; grow?: boolean }) {
  return (
    <div style={{ flex: grow ? 1 : undefined, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 7 * s }}>
        <span style={tx(19 * s, 500, COLOR.ink600)}>{label}</span>
        {tag ? <span style={tx(16 * s, 400, COLOR.ink500)}>{tag}</span> : null}
      </div>
      <div style={{ minHeight: h * s, boxSizing: 'border-box', borderRadius: 16 * s, border: `1.5px solid ${live ? COLOR.violet400 : T.border}`, background: live ? T.violet50 : COLOR.white, padding: `${12 * s}px ${18 * s}px`, display: 'flex', alignItems: 'center' }}>{children}</div>
    </div>
  );
}

function ReceitaDoc({ c }: { c: BeatCtx }) {
  const f = c.f;
  const tall = isTall(c);
  const s = tall ? 1.4 : 1.1;
  const Q = Math.max(6, c.cue('prescrever', 26) - 3);
  const L = Math.max(Q + 8, c.cue('losartana', 40));
  const ready = L + 92;
  const A = Math.max(ready + 12, c.cue('assinar', 124));
  const sent = A + 48;
  const docH = tall ? 960 : 744;
  const open = ramp(f, 0, 20, EASE.out);
  const quote = ramp(f, Q, Q + 18, EASE.out);
  const drug = streamed(RX.drug, f, L, L + 18);
  const dose = streamed(RX.dose, f, L + 22, L + 32);
  const freq = streamed(RX.freq, f, L + 28, L + 46);
  const use = streamed(RX.use, f, L + 38, L + 68);
  const note = streamed(RX.note, f, L + 58, L + 88);
  const chips = pop(f, L + 20);
  const sign = ramp(f, A, A + 26, EASE.inOut);
  const signed = pop(f, A + 24);
  const wpp = pop(f, sent);
  const ticks = ramp(f, sent + 16, sent + 26);
  const status = f >= A + 24 ? 'Assinada' : f >= ready ? 'Pronta para revisar' : 'Rascunho da IA';
  const statusTone = f >= A + 24 ? { bg: COLOR.violet600, ink: COLOR.white } : f >= ready ? { bg: T.violet100, ink: COLOR.violet700 } : { bg: T.tile, ink: COLOR.ink500 };
  const live = (from: number, to: number) => f >= from && f < to;
  const signature = (
    <div style={{ width: tall ? '100%' : 300, flexShrink: 0 }}>
      <svg width={tall ? 300 : 220} height={tall ? 76 : 56} viewBox="0 0 110 30" fill="none" stroke={COLOR.violet800} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 22c6-10 10-16 13-14s-6 14-2 14 9-14 12-13-3 11 1 11 6-9 9-8 0 7 3 7 7-6 10-6 2 5 5 5 8-4 12-5 10 1 14 0" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sign} />
      </svg>
      <div style={{ height: 2, background: T.borderStrong, marginTop: 2, width: tall ? 320 : 240 }} />
      <div style={{ ...tx(tall ? 22 : 18, 400, COLOR.ink500), marginTop: 8 }}>Assinatura digital · ICP-Brasil</div>
    </div>
  );
  const chipSigned = (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: tall ? '20px 32px' : '13px 20px', borderRadius: 999, background: COLOR.violet600, boxShadow: SHADOW, opacity: signed, transform: `scale(${(0.7 + 0.3 * signed).toFixed(4)})`, transformOrigin: '0 50%' }}>
      <Ico name="check" size={tall ? 34 : 24} color={COLOR.white} stroke={2.8} />
      <span style={{ ...tx(tall ? 34 : 23, 500, COLOR.white), whiteSpace: 'nowrap' }}>Assinada digitalmente</span>
    </div>
  );
  const chipSent = (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: tall ? '14px 32px 14px 14px' : '9px 20px 9px 9px', borderRadius: 999, background: COLOR.white, boxShadow: SHADOW, opacity: wpp, transform: `scale(${(0.7 + 0.3 * wpp).toFixed(4)})`, transformOrigin: '0 50%' }}>
      <Wpp size={tall ? 60 : 42} />
      <span style={{ ...tx(tall ? 34 : 23, 500, COLOR.ink900), whiteSpace: 'nowrap' }}>Enviada no WhatsApp</span>
      <svg width={tall ? 40 : 28} height={tall ? 26 : 18} viewBox="0 0 30 18" fill="none" stroke={ticks > 0.5 ? COLOR.azure500 : COLOR.ink500} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path d="m2 9 5 5L17 3" />
        <path d="m12 13 1.5 1.5L24 3" />
      </svg>
    </div>
  );
  return (
    <Board c={c} w={1000} h={tall ? 1340 : 880}>
      <div style={sheet({ left: 0, top: 0, width: 1000, height: docH, opacity: open, transform: `scale(${(0.94 + 0.06 * open).toFixed(4)})`, transformOrigin: '50% 30%', padding: `${22 * s}px ${34 * s}px`, display: 'flex', flexDirection: 'column', gap: 12 * s })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 * s, paddingBottom: 12 * s, borderBottom: `1.5px solid ${T.border}` }}>
          <Img src={staticFile('prontuario/doc-receita.webp')} style={{ width: 50 * s, height: 50 * s, objectFit: 'contain' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={tx(32 * s, 500, COLOR.ink900, true)}>Receita simples</div>
            <div style={tx(19 * s, 400, COLOR.ink500)}>Maria Lima · 34 anos</div>
          </div>
          <span style={{ ...tx(19 * s, 500, statusTone.ink), padding: `${8 * s}px ${16 * s}px`, borderRadius: 999, background: statusTone.bg, whiteSpace: 'nowrap' }}>{status}</span>
          <Ico name="x" size={26 * s} color={COLOR.ink500} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 * s, padding: `${10 * s}px ${16 * s}px`, borderRadius: 16 * s, background: T.violet50, opacity: quote, transform: `translateY(${((1 - quote) * 12).toFixed(2)}px)` }}>
          <Orb size={24 * s} state="listening" f={f} />
          <span style={{ ...tx(20 * s, 400, COLOR.violet700), flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{`Dito na consulta: “${RX.heard}”`}</span>
        </div>
        <Field s={s} label="Medicamento" live={live(L, L + 20)} h={64}>
          <span style={{ ...tx(27 * s, 500, COLOR.ink900), flex: 1, minWidth: 0 }}>
            <Typed text={RX.drug} shown={drug} f={f} />
          </span>
          {['Comprimido', '30 un.'].map((chip) => (
            <span key={chip} style={{ ...tx(18 * s, 500, COLOR.ink600), padding: `${6 * s}px ${14 * s}px`, borderRadius: 999, background: T.tile, marginLeft: 8 * s, opacity: chips, transform: `scale(${(0.8 + 0.2 * chips).toFixed(3)})`, whiteSpace: 'nowrap' }}>{chip}</span>
          ))}
        </Field>
        <div style={{ display: 'flex', gap: 16 * s }}>
          <Field s={s} label="Dose" live={live(L + 22, L + 34)} h={60}>
            <span style={{ ...tx(24 * s, 400, COLOR.ink900), minWidth: 210 * s }}>
              <Typed text={RX.dose} shown={dose} f={f} />
            </span>
          </Field>
          <Field s={s} label="Frequência" live={live(L + 28, L + 48)} h={60} grow>
            <span style={tx(24 * s, 400, COLOR.ink900)}>
              <Typed text={RX.freq} shown={freq} f={f} />
            </span>
          </Field>
        </div>
        <Field s={s} label="Posologia" live={live(L + 38, L + 70)} h={92}>
          <p style={{ ...serif(22 * s), flex: 1 }}>
            <Typed text={RX.use} shown={use} f={f} />
          </p>
        </Field>
        <Field s={s} label="Orientações" tag="padrão da receita" live={live(L + 58, L + 90)} h={92}>
          <p style={{ ...serif(22 * s), flex: 1 }}>
            <Typed text={RX.note} shown={note} f={f} />
          </p>
        </Field>
      </div>
      {tall ? (
        <div style={{ position: 'absolute', left: 0, top: docH + 30, width: 640, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 20 }}>
          <div style={{ ...sheet({ position: 'relative', width: 640, padding: '18px 28px 20px', borderRadius: 28 }) }}>{signature}</div>
          {chipSigned}
          {chipSent}
        </div>
      ) : (
        <div style={{ position: 'absolute', left: 0, top: docH + 14, width: 1000, height: 880 - docH - 14, display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ ...sheet({ position: 'relative', padding: '12px 22px 14px', borderRadius: 24 }) }}>{signature}</div>
          {chipSigned}
          {chipSent}
        </div>
      )}
    </Board>
  );
}

const PLANO = [
  { icon: 'pill', text: 'Losartana 50 mg, 1 vez ao dia, pela manhã' },
  { icon: 'activity', text: 'Medir e anotar a pressão em casa' },
  { icon: 'flask', text: 'Exames: creatinina, potássio, perfil lipídico e glicemia' },
  { icon: 'salt', text: 'Dieta com pouco sal' },
  { icon: 'calendar', text: `Retorno em 30 dias · ${RETORNO.label}, ${RETORNO.time}` },
] as const satisfies readonly { icon: IconName; text: string }[];

const NOTAS = [
  { title: 'Para o médico', tag: 'Linguagem médica', text: SUMMARIES[0].text },
  { title: 'Para o paciente', tag: 'Linguagem simples', text: SUMMARIES[1].text },
] as const;

function Notas({ c }: { c: BeatCtx }) {
  const f = c.f;
  const R = c.cue('resume', 24);
  const M = Math.max(R + 14, c.cue('linguagem', 76));
  const P = Math.max(M + 26, c.cue('linguagem', 106, 1));
  const H = Math.max(P + 34, c.cue('historico', 174) - 4);
  const starts = [M, P];
  const fold = ramp(f, H, H + 28, EASE.inOut);
  const plan = ramp(f, H + 10, H + 34, EASE.out);
  const first = Math.max(H + 30, c.cue('plano', H + 30));
  const top = 78;
  const open = 392;
  const closed = 88;
  const cardH = lerp(open, closed, fold);
  return (
    <Board c={c} w={1000} h={880}>
      <div style={{ position: 'absolute', left: 8, top: 0, height: 64, display: 'flex', alignItems: 'center', gap: 14, opacity: ramp(f, 2, 16) }}>
        <Orb size={38} state={f < H + 60 ? 'writing' : 'idle'} f={f} />
        <span style={tx(36, 500, COLOR.ink900, true)}>Notas da consulta</span>
        <span style={{ ...tx(22, 500, COLOR.violet700), padding: '7px 16px', borderRadius: 999, background: T.violet100, marginLeft: 6 }}>Resumo da IA</span>
      </div>
      {NOTAS.map((note, i) => {
        const at = starts[i];
        const p = ramp(f, R + i * 8, R + i * 8 + 20, EASE.out);
        const shown = streamed(note.text, f, at, at + 46);
        const done = pop(f, at + 48);
        const y = top + i * (cardH + 16);
        return (
          <div key={note.title} style={sheet({ left: 0, top: y, width: 1000, height: cardH, opacity: p, transform: `translateY(${((1 - p) * 24).toFixed(2)}px)` })}>
            <div style={{ height: closed, display: 'flex', alignItems: 'center', gap: 14, padding: '0 30px' }}>
              <span style={{ width: 48, height: 48, borderRadius: 14, background: i === 0 ? T.violet100 : T.azureSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Ico name={i === 0 ? 'book' : 'users'} size={26} color={i === 0 ? COLOR.violet600 : COLOR.azure500} />
              </span>
              <span style={tx(30, 500, COLOR.ink900, true)}>{note.title}</span>
              <span style={{ ...tx(21, 500, COLOR.ink500), padding: '6px 14px', borderRadius: 999, background: T.tile }}>{note.tag}</span>
              <span style={{ flex: 1 }} />
              {f >= at && done < 0.05 ? <span style={tx(20, 500, COLOR.violet600)}>IA escrevendo…</span> : null}
              <Tick p={done} size={36} />
            </div>
            <div style={{ padding: '0 30px', opacity: 1 - fold }}>
              <div style={{ borderRadius: 20, background: f >= at && done < 0.5 ? T.violet50 : T.tile, padding: '20px 24px', minHeight: 250, boxSizing: 'border-box' }}>
                {f < at ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 8, opacity: 0.55 + 0.35 * Math.sin(f * 0.3 + i) }}>
                    {[0.94, 0.86, 0.6].map((w) => (
                      <span key={w} style={{ width: `${String(w * 100)}%`, height: 22, borderRadius: 11, background: T.border }} />
                    ))}
                  </div>
                ) : (
                  <p style={i === 0 ? serif(33, T.foreground, 1.44) : { ...tx(35, 400, COLOR.ink900), lineHeight: 1.4 }}>
                    <Typed text={note.text} shown={shown} f={f} />
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {plan > 0 ? (
        <div style={sheet({ left: 0, top: top + 2 * (closed + 16), width: 1000, height: 880 - top - 2 * (closed + 16), opacity: plan, transform: `translateY(${((1 - plan) * 60).toFixed(2)}px)`, padding: '24px 30px' })}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
            <span style={{ width: 52, height: 52, borderRadius: 16, background: COLOR.violet600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Ico name="calendar" size={28} color={COLOR.white} />
            </span>
            <span style={{ ...tx(34, 500, COLOR.ink900, true), flex: 1 }}>Plano de ação · Follow-up</span>
            <span style={{ ...tx(21, 500, COLOR.violet700), padding: '7px 16px', borderRadius: 999, background: T.violet100 }}>Próxima consulta</span>
          </div>
          <p style={{ ...tx(23, 400, COLOR.ink500), marginBottom: 12 }}>Histórico: PA em torno de 150/95 mmHg há 2 semanas; losartana iniciada hoje.</p>
          {PLANO.map((row, i) => {
            const at = first + i * 14;
            const p = ramp(f, at, at + 18, EASE.out);
            const ok = pop(f, at + 14);
            return (
              <div key={row.text} style={{ display: 'flex', alignItems: 'center', gap: 16, height: 76, borderTop: `1.5px solid ${T.border}`, opacity: p, transform: `translateX(${((1 - p) * 28).toFixed(2)}px)` }}>
                <span style={{ width: 46, height: 46, borderRadius: 14, background: T.violet50, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Ico name={row.icon} size={24} color={COLOR.violet600} />
                </span>
                <span style={{ ...tx(27, 400, COLOR.ink900), flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.text}</span>
                <Tick p={ok} size={34} />
              </div>
            );
          })}
        </div>
      ) : null}
    </Board>
  );
}

type Sabe = { icon: IconName; label: string; value: string; from: string; cue?: string; live?: boolean; alert?: boolean };

const SABE: readonly Sabe[] = [
  { icon: 'activity', label: 'Pressão em casa', value: '150/95 mmHg nas últimas 2 semanas', from: 'Medidas' },
  { icon: 'flask', label: 'Exames', value: 'Glicemia 92 mg/dL · LDL 138 mg/dL', from: 'Exames', cue: 'exames' },
  { icon: 'alert', label: 'Alergias', value: 'Penicilina', from: 'Ficha', cue: 'alergias', alert: true },
  { icon: 'pill', label: 'Em uso', value: 'Ibuprofeno, quando a dor aperta', from: 'Anamnese' },
  { icon: 'users', label: 'Histórico familiar', value: 'Pai com hipertensão', from: 'Ficha' },
  { icon: 'history', label: 'Consultas anteriores', value: '2 consultas · a última em março', from: 'Histórico' },
  { icon: 'mic', label: 'Hoje, na consulta', value: '“Dor de cabeça no fim do dia, muito sal.”', from: 'Ao vivo', cue: 'acabou', live: true },
];

function Conhece({ c }: { c: BeatCtx }) {
  const f = c.f;
  const fallback = [0, 55, 64, 0, 0, 0, 108];
  const hot = SABE.map((row, i) => (row.cue ? c.cue(row.cue, fallback[i]) : -1));
  const marks = hot.filter((at) => at >= 0).sort((a, b) => a - b);
  return (
    <Board c={c} w={1000} h={880}>
      <div style={sheet({ left: 0, top: 0, width: 1000, height: 880 })}>
        <div style={{ height: 136, display: 'flex', alignItems: 'center', gap: 20, padding: '0 34px', borderBottom: `1.5px solid ${T.border}` }}>
          <Img src={staticFile('jornada/people/maria-lima.jpg')} style={{ width: 84, height: 84, borderRadius: 999, objectFit: 'cover' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={tx(38, 500, COLOR.ink900, true)}>Maria Lima</div>
            <div style={tx(23, 400, COLOR.ink500)}>34 anos · Feminino</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 22px', borderRadius: 999, background: T.violet50 }}>
            <Orb size={28} state="thinking" f={f} />
            <span style={tx(25, 500, COLOR.violet700)}>O que a IA já sabe</span>
          </div>
        </div>
        <div style={{ padding: '10px 22px 0' }}>
          {SABE.map((row, i) => {
            const at = row.live ? hot[i] : 10 + i * 10;
            const p = ramp(f, at, at + 18, EASE.out);
            const on = hot[i] >= 0 && f >= hot[i];
            const next = marks.find((m) => m > hot[i]);
            const glow = on ? ramp(f, hot[i], hot[i] + 14, EASE.out) * (next === undefined ? 1 : 1 - ramp(f, next, next + 14)) : 0;
            const tone = row.alert ? { soft: T.destructiveSoft, ink: T.destructive } : { soft: T.violet50, ink: COLOR.violet600 };
            return (
              <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: 18, height: 100, padding: '0 14px', borderRadius: 22, background: glow > 0 ? `rgba(126,59,237,${(0.08 * glow).toFixed(3)})` : 'transparent', boxShadow: glow > 0 ? `inset 0 0 0 ${(2.5 * glow).toFixed(2)}px ${COLOR.violet400}` : 'none', opacity: p, transform: `translateX(${((1 - p) * 30).toFixed(2)}px) scale(${(1 + 0.012 * glow).toFixed(4)})` }}>
                <span style={{ width: 60, height: 60, borderRadius: 18, background: tone.soft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Ico name={row.icon} size={30} color={tone.ink} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={tx(22, 500, COLOR.ink500)}>{row.label}</div>
                  <div style={{ ...tx(31, row.alert ? 500 : 400, row.alert ? T.destructiveStrong : COLOR.ink900), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.live ? streamed(row.value, f, at + 4, at + 34) || ' ' : row.value}</div>
                </div>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, ...tx(20, 500, COLOR.ink500), padding: '7px 15px', borderRadius: 999, background: T.tile, whiteSpace: 'nowrap' }}>
                  {row.live ? <span style={{ width: 11, height: 11, borderRadius: 999, background: T.destructive }} /> : null}
                  {row.from}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Board>
  );
}

const ARTIGO = {
  ask: 'Losartana é uma boa primeira escolha para a Maria?',
  title: '2017 ACC/AHA Guideline for the Prevention, Detection, Evaluation, and Management of High Blood Pressure in Adults',
  meta: 'Whelton PK, et al. · Hypertension, 2018',
  pre: 'Em adultos com PA a partir de 140/90 mmHg, ',
  mark: 'iniciar medicamento junto com mudanças no estilo de vida',
  post: '. Bloqueador do receptor de angiotensina é opção de primeira linha.',
} as const;

const RELACAO = [
  { fact: 'PA em casa 150/95', then: 'Estágio 2: a diretriz indica iniciar medicamento' },
  { fact: 'Mulher, 34 anos', then: 'Confirmar que não há gestação antes da losartana' },
  { fact: 'Usa ibuprofeno', then: 'Anti-inflamatório reduz o efeito: orientar a paciente' },
] as const;

function Pubmed({ c }: { c: BeatCtx }) {
  const f = c.f;
  const tall = isTall(c);
  const s = tall ? 1.14 : 1;
  const read = 10;
  const art = Math.max(read + 16, c.cue('estudos', 26) - 4);
  const badge = Math.max(art + 14, c.cue('pubmed', 45));
  const rel = badge + 20;
  const check = Math.max(rel + 70, c.cue('conferir', 67));
  const askP = ramp(f, 0, 18, EASE.out);
  const artP = ramp(f, art, art + 24, EASE.out);
  const mark = ramp(f, art + 20, art + 44, EASE.inOut);
  const pulse = pop(f, badge, 14) * (1 - ramp(f, badge + 14, badge + 32));
  const relP = ramp(f, rel - 6, rel + 14, EASE.out);
  const btn = pop(f, check);
  const artH = tall ? 440 : 372;
  const artTop = tall ? 110 : 96;
  const relTop = artTop + artH + 18;
  const relH = tall ? 396 : 880 - relTop;
  return (
    <Board c={c} w={1000} h={tall ? 1150 : 880}>
      <div style={{ position: 'absolute', right: 0, top: 0, maxWidth: 860, padding: `${16 * s}px ${28 * s}px`, borderRadius: 30 * s, borderBottomRightRadius: 8, background: COLOR.violet600, opacity: askP, transform: `translateY(${((1 - askP) * 16).toFixed(2)}px)` }}>
        <span style={{ ...tx(27 * s, 500, COLOR.white), whiteSpace: 'nowrap' }}>{ARTIGO.ask}</span>
      </div>
      {f < art + 4 && f >= read ? (
        <div style={{ position: 'absolute', left: 8, top: artTop + 10, display: 'flex', alignItems: 'center', gap: 14, opacity: ramp(f, read, read + 8) * (1 - ramp(f, art - 4, art + 4)) }}>
          <Orb size={34 * s} state="thinking" f={f} />
          <span style={tx(27 * s, 500, COLOR.violet700)}>Lendo 3 artigos do PubMed…</span>
        </div>
      ) : null}
      <div style={sheet({ left: 0, top: artTop, width: 1000, height: artH, opacity: artP, transform: `translateY(${((1 - artP) * 30).toFixed(2)}px)`, padding: `${24 * s}px ${30 * s}px` })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 * s, marginBottom: 14 * s }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 * s, padding: `${8 * s}px ${18 * s}px`, borderRadius: 999, background: COLOR.ink900, transform: `scale(${(1 + 0.12 * pulse).toFixed(4)})`, boxShadow: pulse > 0 ? `0 0 0 ${(8 * pulse).toFixed(1)}px rgba(126,59,237,${(0.22 * pulse).toFixed(3)})` : 'none' }}>
            <Ico name="book" size={22 * s} color={COLOR.white} />
            <span style={tx(22 * s, 500, COLOR.white)}>PubMed</span>
          </span>
          <span style={{ ...tx(20 * s, 500, COLOR.ink500), padding: `${7 * s}px ${15 * s}px`, borderRadius: 999, background: T.tile }}>Diretriz</span>
          <span style={{ flex: 1 }} />
          <span style={tx(20 * s, 400, COLOR.ink500)}>Fonte 1 de 3</span>
        </div>
        <div style={{ ...tx(28 * s, 500, COLOR.ink900, true), lineHeight: 1.22 }}>{ARTIGO.title}</div>
        <div style={{ ...tx(21 * s, 400, COLOR.ink500), marginTop: 8 * s }}>{ARTIGO.meta}</div>
        <div style={{ marginTop: 16 * s, borderLeft: `4px solid ${COLOR.violet400}`, paddingLeft: 18 * s }}>
          <p style={serif(23 * s, T.foregroundBody, 1.46)}>
            {ARTIGO.pre}
            <span style={{ backgroundImage: `linear-gradient(${COLOR.violet200}, ${COLOR.violet200})`, backgroundRepeat: 'no-repeat', backgroundSize: `${(mark * 100).toFixed(1)}% 100%`, color: mark > 0.6 ? COLOR.violet800 : undefined, borderRadius: 6, padding: '0 3px', margin: '0 -3px', WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone' }}>{ARTIGO.mark}</span>
            {ARTIGO.post}
          </p>
        </div>
      </div>
      <div style={sheet({ left: 0, top: relTop, width: 1000, height: relH, opacity: relP, transform: `translateY(${((1 - relP) * 30).toFixed(2)}px)`, padding: `${18 * s}px ${30 * s}px` })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 * s, marginBottom: 8 * s }}>
          <Img src={staticFile('jornada/people/maria-lima.jpg')} style={{ width: 46 * s, height: 46 * s, borderRadius: 999, objectFit: 'cover' }} />
          <span style={{ ...tx(28 * s, 500, COLOR.ink900, true), flex: 1 }}>O que isso muda para a Maria</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 * s, padding: `${8 * s}px ${16 * s}px`, borderRadius: 999, background: btn > 0 ? COLOR.violet600 : T.tile, transform: `scale(${(1 + 0.06 * btn * (1 - ramp(f, check + 12, check + 24))).toFixed(4)})` }}>
            <span style={tx(20 * s, 500, btn > 0 ? COLOR.white : COLOR.ink600)}>Conferir no PubMed</span>
            <Ico name="out" size={20 * s} color={btn > 0 ? COLOR.white : COLOR.ink600} stroke={2.4} />
          </div>
        </div>
        {RELACAO.map((row, i) => {
          const at = rel + 8 + i * 20;
          const p = ramp(f, at, at + 18, EASE.out);
          const line = ramp(f, at + 8, at + 24, EASE.inOut);
          return (
            <div key={row.fact} style={{ display: 'flex', alignItems: 'center', gap: 14 * s, height: tall ? 90 : 78, borderTop: `1.5px solid ${T.border}`, opacity: p, transform: `translateY(${((1 - p) * 14).toFixed(2)}px)` }}>
              <span style={{ ...tx(21 * s, 500, COLOR.violet700), padding: `${8 * s}px ${14 * s}px`, borderRadius: 14 * s, background: T.violet100, whiteSpace: 'nowrap', flexShrink: 0 }}>{row.fact}</span>
              <span style={{ width: 34 * s, height: 3, borderRadius: 2, background: COLOR.violet300, transform: `scaleX(${line.toFixed(3)})`, transformOrigin: '0 50%', flexShrink: 0 }} />
              <span style={{ ...tx(22 * s, 400, COLOR.ink900), flex: 1, minWidth: 0, lineHeight: 1.22, opacity: line }}>{row.then}</span>
            </div>
          );
        })}
      </div>
    </Board>
  );
}

export const CONSULTORIO_BEATS: BeatDef[] = [
  { id: 'falas', label: 'Transcrição com as falas', hint: 'Painel grande de transcrição ao vivo: três falas do médico e três da paciente, rotuladas "Médico:" e "Paciente:", entrando uma a uma.', group: 'IA no consultório', audience: 'medico', frames: 150, render: (c) => <Falas c={c} /> },
  { id: 'campos-ia', label: 'IA escreve em vários campos', hint: 'Prontuário com quatro campos sendo escritos ao mesmo tempo pela IA; depois a câmera fecha na Evolução clínica, que continua a ser escrita. Deixas: preenche, campos. Use em "App + médico no canto".', group: 'IA no consultório', audience: 'medico', frames: 200, render: (c) => <CamposIa c={c} /> },
  { id: 'receita-doc', label: 'Receita sendo preenchida', hint: 'Só a receita: medicamento, dose, frequência, posologia e orientações padrão se escrevem; assinatura digital e envio no WhatsApp. Deixas: prescrever, losartana, assinar.', group: 'IA no consultório', audience: 'medico', frames: 240, render: (c) => <ReceitaDoc c={c} /> },
  { id: 'notas', label: 'Notas: médico, paciente e plano', hint: 'Notas da consulta em dois cartões (resumo para o médico e resumo para o paciente); depois o plano de ação e follow-up da paciente. Deixas: resume, médica, simples, histórico, plano.', group: 'IA no consultório', audience: 'medico', frames: 340, render: (c) => <Notas c={c} /> },
  { id: 'conhece', label: 'O que a IA já sabe do paciente', hint: 'Lista do que a IA conhece pelo perfil: pressão em casa, exames, alergias, remédios em uso, histórico e o que foi dito hoje. Deixas: exames, alergias, acabou.', group: 'IA no consultório', audience: 'medico', frames: 210, render: (c) => <Conhece c={c} /> },
  { id: 'pubmed', label: 'Artigo do PubMed e o paciente', hint: 'Pergunta à IA, um artigo com fonte PubMed e a relação do artigo com os dados da paciente. Deixas: estudos, PubMed, conferir. Use em "App + médico no canto".', group: 'IA no consultório', audience: 'medico', frames: 190, render: (c) => <Pubmed c={c} /> },
];
