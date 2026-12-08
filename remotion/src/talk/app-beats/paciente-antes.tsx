import { Img, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame } from 'remotion';
import { pressedAt } from '../../prontuario/kit/Tap';
import { EASE, ramp } from '../../kit/tokens';
import type { BeatCtx, BeatDef, BeatOpt } from '../beats';
import { Badge, Lift, laneAt, stage, useFontsReady } from './fx';
import { PhoneBeat, lerpDevice } from './kit';
import { AnamneseFill, chipId, type AnamneseStep } from './ports/PatientBeforeAnamnese';
import { BookingFlow, type Period } from './ports/PatientBeforeBooking';
import { PatientCall } from './ports/PatientBeforeCall';
import { PlantaoCalled, PlantaoHub, PlantaoQueue } from './ports/PatientBeforePlantao';
import { ANAMNESE_ANSWERS, BOOK_DAYS, BOOK_PICK, QUEUE } from './story-antes';
import { DOC } from './story-paciente';
import { PATIENT } from '../../jornada/kit/story';

function at(c: BeatCtx, words: readonly string[], fallback: number, after: number) {
  const hits: number[] = [];
  for (const word of words) for (let n = 0; n < 6; n += 1) {
    const hit = c.cue(word, -1, n);
    if (hit >= after) hits.push(hit);
  }
  return hits.length > 0 ? Math.min(...hits) : Math.max(after, fallback);
}

const fb = (c: BeatCtx, k: number) => Math.round(c.frames * k);

function BuscarAgendar({ c }: { c: BeatCtx }) {
  const f = c.f;
  const tapRow = at(c, ['julia', 'medica', 'doutora', 'perfil'], fb(c, 0.16), 44);
  const push = ramp(f, tapRow + 2, tapRow + 20, EASE.morph);
  const tapDay = at(c, ['quinta', 'dia'], fb(c, 0.34), tapRow + 44);
  const scrollAt = tapDay + 16;
  const tapTarde = at(c, ['tarde'], fb(c, 0.5), scrollAt + 34);
  const tapSlot = at(c, ['horario', 'horarios', 'duas'], fb(c, 0.6), tapTarde + 22);
  const tapBook = at(c, ['agenda', 'agendar', 'marca', 'marcar'], fb(c, 0.8), tapSlot + 46);
  const picked = f >= tapDay;
  const period: Period = f >= tapTarde ? 'tarde' : picked ? 'manha' : 'tarde';
  const slot = f >= tapSlot ? BOOK_PICK.slot : null;
  const top = stage(c, { a: 0, b: 640 });
  const st = stage(c, { a: 110, b: 864, align: 'bottom' });
  const device = lerpDevice(top.device, st.device, ramp(f, tapRow + 6, tapRow + 34, EASE.inOut));
  useFontsReady();
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="20:14"
      bar={push > 0.5 ? 'light' : 'dark'}
      taps={[
        { T: tapRow, at: 'doctor-julia', ax: 0.4 },
        { T: tapDay, at: 'day-2' },
        { T: tapTarde, at: 'period-tarde' },
        { T: tapSlot, at: `slot-${BOOK_PICK.slot}` },
        { T: tapBook, at: 'agendar' },
      ]}
      extra={(root) => (
        <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-pane="booking-bar"]')} from={tapSlot + 12} at={laneAt(st, c, st.lane.h * 0.1)} scale={1.25} pad={12} radius={18} />
      )}
    >
      <BookingFlow
        s={{
          push,
          rows: ramp(f, 4, 30, EASE.out),
          scroll: 250 * ramp(f, scrollAt, scrollAt + 26, EASE.inOut),
          strip: 72 * ramp(f, tapDay + 4, tapDay + 22, EASE.inOut),
          day: picked ? BOOK_PICK.day : 0,
          period,
          slot,
          dayTitle: picked ? BOOK_PICK.dayTitle : 'terça, 11 de agosto',
          when: slot ? BOOK_PICK.when : null,
          pressed: pressedAt(f, [
            [tapRow, 'doctor-julia'],
            [tapDay, 'day-2'],
            [tapTarde, 'period-tarde'],
            [tapSlot, `slot-${BOOK_PICK.slot}`],
            [tapBook, 'agendar'],
          ]),
        }}
      />
    </PhoneBeat>
  );
}

