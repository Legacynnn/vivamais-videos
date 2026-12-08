import type { ReactNode } from 'react';
import { FONT as JFONT } from '../../jornada/kit/brand';
import { PushNotification, NOTIF } from '../../jornada/ports/PhoneLock';
import { ReceitaPage } from '../../jornada/ports/PhoneDoc';
import type { Device } from '../../prontuario/kit/Lift';
import { pressedAt } from '../../prontuario/kit/Tap';
import { EASE, lerp, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef } from '../beats';
import { Badge, Lift, enter, laneAt, stage, useFontsReady, type Stage } from './fx';
import { PhoneBeat, lerpDevice, type Focus } from './kit';
import { DocSheet, PostConsultation, SheetBackdrop, type PostState } from './ports/PatientAfter';
import { CompanyHome } from './ports/PatientAfterHome';
import { RenewalCheckout, RenewalList, RenewalSuccess, type RenewalStatus } from './ports/PatientAfterRenewal';
import { DRUG } from './story';
import { COLABORADOR, POST, RECEITA_RETEXT, RENOVACAO, RETORNO_SLOT } from './story-depois';
import { DOC } from './story-paciente';

const fb = (c: BeatCtx, k: number) => Math.round(c.frames * k);

function when(c: BeatCtx, words: readonly string[], fallback: number, after: number) {
  const hits: number[] = [];
  for (const word of words) for (let n = 0; n < 6; n += 1) {
    const at = c.cue(word, -1, n);
    if (at >= after) hits.push(at);
  }
  return hits.length > 0 ? Math.min(...hits) : Math.max(after, fallback);
}

const out = (f: number, at: number, len = 14) => ramp(f, at, at + len, EASE.in);

const byPost = (key: string) => (el: HTMLElement) => el.querySelector<HTMLElement>(`[data-post="${key}"]`);

function track(f: number, keys: readonly (readonly [number, number])[], len = 22) {
  let y = keys[0]?.[1] ?? 0;
  for (let i = 1; i < keys.length; i += 1) y = lerp(y, keys[i][1], ramp(f, keys[i][0], keys[i][0] + len, EASE.inOut));
  return y;
}

function pan(c: BeatCtx, keys: readonly (readonly [number, Focus])[], len = 24): { device: Device; st: Stage } {
  const stages = keys.map(([, focus]) => stage(c, focus));
  let device = stages[0].device;
  let st = stages[0];
  for (let i = 1; i < keys.length; i += 1) {
    const p = ramp(c.f, keys[i][0], keys[i][0] + len, EASE.inOut);
    device = lerpDevice(device, stages[i].device, p);
    if (p >= 0.5) st = stages[i];
  }
  return { device, st };
}

const typed = (text: string, f: number, at: number, cps: number) => (f < at ? '' : text.slice(0, Math.min(text.length, Math.floor((f - at) * cps) + 1)));

function post(c: BeatCtx, over: Partial<PostState>): PostState {
  const docsP = over.docsP ?? 1;
  return {
    t: c.f,
    doctor: DOC,
    meta: POST.meta,
    stats: [
      { key: 'docs', value: POST.docs.length, label: 'documentos', p: docsP },
      { key: 'meds', value: POST.meds.length, label: 'remédio', p: 1 },
      { key: 'exams', value: POST.exams.length, label: 'exames', p: 1 },
    ],
    preparing: 0,
    guidelines: POST.guidelines,
    meds: POST.meds,
    exams: POST.exams,
    docs: POST.docs,
    docsP,
    renewable: [],
    renewal: null,
    reconsulta: null,
    scrollY: 0,
    pressed: null,
    ...over,
  };
}

const SCROLL = { conduct: 246, docs: 780, renew: 860, retorno: 790 } as const;

const W = 390;

