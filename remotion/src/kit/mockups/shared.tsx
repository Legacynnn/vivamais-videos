import type { CSSProperties, ReactNode } from 'react';
import { Freeze, Img, Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Scene, type GroundId } from '../scene';
import { Screen } from '../screen';
import { shotSize } from '../shots';
import { EASE, clamp01, lerp, ramp } from '../tokens';
import { EffectGround, groundById } from '../effects/effect-ground';
import slotsJson from '../../../public/kit/mockups/screens/slots.json';

export type Focus = { x: number; y: number };

export type VideoSpec = {
  src: string;
  focus?: Focus;
  from?: number;
  startAt?: number;
  rate?: number;
  frames?: number;
  loop?: boolean;
  zoom?: number;
};

export type CallId = 'video-call--in-call' | 'doctor-web-room--prontuario';

export type ContentSource =
  | { kind: 'screen'; id: string; scroll?: number }
  | ({ kind: 'video' } & VideoSpec)
  | { kind: 'clip'; id: string; from?: number }
  | { kind: 'call'; id: CallId; remote: VideoSpec; self: VideoSpec };

export const footage = (name: string) => staticFile(`kit/mockups/footage/${name}.mp4`);
export const clipFile = (id: string) => staticFile(`kit/mockups/clips/${id}.mp4`);

export const CLIP_FRAMES: Record<string, number> = { 'flow-agendar-horario': 200, 'flow-medico-agenda': 142 };

export const FOOTAGE = {
  doutora: { src: 'doutora-call', frames: 427, focus: { x: 0.69, y: 0.4 } },
  paciente: { src: 'paciente-pip', frames: 441, focus: { x: 0.57, y: 0.35 } },
} as const;

export type SlotRect = { x: number; y: number; w: number; h: number; r: number };
export type CallSlots = { w: number; h: number; remote: SlotRect; self: SlotRect; overlay: { x: number; y: number; w: number; h: number } };
export const SLOTS = slotsJson as Record<CallId, CallSlots>;

export type MockGround = GroundId | (string & {});

export const isFlatGround = (g: string): g is GroundId => g === 'tile' || g === 'white' || g === 'mesh';

export function MockScene({ ground, children }: { ground: MockGround; children?: ReactNode }) {
  const flat = isFlatGround(ground);
  if (!flat && !groundById(ground)) throw new Error(`fundo desconhecido: ${ground}`);
  return (
    <Scene ground={flat ? ground : 'tile'}>
      {flat ? null : <EffectGround id={ground} fade={14} />}
      {children}
    </Scene>
  );
}

export type Layout = { w: number; h: number; kind: 'v' | 'h' | 'q' };

export function useLayout(): Layout {
  const { width, height } = useVideoConfig();
  return { w: width, h: height, kind: width > height ? 'h' : width / height > 0.7 ? 'q' : 'v' };
}

export const pick = <T,>(l: Layout, v: T, h: T, q: T): T => (l.kind === 'h' ? h : l.kind === 'q' ? q : v);

export function Enter({ from = 0, dur = 26, dy = 36, scale = 0.97, children, style }: { from?: number; dur?: number; dy?: number; scale?: number; children: ReactNode; style?: CSSProperties }) {
  const frame = useCurrentFrame();
  const p = ramp(frame, from, from + dur, EASE.out);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: clamp01(p * 1.6), transform: `translateY(${lerp(dy, 0, p).toFixed(2)}px) scale(${lerp(scale, 1, p).toFixed(4)})`, transformOrigin: '50% 60%', ...style }}>{children}</div>
  );
}

