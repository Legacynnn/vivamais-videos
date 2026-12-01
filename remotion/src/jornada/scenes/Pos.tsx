import { useFilmFrame } from '../kit/film';
import { EASE, clamp01, fade, progress, typed } from '../kit/motion';
import type { ReactNode } from 'react';
import { Shot, useRect, type CameraKey } from '../kit/pane';
import { PATIENT } from '../kit/story';
import { CARD_T, DeskSwap, POS_LAND } from '../kit/swap';
import { Cursor, type PointerKey } from '../kit/pointer';
import { streamed } from '../kit/stream';
import type { ShotProps } from '../kit/timeline';
import { AGENDA_IDLE, AgendaDesk } from '../ports/AgendaDesk';
import { DESK, DeskChrome } from '../ports/DeskChrome';
import { POS_CHROME, SUMMARY_ROWS, PosConsulta, matchingTurns, maxScroll, scrollFor, type PosState, type TabId, SECTION_TOP, TURN_H, TRANSCRIPT_BASE, TRANSCRIPT_COUNT } from '../ports/PosConsulta';

const OPEN = 4076;
const SUMMARY_AT = [4102, 4110, 4118, 4126, 4134, 4142, 4150, 4158] as const;
const SCROLLS: readonly { f: number; tab: TabId | number }[] = [
  { f: 4108, tab: 64 },
  { f: 4236, tab: 'transcricao' },
  { f: 4416, tab: 'documentos' },
  { f: 4490, tab: 'envio' },
  { f: 4560, tab: 'resumo' },
  { f: 4776, tab: 'prontuario' },
];
const SEARCH = { press: 4264, type: 4268, end: 4286 };
const RECON = { open: 4634, time: 4662, confirm: 4680, booked: 4686 };
const HOME = 4962;

const contentFor = (query: string) => {
  const rows = matchingTurns(query);
  const searching = query.trim().length > 0;
  return SECTION_TOP.transcricao + TRANSCRIPT_BASE + (searching ? TRANSCRIPT_COUNT : 0) + rows.reduce((sum, turn) => sum + (TURN_H[turn.id] ?? 70), 0) + 28;
};

function scrollAt(frame: number, query: string) {
  let previous = 0;
  let current = 0;
  let from = 0;
  for (const event of SCROLLS) {
    if (event.f > frame) break;
    previous = current;
    from = event.f;
    current = typeof event.tab === 'number' ? event.tab : scrollFor(event.tab);
  }
  const eased = previous + (current - previous) * EASE.out(clamp01((frame - from) / 12));
  return Math.min(eased, maxScroll(contentFor(query)));
}

const tabAt = (frame: number): TabId => SCROLLS.filter((event) => event.f <= frame && typeof event.tab === 'string').at(-1)?.tab as TabId | undefined ?? 'resumo';

const RESUMO_CAMERA: CameraKey[] = [
  { f: 4022, frame: 'wide' },
  { f: 4134, frame: 'resumo', dur: 22 },
  { f: 4196, frame: 'resumo' },
  { f: 4222, frame: 'wide', dur: 22 },
  { f: 4304, frame: 'transcricao', dur: 22 },
  { f: 4384, frame: 'transcricao' },
  { f: 4404, frame: 'wide', dur: 20 },
  { f: 4448, frame: 'documentos', dur: 18 },
  { f: 4460, frame: 'documentos' },
  { f: 4478, frame: 'wide', dur: 18 },
];

const RESUMO_POINTER: PointerKey[] = [
  { f: 4040, x: 1360, y: 700 },
  { f: OPEN, at: '[data-ledger="B.from"]', press: true },
  { f: 4226, at: '[data-press="tab-transcricao"]', move: 40 },
  { f: 4236, at: '[data-press="tab-transcricao"]', press: true },
  { f: SEARCH.press, at: '[data-press="search"]', press: true },
  { f: 4408, at: '[data-press="tab-documentos"]', move: 40 },
  { f: 4416, at: '[data-press="tab-documentos"]', press: true },
  { f: 4440, at: '[data-part="doc-name"]', move: 18 },
  { f: 4482, at: '[data-press="tab-envio"]', move: 12 },
  { f: 4490, at: '[data-press="tab-envio"]', press: true },
];

