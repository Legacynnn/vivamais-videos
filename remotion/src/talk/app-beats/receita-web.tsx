import { useRef } from 'react';
import { SALA_A_END } from '../../jornada/scenes/SalaA';
import { Sala } from '../../jornada/ports/Sala';
import { ROOM_H, ROOM_W, type RecordBlock, type SalaState } from '../../jornada/ports/salaState';
import { streamed } from '../../jornada/kit/stream';
import { useMeasured } from '../../prontuario/kit/Lift';
import { Tap } from '../../prontuario/kit/Tap';
import { EASE, lerp, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';
import { useRetext } from './kit';
import { SHADOW } from './fx';
import { STORY_TEXT, TRANSCRIPT } from './story';

const HEARD = TRANSCRIPT[6];
const DRUG_NAME = 'Losartana potássica 50 mg';
const POSOLOGY = '1 cp · 1x ao dia, pela manhã · uso contínuo';
const COMO_USAR = 'Medir e anotar a pressão em casa. Dieta com pouco sal.';
const PROPOSAL_DRUG = `${DRUG_NAME} — ${POSOLOGY}`;

const RETEXT = [['CID principal · G44.2', 'CID principal · I10'], ...STORY_TEXT] as const;

type Box = { x: number; y: number; w: number; h: number };

const WIDE: Box = { x: 0, y: 0, w: ROOM_W, h: ROOM_H };
const MODAL: Box = { x: 284, y: 150, w: 712, h: 470 };
const RECORD: Box = { x: 12, y: 60, w: 700, h: 560 };
const FINAL: Box = { x: 120, y: 32, w: 1040, h: 736 };
const SIGN: Box = { x: 600, y: 80, w: 560, h: 688 };

const mix = (a: Box, b: Box, p: number): Box => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });

function timing(c: BeatCtx) {
  const heard = c.cue('prescrever', 20);
  const modal = Math.max(heard + 14, c.cue('losartana', 36) + 6);
  const lines = modal + 16;
  const apply = Math.max(lines + 84, c.cue('revisar', 100) + 30);
  const land = apply + 6;
  const fin = land + 74;
  const sign = fin + 64;
  const signed = sign + 30;
  return { heard, modal, lines, apply, land, fin, sign, signed };
}

type T = ReturnType<typeof timing>;

function camera(f: number, t: T): Box {
  const toModal = ramp(f, t.modal - 6, t.modal + 26, EASE.inOut);
  const toRecord = ramp(f, t.apply + 18, t.apply + 50, EASE.inOut);
  const toFinal = ramp(f, t.fin - 4, t.fin + 26, EASE.inOut);
  const toSign = ramp(f, t.fin + 34, t.fin + 64, EASE.inOut);
  let box = mix(WIDE, MODAL, toModal);
  box = mix(box, RECORD, toRecord);
  box = mix(box, FINAL, toFinal);
  return mix(box, SIGN, toSign);
}

function stateAt(f: number, t: T): SalaState {
  const s = structuredClone(SALA_A_END);
  s.frame = f;
  s.ai = null;
  s.plan = { ...s.plan, open: 0 };
  s.side = 'widget';
  const heardText = streamed(HEARD, f, t.heard, t.heard + 40);
  if (f >= t.heard) s.widget = { ...s.widget, lead: null, line: { at: '04:31', who: 'doctor', text: heardText || ' ', partial: heardText.length < HEARD.length } };
  const applied = f >= t.land;
  const receita: RecordBlock[] = applied
    ? [{ kind: 'drug', name: DRUG_NAME, posology: POSOLOGY }, { kind: 'heading', text: 'Como usar' }, { kind: 'text', text: COMO_USAR }]
    : [{ kind: 'drugLine', query: '' }, { kind: 'heading', text: 'Como usar' }];
  s.record = {
    ...s.record,
    scroll: lerp(s.record.scroll, 480, ramp(f, t.apply + 18, t.apply + 50, EASE.inOut)),
    drugSearch: null,
    posology: null,
    suggestion: null,
    sections: s.record.sections.map((section) =>
      section.id === 'receita' ? { ...section, blocks: receita, landed: applied ? 1 - ramp(f, t.land + 40, t.land + 90) : undefined } : section,
    ),
  };
  const closing = ramp(f, t.apply + 10, t.apply + 22, EASE.in);
  if (f >= t.modal && closing < 1) {
    const reveal = (text: string, from: number, len: number) => streamed(text, f, t.lines + from, t.lines + from + len) || ' ';
    s.modal = {
      kind: 'proposal',
      open: ramp(f, t.modal, t.modal + 16, EASE.out) * (1 - closing),
      section: 'Receita',
      count: 1,
      heard: HEARD,
      lines: [
        { text: reveal(PROPOSAL_DRUG, 0, 40), ghost: f < t.apply },
        { heading: true, text: 'Como usar' },
        { text: reveal(COMO_USAR, 36, 30), ghost: f < t.apply },
      ],
    };
  } else s.modal = null;
  s.toasts = f >= t.land && f < t.land + 90 ? [{ id: 'apply', kind: 'undo', text: '1 alteração no prontuário', enter: ramp(f, t.land, t.land + 12), leave: ramp(f, t.land + 74, t.land + 90) }] : [];
  s.finalize =
    f >= t.fin
      ? {
          open: ramp(f, t.fin, t.fin + 18, EASE.out),
          step: f >= t.signed ? 'done' : 'review',
          signing: f >= t.sign && f < t.signed,
          reviewOpen: false,
          reviews: [],
          reconsulta: false,
          minutes: 18,
          document: { name: 'Receita Simples', detail: DRUG_NAME, lines: [`1. ${DRUG_NAME}`, 'Tomar 1 comprimido por via oral, 1 vez ao dia, pela manhã. Uso contínuo.', COMO_USAR] },
          scroll: 0,
        }
      : null;
  const press = (at: number, id: string) => (f >= at - 4 && f < at + 6 ? id : null);
  s.pressed = press(t.apply, 'proposal-apply') ?? press(t.sign, 'finalize-primary');
  s.hover = f >= t.apply - 16 && f < t.apply ? 'proposal-apply' : f >= t.sign - 16 && f < t.sign ? 'finalize-primary' : null;
  return s;
}

