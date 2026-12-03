import { useCurrentFrame } from 'remotion';
import { PHONE } from './devices';
import { Crop, Screen } from './screen';
import { COLOR, DUR, EASE, clamp01, lerp, ramp, type Rect } from './tokens';

export function PageSwap({ from, to, at, top = 64, bottom = 0, bg = COLOR.white }: { from: string; to: string; at: number; top?: number; bottom?: number; bg?: string }) {
  const frame = useCurrentFrame();
  const inAt = at + DUR.swapOut + DUR.swapGap;
  if (frame < at) return <Screen id={from} />;
  if (frame >= inAt + DUR.swapIn) return <Screen id={to} />;
  const out = ramp(frame, at, at + DUR.swapOut, EASE.in);
  const inn = ramp(frame, inAt, inAt + DUR.swapIn, EASE.out);
  const incoming = frame >= inAt;
  const bodyH = PHONE.h - top - bottom;
  return (
    <>
      <Screen id={incoming ? to : from} style={{ height: top + 1 }} />
      <div style={{ position: 'absolute', left: 0, top, width: PHONE.w, height: bodyH, overflow: 'hidden', background: bg }}>
        {incoming ? (
          <div style={{ position: 'absolute', left: 0, top: -top, opacity: inn, transform: `translateX(${(28 * (1 - inn)).toFixed(2)}px)` }}>
            <Screen id={to} />
          </div>
        ) : (
          <div style={{ position: 'absolute', left: 0, top: -top, opacity: 1 - out, transform: `translateX(${(-24 * out).toFixed(2)}px)` }}>
            <Screen id={from} />
          </div>
        )}
      </div>
      {bottom > 0 ? (
        <div style={{ position: 'absolute', left: 0, top: PHONE.h - bottom, width: PHONE.w, height: bottom, overflow: 'hidden' }}>
          <Screen id={incoming ? to : from} style={{ top: -(PHONE.h - bottom) }} />
        </div>
      ) : null}
    </>
  );
}

export function ContainerTransform({ from, to, rect, at, radius = 16 }: { from: string; to: string; rect: Rect; at: number; radius?: number }) {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, at + DUR.container, EASE.morph);
  if (frame < at) return <Screen id={from} />;
  if (p >= 1) return <Screen id={to} />;
  const box = { x: lerp(rect.x, 0, p), y: lerp(rect.y, 0, p), w: lerp(rect.w, PHONE.w, p), h: lerp(rect.h, PHONE.h, p) };
  const k = box.w / rect.w;
  const fadeOut = 1 - clamp01(p / 0.4);
  const fadeIn = clamp01((p - 0.5) / 0.4);
  return (
    <>
      <Screen id={from} />
      <div
        style={{
          position: 'absolute',
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          borderRadius: lerp(radius, PHONE.radius, p),
          overflow: 'hidden',
          background: COLOR.white,
          boxShadow: `0 ${20 * p}px ${50 * p}px rgba(34,8,74,${(0.18 * (1 - p * 0.5)).toFixed(3)})`,
        }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: fadeOut }}>
          <Crop id={from} rect={rect} k={k} />
        </div>
        <div style={{ position: 'absolute', left: -box.x, top: -box.y, opacity: fadeIn }}>
          <Screen id={to} />
        </div>
      </div>
    </>
  );
}
