import { useLayoutEffect, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Img, staticFile } from 'remotion';
import { Tick02Icon } from '@hugeicons/core-free-icons';
import { pressedAt } from '../../prontuario/kit/Tap';
import { Finish, type FinishState } from '../../prontuario/ports/Finish';
import { HugeIcon } from '../../prontuario/ports/HugeIcon';
import { F, T } from '../../prontuario/ports/mobile';
import { COLOR, EASE, clamp01, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';
import { BEZEL, PHONE_W } from '../../jornada/ports/PhoneShell';
import { Badge, Lift, enter, laneAt, stage, type Stage } from './fx';
import { PhoneBeat, lerpDevice, useHost } from './kit';
import { DRUG } from './story';

const rowOf = (root: HTMLElement, name: string) => {
  const p = [...root.querySelectorAll('p')].find((el) => el.textContent === name);
  return p?.parentElement?.parentElement?.parentElement ?? null;
};

function useRowFx(root: RefObject<HTMLElement | null>, fx: readonly (readonly [string, number])[]) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    for (const [name, p] of fx) {
      const row = rowOf(el, name);
      if (!row) continue;
      row.style.opacity = p.toFixed(3);
      row.style.transform = `translateY(${((1 - p) * 14).toFixed(2)}px)`;
    }
  });
}

const finish = (f: number, over: Partial<FinishState>): FinishState => ({
  t: f,
  scrollY: 0,
  review: 'idle',
  findingIn: 1,
  sign: 'idle',
  step: 2,
  stepSwap: 1,
  bandSlot: 0,
  enterX: 1,
  pushedAway: 0,
  pressed: null,
  ...over,
});

const R = { receita: [20, 32] as const, prontuario: [26, 38] as const, pan: [8, 32] as const, lift: 38, assinar: 112, finishing: 126 };

function receitaTiming(c: BeatCtx) {
  const row = c.cue('losartana', R.receita[0]);
  const lift = Math.max(row + 16, c.cue('receita', R.lift));
  const assinar = Math.max(lift + 30, c.cue('assinar', R.assinar));
  return { receita: [row, row + 16] as const, prontuario: [row + 6, row + 22] as const, pan: [R.pan[0], Math.max(R.pan[1], lift)] as const, lift, assinar, finishing: assinar + 14 };
}

type RT = ReturnType<typeof receitaTiming>;

function RowFx({ root, f, R }: { root: RefObject<HTMLDivElement | null>; f: number; R: RT }) {
  useRowFx(root, [
    ['Receita Simples', ramp(f, R.receita[0], R.receita[1], EASE.out)],
    ['Prontuário completo', ramp(f, R.prontuario[0], R.prontuario[1], EASE.out)],
  ]);
  return null;
}

function Receita({ c }: { c: BeatCtx }) {
  const f = c.f;
  const R = receitaTiming(c);
  const st = stage(c, { a: 88, b: 700 });
  const top = st.device;
  const bottom = stage(c, { a: 300, b: 844, align: 'bottom' }, { kMax: top.k }).device;
  const pan = ramp(f, R.pan[0], R.pan[1], EASE.inOut);
  const device = lerpDevice(top, bottom, pan);
  const sign: FinishState['sign'] = f < R.assinar ? 'idle' : f < R.finishing ? 'signing' : 'finishing';
  const { u } = st;
  const ready = enter(f, R.lift + 8) * (1 - ramp(f, R.finishing - 4, R.finishing, EASE.in));
  const signed = enter(f, R.finishing);
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="14:48"
      taps={[{ T: R.assinar, at: 'assinar', tone: 'dark', ax: 0.5, ay: 0.6 }]}
      extra={(root) => (
        <>
          <RowFx root={root} f={f} R={R} />
          <Lift
            root={root}
            device={device}
            f={f}
            find={(el) => rowOf(el, 'Receita Simples')}
            from={R.lift}
            at={laneAt(st, c, st.lane.h * 0.1)}
            scale={1.32}
            pad={12}
            badge={
              <>
                {ready > 0 ? <Badge u={u} p={ready}>Pronta para assinar</Badge> : null}
                {signed > 0 ? (
                  <Badge u={u} p={signed}>
                    <HugeIcon icon={Tick02Icon} size={24 * u} strokeWidth={2.6} color={COLOR.white} />
                    Assinada
                  </Badge>
                ) : null}
              </>
            }
          />
        </>
      )}
    >
      <Finish s={finish(f, { sign, scrollY: 130 * pan, pressed: pressedAt(f, [[R.assinar, 'assinar']]) as FinishState['pressed'] })} />
    </PhoneBeat>
  );
}

