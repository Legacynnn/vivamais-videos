import { useCurrentFrame } from 'remotion';
import { DESK, PHONE, type Place } from '../devices';
import { EASE, ramp } from '../tokens';

export type GlassSheenProps = {
  place: Place;
  device?: 'phone' | 'desk';
  at: number;
  dur?: number;
  strength?: number;
  angle?: number;
};

export function GlassSheen({ place, device = 'phone', at, dur = 26, strength = 0.5, angle = 18 }: GlassSheenProps) {
  const frame = useCurrentFrame();
  if (frame < at || frame >= at + dur) return null;
  const spec = device === 'phone' ? { w: PHONE.w, h: PHONE.h, r: PHONE.radius } : { w: DESK.w, h: DESK.h, r: 0 };
  const w = spec.w * place.k;
  const h = spec.h * place.k;
  const p = ramp(frame, at, at + dur, EASE.inOut);
  const band = w * 0.42;
  const travel = w + band * 2 + h * Math.tan((angle * Math.PI) / 180);
  const x = -band - h * Math.tan((angle * Math.PI) / 180) + travel * p;
  const edge = Math.min(1, Math.min(p, 1 - p) * 6);
  return (
    <div style={{ position: 'absolute', left: place.ox, top: place.oy, width: w, height: h, borderRadius: spec.r * place.k, overflow: 'hidden', pointerEvents: 'none', zIndex: 40 }}>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: -h * 0.2,
          width: band,
          height: h * 1.4,
          transform: `skewX(${-angle}deg)`,
          background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${(strength * 0.5 * edge).toFixed(3)}) 38%, rgba(255,255,255,${(strength * edge).toFixed(3)}) 50%, rgba(255,255,255,${(strength * 0.5 * edge).toFixed(3)}) 62%, rgba(255,255,255,0) 100%)`,
          filter: `blur(${(6 * place.k).toFixed(1)}px)`,
        }}
      />
    </div>
  );
}
