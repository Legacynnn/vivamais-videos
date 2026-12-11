import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandFonts } from '../scene';
import { EASE, lerp, ramp } from '../tokens';
import { VideoSurface, resolveSource, type ContentSource, type MockProps, type VideoSpec } from '../mockups/shared';
import { ScreenOnFootage, homography, quadAt, useQuadTrack, type Quad, type QuadTrack } from '../mockups/screen-on-footage';
import { TituloDestaque } from '../textos-prontos/titulo-destaque';
import type { Position, Tone } from '../textos-prontos/shared';

export type GenId = 'paciente-celular-casa' | 'paciente-tablet-sofa' | 'medica-webcam' | 'paciente-webcam' | 'medico-notebook';

export type GenInfo = { w: number; h: number; sec: number; focus: { x: number; y: number } };

export const GEN: Record<GenId, GenInfo> = {
  'paciente-celular-casa': { w: 1072, h: 1928, sec: 5.04, focus: { x: 0.5, y: 0.5 } },
  'paciente-tablet-sofa': { w: 1928, h: 1072, sec: 5.04, focus: { x: 0.51, y: 0.45 } },
  'medica-webcam': { w: 1920, h: 1080, sec: 5.04, focus: { x: 0.53, y: 0.4 } },
  'paciente-webcam': { w: 1280, h: 720, sec: 4, focus: { x: 0.5, y: 0.35 } },
  'medico-notebook': { w: 1928, h: 1072, sec: 5.04, focus: { x: 0.6, y: 0.5 } },
};

export const genSrc = (id: GenId) => staticFile(`footage/gerado/${id}.mp4`);
export const genPath = (id: GenId) => `footage/gerado/${id}.mp4`;

export const genSpec = (id: GenId, over: Partial<VideoSpec> = {}): VideoSpec => {
  const rate = over.rate ?? 1;
  return { src: genSrc(id), focus: GEN[id].focus, rate, frames: Math.floor((GEN[id].sec * 30) / rate) - 3, ...over };
};

export type Pt = { x: number; y: number };

export const coverGeometry = (size: { w: number; h: number }, canvas: { w: number; h: number }, focus: Pt) => {
  const s = Math.max(canvas.w / size.w, canvas.h / size.h);
  const left = Math.min(0, Math.max(canvas.w - size.w * s, canvas.w / 2 - focus.x * size.w * s));
  const top = Math.min(0, Math.max(canvas.h - size.h * s, canvas.h / 2 - focus.y * size.h * s));
  return { s, left, top };
};

export function CenaRoot({ children, background = '#F6F5F9' }: { children: ReactNode; background?: string }) {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background }}>
      <BrandFonts />
      <AbsoluteFill style={{ opacity: ramp(frame, 0, 12, EASE.out) }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}

export type TextoProps = { texto?: string; destaque?: string; textoPosicao?: Position; textoTom?: Tone };

export function Texto({ texto, destaque, textoPosicao = 'topo', textoTom = 'white', from = 16, to }: TextoProps & { from?: number; to?: number }) {
  if (!texto) return null;
  return <TituloDestaque text={texto} accent={destaque} tone={textoTom} position={textoPosicao} size={96} from={from} to={to} />;
}

export type PlateProps = {
  id: GenId;
  focus?: Pt;
  focusTo?: Pt;
  over?: number;
  push?: number;
  pushAbout?: Pt;
  rate?: number;
  startAt?: number;
  fit?: 'cover' | 'contain';
  hold?: number;
};

export function useCanvas() {
  const { width, height } = useVideoConfig();
  return { w: width, h: height, vertical: height > width * 1.5, wide: width > height };
}

