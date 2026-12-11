import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, getRemotionEnvironment, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Scene } from '../kit/scene';
import { ACCENT_GRADIENT, COLOR, EASE, FONT, clamp01, ramp } from '../kit/tokens';
import { beatOf } from './beat-list';
import { bare, cueFrom } from './beats';
import { PUNCH, cover, defaultFraming, lerp, lerpBox, lerpFraming, stage, type Box, type Stage } from './layout';
import { MORPH, captionWords, clipAt, timeline, type Cut, type Framing, type TalkDoc, type Timed, type Word } from './schema';

export type TalkProps = { doc: TalkDoc; cutId: string; words: Record<string, Word[]> };

const SWAP_OUT = 9;
const SWAP_IN_AT = 7;
const SWAP_IN = 16;
const PUSH = 0.03;
const IMPACT = 10;
const IMPACT_SCALE = 0.008;
const THROUGH = 16;

const shows = (l: Timed['layout']) => l !== 'full';

const layoutKey = (c: Timed) => `${c.layout}:${c.split ?? 0.5}`;

function framingOf(c: Timed, format: Cut['format']): Framing {
  const f = c.framing ?? defaultFraming(format, c.layout);
  return c.punch ? { ...f, zoom: f.zoom * PUNCH, y: f.y - 0.02 } : f;
}

function shotOf(items: Timed[], index: number) {
  let a = index;
  while (a > 0) {
    const p = items[a - 1];
    const c = items[a];
    if (p.src !== c.src || Math.abs(p.out - c.in) > 0.05 || p.layout !== c.layout || (p.split ?? 0.5) !== (c.split ?? 0.5)) break;
    a -= 1;
  }
  let b = index;
  while (b < items.length - 1) {
    const c = items[b];
    const n = items[b + 1];
    if (n.src !== c.src || Math.abs(c.out - n.in) > 0.05 || n.layout !== c.layout || (n.split ?? 0.5) !== (c.split ?? 0.5)) break;
    b += 1;
  }
  return { from: items[a].from, frames: items[b].from + items[b].frames - items[a].from };
}

const WHIP_ID = 'talk-whip-blur';

// Intensity peaks on the cut: outgoing accelerates into it, incoming decelerates out, so speed matches across the seam.
function edgeFx(items: Timed[], frame: number, w: number): { style: CSSProperties; whip: number } {
  for (const c of items) {
    const kind = c.enter;
    if (!c.index || !kind || kind === 'auto' || kind === 'cut' || kind === 'punch') continue;
    const d = frame - c.from;
    const p = items[c.index - 1];
    // One motion per cut: a layout change already moves the frame, and an app swap carries the cut, so the doctor only gets a soft focus pull.
    if (kind !== 'through' && p && layoutKey(p) !== layoutKey(c)) continue;
    if (kind !== 'through' && p && p.run !== c.run && shows(p.layout) && shows(c.layout)) {
      const S = 7;
      if (d < -S || d >= S) continue;
      const e = EASE.in(clamp01(d < 0 ? (d + S) / S : 1 - d / S));
      return { style: { filter: `blur(${(e * 5).toFixed(2)}px)` }, whip: 0 };
    }
    if (kind === 'through') {
      if (d < 0 || d >= THROUGH) continue;
      const e = EASE.in(1 - d / THROUGH);
      return { style: { filter: `blur(${(e * 8).toFixed(2)}px)`, transform: `scale(${(1 + 0.05 * e).toFixed(4)})` }, whip: 0 };
    }
    const H = kind === 'zoom' ? 12 : kind === 'whip' ? 9 : 10;
    if (d < -H || d >= H) continue;
    const e = EASE.in(clamp01(d < 0 ? (d + H) / H : 1 - d / H));
    if (kind === 'blur') return { style: { filter: `blur(${(e * 12).toFixed(2)}px)`, transform: `scale(${(1 + 0.015 * e).toFixed(4)})` }, whip: 0 };
    if (kind === 'zoom') return { style: { filter: `blur(${(e * 9).toFixed(2)}px) brightness(${(1 + 0.28 * e).toFixed(3)}) saturate(${(1 - 0.15 * e).toFixed(3)})`, transform: `scale(${(1 + 0.06 * e).toFixed(4)})` }, whip: 0 };
    const x = (d < 0 ? -1 : 1) * e * w * 0.035;
    return { style: { filter: `url(#${WHIP_ID})`, transform: `translateX(${x.toFixed(1)}px) scale(${(1 + 0.08 * e).toFixed(4)})` }, whip: e * 40 };
  }
  return { style: {}, whip: 0 };
}