function Stack({ f, layers }: { f: number; layers: readonly { at: number; node: ReactNode }[] }) {
  const ps = layers.map((l, i) => (i === 0 ? 1 : ramp(f, l.at, l.at + 24, EASE.morph)));
  let top = 0;
  ps.forEach((p, i) => {
    if (p > 0) top = i;
  });
  return (
    <>
      {layers.map((l, i) => {
        if (i < top - 1 || i > top) return null;
        const next = ps[i + 1] ?? 0;
        const x = (1 - ps[i]) * W - next * 0.3 * W;
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, transform: `translateX(${x.toFixed(2)}px)`, boxShadow: i > 0 && ps[i] < 1 ? '-8px 0 24px rgba(13,12,18,0.12)' : 'none' }}>
            {l.node}
            {next > 0 ? <div style={{ position: 'absolute', inset: 0, background: '#0D0C12', opacity: 0.1 * next }} /> : null}
          </div>
        );
      })}
    </>
  );
}

function PosConsulta({ c }: { c: BeatCtx }) {
  const f = c.f;
  useFontsReady();
  const pushAt = when(c, ['celular', 'app', 'notificacao', 'avisa'], fb(c, 0.1), 18);
  const ready = pushAt + 18;
  const pushOut = pushAt + 74;
  const resumo = when(c, ['resumo'], fb(c, 0.3), pushAt + 58);
  const orient = when(c, ['orientacoes', 'orientacao'], fb(c, 0.5), resumo + 50);
  const docs = when(c, ['receita', 'documentos', 'documento'], fb(c, 0.72), orient + 50);
  const st = stage(c, { a: 40, b: 640 });
  const { u, device } = st;
  const pushP = ramp(f, pushAt, pushAt + 16, EASE.out) * (1 - out(f, pushOut));
  const s = post(c, {
    preparing: 1 - ramp(f, ready, ready + 18, EASE.inOut),
    docsP: ramp(f, ready + 8, ready + 30, EASE.out),
    scrollY: track(f, [
      [0, 0],
      [resumo - 6, SCROLL.conduct],
      [docs - 4, SCROLL.docs],
    ]),
  });
  return (
    <PhoneBeat
      c={c}
      device={device}
      time={POST.generated.slice(-5)}
      extra={(root) => (
        <>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-push]')} from={pushAt + 16} to={pushOut - 14} at={laneAt(st, c, st.lane.h * 0.08)} scale={1.25} pad={4} radius={24} />
          <Lift root={root} device={device} f={f} find={byPost('meds')} from={resumo + 18} to={orient - 6} at={laneAt(st, c, st.lane.h * 0.08)} scale={1.16} pad={10} radius={18} badge={<Badge u={u} p={enter(f, resumo + 30)}>Do prontuário</Badge>} />
          <Lift root={root} device={device} f={f} find={byPost('guidance')} from={orient + 6} to={docs - 8} at={laneAt(st, c, st.lane.h * 0.1)} scale={1.2} pad={14} radius={18} />
          <Lift root={root} device={device} f={f} find={byPost('docs')} from={docs + 26} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.1} pad={10} radius={24} badge={<Badge u={u} p={enter(f, docs + 38)}>Assinados pela médica</Badge>} />
        </>
      )}
    >
      <PostConsultation s={s} />
      {pushP > 0 ? (
        <div style={{ position: 'absolute', left: NOTIF.x, top: 52, zIndex: 60, opacity: Math.min(1, pushP * 2), transform: `translateY(${((1 - pushP) * -110).toFixed(2)}px)` }}>
          <div data-push style={{ borderRadius: 24 }}>
            <PushNotification when="agora" />
          </div>
        </div>
      ) : null}
    </PhoneBeat>
  );
}

const PAGE_K = 366 / 595;

const unscale = (clone: HTMLElement) => {
  Object.assign(clone.style, { position: 'relative', left: 'auto', right: 'auto', bottom: 'auto', top: 'auto', width: '471px', transform: `scale(${PAGE_K.toFixed(5)})`, transformOrigin: '0 0', fontFamily: JFONT.body, fontSize: '10px', lineHeight: '1.55', color: '#17151E', background: '#FFFFFF' });
};

