import { Sequence, useCurrentFrame } from 'remotion';
import { Jornada } from '../../jornada/Jornada';
import { LINES, TOTAL } from '../../jornada/kit/timeline';
import type { BeatCtx, BeatDef } from '../beats';

const FILM = { w: 1920, h: 1080, fps: 30 };

const num = (v: unknown, d: number) => (v === undefined || v === '' || Number.isNaN(Number(v)) ? d : Number(v));

const SORTED = [...LINES].sort((a, b) => a.at - b.at);

function rangeOf(c: BeatCtx) {
  const i = Math.max(0, SORTED.findIndex((l) => l.id === c.opts.trecho));
  const start = (SORTED[i]?.at ?? 64) + num(c.opts.offset, 0);
  const end = SORTED[i + 1]?.at ?? TOTAL / FILM.fps;
  return { start: start * FILM.fps, end: end * FILM.fps - 4 };
}

function Desktop({ c }: { c: BeatCtx }) {
  const now = useCurrentFrame();
  const rate = num(c.opts.rate, 0.85);
  const zoom = num(c.opts.zoom, c.format === '9:16' ? 1.4 : 1);
  const fx = num(c.opts.x, 0.5);
  const fy = num(c.opts.y, 0.5);
  const k = Math.min(c.w / FILM.w, c.h / FILM.h) * zoom;
  const W = FILM.w * k;
  const H = FILM.h * k;
  const place = (box: number, size: number, focus: number) => (size <= box ? (box - size) / 2 : Math.min(0, Math.max(box - size, box / 2 - focus * size)));
  // Negative from + playbackRate maps this beat's first frame to the chapter's film frame; the timeline frame stays inside the talk, which Remotion clamps to.
  // Past the chapter's end the film holds its last frame, so the film's own seams never show.
  const { start, end } = rangeOf(c);
  const film = Math.min(end, start + c.f * rate);
  const from = Math.round(now - film / rate);
  return (
    <div style={{ position: 'absolute', left: place(c.w, W, fx), top: place(c.h, H, fy), width: FILM.w, height: FILM.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>
      <Sequence from={from} durationInFrames={Math.ceil(TOTAL / rate)} playbackRate={rate} layout="none">
        <Jornada background="transparent" />
      </Sequence>
    </div>
  );
}

const TRECHOS = LINES.map((l) => l.id);

export const DESKTOP_BEATS: BeatDef[] = [
  {
    id: 'desktop',
    label: 'Desktop do médico (web)',
    hint: 'Um trecho do filme Jornada: a plataforma web do médico (transcrição, prontuário, ficha e exames, IA com PubMed, receita, resumo). História da Maria com cefaleia; não use em falas que citam losartana. 16:9 fica melhor em "App + médico no canto"; 9:16 em 50/50.',
    group: 'Médico · desktop',
    audience: 'medico',
    frames: 240,
    sample: { trecho: 'transcricao' },
    opts: [
      { key: 'trecho', label: 'Trecho', kind: 'select', options: TRECHOS },
      { key: 'offset', label: 'Começar após (s)', kind: 'text' },
      { key: 'rate', label: 'Velocidade (0.85)', kind: 'text' },
      { key: 'zoom', label: 'Zoom (9:16 1.4)', kind: 'text' },
      { key: 'x', label: 'Foco X (0–1)', kind: 'text' },
      { key: 'y', label: 'Foco Y (0–1)', kind: 'text' },
    ],
    render: (c) => <Desktop c={c} />,
  },
];