const joined = (a?: Timed, b?: Timed) => !!a && !!b && a.src === b.src && Math.abs(a.out - b.in) < 0.05;

function mediaSrc(doc: TalkDoc, src: string) {
  const proxy = !getRemotionEnvironment().isRendering;
  return staticFile(`talks/${doc.id}/${src}${proxy ? '.proxy' : ''}.mp4`);
}

function DoctorClip({ doc, clip, box, framing, fadeIn, fadeOut, hidden }: { doc: TalkDoc; clip: Timed; box: Box; framing: Framing; fadeIn: boolean; fadeOut: boolean; hidden: boolean }) {
  const { fps } = useVideoConfig();
  const src = doc.sources.find((s) => s.id === clip.src);
  const dims = { w: src?.w ?? 3840, h: src?.h ?? 2160 };
  const v = cover(box, dims, framing);
  return (
    <OffthreadVideo
      src={mediaSrc(doc, clip.src)}
      trimBefore={Math.round(clip.in * fps)}
      volume={(f) => (f >= clip.frames ? 0 : Math.min(1, fadeIn ? (f + 1) / 3 : 1, fadeOut ? (clip.frames - f) / 3 : 1))}
      pauseWhenBuffering
      style={{ position: 'absolute', left: v.left, top: v.top, width: v.w, height: v.h, maxWidth: 'none', opacity: hidden ? 0 : 1 }}
    />
  );
}

// A clip whose doctor is off screen ("app only") still plays for its audio, but the footage shown while the doctor's panel leaves is the outgoing clip running on, muted, so no other moment of the take flashes in.
const leavesDoctor = (c: Timed, next?: Timed) => !!next && next.layout === 'app' && c.layout !== 'app';

function AppLayer({ items, cur, prev, st, from, to, mt, format, ground, words, through, prevBox }: { items: Timed[]; cur: Timed; prev?: Timed; st: Stage; from: Stage | null; to: Stage; mt: number; format: Cut['format']; ground: CSSProperties; words: Record<string, Word[]>; through?: number; prevBox?: Box }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - cur.from;
  const runEnd = (run: number) => items.filter((i) => i.run === run).reduce((a, i) => Math.max(a, i.from + i.frames), 0);
  if (through !== undefined && prev && prevBox) {
    const def = beatOf(prev.app?.beat);
    const g = through * through;
    return (
      <div style={{ position: 'absolute', left: prevBox.x, top: prevBox.y, width: prevBox.w, height: prevBox.h, overflow: 'hidden', zIndex: 20, opacity: 1 - through ** 3, transform: `scale(${(1 + 0.9 * g).toFixed(4)})`, filter: `blur(${(g * 26).toFixed(2)}px)`, ...ground }}>
        {def?.render({ f: frame - prev.runFrom, frames: runEnd(prev.run) - prev.runFrom, fps, w: prevBox.w, h: prevBox.h, format, opts: prev.app?.opts ?? {}, cue: cueFrom([]) })}
      </div>
    );
  }
  const morphing = mt < 1 && !!from;
  const curShows = shows(cur.layout);
  const prevShows = !!prev && shows(prev.layout);
  const panel = st.app;
  if (panel.w < 1 || panel.h < 1) return null;

  const contentBox = (): Box => {
    if (morphing && curShows && prevShows) return panel;
    const target = curShows ? to.app : (from?.app ?? to.app);
    if (format === '9:16') return { x: panel.x, y: panel.y + panel.h - target.h, w: target.w, h: target.h, r: 0 };
    return { x: panel.x, y: panel.y, w: target.w, h: target.h, r: 0 };
  };
  const cb = contentBox();

  const render = (c: Timed, opacity: number, dy: number, delay: number, freeze?: number, depth?: { scale: number; blur: number }) => {
    const def = beatOf(c.app?.beat);
    if (!def) return null;
    const total = runEnd(c.run) - c.runFrom;
    const f = Math.max(0, Math.min(freeze ?? Infinity, frame - c.runFrom - delay));
    const spoken = items
      .filter((i) => i.run === c.run)
      .flatMap((i) => (words[i.src] ?? []).filter((w) => w.s >= i.in - 0.05 && w.s < i.out).map((w) => ({ w: w.w, f: i.from - c.runFrom - delay + (w.s - i.in) * fps })));
    return (
      <div key={`${c.run}-${c.app?.beat}`} style={{ position: 'absolute', left: cb.x - panel.x, top: cb.y - panel.y + dy, width: cb.w, height: cb.h, opacity, ...(depth ? { transform: `scale(${depth.scale.toFixed(4)})`, filter: depth.blur > 0.05 ? `blur(${depth.blur.toFixed(2)}px)` : undefined } : {}) }}>
        {def.render({ f, frames: total - delay, fps, w: cb.w, h: cb.h, format, opts: c.app?.opts ?? {}, cue: cueFrom(spoken) })}
      </div>
    );
  };

  const layers: ReactNode[] = [];
  const swap = prev && prev.run !== cur.run && prevShows && curShows;
  if (!curShows && prev && prevShows) {
    layers.push(render(prev, 1, 0, 0, prev.from + prev.frames - prev.runFrom));
  } else if (swap && local < SWAP_IN_AT + SWAP_IN) {
    // Sequential depth swap: the old screen recedes and blurs out before the new one settles in from slightly closer, so two dense UIs never cross-fade.
    if (local < SWAP_OUT) {
      const p = EASE.in(local / SWAP_OUT);
      layers.push(render(prev, 1 - p, 0, 0, prev.from + prev.frames - prev.runFrom, { scale: 1 - 0.05 * p, blur: 10 * p }));
    }
    if (local >= SWAP_IN_AT) {
      const p = ramp(local, SWAP_IN_AT, SWAP_IN_AT + SWAP_IN, EASE.out);
      layers.push(render(cur, p, 0, SWAP_IN_AT, undefined, { scale: 1.04 - 0.04 * p, blur: 10 * (1 - p) }));
    }
  } else if (curShows) {
    layers.push(render(cur, 1, 0, swap ? SWAP_IN_AT : 0));
  }

  return (
    <div style={{ position: 'absolute', left: panel.x, top: panel.y, width: panel.w, height: panel.h, borderRadius: panel.r, overflow: 'hidden', ...ground }}>
      {layers}
    </div>
  );
}