function ReceitaBeat({ c }: { c: BeatCtx }) {
  const f = c.f;
  useFontsReady();
  const tap = when(c, ['receita'], fb(c, 0.18), 30);
  const open = tap + 2;
  const sheet = ramp(f, open, open + 24, EASE.morph);
  const painted = ramp(f, open + 26, open + 36, EASE.out);
  const farm = when(c, ['farmacia'], fb(c, 0.48), open + 52);
  const sign = when(c, ['assinada', 'assinatura', 'valida', 'validar'], farm + 70, farm + 58);
  const st = stage(c, { a: 60, b: 660 });
  const { u, device } = st;
  const s = post(c, { scrollY: SCROLL.docs, pressed: pressedAt(f, [[tap, 'doc-receita']]) });
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="15:06"
      bar={sheet > 0.5 ? 'light' : 'dark'}
      retext={RECEITA_RETEXT}
      taps={[{ T: tap, at: 'doc-receita', ax: 0.4, ay: 0.55 }]}
      extra={(root) => (
        <>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-sheet] [data-med]')?.parentElement ?? null} from={farm} to={sign - 6} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.75} pad={8} radius={14} clean={unscale} badge={<Badge u={u} p={enter(f, farm + 12)}>Pronta para a farmácia</Badge>} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-sheet] [data-sign]')} from={sign + 4} at={laneAt(st, c, st.lane.h * 0.14)} scale={1.75} pad={8} radius={14} clean={unscale} badge={<Badge u={u} p={enter(f, sign + 16)}>Assinatura digital ICP-Brasil</Badge>} />
        </>
      )}
    >
      <SheetBackdrop p={sheet}>
        <PostConsultation s={s} />
      </SheetBackdrop>
      <DocSheet s={{ p: sheet, title: POST.docs[0].title, subtitle: POST.generated, painted, renew: false, pressed: null }}>
        <ReceitaPage />
      </DocSheet>
    </PhoneBeat>
  );
}

function Renovacao({ c }: { c: BeatCtx }) {
  const f = c.f;
  useFontsReady();
  const renew = when(c, ['renovar', 'renova', 'renovacao'], fb(c, 0.12), 30);
  const tapRenew = renew + 40;
  const nav1 = tapRenew + 2;
  const typeAt = when(c, ['como', 'conta', 'estou'], nav1 + 34, nav1 + 30);
  const cps = 1.7;
  const typeEnd = typeAt + Math.ceil(RENOVACAO.note.length / cps);
  const scrollAt = typeEnd + 10;
  const pay = when(c, ['paga', 'pagamento', 'pix', 'pago'], fb(c, 0.5), scrollAt + 34);
  const nav2 = pay + 4;
  const trackAt = when(c, ['acompanha', 'acompanhar', 'medico'], fb(c, 0.7), nav2 + 56);
  const nav3 = trackAt + 2;
  const approve = when(c, ['aprova', 'aprovou', 'assina', 'pronta'], fb(c, 0.86), nav3 + 40);
  const status: RenewalStatus = f >= approve + 30 ? 'issued' : f >= approve ? 'approved' : 'pending';
  const F1 = { a: 60, b: 660 };
  const F2 = { a: 200, b: 844, align: 'bottom' as const };
  const { device, st } = pan(c, [
    [0, F1],
    [scrollAt, F2],
    [nav3 - 4, { a: 40, b: 640 }],
  ]);
  const { u } = st;
  const pressed = pressedAt(f, [
    [tapRenew, 'renewal'],
    [pay, 'pay'],
    [trackAt, 'track'],
  ]);
  const note = typed(RENOVACAO.note, f, typeAt, cps);
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="09:40"
      taps={[
        { T: tapRenew, at: 'renewal', ax: 0.5, ay: 0.5 },
        { T: typeAt - 2, at: 'note', ax: 0.4, ay: 0.3 },
        { T: pay, at: 'pay', ax: 0.5, ay: 0.5 },
        { T: trackAt, at: 'track', ax: 0.5, ay: 0.5 },
      ]}
      extra={(root) => (
        <>
          <Lift root={root} device={device} f={f} find={byPost('renewal')} from={renew} to={tapRenew - 12} at={laneAt(st, c, st.lane.h * 0.1)} scale={1.18} pad={8} radius={22} badge={<Badge u={u} p={enter(f, renew + 12)}>Sem nova consulta</Badge>} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-renew="note"]')} from={typeEnd - 6} to={scrollAt + 2} at={laneAt(st, c, st.lane.h * 0.1)} scale={1.1} pad={4} radius={22} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-renew="values"]')} from={scrollAt + 26} to={pay - 8} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.12} pad={4} radius={22} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-renew="row"]')} from={nav3 + 26} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.12} pad={6} radius={24} />
        </>
      )}
    >
      <Stack
        f={f}
        layers={[
          { at: 0, node: <PostConsultation s={post(c, { scrollY: SCROLL.renew, renewable: ['receita'], renewal: { title: 'Renove esta receita', note: RENOVACAO.banner }, pressed })} /> },
          {
            at: nav1,
            node: (
              <RenewalCheckout
                s={{
                  doctor: DOC,
                  classLabel: RENOVACAO.classLabel,
                  anchor: RENOVACAO.anchor,
                  item: { title: DRUG, dosage: RENOVACAO.dosage },
                  note,
                  caret: f >= typeAt - 2 && f < scrollAt && (f < typeEnd || Math.floor(f / 8) % 2 === 0),
                  ready: note.length > 0 ? 1 : 0,
                  price: RENOVACAO.price,
                  scrollY: track(f, [[0, 0], [scrollAt, 280]]),
                  pressed,
                }}
              />
            ),
          },
          { at: nav2, node: <RenewalSuccess s={{ doctor: DOC.name, items: DRUG, mark: ramp(f, nav2 + 10, nav2 + 28, EASE.out), pressed }} /> },
          { at: nav3, node: <RenewalList s={{ doctor: DOC, meta: `${RENOVACAO.created} · ${RENOVACAO.price}`, items: DRUG, status, deadline: RENOVACAO.deadline, pressed }} /> },
        ]}
      />
    </PhoneBeat>
  );
}