export function Plate({ id, focus, focusTo, over = 90, push = 1, pushAbout, rate = 1, startAt = 0, fit = 'cover', hold }: PlateProps) {
  const frame = useCurrentFrame();
  const c = useCanvas();
  const info = GEN[id];
  const f0 = focus ?? info.focus;
  const p = ramp(frame, 0, over, EASE.inOut);
  const f1 = focusTo ?? f0;
  const f = { x: lerp(f0.x, f1.x, p), y: lerp(f0.y, f1.y, p) };
  const sc = lerp(1, push, p);
  const spec: VideoSpec = { src: genSrc(id), startAt, rate, frames: hold ?? Math.floor((info.sec * 30) / rate) - 3 };
  if (fit === 'contain') {
    const s = Math.min(c.w / info.w, c.h / info.h);
    const bw = info.w * s;
    const bh = info.h * s;
    return (
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <Img src={staticFile(`footage/gerado/${id}.jpg`)} style={{ position: 'absolute', left: -80, top: -80, width: c.w + 160, height: c.h + 160, maxWidth: 'none', objectFit: 'cover', filter: 'blur(40px) saturate(1.1)' }} />
        <div style={{ position: 'absolute', left: (c.w - bw) / 2, top: (c.h - bh) / 2, width: bw, height: bh, transform: sc === 1 ? undefined : `scale(${sc.toFixed(4)})`, transformOrigin: `${(pushAbout ?? f).x * 100}% ${(pushAbout ?? f).y * 100}%` }}>
          <VideoSurface spec={spec} w={bw} h={bh} />
        </div>
      </AbsoluteFill>
    );
  }
  const g = coverGeometry(info, c, f);
  const about = pushAbout ?? f;
  const ox = g.left + about.x * info.w * g.s;
  const oy = g.top + about.y * info.h * g.s;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${ox}px ${oy}px`, transform: sc === 1 ? undefined : `scale(${sc.toFixed(4)})` }}>
        <div style={{ position: 'absolute', left: g.left, top: g.top, width: info.w * g.s, height: info.h * g.s }}>
          <VideoSurface spec={spec} w={info.w * g.s} h={info.h * g.s} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const plateGeometryAt = (id: GenId, canvas: { w: number; h: number }, focus: Pt, point: Pt) => {
  const info = GEN[id];
  const g = coverGeometry(info, canvas, focus);
  return { x: g.left + point.x * info.w * g.s, y: g.top + point.y * info.h * g.s };
};

export type Grow = [number, number, number, number];

export const growTrack = (track: QuadTrack, [l, t, r, b]: Grow): QuadTrack => ({
  ...track,
  frames: track.frames.map((q) => [[q[0][0] - l, q[0][1] - t], [q[1][0] + r, q[1][1] - t], [q[2][0] + r, q[2][1] + b], [q[3][0] - l, q[3][1] + b]] as Quad),
});

export type TrackedProps = {
  gen: GenId;
  content: ContentSource;
  contentSize: { w: number; h: number };
  radius: number;
  grow?: Grow;
  focus?: Pt;
  lit?: number;
  litFrom?: number;
  overlay?: ReactNode;
};

export function Tracked({ gen, content, contentSize, radius, grow = [0, 0, 0, 0], focus, lit = 1, litFrom = 12, overlay }: TrackedProps) {
  const frame = useCurrentFrame();
  const c = useCanvas();
  const raw = useQuadTrack(`footage/gerado/${gen}.screen.json`);
  const info = GEN[gen];
  if (!raw) return null;
  const track = growTrack(raw, grow);
  const contain = c.wide && info.h > info.w;
  const fx = (focus?.x ?? info.focus.x) * info.w;
  const fy = (focus?.y ?? info.focus.y) * info.h;
  const geo = contain ? null : coverGeometry(info, c, { x: fx / info.w, y: fy / info.h });
  const s = contain ? Math.min(c.w / info.w, c.h / info.h) : (geo as NonNullable<typeof geo>).s;
  const left = contain ? (c.w - info.w * s) / 2 : (geo as NonNullable<typeof geo>).left;
  const top = contain ? (c.h - info.h * s) / 2 : (geo as NonNullable<typeof geo>).top;
  const q = quadAt(track, frame, 30);
  const on = lit * ramp(frame, litFrom, litFrom + 16, EASE.out);
  return (
    <>
      <ScreenOnFootage
        size={{ w: info.w, h: info.h }}
        footage={{ kind: 'video', src: genPath(gen) }}
        quad={track}
        content={content}
        contentSize={contentSize}
        radius={radius}
        fit={contain ? 'contain' : 'cover'}
        focus={[fx, fy]}
        lit={on}
        backdrop={
          contain ? (
            <AbsoluteFill style={{ overflow: 'hidden' }}>
              <Img src={staticFile(`footage/gerado/${gen}.jpg`)} style={{ position: 'absolute', left: -80, top: -80, width: c.w + 160, height: c.h + 160, maxWidth: 'none', objectFit: 'cover', filter: 'blur(40px) saturate(1.1)' }} />
            </AbsoluteFill>
          ) : null
        }
      />
      {overlay ? (
        <div style={{ position: 'absolute', left, top, width: info.w, height: info.h, transform: `scale(${s})`, transformOrigin: '0 0', pointerEvents: 'none', opacity: on }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: contentSize.w, height: contentSize.h, transformOrigin: '0 0', transform: homography(contentSize.w, contentSize.h, q), borderRadius: radius * (contentSize.w / Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1])), overflow: 'hidden' }}>{overlay}</div>
        </div>
      ) : null}
    </>
  );
}

export function Notch({ w = 402 }: { w?: number }) {
  const style: CSSProperties = { position: 'absolute', left: (w - 170) / 2, top: -2, width: 170, height: 38, borderRadius: '0 0 20px 20px', background: '#0b0a10' };
  return <div style={style} />;
}

export const CLIP_DEFAULT = 'flow-agendar-horario';

export const phoneContent = (p: MockProps, from = 18): ContentSource => resolveSource(p, { kind: 'clip', id: CLIP_DEFAULT, from }, from);

export const PHONE_GROW: Grow = [1, 1, 3, 1.5];
export const TABLET_GROW: Grow = [0, 0, 2, 1];

export const pacienteMulher = (over: Partial<VideoSpec> = {}): VideoSpec => ({ src: staticFile('kit/cenas/paciente-pip.mp4'), focus: { x: 0.62, y: 0.3 }, ...over });
