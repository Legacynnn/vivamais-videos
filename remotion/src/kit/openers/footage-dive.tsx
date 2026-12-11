import { Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Phone, Tablet, tabletPlace, type Place } from '../devices';
import { E, seg } from '../house-transitions/shared';
import { Screen } from '../screen';
import { lerp, ramp, EASE, type Rect } from '../tokens';
import { LaneHeadline, useSpots } from './shared';

export type FootagePush = { to?: number; point?: readonly [number, number]; over?: number };

export type FootageShotProps = {
  src?: string;
  poster?: string;
  startFrom?: number;
  rate?: number;
  frame: Rect;
  window: Rect;
  source?: readonly [number, number];
  radius?: number;
  push?: FootagePush;
};

export type FootageDiveProps = FootageShotProps & {
  tapAt: number;
  point: readonly [number, number];
  screen: string;
  device?: 'tablet' | 'phone';
  place?: Place;
  text?: string;
  accent?: string;
  textFrom?: number;
  dive?: number;
  cut?: number;
  blur?: number;
};

export const footagePoint = (frame: Rect, window: Rect, source: readonly [number, number], point: readonly [number, number], canvas: readonly [number, number]): [number, number] => [
  (frame.x + ((point[0] * source[0] - window.x) / window.w) * frame.w) / canvas[0],
  (frame.y + ((point[1] * source[1] - window.y) / window.h) * frame.h) / canvas[1],
];

export function FootageShot({ src, poster, startFrom = 0, rate = 1, frame, window, source = [1080, 1920], radius = 0, push }: FootageShotProps) {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (!src && !poster) return null;
  const sx = frame.w / window.w;
  const sy = frame.h / window.h;
  const to = push?.to ?? 1;
  const over = push?.over ?? 48;
  const sc = lerp(1, to, ramp(f, 0, over, EASE.inOut));
  const at = push?.point ?? [(frame.x + frame.w / 2) / width, (frame.y + frame.h / 2) / height];
  const origin = `${at[0] * width - frame.x}px ${at[1] * height - frame.y}px`;
  const media = { position: 'absolute' as const, left: -window.x * sx, top: -window.y * sy, width: source[0] * sx, height: source[1] * sy, maxWidth: 'none' as const, objectFit: 'fill' as const };
  return (
    <div style={{ position: 'absolute', left: frame.x, top: frame.y, width: frame.w, height: frame.h, borderRadius: radius, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: origin, transform: `scale(${sc.toFixed(4)})` }}>
        {src ? <OffthreadVideo src={staticFile(src)} startFrom={startFrom} playbackRate={rate} muted style={media} /> : <Img src={staticFile(poster as string)} style={media} />}
      </div>
    </div>
  );
}

export function FootageDive({ tapAt, point, screen, device = 'tablet', place, text, accent, textFrom, dive = 22, cut = 0.42, blur = 18, ...shot }: FootageDiveProps) {
  const f = useCurrentFrame();
  const s = useSpots();
  const p = (f - tapAt) / dive;
  const px = blur * Math.min(s.w, s.h) / 1080;
  const origin = `${point[0] * s.w}px ${point[1] * s.h}px`;
  const at = place ?? (device === 'phone' ? s.phone : tabletPlace(s.w / 2, s.h / 2, s.id === '16:9' ? 0.74 : 0.66));
  const e = seg(p, cut, 1, E.expoOut);
  const u = p / cut;
  const shown = p < cut;
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} from={textFrom ?? tapAt + dive - 8} /> : null}
      {shown ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: origin,
            transform: p > 0 ? `scale(${1 + 0.5 * E.p3in(u)})` : undefined,
            filter: p > 0 ? `blur(${px * E.p3in(u)}px)` : undefined,
            opacity: p > 0 ? 1 - 0.85 * u : 1,
          }}
        >
          <FootageShot {...shot} />
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: origin,
            transform: `scale(${0.86 + 0.14 * e})`,
            filter: e < 1 ? `blur(${px * (1 - e)}px)` : undefined,
            opacity: 0.15 + 0.85 * e,
          }}
        >
          {device === 'phone' ? (
            <Phone place={at}>
              <Screen id={screen} />
            </Phone>
          ) : (
            <Tablet place={at}>
              <Screen id={screen} />
            </Tablet>
          )}
        </div>
      )}
    </>
  );
}