function Retorno({ c }: { c: BeatCtx }) {
  const f = c.f;
  useFontsReady();
  const kind = c.opts.estado === 'offer' ? 'offer' : 'scheduled';
  const slot = { kind, ...RETORNO_SLOT[kind] } as const;
  const ret = when(c, ['retorno'], fb(c, 0.16), 24);
  const free = when(c, ['custo', 'gratis', 'gratuito', 'marca'], fb(c, 0.48), ret + 40);
  const st = stage(c, { a: 120, b: 720 });
  const { u, device } = st;
  const s = post(c, { reconsulta: slot, scrollY: track(f, [[0, SCROLL.docs - 300], [ret - 8, SCROLL.retorno]], 26) });
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="15:10"
      extra={(root) => (
        <Lift root={root} device={device} f={f} find={byPost('reconsulta')} from={ret + 22} at={laneAt(st, c, st.lane.h * 0.14)} scale={1.2} pad={8} radius={22} badge={<Badge u={u} p={enter(f, free)}>{kind === 'scheduled' ? 'Sem custo' : 'Quem marca é a médica'}</Badge>} />
      )}
    >
      <PostConsultation s={s} />
    </PhoneBeat>
  );
}

function Clima({ c }: { c: BeatCtx }) {
  const f = c.f;
  useFontsReady();
  const card = when(c, ['como', 'hoje', 'esta'], fb(c, 0.08), 18);
  const score = when(c, ['responde', 'nota', 'oito', 'marca'], fb(c, 0.3), card + 36);
  const commentAt = when(c, ['comenta', 'comentario', 'escreve'], score + 26, score + 22);
  const cps = 1.4;
  const commentEnd = commentAt + Math.ceil(COLABORADOR.comment.length / cps);
  const privacy = when(c, ['empresa', 'nome', 'anonimo', 'chefe'], fb(c, 0.52), commentEnd + 8);
  const send = when(c, ['envia', 'enviar', 'manda', 'pronto'], fb(c, 0.76), privacy + 46);
  const saved = ramp(f, send + 4, send + 30, EASE.inOut);
  const st = stage(c, { a: 60, b: 700 });
  const { u, device } = st;
  const pressed = pressedAt(f, [
    [score, `score-${String(COLABORADOR.score)}`],
    [send, 'enviar'],
  ]);
  return (
    <PhoneBeat
      c={c}
      device={device}
      time={COLABORADOR.time}
      bar="light"
      taps={[
        { T: score, at: `score-${String(COLABORADOR.score)}`, ax: 0.5, ay: 0.5 },
        { T: commentAt - 2, at: 'comment', ax: 0.3, ay: 0.4 },
        { T: send, at: 'enviar', ax: 0.5, ay: 0.5 },
      ]}
      extra={(root) => (
        <>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-clima="scores"]')} from={score + 10} to={commentAt - 6} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.25} pad={10} radius={20} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-clima="privacy"]')} from={privacy} to={send - 8} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.3} pad={12} radius={18} badge={<Badge u={u} p={enter(f, privacy + 12)}>Comentário sem o seu nome</Badge>} />
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-clima="saved"]')} from={send + 36} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.2} pad={8} radius={18} />
        </>
      )}
    >
      <CompanyHome
        s={{
          t: f,
          name: COLABORADOR.name,
          first: COLABORADOR.first,
          company: COLABORADOR.company,
          score: f >= score - 2 ? COLABORADOR.score : null,
          comment: typed(COLABORADOR.comment, f, commentAt, cps),
          caret: f >= commentAt - 2 && f < send && (f < commentEnd || Math.floor(f / 8) % 2 === 0),
          saved,
          scrollY: track(f, [[0, 0], [card, 170]], 26),
          pressed,
        }}
      />
    </PhoneBeat>
  );
}