function area(c: BeatCtx): Box {
  const tall = c.h >= c.w * 1.4;
  if (tall) return { x: 28, y: 96, w: c.w - 56, h: c.h * 0.72 };
  return { x: 32, y: 48, w: c.w - 64, h: c.h - 96 };
}

function ReceitaWeb({ c }: { c: BeatCtx }) {
  const f = c.f;
  const t = timing(c);
  const root = useRef<HTMLDivElement>(null);
  useRetext(root, RETEXT);
  const live = [f >= t.apply - 30 && f < t.apply + 10 ? '[data-press="proposal-apply"]' : null, f >= t.sign - 30 && f < t.sign + 10 ? '[data-press="finalize-primary"]' : null];
  const rects = useMeasured(root, live, f);
  const a = area(c);
  const cam = camera(f, t);
  const k = Math.min(a.w / cam.w, a.h / cam.h);
  const cx = cam.x + cam.w / 2;
  const cy = cam.y + cam.h / 2;
  const ox = a.x + a.w / 2 - cx * k;
  const oy = a.y + a.h / 2 - cy * k;
  const left = Math.max(a.x, ox);
  const top = Math.max(a.y, oy);
  const right = Math.min(a.x + a.w, ox + ROOM_W * k);
  const bottom = Math.min(a.y + a.h, oy + ROOM_H * k);
  const rise = ramp(f, 0, 20, EASE.out);
  const taps = [
    { T: t.apply, r: rects[0] },
    { T: t.sign, r: rects[1] },
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: rise, transform: `translateY(${((1 - rise) * 40).toFixed(2)}px)` }}>
      <div style={{ position: 'absolute', left, top, width: right - left, height: bottom - top, overflow: 'hidden', borderRadius: 28, boxShadow: SHADOW, background: '#ecebef' }}>
        <div ref={root} style={{ position: 'absolute', left: ox - left, top: oy - top, width: ROOM_W, height: ROOM_H, transform: `scale(${k.toFixed(5)})`, transformOrigin: '0 0' }}>
          <Sala state={stateAt(f, t)} />
        </div>
      </div>
      {taps.map(({ T, r }) =>
        r ? <Tap key={T} T={T} kind="cursor" frame={f} tone="dark" at={{ x: ox + (r.x + r.w * 0.5) * k, y: oy + (r.y + r.h * 0.55) * k }} /> : null,
      )}
    </div>
  );
}

export const RECEITA_WEB_BEATS: BeatDef[] = [
  {
    id: 'receita-web',
    label: 'Receita na plataforma web',
    hint: 'Sala de consulta web real: a IA ouve "vou prescrever losartana", propõe a receita (Como fica no prontuário), o médico aplica, a receita entra no prontuário e é assinada em Finalizar consulta. Deixas: prescrever, losartana, revisar. Dê 8 s ou mais (use respiros).',
    group: 'IA no consultório',
    audience: 'medico',
    frames: 330,
    render: (c) => <ReceitaWeb c={c} />,
  },
];