type Chunk = { words: Word[]; s: number; e: number };

function chunks(words: Word[]): Chunk[] {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of words) {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
    if (cur.length && (cur.length >= 4 || len + w.w.length > 24)) flush();
    cur.push(w);
    if (/[.,!?…:]$/.test(w.w)) flush();
  }
  flush();
  return out;
}

function Captions({ doc, cut, cur, words, at, format }: { doc: TalkDoc; cut: Cut; cur: Timed; words: Record<string, Word[]>; at: { x: number; y: number; maxW: number }; format: Cut['format'] }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const list = useMemo(() => chunks(captionWords(cur, words[cur.src] ?? [], doc.fixes)), [cur, words, doc.fixes]);
  if (!cut.captions || cur.caption?.off || !list.length) return null;
  if (letteringOn(cur, words[cur.src] ?? [], fps, frame - cur.from)) return null;
  const t = cur.in + (frame - cur.from) / fps;
  const i = list.findIndex((c, k) => t >= c.s - 0.06 && t < Math.min(list[k + 1]?.s ?? Infinity, c.e + 0.45) - 0.06);
  if (i < 0) return null;
  const ch = list[i];
  const age = (t - (ch.s - 0.06)) * fps;
  const p = EASE.out(clamp01(age / 5));
  const size = format === '9:16' ? 50 : 40;
  return (
    <div style={{ position: 'absolute', left: at.x - at.maxW / 2, top: at.y, width: at.maxW, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${lerp(0.94, 1, p)})`, opacity: p, zIndex: 80 }}>
      <div style={{ background: 'rgba(253,252,255,0.96)', borderRadius: size * 0.62, padding: `${size * 0.22}px ${size * 0.5}px`, boxShadow: '0 12px 40px rgba(34,8,74,.18)', fontFamily: FONT.body, fontWeight: 500, fontSize: size, lineHeight: 1.18, letterSpacing: '-0.01em', color: COLOR.ink900, whiteSpace: 'nowrap' }}>
        {ch.words.map((w, k) => (
          <span key={k} style={{ display: 'inline-block', marginLeft: k ? '0.3em' : 0, color: t >= w.s - 0.04 ? (t < w.e + 0.05 ? COLOR.violet600 : COLOR.ink900) : COLOR.ink500, transform: `translateY(${t >= w.s - 0.04 && t < w.e + 0.05 ? lerp(-0.08, -0.03, clamp01((t - w.s) / 0.12)) * size : 0}px)` }}>
            {w.w}
          </span>
        ))}
      </div>
    </div>
  );
}

function TextCard({ cur, format }: { cur: Timed; format: Cut['format'] }) {
  const frame = useCurrentFrame();
  if (!cur.text?.text) return null;
  const local = frame - cur.from;
  const p = ramp(local, 0, 12, EASE.out) * (1 - ramp(local, cur.frames - 8, cur.frames, EASE.in));
  const { text, accent } = cur.text;
  const at = accent ? text.indexOf(accent) : -1;
  const size = format === '9:16' ? 58 : 52;
  const pos: CSSProperties = format === '9:16' ? { left: 0, right: 0, top: 210, justifyContent: 'center' } : { left: 96, top: 72 };
  return (
    <div style={{ position: 'absolute', display: 'flex', zIndex: 85, opacity: p, transform: `translateY(${(1 - p) * 14}px)`, ...pos }}>
      <div style={{ background: COLOR.white, borderRadius: 28, padding: '18px 34px', boxShadow: '0 16px 48px rgba(34,8,74,.16)', fontFamily: FONT.display, fontWeight: 500, fontSize: size, letterSpacing: '-0.035em', lineHeight: 1.1, color: COLOR.ink900, whiteSpace: 'nowrap' }}>
        {at >= 0 ? (
          <>
            {text.slice(0, at)}
            <span style={{ backgroundImage: ACCENT_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{accent}</span>
            {text.slice(at + (accent?.length ?? 0))}
          </>
        ) : (
          text
        )}
      </div>
    </div>
  );
}

function letteringAt(cur: Timed, words: Word[], fps: number) {
  const lines = cur.lettering?.lines ?? [];
  const inside = words.filter((w) => w.s >= cur.in - 0.05 && w.s < cur.out);
  let last = 0;
  return lines.map((line, i) => {
    const key = bare(line.cue ?? '');
    const hit = key ? (inside.find((w) => bare(w.w) === key) ?? inside.find((w) => bare(w.w).startsWith(key))) : undefined;
    const at = Math.max(i ? last + 5 : 0, hit ? Math.round((hit.s - cur.in) * fps) - 2 : i ? last + 12 : 6);
    last = at;
    return { ...line, at };
  });
}

function LetteringCard({ cur, words, format }: { cur: Timed; words: Record<string, Word[]>; format: Cut['format'] }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = useMemo(() => letteringAt(cur, words[cur.src] ?? [], fps), [cur, words, fps]);
  if (!lines.length) return null;
  const local = frame - cur.from;
  const out = ramp(local, cur.frames - 8, cur.frames, EASE.in);
  const tall = format === '9:16';
  const size = tall ? 112 : 96;
  const pos: CSSProperties = tall ? { left: 0, right: 0, bottom: 420, alignItems: 'center' } : { left: 110, bottom: 150, alignItems: 'flex-start' };
  return (
    <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', gap: size * 0.16, zIndex: 86, opacity: 1 - out, ...pos }}>
      {lines.map((line) => {
        const p = ramp(local, line.at, line.at + 13, EASE.pop);
        if (p <= 0) return null;
        const settle = 1 + 0.05 * (1 - ramp(local, line.at + 13, line.at + 24, EASE.out)) * (local >= line.at + 13 ? 1 : 0);
        return (
          <div
            key={line.text}
            style={{ background: line.accent ? COLOR.violet600 : COLOR.white, color: line.accent ? COLOR.white : COLOR.ink900, borderRadius: size * 0.3, padding: `${size * 0.1}px ${size * 0.34}px ${size * 0.14}px`, boxShadow: '0 22px 60px rgba(34,8,74,.28)', fontFamily: FONT.display, fontWeight: 500, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.04em', whiteSpace: 'nowrap', opacity: Math.min(1, p * 1.6), transform: `translateY(${((1 - p) * size * 0.5).toFixed(2)}px) scale(${((0.72 + 0.28 * p) * settle).toFixed(4)})`, transformOrigin: tall ? '50% 100%' : '0 100%' }}
          >
            {line.text}
          </div>
        );
      })}
    </div>
  );
}

const letteringOn = (cur: Timed, words: Word[], fps: number, local: number) => {
  const first = letteringAt(cur, words, fps)[0];
  return !!first && local >= first.at - 2;
};

const GROUNDS: Record<NonNullable<Cut['ground']>, CSSProperties> = {
  tile: { background: COLOR.tile },
  white: { background: COLOR.white },
  mesh: { background: `radial-gradient(70% 60% at 88% 6%, ${COLOR.violet200}88 0%, transparent 70%), radial-gradient(60% 60% at 6% 96%, ${COLOR.azure300}44 0%, transparent 70%), linear-gradient(180deg, ${COLOR.violet50} 0%, ${COLOR.white} 100%)` },
};

export function Talk({ doc, cutId, words }: TalkProps) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const cut = doc.cuts.find((c) => c.id === cutId) ?? doc.cuts[0];
  const items = useMemo(() => (cut ? timeline(cut, fps) : []), [cut, fps]);
  if (!cut || !items.length) {
    return (
      <Scene ground="tile">
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT.display, fontSize: 48, color: COLOR.ink500 }}>Corte vazio</AbsoluteFill>
      </Scene>
    );
  }
  const format = cut.format;
  const cur = clipAt(items, frame);
  const prev = items[cur.index - 1];
  const local = frame - cur.from;
  const baseTo = stage(format, cur.layout, cur.split);
  const baseFrom = prev ? stage(format, prev.layout, prev.split) : null;
  // A corner window leaving for (or arriving from) "app only" shrinks in place instead of sliding to the frame edge.
  const dot = (b: Box): Box => ({ x: b.x + b.w / 2, y: b.y + b.h / 2, w: 0, h: 0, r: b.r });
  const to = baseFrom && cur.layout === 'app' && prev?.layout === 'pip' ? { ...baseTo, doctor: dot(baseFrom.doctor) } : baseTo;
  const from = baseFrom && prev?.layout === 'app' && cur.layout === 'pip' ? { ...baseFrom, doctor: dot(baseTo.doctor) } : baseFrom;
  const changed = !!prev && layoutKey(prev) !== layoutKey(cur);
  const throughKind = cur.enter === 'through' && !!prev && shows(prev.layout);
  const through = throughKind && local < THROUGH ? clamp01(local / THROUGH) : undefined;
  const mt = changed && !throughKind && local < MORPH ? EASE.morph(clamp01(local / MORPH)) : 1;
  const st: Stage =
    changed && from && mt < 1
      ? { doctor: lerpBox(from.doctor, to.doctor, mt), app: lerpBox(from.app, to.app, mt), caption: { x: lerp(from.caption.x, to.caption.x, mt), y: lerp(from.caption.y, to.caption.y, mt), maxW: to.caption.maxW } }
      : to;
  const shot = shotOf(items, cur.index);
  const push = 1 + PUSH * EASE.inOut(clamp01((frame - shot.from) / Math.max(1, shot.frames)));
  const base = cur.layout === 'app' && prev && prev.layout !== 'app' ? framingOf(prev, format) : changed && prev && mt < 1 ? lerpFraming(framingOf(prev, format), framingOf(cur, format), mt) : framingOf(cur, format);
  const framing = { ...base, zoom: base.zoom * push };
  const impact = cur.index > 0 && !changed && shot.from === cur.from && local < IMPACT ? 1 + IMPACT_SCALE * EASE.out(1 - local / IMPACT) : 1;
  const d = st.doctor;
  const fx = edgeFx(items, frame, width);
  const ground = GROUNDS[cut.ground ?? 'mesh'];
  const pip = d.r > 0;

  return (
    <Scene ground={cut.ground ?? 'mesh'}>
      <AppLayer items={items} cur={cur} prev={prev} st={st} from={changed ? from : null} to={to} mt={mt} format={format} ground={ground} words={words} through={through} prevBox={from?.app} />
      <div style={{ position: 'absolute', left: d.x, top: d.y, width: Math.max(0, d.w), height: Math.max(0, d.h), borderRadius: d.r, overflow: 'hidden', background: COLOR.ink900, boxShadow: pip ? '0 24px 60px rgba(34,8,74,.28), 0 0 0 3px rgba(253,252,255,.9)' : undefined, zIndex: 10, visibility: d.w < 4 || d.h < 4 ? 'hidden' : undefined }}>
        <div style={{ position: 'absolute', inset: 0, transform: impact !== 1 ? `scale(${impact.toFixed(4)})` : undefined, ...fx.style }}>
          {items.map((c, k) => (
            <Sequence key={c.id} from={c.from} durationInFrames={c.frames + (leavesDoctor(c, items[k + 1]) ? MORPH : 0)} premountFor={fps}>
              <DoctorClip doc={doc} clip={c} box={{ ...d, w: Math.max(1, d.w), h: Math.max(1, d.h) }} framing={framing} fadeIn={!joined(items[k - 1], c)} fadeOut={!joined(c, items[k + 1])} hidden={c.layout === 'app'} />
            </Sequence>
          ))}
        </div>
      </div>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <filter id={WHIP_ID} x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur stdDeviation={`${fx.whip.toFixed(2)} 0`} />
        </filter>
      </svg>
      <TextCard cur={cur} format={format} />
      <LetteringCard cur={cur} words={words} format={format} />
      <Captions doc={doc} cut={cut} cur={cur} words={words} at={st.caption} format={format} />
    </Scene>
  );
}