const DOCS = [
  { name: 'Receita Simples', detail: `${DRUG} · 1 vez ao dia`, icon: 'prontuario/doc-receita.webp', at: -20 },
  { name: 'Atestado', detail: 'Afastamento de 1 dia, hoje', icon: 'jornada/desk-atestado.webp', at: -4 },
  { name: 'Pedido de exame', detail: 'Creatinina, potássio e glicemia', icon: 'jornada/desk-exames.webp', at: 16 },
  { name: 'Laudo médico', detail: 'Hipertensão arterial · I10', icon: 'jornada/desk-prontuario.webp', at: 30 },
  { name: 'Prontuário completo', detail: 'Com a evolução da consulta', icon: 'prontuario/doc-prontuario.png', at: 46 },
];

const ROW_MAX = 96;
const hairline = `0.5px solid ${T.border}`;
const label = (size: number, line: number, weight: number, color: string) => ({ fontFamily: F.text, fontSize: size, lineHeight: `${String(line)}px`, fontWeight: weight, color, margin: 0 });

type Doc = (typeof DOCS)[number];

function docsTiming(c: BeatCtx): Doc[] {
  const laudo = c.cue('qualquer', DOCS[3].at);
  const cues = [DOCS[0].at, c.cue('atestado', DOCS[1].at), c.cue('pedido', DOCS[2].at), laudo, Math.max(laudo + 10, c.cue('documento', DOCS[4].at))];
  return DOCS.map((d, i) => ({ ...d, at: cues[i] }));
}

function DocRows({ f, docs }: { f: number; docs: Doc[] }) {
  return (
    <>
      {docs.map((doc, index) => {
        const p = ramp(f, doc.at, doc.at + 16, EASE.out);
        const shown = clamp01((f - doc.at - 4) / 12);
        if (p <= 0) return null;
        return (
          <div key={doc.name} data-ab-row style={{ maxHeight: ROW_MAX * p, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: index === 0 ? 'none' : hairline, opacity: shown, transform: `translateY(${((1 - shown) * 10).toFixed(2)}px)` }}>
              <div style={{ flex: 1, minWidth: 0, minHeight: 60, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
                <Img src={staticFile(doc.icon)} width={36} height={36} style={{ display: 'block', flexShrink: 0, objectFit: 'contain' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ ...label(13, 18, 700, T.foreground), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</p>
                  <p style={{ ...label(12, 16, 400, T.mutedForeground), letterSpacing: 0.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.detail}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <HugeIcon icon={Tick02Icon} size={12} strokeWidth={2.5} color={T.successStrong} />
                  <span style={{ ...label(12, 16, 500, T.successStrong), letterSpacing: 0.1 }}>Assinado</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

function DocsPortal({ root, f, docs }: { root: RefObject<HTMLDivElement | null>; f: number; docs: Doc[] }) {
  const host = useHost(root, (el) => rowOf(el, 'Prontuário completo')?.parentElement ?? null, 'data-ab-docs');
  if (!host) return null;
  return (
    <>
      <style>{'[data-ab-docs] > div:not([data-ab-row]){display:none !important}'}</style>
      {createPortal(<DocRows f={f} docs={docs} />, host)}
    </>
  );
}

const docRow = (el: HTMLElement, name: string) => [...el.querySelectorAll<HTMLElement>('[data-ab-row]')].find((row) => row.querySelector('p')?.textContent === name) ?? null;

function Documentos({ c }: { c: BeatCtx }) {
  const f = c.f;
  const tall = c.h >= c.w * 1.4;
  const base = stage(c, { a: 0, b: 620 });
  const k = 1.6;
  const st: Stage = tall ? { ...base, device: { k, ox: c.w * 0.36 - (PHONE_W * k) / 2, oy: c.h * 0.52 - (BEZEL + 560) * k } } : base;
  const { u, device } = st;
  const scale = tall ? 1.1 : 1;
  const step = 84 * device.k * scale + (tall ? 22 : 16);
  const docs = docsTiming(c);
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="14:49"
      extra={(root) => (
        <>
          <DocsPortal root={root} f={f} docs={docs} />
          {docs.map((doc, i) => (
            <Lift key={doc.name} root={root} device={device} f={f} find={(el) => docRow(el, doc.name)} from={Math.max(6, doc.at + 8)} at={laneAt(st, c, st.lane.h * 0.03 + i * step)} scale={scale} pad={12} clean={(clone) => clone.firstElementChild instanceof HTMLElement && (clone.firstElementChild.style.borderTop = 'none')} />
          ))}
        </>
      )}
    >
      <Finish s={finish(f, { step: 3, sign: 'finishing' })} />
    </PhoneBeat>
  );
}

export const DOC_BEATS: BeatDef[] = [
  { id: 'receita', label: 'Receita pronta para assinar', hint: 'Finalizar consulta: a receita de losartana aparece pronta; toque em Assinar e finalizar.', group: 'Documentos', render: (c) => <Receita c={c} /> },
  { id: 'documentos', label: 'Documentos da consulta', hint: 'Consulta finalizada: receita, atestado, pedido de exame e prontuário entram um a um.', group: 'Documentos', render: (c) => <Documentos c={c} /> },
];