export function Drift({ px = 14, from = 0, to, children }: { px?: number; from?: number; to: number; children: ReactNode }) {
  const frame = useCurrentFrame();
  const p = ramp(frame, from, to, (n) => n);
  return <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(-px * p).toFixed(2)}px)` }}>{children}</div>;
}

function Held({ frames, children }: { frames: number; children: ReactNode }) {
  const frame = useCurrentFrame();
  return <Freeze frame={Math.min(frame, frames - 1)}>{children}</Freeze>;
}

export function VideoSurface({ spec, w, h }: { spec: VideoSpec; w: number; h: number }) {
  const focus = spec.focus ?? { x: 0.5, y: 0.5 };
  const zoom = spec.zoom ?? 1;
  const video = (
    <OffthreadVideo
      src={spec.src}
      muted
      startFrom={spec.startAt ?? 0}
      playbackRate={spec.rate ?? 1}
      style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, objectFit: 'cover', objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }}
    />
  );
  const body = spec.frames ? (spec.loop ? <Loop durationInFrames={spec.frames} layout="none">{video}</Loop> : <Held frames={spec.frames}>{video}</Held>) : video;
  return (
    <Sequence from={spec.from ?? 0} layout="none">
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', transform: 'translateZ(0)' }}>
        <div style={{ position: 'absolute', inset: 0, transform: zoom === 1 ? undefined : `scale(${zoom})`, transformOrigin: `${focus.x * 100}% ${focus.y * 100}%` }}>{body}</div>
      </div>
    </Sequence>
  );
}

const INSET = 0;

function Slot({ rect, children }: { rect: SlotRect; children: ReactNode }) {
  return (
    <div style={{ position: 'absolute', left: rect.x + INSET, top: rect.y + INSET, width: rect.w - 2 * INSET, height: rect.h - 2 * INSET, borderRadius: Math.max(0, rect.r - INSET), overflow: 'hidden', transform: 'translateZ(0)' }}>{children}</div>
  );
}

export function CallScreen({ id, remote, self }: { id: CallId; remote: VideoSpec; self: VideoSpec }) {
  const s = SLOTS[id];
  const dir = 'kit/mockups/screens';
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: s.w, height: s.h, overflow: 'hidden' }}>
      <Img src={staticFile(`${dir}/${id}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: s.w, height: s.h, maxWidth: 'none' }} />
      <Slot rect={s.remote}>
        <VideoSurface spec={remote} w={s.remote.w - 2 * INSET} h={s.remote.h - 2 * INSET} />
      </Slot>
      <Slot rect={s.self}>
        <VideoSurface spec={self} w={s.self.w - 2 * INSET} h={s.self.h - 2 * INSET} />
      </Slot>
      <Img src={staticFile(`${dir}/${id}--overlay.png`)} style={{ position: 'absolute', left: s.overlay.x, top: s.overlay.y, width: s.overlay.w, height: s.overlay.h, maxWidth: 'none' }} />
    </div>
  );
}

export const intrinsic = (source: ContentSource): { w: number; h: number } | null => {
  if (source.kind === 'screen') {
    const s = shotSize(source.id);
    return s.w === 1440 ? { w: 1440, h: 900 } : { w: 402, h: 874 };
  }
  if (source.kind === 'clip') return { w: 402, h: 874 };
  if (source.kind === 'call') return { w: SLOTS[source.id].w, h: SLOTS[source.id].h };
  return null;
};

export function Inner({ source, w, h }: { source: ContentSource; w: number; h: number }) {
  if (source.kind === 'screen') return <Screen id={source.id} scroll={source.scroll} />;
  if (source.kind === 'call') return <CallScreen id={source.id} remote={source.remote} self={source.self} />;
  if (source.kind === 'clip') return <VideoSurface spec={{ src: clipFile(source.id), from: source.from ?? 0, frames: CLIP_FRAMES[source.id] }} w={w} h={h} />;
  return <VideoSurface spec={source} w={w} h={h} />;
}

export function DeviceContent({ source, w, h, radius = 0, matte = '#EDEBF2', fit = 'contain' }: { source: ContentSource; w: number; h: number; radius?: number; matte?: string; fit?: 'contain' | 'cover' }) {
  const box = intrinsic(source);
  const s = box ? (fit === 'cover' ? Math.max(w / box.w, h / box.h) : Math.min(w / box.w, h / box.h)) : 1;
  const iw = box ? box.w : w;
  const ih = box ? box.h : h;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', borderRadius: radius, background: matte, transform: 'translateZ(0)' }}>
      <div style={{ position: 'absolute', left: (w - iw * s) / 2, top: (h - ih * s) / 2, width: iw, height: ih, transform: s === 1 ? undefined : `scale(${s})`, transformOrigin: '0 0' }}>
        <Inner source={source} w={iw} h={ih} />
      </div>
    </div>
  );
}

export type MockProps = { screen?: string; video?: string; clip?: string; ground?: string };

export const resolveSource = (p: MockProps, fallback: ContentSource, from = 0): ContentSource => {
  if (p.video) return { kind: 'video', src: p.video, from };
  if (p.clip) return { kind: 'clip', id: p.clip, from };
  if (p.screen) return { kind: 'screen', id: p.screen };
  return fallback;
};

export const doctorSpec = (over: Partial<VideoSpec> = {}): VideoSpec => ({ src: footage(FOOTAGE.doutora.src), focus: FOOTAGE.doutora.focus, frames: FOOTAGE.doutora.frames, loop: true, ...over });
export const patientSpec = (over: Partial<VideoSpec> = {}): VideoSpec => ({ src: footage(FOOTAGE.paciente.src), focus: FOOTAGE.paciente.focus, frames: FOOTAGE.paciente.frames, loop: true, ...over });

export const PatientCall = (over: { remote?: Partial<VideoSpec>; self?: Partial<VideoSpec> } = {}): ContentSource => ({
  kind: 'call',
  id: 'video-call--in-call',
  remote: doctorSpec(over.remote),
  self: patientSpec(over.self),
});

export const DoctorRoom = (over: { remote?: Partial<VideoSpec>; self?: Partial<VideoSpec> } = {}): ContentSource => ({
  kind: 'call',
  id: 'doctor-web-room--prontuario',
  remote: patientSpec({ focus: { x: 0.57, y: 0.3 }, ...over.remote }),
  self: doctorSpec({ focus: { x: 0.66, y: 0.38 }, ...over.self }),
});