const typed = (text: string, f: number, start: number, cps: number) => text.slice(0, Math.max(0, Math.min(text.length, Math.floor((f - start) * cps))));

function anamneseTimes(c: BeatCtx) {
  const tapSym = at(c, ['sintomas', 'sintoma', 'cabeca'], fb(c, 0.07), 24);
  const next1 = tapSym + 18;
  const tapSince = at(c, ['semana', 'semanas', 'desde'], fb(c, 0.17), next1 + 18);
  const next2 = tapSince + 16;
  const tapWhere = at(c, ['onde'], next2 + 18, next2 + 16);
  const next3 = tapWhere + 14;
  const tapQuality = at(c, ['aperto', 'pressao'], fb(c, 0.33), next3 + 18);
  const tapWords = tapQuality + 14;
  const typeStart = tapWords + 6;
  const typeEnd = typeStart + Math.ceil(ANAMNESE_ANSWERS.words.length / 1.7);
  const tapLevel = at(c, ['dor', 'escala', 'nota'], fb(c, 0.52), typeEnd + 8);
  const next4 = tapLevel + 16;
  const allergyStart = next4 + 16;
  const allergyEnd = allergyStart + Math.ceil(ANAMNESE_ANSWERS.allergy.length / 0.9);
  const tapNoMeds = allergyEnd + 10;
  const next5 = at(c, ['compartilha', 'compartilhar', 'historico'], tapNoMeds + 16, tapNoMeds + 14);
  const tapSend = at(c, ['envia', 'enviar', 'manda', 'mandar'], fb(c, 0.86), next5 + 44);
  return { tapSym, next1, tapSince, next2, tapWhere, next3, tapQuality, tapWords, typeStart, typeEnd, tapLevel, next4, allergyStart, allergyEnd, tapNoMeds, next5, tapSend };
}

function Anamnese({ c }: { c: BeatCtx }) {
  const f = c.f;
  const t = anamneseTimes(c);
  const starts: readonly (readonly [AnamneseStep, number])[] = [
    ['sintomas', 0],
    ['inicio', t.next1 + 2],
    ['onde', t.next2 + 2],
    ['como', t.next3 + 2],
    ['saude', t.next4 + 2],
    ['share', t.next5 + 2],
    ['sent', t.tapSend + 4],
  ];
  const current = [...starts].reverse().find(([, s]) => f >= s) ?? starts[0];
  const step = current[0];
  const enter = current[1] === 0 ? 1 : ramp(f, current[1], current[1] + (step === 'sent' ? 14 : 9), EASE.out);
  const st = stage(c, { a: 0, b: 610 });
  const { device, u } = st;
  const share = (el: HTMLElement) => el.querySelector<HTMLElement>('[data-pane="share-head"]')?.parentElement ?? null;
  useFontsReady();
  const tapList: readonly (readonly [number, string])[] = [
    [t.tapSym, chipId(ANAMNESE_ANSWERS.symptom)],
    [t.next1, 'continuar'],
    [t.tapSince, chipId(ANAMNESE_ANSWERS.since)],
    [t.next2, 'continuar'],
    [t.tapWhere, chipId(ANAMNESE_ANSWERS.where)],
    [t.next3, 'continuar'],
    [t.tapQuality, chipId(ANAMNESE_ANSWERS.quality)],
    [t.tapWords, 'chip-palavras'],
    [t.tapLevel, `level-${String(ANAMNESE_ANSWERS.level)}`],
    [t.next4, 'continuar'],
    [t.tapNoMeds, chipId('Não uso remédios')],
    [t.next5, 'continuar'],
    [t.tapSend, 'enviar'],
  ];
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="19:42"
      taps={tapList.map(([T, id]) => ({ T, at: id }))}
      extra={(root) => (
        <>
          <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-pane="q-palavras"]')} from={t.typeStart + 2} to={t.tapLevel - 6} at={laneAt(st, c, st.lane.h * 0.14)} scale={1.25} pad={12} radius={18} />
          <Lift
            root={root}
            device={device}
            f={f}
            find={share}
            from={t.next5 + 14}
            to={t.tapSend - 8}
            at={laneAt(st, c, st.lane.h * 0.14)}
            scale={1.18}
            pad={8}
            radius={20}
            badge={<Badge u={u} p={ramp(f, t.next5 + 24, t.next5 + 36, EASE.out)}>Só esta consulta</Badge>}
          />
        </>
      )}
    >
      <AnamneseFill
        s={{
          plantao: false,
          doctorName: DOC.name,
          step,
          enter,
          symptom: f >= t.tapSym,
          since: f >= t.tapSince,
          where: f >= t.tapWhere,
          quality: f >= t.tapQuality,
          words: f >= t.tapWords,
          text: typed(ANAMNESE_ANSWERS.words, f, t.typeStart, 1.7),
          caret: f >= t.tapWords && f < t.tapLevel && (f < t.typeEnd || Math.floor(f / 8) % 2 === 0),
          level: f >= t.tapLevel ? ANAMNESE_ANSWERS.level : null,
          allergy: typed(ANAMNESE_ANSWERS.allergy, f, t.allergyStart, 0.9),
          allergyCaret: f >= t.allergyStart && f < t.tapNoMeds,
          noMeds: f >= t.tapNoMeds,
          scope: 'consultation',
          pressed: pressedAt(f, tapList),
        }}
      />
    </PhoneBeat>
  );
}

