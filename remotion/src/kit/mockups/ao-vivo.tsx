import { useEffect, useState } from 'react';
import { AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Screen } from '../screen';
import { shotSize } from '../shots';
import { EASE, lerp, ramp } from '../tokens';
import { homography, quadAt, useQuadTrack, type QuadPt } from './screen-on-footage';

export type Toques = {
  fps: number;
  tips: (QuadPt | null)[];
  taps: { frame: number; uv: QuadPt }[];
  drags: { from: number; to: number; dy: number }[];
};

export type AoVivoPasso = { tela: string; scroll?: number; rola?: number };

export type AoVivoProps = {
  base: string;
  passos: AoVivoPasso[];
  radius?: number;
  focus?: QuadPt;
  zoom?: { to: number; from?: number; over?: number };
  onda?: boolean;
  troca?: number;
};

function useToques(src: string): Toques | null {
  const [data, setData] = useState<Toques | null>(null);
  const [handle] = useState(() => delayRender('toques'));
  useEffect(() => {
    fetch(staticFile(src))
      .then((r) => r.json())
      .then((j: Toques) => setData(j))
      .finally(() => continueRender(handle));
  }, [src, handle]);
  return data;
}

export function AoVivo({ base, passos, radius = 6, focus, zoom, onda = true, troca = 5 }: AoVivoProps) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const track = useQuadTrack(`${base}.screen.json`);
  const toques = useToques(`${base}.toques.json`);
  if (!track || !toques) return null;
  const size = { w: track.width, h: track.height };
  const q = quadAt(track, frame, fps);
  const t = (frame * toques.fps) / fps;
  const s = Math.max(width / size.w, height / size.h);
  const qc = q.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]) as QuadPt;
  const fx = focus ? focus[0] : qc[0];
  const fy = focus ? focus[1] : qc[1];
  const left = Math.min(0, Math.max(width - size.w * s, width / 2 - fx * s));
  const top = Math.min(0, Math.max(height - size.h * s, height / 2 - fy * s));
  const z = zoom ? lerp(1, zoom.to, ramp(frame, zoom.from ?? 0, (zoom.from ?? 0) + (zoom.over ?? 90), EASE.inOut)) : 1;
  const ox = left + fx * s;
  const oy = top + fy * s;

  const taps = toques.taps.map((p) => ({ ...p, at: (p.frame * fps) / toques.fps }));
  const done = taps.filter((p) => frame >= p.at).length;
  const i = Math.min(passos.length - 1, done);
  const cur = passos[i];
  const prev = passos[Math.max(0, i - 1)];
  const since = done > 0 ? frame - taps[done - 1].at : Infinity;
  const mix = done > 0 && i > 0 ? ramp(since, 0, troca, EASE.out) : 1;
  const cs = shotSize(cur.tela);
  const content = cs.w === 1440 ? { w: 1440, h: 900 } : { w: 402, h: 874 };
  const qw = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  const cr = radius * (content.w / qw);

  const scrollOf = (p: AoVivoPasso) => {
    const rola = p.rola ?? 0;
    if (!rola) return p.scroll ?? 0;
    const pulled = toques.drags.reduce((acc, d) => acc + Math.max(0, Math.min(1, (t - d.from) / Math.max(1, d.to - d.from))) * -d.dy, 0);
    return (p.scroll ?? 0) + pulled * content.h * rola;
  };

  const tap = done > 0 ? taps[done - 1] : null;
  const ripple = onda && tap && since < 18 ? since / 18 : null;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0b0a10' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${ox}px ${oy}px`, transform: z === 1 ? undefined : `scale(${z.toFixed(4)})` }}>
        <div style={{ position: 'absolute', left, top, width: size.w, height: size.h, transform: `scale(${s})`, transformOrigin: '0 0' }}>
          <OffthreadVideo src={staticFile(`${base}.mp4`)} muted style={{ position: 'absolute', left: 0, top: 0, width: size.w, height: size.h }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: content.w, height: content.h, transformOrigin: '0 0', transform: homography(content.w, content.h, q), borderRadius: cr, overflow: 'hidden', background: '#fff' }}>
            {mix < 1 ? <div style={{ position: 'absolute', inset: 0 }}><Screen id={prev.tela} scroll={scrollOf(prev)} /></div> : null}
            <div style={{ position: 'absolute', inset: 0, opacity: mix }}><Screen id={cur.tela} scroll={scrollOf(cur)} /></div>
            {ripple !== null && tap ? (
              <div
                style={{
                  position: 'absolute',
                  left: tap.uv[0] * content.w,
                  top: tap.uv[1] * content.h,
                  width: 120,
                  height: 120,
                  marginLeft: -60,
                  marginTop: -60,
                  borderRadius: 999,
                  background: 'rgba(91, 61, 245, 0.22)',
                  transform: `scale(${lerp(0.2, 1.4, EASE.out(ripple)).toFixed(3)})`,
                  opacity: 1 - ripple,
                }}
              />
            ) : null}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 40%, rgba(0,0,0,0.06))' }} />
          </div>
          <OffthreadVideo src={staticFile(`${base}.dedos.webm`)} transparent muted style={{ position: 'absolute', left: 0, top: 0, width: size.w, height: size.h }} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const AO_VIVO_FRAMES = 150;

export function DemoAoVivo() {
  return <AoVivo base="kit/mockups/ao-vivo/teste-rh" passos={[{ tela: 'denuncias-inbox--default' }]} zoom={{ to: 1.12, over: 150 }} />;
}
