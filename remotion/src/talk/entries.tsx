import type { ComponentType } from 'react';
import type { Entry, Marker } from '../registry';
import { TALKS } from './docs.gen';
import { SIZE } from './layout';
import { LAYOUTS, timeline, totalFrames, type Cut, type TalkDoc } from './schema';

export const TALK_FOLDER = 'Médico real';

export const talkEntryId = (docId: string, cutId: string) => `${docId}--${cutId}`;

export function talkMeta(doc: TalkDoc, cutId: string) {
  const cut = doc.cuts.find((c) => c.id === cutId) ?? doc.cuts[0];
  if (!cut) return { durationInFrames: 1, markers: [] as Marker[] };
  const items = timeline(cut, doc.fps);
  const markers: Marker[] = [];
  items.forEach((c, i) => {
    const prev = items[i - 1];
    markers.push({ frame: c.from, to: c.from + c.frames, label: c.note ?? c.app?.beat ?? LAYOUTS.find((l) => l.id === c.layout)?.label ?? c.id, kind: 'cena' });
    if (prev && (prev.layout !== c.layout || (c.enter && c.enter !== 'auto' && c.enter !== 'cut'))) markers.push({ frame: c.from - 4, to: c.from + 12, label: prev.layout !== c.layout ? `${prev.layout} → ${c.layout}` : c.enter ?? '', kind: 'transicao' });
    if (c.text?.text) markers.push({ frame: c.from, to: c.from + c.frames, label: c.text.text, kind: 'texto' });
    if (c.lettering?.lines.length) markers.push({ frame: c.from, to: c.from + c.frames, label: c.lettering.lines.map((l) => l.text).join(' '), kind: 'texto' });
  });
  return { durationInFrames: totalFrames(cut, doc.fps), markers };
}

const entryOf = (doc: TalkDoc, cut: Cut, words: Record<string, unknown>): Entry => ({
  id: talkEntryId(doc.id, cut.id),
  title: `${cut.title} · ${doc.title}`,
  folder: TALK_FOLDER,
  fps: doc.fps,
  width: SIZE[cut.format].w,
  height: SIZE[cut.format].h,
  description: `Vídeo com médico real, corte ${cut.format}. Editável no Studio (trechos, layout, telas, legendas).`,
  talk: { doc: doc.id, cut: cut.id },
  load: async () => {
    const { Talk } = await import('./Talk');
    const Bound = (p: { doc?: TalkDoc }) => <Talk doc={p.doc ?? doc} cutId={cut.id} words={words as never} />;
    return { component: Bound as ComponentType<Record<string, unknown>>, ...talkMeta(doc, cut.id) };
  },
});

export const TALK_ENTRIES: Entry[] = TALKS.flatMap(({ doc, words }) => doc.cuts.map((cut) => entryOf(doc, cut, words)));