export const PACIENTE_DEPOIS_BEATS: BeatDef[] = [
  {
    id: 'pos-consulta',
    label: 'Paciente: tudo no app depois',
    hint: 'Pós-consulta da Maria: push "Documento assinado disponível", os documentos chegam, Resumo (losartana e exames), Orientações e a lista de documentos. Deixas: celular / app → push; resumo → remédio e exames; orientações → texto; receita / documentos → documentos.',
    group: 'Paciente depois',
    audience: 'paciente',
    frames: 390,
    render: (c) => <PosConsulta c={c} />,
  },
  {
    id: 'receita-paciente',
    label: 'Paciente: receita no celular',
    hint: 'Nos Documentos do pós-consulta, toca na Receita simples; a receita assinada de losartana abre no celular, com destaque no remédio e na assinatura digital. Deixas: receita → abre; farmácia → remédio; assinada / assinatura → assinatura.',
    group: 'Paciente depois',
    audience: 'paciente',
    frames: 300,
    render: (c) => <ReceitaBeat c={c} />,
  },
  {
    id: 'renovacao-paciente',
    label: 'Paciente: renovar a receita',
    hint: 'Banner "Renove esta receita" → Confirmar (Medicamentos, "Como você está?", Pix, Valores) → Pagar → "Pedido enviado" → Renovações de receita: "Com o médico" até "Receita pronta". Deixas: renovar → banner; como / conta → texto; paga / pix → pagar; acompanha → pedidos; aprova / pronta → status.',
    group: 'Paciente depois',
    audience: 'paciente',
    frames: 480,
    render: (c) => <Renovacao c={c} />,
  },
  {
    id: 'retorno-paciente',
    label: 'Paciente: retorno sem custo',
    hint: 'No pós-consulta, o banner "Retorno agendado · 12 de setembro, às 10:30, sem custo." (ou, na opção offer, "Precisa de um retorno?"). Deixas: retorno → banner; sem custo / grátis → destaque.',
    group: 'Paciente depois',
    audience: 'paciente',
    frames: 240,
    sample: { estado: 'scheduled' },
    opts: [{ key: 'estado', label: 'Estado', kind: 'select', options: ['scheduled', 'offer'] }],
    render: (c) => <Retorno c={c} />,
  },
  {
    id: 'colaborador-clima',
    label: 'Colaborador: como você está hoje?',
    hint: 'Home do colaborador (Rafael, Construtora Horizonte): card "Como você está hoje?", escolhe 8 (Bem), comenta e envia; vira "Hoje você marcou 8 de 10 · Bem". Deixas: como / hoje → card; nota / responde → toque; comenta → texto; empresa / nome → privacidade; envia → enviado.',
    group: 'Paciente depois',
    audience: 'paciente',
    frames: 330,
    render: (c) => <Clima c={c} />,
  },
];
