import { Img, staticFile, useCurrentFrame } from 'remotion';
import { PHONE, Phone } from '../devices';
import { Screen } from '../screen';
import { EASE, lerp, ramp, type Rect } from '../tokens';
import { Bezel, LaneHeadline, useSpots } from './shared';

export type PhotoDiveProps = {
  src?: string;
  photo?: [number, number];
  rect?: Rect;
  radius?: number;
  screen?: string;
  text?: string;
  accent?: string;
  from?: number;
  dive?: number;
};

const DEFAULT_RECT: Rect = { x: 350, y: 330, w: 212, h: 462 };

export function PhotoDive({ src = 'kit/openers/maos-celular.jpg', photo = [896, 1200], rect = DEFAULT_RECT, radius = 37, screen = 'client-home--default', text, accent, from = 0, dive = 34 }: PhotoDiveProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const [pw, ph] = photo;
  const cover = Math.max(s.w / pw, s.h / ph);
  const qc = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  const ox = Math.min(0, Math.max(s.w - pw * cover, s.w / 2 - qc.x * cover));
  const oy = Math.min(0, Math.max(s.h - ph * cover, s.h / 2 - qc.y * cover));
  const c0 = { x: ox + qc.x * cover, y: oy + qc.y * cover };
  const w0 = rect.w * cover;
  const k0 = w0 / PHONE.w;
  const c1 = s.centre;
  const sEnd = s.phone.k / k0;
  const p = ramp(frame, from, from + dive, EASE.morph);
  const sc = Math.pow(sEnd, p);
  const q = { x: lerp(c0.x, c1.x, p), y: lerp(c0.y, c1.y, p) };
  const kt = k0 * sc;
  const live = { ox: q.x - (PHONE.w / 2) * kt, oy: q.y - (PHONE.h / 2) * kt, k: kt };
  const photoOpacity = 1 - ramp(frame, from + 4, from + dive - 2, EASE.inOut);
  const bezel = ramp(frame, from + 8, from + dive, EASE.out);
  const done = frame >= from + dive;
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} from={from + dive - 8} /> : null}
      {done ? (
        <Phone place={s.phone}>
          <Screen id={screen} />
        </Phone>
      ) : (
        <>
          <div style={{ position: 'absolute', left: 0, top: 0, width: s.w, height: s.h, transformOrigin: '0 0', transform: `translate(${(q.x - sc * c0.x).toFixed(2)}px, ${(q.y - sc * c0.y).toFixed(2)}px) scale(${sc.toFixed(4)})`, opacity: photoOpacity }}>
            <Img src={staticFile(src)} style={{ position: 'absolute', left: ox, top: oy, width: pw * cover, height: ph * cover, maxWidth: 'none' }} />
          </div>
          <Bezel place={live} opacity={bezel} />
          <div style={{ position: 'absolute', left: live.ox, top: live.oy, width: PHONE.w * kt, height: PHONE.h * kt, borderRadius: Math.max(radius * cover, 0) * (kt / k0) * (1 - bezel) + PHONE.radius * kt * bezel, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, transformOrigin: '0 0', transform: `scale(${kt})` }}>
              <Screen id={screen} />
            </div>
          </div>
        </>
      )}
    </>
  );
}
