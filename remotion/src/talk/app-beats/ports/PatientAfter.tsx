import type { CSSProperties, ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { AiOrb } from '../../../prontuario/ports/AiOrb';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { CANVAS, INK, MIST, VIOLET } from './PatientChat';
import { Lucide, type LucideName } from './PatientIcons';
import { AfterIcon, type AfterIconName } from './PatientAfterIcons';

export type PostDoc = { key: string; kind: 'receita' | 'exame' | 'prontuario'; title: string; issued: string };

export type PostSlot = { kind: 'scheduled' | 'offer'; title: string; note: string };

export type PostStat = { key: string; value: number; label: string; p: number };

export type PostState = {
  t: number;
  doctor: { name: string; specialty: string; photo: string };
  meta: string;
  stats: readonly PostStat[];
  preparing: number;
  guidelines: string;
  meds: readonly { key: string; name: string; detail: string }[];
  exams: readonly string[];
  docs: readonly PostDoc[];
  docsP: number;
  renewable: readonly string[];
  renewal: { title: string; note: string } | null;
  reconsulta: PostSlot | null;
  scrollY: number;
  pressed: string | null;
};

export const txt = (size: number, line: number, weight: number, color: string, family: string = F.text): CSSProperties => ({ fontFamily: family, fontSize: size, lineHeight: `${String(line)}px`, fontWeight: weight, color, margin: 0 });

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Glyph({ icon, size, color, strokeWidth = 2 }: { icon: LucideName | AfterIconName; size: number; color: string; strokeWidth?: number }) {
  const lucide: readonly string[] = ['pill', 'stethoscope', 'clipboardList', 'chevronDown', 'chevronRight', 'chevronLeft', 'check', 'video', 'bell', 'fileText', 'calendarCheck'];
  return lucide.includes(icon) ? <Lucide name={icon as LucideName} size={size} color={color} strokeWidth={strokeWidth} /> : <AfterIcon name={icon as AfterIconName} size={size} color={color} strokeWidth={strokeWidth} />;
}

export function SoftTile({ icon, size = 40 }: { icon: LucideName | AfterIconName; size?: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.32, background: VIOLET[100], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Glyph icon={icon} size={Math.round(size * 0.46)} color={VIOLET[700]} />
    </div>
  );
}

function Hero({ s }: { s: PostState }) {
  const y = s.scrollY;
  const avatarFade = 1 - clamp(y / 76.8);
  const avatarK = clamp(y / 96);
  const body = 1 - clamp((y - 20) / 96);
  return (
    <div data-post="hero" style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 20px 24px' }}>
      <div style={{ position: 'absolute', top: -190, left: '50%', marginLeft: -220, width: 440, height: 440, borderRadius: '50%', background: 'radial-gradient(circle closest-side, rgba(157,107,242,0.22) 0%, rgba(188,156,247,0.1) 55%, rgba(214,195,251,0) 100%)', transform: `translateY(${(y * 0.45).toFixed(2)}px)` }} />
      <div style={{ position: 'relative', width: 84, height: 84, opacity: avatarFade, transform: `translateY(${(36 * avatarK).toFixed(2)}px) scale(${(1 - 0.45 * avatarK).toFixed(4)})` }}>
        <div style={{ width: 84, height: 84, borderRadius: 42, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Img src={staticFile(s.doctor.photo)} style={{ width: 76, height: 76, borderRadius: 38, objectFit: 'cover' }} />
        </div>
        <span style={{ position: 'absolute', right: -2, bottom: -2, width: 28, height: 28, borderRadius: 14, boxSizing: 'border-box', background: VIOLET[500], border: `3px solid ${CANVAS}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Lucide name="check" size={14} color="#FFFFFF" strokeWidth={3} />
        </span>
      </div>
      <div style={{ position: 'relative', alignSelf: 'stretch', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: body, transform: `translateY(${(14 * avatarK).toFixed(2)}px)` }}>
        <p style={{ ...txt(26, 30, 700, INK[900], F.brand), marginTop: 14, textAlign: 'center' }}>Consulta concluída</p>
        <p style={{ ...txt(14, 20, 400, INK[500]), marginTop: 4, textAlign: 'center', whiteSpace: 'nowrap' }}>
          com <b style={{ fontWeight: 700, color: INK[900] }}>{s.doctor.name}</b> · {s.doctor.specialty}
        </p>
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6, borderRadius: 999, background: '#FFFFFF', padding: '6px 12px' }}>
          <Lucide name="video" size={13} color={VIOLET[600]} strokeWidth={2.2} />
          <span style={{ ...txt(13, 18, 500, INK[700]), whiteSpace: 'nowrap' }}>{s.meta}</span>
        </div>
        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center' }}>
          {s.stats.map((st, i) =>
            st.p > 0 ? (
              <div key={st.key} style={{ display: 'flex', maxWidth: st.p >= 1 ? undefined : 150 * st.p, overflow: 'hidden', marginLeft: i === 0 ? 0 : 6 * Math.min(1, st.p * 2) }}>
                <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4, borderRadius: 999, background: '#FFFFFF', padding: '4px 10px', whiteSpace: 'nowrap', opacity: clamp(st.p * 1.4 - 0.4), transform: `scale(${(0.9 + 0.1 * st.p).toFixed(4)})` }}>
                  <span style={txt(13, 18, 700, VIOLET[700])}>{st.value}</span>
                  <span style={txt(13, 18, 400, INK[500])}>{st.label}</span>
                </span>
              </div>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}

function PreparingBanner({ p }: { p: number }) {
  if (p <= 0) return null;
  return (
    <div style={{ maxHeight: 110 * p, marginBottom: 20 * p, overflow: 'hidden', opacity: clamp(p * 1.6 - 0.6) }}>
      <div data-post="banner" style={{ margin: '0 20px', display: 'flex', padding: '14px 16px', borderRadius: 20, background: VIOLET[50], border: `1px solid ${VIOLET[100]}` }}>
        <div style={{ marginTop: 2 }}>
          <AfterIcon name="fileClock" size={16} color={VIOLET[600]} />
        </div>
        <div style={{ marginLeft: 12, flex: 1 }}>
          <p style={txt(14, 20, 500, INK[900])}>Documentos em preparo</p>
          <p style={{ ...txt(13, 18, 400, INK[500]), marginTop: 2 }}>O médico ainda está finalizando. Eles aparecem aqui assim que forem assinados.</p>
        </div>
      </div>
    </div>
  );
}

function Label({ children }: { children: string }) {
  return <p style={{ ...txt(12, 16, 500, VIOLET[700]), textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 }}>{children}</p>;
}

function Conduct({ s }: { s: PostState }) {
  return (
    <div data-post="conduct" style={{ margin: '0 20px 24px', padding: 16, display: 'flex', flexDirection: 'column', gap: 18, background: MIST, borderRadius: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
        <p style={txt(20, 26, 700, INK[900], F.brand)}>Resumo</p>
      </div>
      <div data-post="guidance" style={{ padding: '0 4px' }}>
        <Label>Orientações</Label>
        <p style={txt(16, 24, 400, INK[900])}>{s.guidelines}</p>
      </div>
      <div data-post="meds" style={{ background: '#FFFFFF', borderRadius: 16, overflow: 'hidden' }}>
        {s.meds.map((m, i) => (
          <div key={m.key} style={{ display: 'flex', alignItems: 'center', padding: '12px 14px', borderTop: i === 0 ? 'none' : `1px solid ${INK[100]}` }}>
            <SoftTile icon="pill" size={32} />
            <div style={{ marginLeft: 12, flex: 1, minWidth: 0 }}>
              <p style={txt(15, 20, 500, INK[900])}>{m.name}</p>
              <p style={{ ...txt(13, 18, 400, INK[500]), marginTop: 2 }}>{m.detail}</p>
            </div>
          </div>
        ))}
        {s.exams.map((e, i) => (
          <div key={e} style={{ display: 'flex', alignItems: 'center', padding: '12px 14px', borderTop: i + s.meds.length === 0 ? 'none' : `1px solid ${INK[100]}` }}>
            <SoftTile icon="flask" size={32} />
            <p style={{ ...txt(15, 20, 500, INK[900]), marginLeft: 12, flex: 1 }}>{e}</p>
          </div>
        ))}
      </div>
      <div style={{ background: '#FFFFFF', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ minHeight: 52, display: 'flex', alignItems: 'center', padding: '12px 14px' }}>
          <SoftTile icon="stethoscope" size={32} />
          <div style={{ marginLeft: 12, flex: 1 }}>
            <p style={txt(15, 20, 500, INK[900])}>Diagnóstico</p>
            <p style={txt(13, 18, 400, INK[500])}>Toque para ver</p>
          </div>
          <Lucide name="chevronDown" size={18} color={INK[400]} />
        </div>
      </div>
    </div>
  );
}

const press = (on: boolean) => (on ? 'scale(0.97)' : 'none');

function AskAi({ s }: { s: PostState }) {
  return (
    <div data-post="ask" data-press="ask-ai" style={{ margin: '0 20px 24px', display: 'flex', alignItems: 'center', padding: 16, borderRadius: 20, background: '#FFFFFF', border: `1px solid ${VIOLET[200]}`, transform: press(s.pressed === 'ask-ai') }}>
      <AiOrb size={40} state="idle" t={s.t} />
      <div style={{ marginLeft: 12, flex: 1 }}>
        <p style={txt(15, 20, 500, INK[900])}>Perguntar à IA</p>
        <p style={{ ...txt(13, 18, 400, INK[500]), marginTop: 2 }}>Tire dúvidas sobre remédios, exames e o que foi registrado.</p>
      </div>
      <Lucide name="chevronRight" size={18} color={INK[300]} />
    </div>
  );
}

export function SectionLabel({ title, count }: { title: string; count?: number }) {
  return (
    <div style={{ margin: '0 20px 10px', display: 'flex', alignItems: 'baseline' }}>
      <p style={txt(14, 20, 500, T.foregroundBody)}>{title}</p>
      {count === undefined ? null : <p style={{ ...txt(13, 18, 500, INK[400]), marginLeft: 8 }}>{count}</p>}
    </div>
  );
}

const DOC_ICON: Record<PostDoc['kind'], LucideName | AfterIconName> = { receita: 'pill', exame: 'flask', prontuario: 'fileText' };

function DocTile({ doc, pressed }: { doc: PostDoc; pressed: boolean }) {
  return (
    <div data-doc={doc.key} data-press={`doc-${doc.key}`} style={{ width: 156, height: 112, boxSizing: 'border-box', borderRadius: 20, background: '#FFFFFF', padding: 14, display: 'flex', flexDirection: 'column', transform: press(pressed) }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <SoftTile icon={DOC_ICON[doc.kind]} size={36} />
        <div style={{ width: 44, height: 44, marginRight: -6, marginTop: -6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AfterIcon name="share" size={18} color={INK[500]} />
        </div>
      </div>
      <p style={{ ...txt(14, 18, 700, INK[900]), marginTop: 'auto', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.title}</p>
      <p style={{ ...txt(12, 16, 400, INK[500]), marginTop: 4 }}>{doc.issued}</p>
    </div>
  );
}

function Docs({ s }: { s: PostState }) {
  const empty = 1 - clamp(s.docsP * 2);
  const tiles = clamp(s.docsP * 2 - 1);
  return (
    <div data-post="docs-section" style={{ marginBottom: 24 }}>
      <SectionLabel title="Documentos" count={s.docsP > 0.5 && s.docs.length > 0 ? s.docs.length : undefined} />
      {s.docsP < 0.5 ? (
        <div style={{ margin: '0 20px', display: 'flex', alignItems: 'center', padding: 16, borderRadius: 20, background: '#FFFFFF', opacity: empty }}>
          <SoftTile icon="folderOpen" />
          <p style={{ ...txt(14, 20, 400, INK[500]), marginLeft: 14, flex: 1 }}>Os documentos aparecem quando o médico assinar o prontuário.</p>
        </div>
      ) : (
        <div data-post="docs" style={{ display: 'flex', gap: 10, padding: '0 20px', width: 'max-content', opacity: tiles, transform: `translateY(${((1 - tiles) * 10).toFixed(2)}px)` }}>
          {s.docs.map((doc) => (
            <div key={doc.key} style={{ width: 156, display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
              <DocTile doc={doc} pressed={s.pressed === `doc-${doc.key}`} />
              {s.renewable.includes(doc.key) ? (
                <div data-press={`renew-${doc.key}`} style={{ borderRadius: 8, padding: '6px 12px', background: T.primary, transform: press(s.pressed === `renew-${doc.key}`) }}>
                  <span style={{ ...txt(14, 20, 500, '#FFFFFF'), whiteSpace: 'nowrap' }}>Solicitar renovação</span>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Banner({ id, icon, title, note, tone, pressed }: { id: string; icon: AfterIconName; title: string; note: string; tone: 'white' | 'violet'; pressed: boolean }) {
  const violet = tone === 'violet';
  return (
    <div data-post={id} data-press={id} style={{ margin: '0 20px 24px', display: 'flex', alignItems: 'center', padding: 16, borderRadius: 20, border: `1px solid ${violet ? VIOLET[200] : 'transparent'}`, background: violet ? VIOLET[50] : '#FFFFFF', opacity: pressed ? 0.9 : 1 }}>
      <div style={{ width: 36, height: 36, borderRadius: 18, background: violet ? VIOLET[500] : VIOLET[50], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <AfterIcon name={icon} size={17} color={violet ? '#FFFFFF' : VIOLET[600]} />
      </div>
      <div style={{ marginLeft: 12, flex: 1 }}>
        <p style={txt(14, 20, 500, INK[900])}>{title}</p>
        <p style={{ ...txt(13, 18, 400, INK[500]), marginTop: 2 }}>{note}</p>
      </div>
      <Lucide name="chevronRight" size={18} color={INK[300]} />
    </div>
  );
}

function RecordBlock() {
  const entries: { key: string; icon: LucideName; title: string }[] = [
    { key: 'record', icon: 'stethoscope', title: 'Prontuário completo' },
    { key: 'anamnese', icon: 'clipboardList', title: 'Sua anamnese' },
  ];
  return (
    <div style={{ marginBottom: 24 }}>
      <SectionLabel title="Registro da consulta" />
      <div style={{ margin: '0 20px', display: 'flex', gap: 10 }}>
        {entries.map((e) => (
          <div key={e.key} style={{ flex: 1, minHeight: 60, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: 12, borderRadius: 18, background: '#FFFFFF' }}>
            <SoftTile icon={e.icon} size={36} />
            <p style={{ ...txt(14, 18, 500, INK[900]), marginLeft: 10, flex: 1 }}>{e.title}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RatingPrompt() {
  return (
    <div style={{ margin: '0 20px 24px', display: 'flex', alignItems: 'center', padding: 16, borderRadius: 20, background: '#FFFFFF' }}>
      <div style={{ flex: 1 }}>
        <p style={txt(14, 20, 500, INK[900])}>Como foi o atendimento?</p>
        <p style={{ ...txt(12, 16, 400, INK[500]), marginTop: 2 }}>Sua nota ajuda outros pacientes a escolher.</p>
      </div>
      <div style={{ display: 'flex', gap: 3 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <AfterIcon key={n} name="star" size={17} color={INK[200]} fill={INK[200]} />
        ))}
      </div>
    </div>
  );
}

export function PostTopBar({ title, doctor, scrollY }: { title: string; doctor: { name: string; photo: string }; scrollY: number }) {
  const bar = clamp((scrollY - 40) / 56);
  const head = clamp((scrollY - 72) / 32);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SCREEN.top + 48, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: `${String(SCREEN.top)}px 20px 0`, zIndex: 10 }}>
      <div style={{ position: 'absolute', inset: 0, background: CANVAS, borderBottom: `1px solid ${INK[100]}`, opacity: bar }} />
      <div style={{ position: 'relative', width: 44, height: 44, marginLeft: -10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Lucide name="chevronLeft" size={24} color={INK[900]} strokeWidth={2.2} />
      </div>
      <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', gap: 8, opacity: head, transform: `translateY(${((1 - head) * 8).toFixed(2)}px)` }}>
        <Img src={staticFile(doctor.photo)} style={{ width: 28, height: 28, borderRadius: 14, objectFit: 'cover' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={txt(15, 20, 700, INK[900])}>{title}</p>
          <p style={txt(12, 16, 400, INK[500])}>{doctor.name}</p>
        </div>
      </div>
    </div>
  );
}

export function PostConsultation({ s }: { s: PostState }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: CANVAS, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, paddingTop: SCREEN.top + 48, transform: `translateY(${(-s.scrollY).toFixed(2)}px)` }}>
        <Hero s={s} />
        <PreparingBanner p={s.preparing} />
        <Conduct s={s} />
        <AskAi s={s} />
        <Docs s={s} />
        {s.renewal ? <Banner id="renewal" icon="refresh" title={s.renewal.title} note={s.renewal.note} tone="white" pressed={s.pressed === 'renewal'} /> : null}
        {s.reconsulta ? <Banner id="reconsulta" icon={s.reconsulta.kind === 'scheduled' ? 'rotateCcw' : 'calendarPlus'} title={s.reconsulta.title} note={s.reconsulta.note} tone={s.reconsulta.kind === 'scheduled' ? 'violet' : 'white'} pressed={s.pressed === 'reconsulta'} /> : null}
        <RecordBlock />
        <RatingPrompt />
      </div>
      <PostTopBar title="Consulta concluída" doctor={s.doctor} scrollY={s.scrollY} />
    </div>
  );
}

export type DocSheetState = { p: number; title: string; subtitle: string; painted: number; renew: boolean; pressed: string | null };

export const SHEET_TOP = SCREEN.top + 10;

export function SheetBackdrop({ p, children }: { p: number; children: ReactNode }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000000' }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 12 * p, transform: `translateY(${(SCREEN.top * 0.3 * p).toFixed(2)}px) scale(${(1 - 0.07 * p).toFixed(4)})`, transformOrigin: '50% 0' }}>
        {children}
        <div style={{ position: 'absolute', inset: 0, background: '#0D0C12', opacity: 0.28 * p }} />
      </div>
    </div>
  );
}

function SkeletonPage() {
  const bar = (w: string, h: number, mt: number) => <div style={{ width: w, height: h, borderRadius: h / 2, background: INK[200], marginTop: mt }} />;
  return (
    <div style={{ margin: '16px 20px 0', borderRadius: 4, background: '#FFFFFF', padding: 24, minHeight: 420, boxSizing: 'border-box' }}>
      {bar('62%', 16, 0)}
      {bar('88%', 10, 24)}
      {bar('94%', 10, 10)}
      {bar('76%', 10, 10)}
      {bar('90%', 10, 28)}
      {bar('84%', 10, 10)}
    </div>
  );
}

export function DocSheet({ s, children }: { s: DocSheetState; children: ReactNode }) {
  if (s.p <= 0) return null;
  const footer = s.renew ? 34 + 12 + 52 : 0;
  return (
    <div data-sheet style={{ position: 'absolute', left: 0, right: 0, top: SHEET_TOP, bottom: 0, background: '#FFFFFF', borderRadius: '12px 12px 0 0', overflow: 'hidden', transform: `translateY(${((1 - s.p) * (SCREEN.h - SHEET_TOP + 20)).toFixed(2)}px)`, zIndex: 40 }}>
      <div style={{ width: 36, height: 5, borderRadius: 9999, background: T.borderStrong, margin: '6px auto 0' }} />
      <div style={{ minHeight: 60, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 20px 12px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ ...txt(18, 24, 700, T.foreground), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</p>
          <p style={txt(13, 18, 400, T.mutedForeground)}>{s.subtitle}</p>
        </div>
        <div data-press="doc-share" style={{ width: 36, height: 36, borderRadius: 9999, background: T.muted, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AfterIcon name="share" size={18} color={INK[900]} strokeWidth={2.2} />
        </div>
        <div data-press="doc-close" style={{ width: 36, height: 36, borderRadius: 9999, background: T.muted, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AfterIcon name="x" size={18} color={T.foreground} strokeWidth={2.2} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 71, bottom: footer, background: INK[100], overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 12, top: 12, opacity: s.painted }}>{children}</div>
        {s.painted < 1 ? (
          <div style={{ position: 'absolute', inset: 0, background: INK[100], opacity: 1 - s.painted }}>
            <SkeletonPage />
          </div>
        ) : null}
        <div style={{ position: 'absolute', right: 16, bottom: s.renew ? 16 : 42, height: 44, boxSizing: 'border-box', padding: '0 2px', display: 'flex', alignItems: 'center', borderRadius: 22, background: 'rgba(255,255,255,0.96)', border: `0.5px solid ${INK[200]}`, boxShadow: '0 4px 12px rgba(23,21,30,0.08)', opacity: s.painted }}>
          <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}>
            <AfterIcon name="minus" size={18} color={INK[900]} strokeWidth={2.2} />
          </div>
          <div style={{ minWidth: 48, display: 'flex', justifyContent: 'center' }}>
            <span style={{ ...txt(13, 18, 500, INK[900]), fontVariantNumeric: 'tabular-nums' }}>100%</span>
          </div>
          <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AfterIcon name="plus" size={18} color={INK[900]} strokeWidth={2.2} />
          </div>
        </div>
      </div>
      {s.renew ? (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '12px 20px 34px', background: '#FFFFFF' }}>
          <div data-press="doc-renew" style={{ height: 52, borderRadius: 16, background: T.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: press(s.pressed === 'doc-renew') }}>
            <span style={txt(16, 22, 500, '#FFFFFF')}>Solicitar renovação</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