function Plantao({ c }: { c: BeatCtx }) {
  const f = c.f;
  const tapEnter = at(c, ['agora', 'plantao', 'entra', 'entrar'], fb(c, 0.14), 40);
  const up = ramp(f, tapEnter + 2, tapEnter + 24, EASE.morph);
  const r2 = at(c, ['fila', 'posicao'], fb(c, 0.36), tapEnter + 46);
  const r1 = at(c, ['proximo', 'vez', 'logo'], fb(c, 0.52), r2 + 36);
  const reserved = r1 + 34;
  const called = at(c, ['chamou', 'chama', 'chamado'], fb(c, 0.66), reserved + 22);
  const ready = called + 46;
  const tapCall = at(c, ['entra', 'entrar', 'chamada', 'consulta'], fb(c, 0.93), ready + 56);
  const roll2 = ramp(f, r2, r2 + 14, EASE.inOut);
  const roll1 = ramp(f, r1, r1 + 14, EASE.inOut);
  const q = f >= r1 ? { from: 2, to: 1, roll: roll1, wait: QUEUE[roll1 > 0.5 ? 2 : 1].wait } : { from: 3, to: 2, roll: roll2, wait: QUEUE[roll2 > 0.5 ? 1 : 0].wait };
  const isReady = f >= ready;
  const base = isReady ? ready : called;
  const hub = stage(c, { a: 0, b: 660 });
  const queue = stage(c, { a: 0, b: 610 });
  const st = stage(c, { a: 70, b: 864, align: 'bottom' });
  const device = lerpDevice(lerpDevice(hub.device, queue.device, up), st.device, ramp(f, called - 4, called + 22, EASE.inOut));
  const screen = f >= called ? 'called' : up >= 1 ? 'queue' : 'hub';
  useFontsReady();
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="03:12"
      bar={screen === 'queue' || (screen === 'hub' && up > 0.5) ? 'light' : 'dark'}
      taps={[
        { T: tapEnter, at: 'entrar' },
        { T: tapCall, at: 'entrar-chamada' },
      ]}
      extra={(root) => <Lift root={root} device={device} f={f} find={(el) => el.querySelector<HTMLElement>('[data-pane="atendimento"]')} from={ready + 26} to={tapCall - 10} at={laneAt(st, c, st.lane.h * 0.12)} scale={1.15} pad={8} radius={22} />}
    >
      {screen === 'called' ? (
        <PlantaoCalled
          s={{
            ready: isReady,
            hero: f >= ready ? 1 : ramp(f, called, called + 16, EASE.out),
            copy: ramp(f, base + 4, base + 20, EASE.out),
            panels: ramp(f, base + 10, base + 28, EASE.out),
            countdown: Math.max(1, 5 - Math.floor(Math.max(0, f - ready) / 30)),
            pressed: pressedAt(f, [[tapCall, 'entrar-chamada']]),
          }}
        />
      ) : (
        <>
          <PlantaoHub s={{ channel: 'video', pressed: pressedAt(f, [[tapEnter, 'entrar']]) }} />
          {up > 0 ? (
            <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(844 * (1 - up)).toFixed(2)}px)`, boxShadow: '0 -12px 28px rgba(34,8,74,.18)' }}>
              <PlantaoQueue s={{ t: f, ...q, reserved: f >= reserved }} />
            </div>
          ) : null}
        </>
      )}
    </PhoneBeat>
  );
}

const TALK_DEFAULT = 'talks/medico-ia/corpo-b.proxy.mp4@23.26';

function talkSource(opt: unknown) {
  const raw = typeof opt === 'string' && opt.trim() ? opt.trim() : TALK_DEFAULT;
  const [file, sec] = raw.split('@');
  return getStaticFiles().some((x) => x.name === file) ? { file, sec: Number(sec) || 0 } : null;
}

function Remote({ c }: { c: BeatCtx }) {
  const frame = useCurrentFrame();
  const src = talkSource(c.opts.self);
  if (!src) return <Img src={staticFile(DOC.photo)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%' }} />;
  return (
    <Sequence from={frame - Math.round(src.sec * c.fps) - c.f} layout="none">
      <OffthreadVideo src={staticFile(src.file)} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', transform: 'scale(1.25)', transformOrigin: '50% 30%' }} />
    </Sequence>
  );
}

function Maria({ c }: { c: BeatCtx }) {
  const frame = useCurrentFrame();
  return (
    <Sequence from={frame - Math.round(2 * c.fps) - (c.f % 330)} layout="none">
      <OffthreadVideo src={staticFile('jornada/maria-call.mp4')} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '88% 40%' }} />
    </Sequence>
  );
}

function ChamadaPaciente({ c }: { c: BeatCtx }) {
  const f = c.f;
  const badge = fb(c, 0.06);
  const tapChat = at(c, ['chat', 'mensagem', 'conversa'], fb(c, 0.17), 40);
  const sheet = ramp(f, tapChat + 2, tapChat + 22, EASE.morph);
  const tapAttach = at(c, ['manda', 'mandar', 'envia', 'enviar', 'medidas'], fb(c, 0.38), tapChat + 40);
  const tapDoc = tapAttach + 32;
  const picker = ramp(f, tapAttach + 2, tapAttach + 20, EASE.morph) * (1 - ramp(f, tapDoc + 4, tapDoc + 18, EASE.inOut));
  const fileAt = tapDoc + 16;
  const readAt = fileAt + 26;
  const reply = at(c, ['recebe', 'recebi', 'olhar', 'vejo'], fb(c, 0.8), fileAt + 64);
  const top = stage(c, { a: 0, b: 610 });
  const st = stage(c, { a: 254, b: 864, align: 'bottom' });
  const device = lerpDevice(top.device, st.device, ramp(f, tapChat + 2, tapChat + 26, EASE.inOut));
  useFontsReady();
  return (
    <PhoneBeat
      c={c}
      device={device}
      time="14:32"
      bar="light"
      taps={[
        { T: tapChat, at: 'chat' },
        { T: tapAttach, at: 'attach' },
        { T: tapDoc, at: 'attach-document', ax: 0.3 },
      ]}
      extra={(root) => (
        <Lift
          root={root}
          device={device}
          f={f}
          find={(el) => el.querySelector<HTMLElement>('[data-pane="chat-file"]')}
          from={fileAt + 18}
          to={reply - 4}
          at={laneAt(st, c, st.lane.h * 0.06)}
          scale={1.12}
          pad={10}
          radius={22}
          badge={<Badge u={st.u} p={ramp(f, fileAt + 28, fileAt + 40, EASE.out)}>Fica salvo na consulta</Badge>}
        />
      )}
    >
      <PatientCall
        s={{
          t: f,
          remote: <Remote c={c} />,
          self: <Maria c={c} />,
          doctorName: DOC.name,
          doctorPhoto: staticFile(DOC.photo),
          patientName: PATIENT.name,
          unread: f >= badge && f < tapChat + 4 ? 1 : 0,
          sheet,
          picker,
          ask: 1,
          file: ramp(f, fileAt, fileAt + 12, EASE.out),
          read: f >= readAt,
          reply: ramp(f, reply, reply + 12, EASE.out),
          typing: f >= readAt + 8 && f < reply,
          pressed: pressedAt(f, [
            [tapChat, 'chat'],
            [tapAttach, 'attach'],
            [tapDoc, 'attach-document'],
          ]),
        }}
      />
    </PhoneBeat>
  );
}

const SELF_OPT: BeatOpt = { key: 'self', label: 'Vídeo do médico na chamada (arquivo@segundo)', kind: 'text' };

export const PACIENTE_ANTES_BEATS: BeatDef[] = [
  {
    id: 'buscar-agendar',
    label: 'Achar médico e horário',
    hint: `Busca por Clínica geral, abre o perfil da Dra. Júlia, escolhe ${BOOK_DAYS[BOOK_PICK.day].wd} ${String(BOOK_DAYS[BOOK_PICK.day].d)}, tarde, ${BOOK_PICK.slot} e toca Agendar. Deixas: médica / perfil → abre o perfil; dia / quinta → dia; tarde → período; horário → horário; agendar / marca → Agendar.`,
    group: 'Paciente antes da consulta',
    audience: 'paciente',
    frames: 330,
    sample: {},
    render: (c) => <BuscarAgendar c={c} />,
  },
  {
    id: 'anamnese',
    label: 'Anamnese antes da consulta',
    hint: 'Maria responde a anamnese: dor de cabeça há mais de uma semana, aperto/pressão, "em casa a pressão deu 15 por 9,5", dor 5, alergia a penicilina; compartilha o histórico (Só esta consulta) e envia. Deixas: sintomas → dor de cabeça; semana → desde quando; aperto / pressão → como é a dor; dor → escala; compartilha → histórico; envia → enviada.',
    group: 'Paciente antes da consulta',
    audience: 'paciente',
    frames: 450,
    sample: {},
    render: (c) => <Anamnese c={c} />,
  },
  {
    id: 'plantao',
    label: 'Plantão 24h',
    hint: 'Hub do Plantão (vídeo) → Entrar → fila "Você é o 3º", 2º, 1º → "Um médico aceitou seu atendimento" → "É a sua vez!" com a Dra. Camila Rocha e contagem para a chamada. Pagamento e anamnese do plantão ficam fora (ver beat anamnese). Deixas: agora / plantão → Entrar; fila → 2º; próximo / vez → 1º; chamou → é a sua vez; entra → Entrar na chamada.',
    group: 'Paciente antes da consulta',
    audience: 'paciente',
    frames: 420,
    sample: {},
    render: (c) => <Plantao c={c} />,
  },
  {
    id: 'chamada-paciente',
    label: 'Chamada: lado do paciente',
    hint: 'Maria na videochamada com a médica (vídeo do médico do take). Abre o Chat, a médica pede as medidas de pressão, Maria anexa o PDF pelo clipe › Documento e a médica responde. Deixas: chat → abre o chat; manda / envia / medidas → anexar; recebi / olhar → resposta.',
    group: 'Paciente antes da consulta',
    audience: 'paciente',
    frames: 360,
    sample: {},
    opts: [SELF_OPT],
    render: (c) => <ChamadaPaciente c={c} />,
  },
];