const RETORNO_CAMERA: CameraKey[] = [
  { f: 4578, frame: 'wide' },
  { f: 4600, frame: 'wide' },
  { f: 4622, frame: 'reconsulta', dur: 22 },
  { f: 4724, frame: 'reconsulta' },
  { f: 4746, frame: 'wide', dur: 22 },
  { f: 4806, frame: 'evolucao', dur: 18 },
  { f: 4900, frame: 'evolucao' },
  { f: 4938, frame: 'wide', dur: 22 },
];

const RETORNO_POINTER: PointerKey[] = [
  { f: 4592, x: 1360, y: 640 },
  { f: RECON.open, at: '[data-press="marcar"]', press: true },
  { f: RECON.time, at: '[data-press="time-1430"]', press: true },
  { f: RECON.confirm, at: '[data-press="confirmar"]', press: true },
  { f: 4776, at: '[data-press="tab-prontuario"]', press: true },
  { f: 4814, at: '[data-pane="evolucao"]', move: 24 },
  { f: 4950, at: '[data-press="rail-home"]', move: 28 },
  { f: 4962, at: '[data-press="rail-home"]', press: true },
];

function OpenCard({ frame, page }: { frame: number; page: ReactNode }) {
  const card = useRect(frame < OPEN + CARD_T ? '[data-ledger="B.from"]' : null);
  const agenda = <AgendaDesk state={{ ...AGENDA_IDLE, card: 1, now: 14 * 60 + 36, scroll: 678, cardHover: frame >= OPEN - 10 && frame < OPEN }} />;
  return <DeskSwap at={OPEN} kind="card" from="agenda" to="agenda" rect={card} card={{ name: PATIENT.name, land: POS_LAND }} before={agenda} after={page} />;
}

export function Pos({ shot }: ShotProps) {
  const frame = useFilmFrame();
  const retorno = shot === 'pos-retorno';
  const query = retorno ? '' : typed('dipirona', frame, SEARCH.type, SEARCH.end);
  const rows = SUMMARY_ROWS.map((row, index) => streamed(row.text, frame, SUMMARY_AT[index], SUMMARY_AT[index + 1]));
  const done = frame >= SUMMARY_AT[7];
  const state: PosState = {
    frame,
    scroll: scrollAt(frame, query),
    tab: tabAt(frame),
    summary: { mode: frame < SUMMARY_AT[0] && !retorno ? 'loading' : done || retorno ? 'done' : 'writing', rows: retorno ? SUMMARY_ROWS.map((row) => row.text) : rows, started: SUMMARY_ROWS.map((_, index) => retorno || frame >= SUMMARY_AT[index]) },
    query,
    searchFocus: !retorno && frame >= SEARCH.press && frame < 4300,
    recon: { picking: retorno && frame >= RECON.open && frame < RECON.booked, time: retorno && frame >= RECON.time ? '14:30' : null, booked: retorno && frame >= RECON.booked, open: !retorno ? 0 : frame < RECON.booked ? progress(frame, RECON.open, RECON.open + 10) : 1 - progress(frame, RECON.booked, RECON.booked + 8) },
  };
  const page = (
    <DeskChrome active="agenda" title={POS_CHROME.close.title} crumbs={POS_CHROME.close.crumbs} meta={POS_CHROME.close.meta}>
      <PosConsulta state={state} />
    </DeskChrome>
  );
  return (
    <Shot w={DESK.w} h={DESK.h} keys={retorno ? RETORNO_CAMERA : RESUMO_CAMERA}>
      {retorno ? page : <OpenCard frame={frame} page={page} />}
      <Cursor keys={retorno ? RETORNO_POINTER : RESUMO_POINTER} />
    </Shot>
  );
}
