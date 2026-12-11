import { useCurrentFrame } from 'remotion';
import { PHONE, Phone } from '../devices';
import { Screen } from '../screen';
import { shotSize, shotSrc } from '../shots';
import { COLOR, EASE, FONT, clamp01, lerp, ramp } from '../tokens';
import { Bezel, LaneHeadline, useSpots } from './shared';

export type WordWindowProps = {
  word?: string;
  screen?: string;
  focus?: number;
  text?: string;
  accent?: string;
  from?: number;
  openAt?: number;
  open?: number;
};

export function WordWindow({ word = 'Consulta', screen = 'client-home--default', focus = 165, text, accent, from = 0, openAt = 14, open = 32 }: WordWindowProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const maxW = s.w - s.f.padX * 2;
  const fs = Math.min(maxW / (word.length * 0.56), s.h * 0.2);
  const cy = s.id === '16:9' ? s.h * 0.5 : s.h * 0.4;
  const ih = Math.min(PHONE.h, shotSize(screen).h);
  const S0 = (maxW * 1.12) / PHONE.w;
  const S1 = s.phone.k;
  const p = ramp(frame, from + openAt, from + openAt + open, EASE.morph);
  const sc = S0 * Math.pow(S1 / S0, p);
  const x0 = s.w / 2 - (PHONE.w / 2) * S0;
  const y0 = cy - focus * S0;
  const ix = lerp(x0, s.phone.ox, p);
  const iy = lerp(y0, s.phone.oy, p);
  const iw = PHONE.w * sc;
  const ihh = ih * sc;
  const top = lerp(cy, iy, p);
  const bottom = lerp(cy, iy + ihh, p);
  const rx = lerp(2, PHONE.radius * sc, p);
  const done = frame >= from + openAt + open;
  const live = { ox: ix, oy: iy, k: sc };
  const bezel = ramp(frame, from + openAt + open - 10, from + openAt + open, EASE.out);
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} from={from + openAt + open - 8} /> : null}
      {done ? (
        <Phone place={s.phone}>
          <Screen id={screen} />
        </Phone>
      ) : (
        <>
          <svg width={s.w} height={s.h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
            <defs>
              <mask id="ww-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={s.w} height={s.h}>
                <rect x={0} y={0} width={s.w} height={s.h} fill="black" />
                <text x={s.w / 2} y={cy} textAnchor="middle" dominantBaseline="central" fill="white" fillOpacity={1 - clamp01(p * 2)} style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: fs, letterSpacing: '-0.035em' }}>
                  {word}
                </text>
                <rect x={ix} y={top} width={iw} height={Math.max(0, bottom - top)} rx={rx} fill="white" />
              </mask>
            </defs>
            <g mask="url(#ww-mask)" style={{ filter: 'drop-shadow(0 24px 44px rgba(34,8,74,.18)) drop-shadow(0 4px 10px rgba(34,8,74,.10))' }}>
              <image href={shotSrc(screen)} x={ix} y={iy} width={iw} height={ihh} preserveAspectRatio="none" />
            </g>
            <text x={s.w / 2} y={cy} textAnchor="middle" dominantBaseline="central" fill="none" stroke={COLOR.violet600} strokeWidth={2.5} strokeOpacity={1 - clamp01(p * 3)} style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: fs, letterSpacing: '-0.035em' }}>
              {word}
            </text>
          </svg>
          <Bezel place={live} opacity={bezel} />
        </>
      )}
    </>
  );
}
