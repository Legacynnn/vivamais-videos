import { useEffect, useState, type ReactNode } from 'react';
import { Img, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { DeviceContent, type ContentSource } from './shared';

export type QuadPt = [number, number];
export type Quad = [QuadPt, QuadPt, QuadPt, QuadPt];
export type QuadTrack = { width: number; height: number; fps: number; frames: Quad[] };

export const PHOTO_SCREENS = {
  'mao-pos-consulta': {
    photo: 'kit/mockups/photos/mao-pos-consulta.jpg',
    mask: 'kit/mockups/photos/mao-pos-consulta--tela.png',
    size: { w: 1792, h: 2400 },
    quad: [[634.6, 515.2], [1152.5, 512.7], [1160.5, 1720.5], [627.8, 1716.5]] as Quad,
    radius: 64.8,
    source: 'assets/posts/photo-screens.json',
  },
};

export type PhotoScreenId = keyof typeof PHOTO_SCREENS;

export function homography(w: number, h: number, q: Quad): string {
  const src: QuadPt[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const m: number[][] = [];
  for (let i = 0; i < 4; i += 1) {
    const [x, y] = src[i];
    const [u, v] = q[i];
    m.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    m.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let c = 0; c < 8; c += 1) {
    let p = c;
    for (let r = c + 1; r < 8; r += 1) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < 8; r += 1) {
      if (r === c) continue;
      const f = m[r][c] / m[c][c];
      for (let k = c; k < 9; k += 1) m[r][k] -= f * m[c][k];
    }
  }
  const [a, b, c, d, e, f, g, hh] = m.map((row, i) => row[8] / row[i]);
  return `matrix3d(${[a, d, 0, g, b, e, 0, hh, 0, 0, 1, 0, c, f, 0, 1].map((n) => n.toFixed(8)).join(',')})`;
}

export function quadAt(track: QuadTrack, frame: number, fps: number): Quad {
  const t = Math.max(0, Math.min(track.frames.length - 1, (frame * track.fps) / fps));
  const i = Math.floor(t);
  const j = Math.min(track.frames.length - 1, i + 1);
  const p = t - i;
  return track.frames[i].map((pt, n) => [pt[0] + (track.frames[j][n][0] - pt[0]) * p, pt[1] + (track.frames[j][n][1] - pt[1]) * p]) as Quad;
}

export function useQuadTrack(src?: string): QuadTrack | null {
  const [track, setTrack] = useState<QuadTrack | null>(null);
  const [handle] = useState(() => (src ? delayRender('quads') : null));
  useEffect(() => {
    if (!src || handle === null) return;
    fetch(src.startsWith('http') || src.startsWith('/') ? src : staticFile(src))
      .then((r) => r.json())
      .then((j: QuadTrack) => setTrack(j))
      .finally(() => continueRender(handle));
  }, [src, handle]);
  return track;
}

export const pushInTrack = (quad: Quad, size: { w: number; h: number }, frames: number, fps: number, about: QuadPt, zoomEnd: number, ease: (n: number) => number): QuadTrack => ({
  width: size.w,
  height: size.h,
  fps,
  frames: Array.from({ length: frames }, (_, f) => {
    const z = zoomAt(f, frames, zoomEnd, ease);
    return quad.map(([x, y]) => [about[0] + (x - about[0]) * z, about[1] + (y - about[1]) * z]) as Quad;
  }),
});

export const zoomAt = (f: number, frames: number, zoomEnd: number, ease: (n: number) => number) => 1 + (zoomEnd - 1) * ease(Math.min(1, f / Math.max(1, frames - 1)));

export type FootageLayer = { kind: 'image'; src: string; zoomAbout?: QuadPt; zoomEnd?: number; ease?: (n: number) => number } | { kind: 'video'; src: string; startAt?: number };

export type ScreenOnFootageProps = {
  size: { w: number; h: number };
  footage: FootageLayer;
  quad: Quad | QuadTrack;
  content: ContentSource;
  contentSize?: { w: number; h: number };
  radius?: number;
  mask?: string;
  fit?: 'cover' | 'contain';
  focus?: QuadPt;
  backdrop?: ReactNode;
  lit?: number;
  frames?: number;
};

export function ScreenOnFootage({ size, footage: layer, quad, content, contentSize = { w: 402, h: 874 }, radius = 0, mask, fit = 'cover', focus, backdrop, lit = 1, frames = 240 }: ScreenOnFootageProps) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const q = Array.isArray(quad) ? quad : quadAt(quad, frame, fps);
  const s = fit === 'cover' ? Math.max(width / size.w, height / size.h) : Math.min(width / size.w, height / size.h);
  const fx = focus ? focus[0] : size.w / 2;
  const fy = focus ? focus[1] : size.h / 2;
  const ox = Math.min(0, Math.max(width - size.w * s, width / 2 - fx * s));
  const oy = Math.min(0, Math.max(height - size.h * s, height / 2 - fy * s));
  const left = fit === 'cover' ? ox : (width - size.w * s) / 2;
  const top = fit === 'cover' ? oy : (height - size.h * s) / 2;
  const qw = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  const cr = radius * (contentSize.w / qw);
  const zoom = layer.kind === 'image' && layer.zoomEnd ? zoomAt(frame, frames, layer.zoomEnd, layer.ease ?? ((n) => n)) : 1;
  const about = layer.kind === 'image' && layer.zoomAbout ? layer.zoomAbout : ([size.w / 2, size.h / 2] as QuadPt);
  return (
    <>
      {backdrop}
      <div style={{ position: 'absolute', left, top, width: size.w, height: size.h, transform: `scale(${s})`, transformOrigin: '0 0', overflow: 'hidden' }}>
        {layer.kind === 'image' ? (
          <Img src={staticFile(layer.src)} style={{ position: 'absolute', left: 0, top: 0, width: size.w, height: size.h, maxWidth: 'none', transform: zoom === 1 ? undefined : `scale(${zoom})`, transformOrigin: `${about[0]}px ${about[1]}px` }} />
        ) : (
          <OffthreadVideo src={layer.src.startsWith('http') ? layer.src : staticFile(layer.src)} muted startFrom={layer.startAt ?? 0} style={{ position: 'absolute', left: 0, top: 0, width: size.w, height: size.h, objectFit: 'cover' }} />
        )}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: size.w,
            height: size.h,
            opacity: lit,
            ...(mask ? { WebkitMaskImage: `url(${staticFile(mask)})`, maskImage: `url(${staticFile(mask)})`, WebkitMaskSize: `${size.w * zoom}px ${size.h * zoom}px`, maskSize: `${size.w * zoom}px ${size.h * zoom}px`, WebkitMaskPosition: `${about[0] * (1 - zoom)}px ${about[1] * (1 - zoom)}px`, maskPosition: `${about[0] * (1 - zoom)}px ${about[1] * (1 - zoom)}px`, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' } : {}),
          }}
        >
          <div style={{ position: 'absolute', left: 0, top: 0, width: contentSize.w, height: contentSize.h, transformOrigin: '0 0', transform: homography(contentSize.w, contentSize.h, q), borderRadius: cr, overflow: 'hidden', background: '#fff' }}>
            <DeviceContent source={content} w={contentSize.w} h={contentSize.h} radius={cr} />
          </div>
        </div>
      </div>
    </>
  );
}
