import { useCurrentFrame } from 'remotion';
import { Phone } from '../devices';
import { fitSize } from '../motion/shared';
import { Screen } from '../screen';
import { GRADIENT_TEXT } from '../text';
import { COLOR, EASE, FONT, lerp, ramp } from '../tokens';
import { Mover, useSpots } from './shared';

export type HookLineProps = {
  text?: string;
  accent?: string;
  screen?: string;
  hold?: number;
  move?: number;
  hookScale?: number;
};

export function HookLine({ text = 'Médico em minutos', accent = 'minutos', screen = 'client-home--default', hold = 34, move = 24, hookScale = 1.55 }: HookLineProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const maxW = s.w - s.f.padX * 2;
  const laneSize = fitSize(text.length, s.f.headline.size, maxW);
  const hookSize = fitSize(text.length, s.f.headline.size * hookScale * (s.id === '16:9' ? 1.5 : 1), maxW);
  const intro = ramp(frame, 0, 14, EASE.out);
  const m = ramp(frame, hold, hold + move, EASE.out);
  const rise = ramp(frame, hold + 8, hold + move + 10, EASE.out);
  const hookY = s.h * 0.42;
  const laneY = s.f.headline.y + s.f.headline.h / 2;
  const cy = lerp(hookY, laneY, m);
  const size = lerp(hookSize, laneSize, m);
  const at = accent ? text.indexOf(accent) : -1;
  const before = at >= 0 ? text.slice(0, at) : text;
  const after = at >= 0 ? text.slice(at + (accent ?? '').length) : '';
  return (
    <>
      <Mover at={s.centre} p={rise} from={{ dy: s.id === '16:9' ? 420 : 560, opacity: 0 }}>
        <Phone place={s.phone}>
          <Screen id={screen} />
        </Phone>
      </Mover>
      <div
        style={{
          position: 'absolute',
          left: s.f.padX,
          width: maxW,
          top: cy,
          transform: `translateY(calc(-50% + ${((1 - intro) * 22).toFixed(2)}px))`,
          filter: intro < 1 ? `blur(${((1 - intro) * 3).toFixed(2)}px)` : undefined,
          fontFamily: FONT.display,
          fontWeight: 500,
          fontSize: size,
          letterSpacing: '-0.035em',
          lineHeight: 1.1,
          color: COLOR.ink900,
          whiteSpace: 'pre',
          zIndex: 90,
        }}
      >
        {before}
        {at >= 0 ? <span style={GRADIENT_TEXT}>{accent}</span> : null}
        {after}
      </div>
    </>
  );
}
