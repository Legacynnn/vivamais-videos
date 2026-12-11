import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLOR, EASE, FONT, FORMATS, Headline, Scene, lerp, ramp } from '@/kit';
import { CARE, headlinesOf } from '../timeline';
import { FootagePanel, GROUND, useFilm } from './shared';

const MARGIN = 28;
const OUT = { from: 116, to: 124 };

function CornerPill({ text, from, corner }: { text: string; from: number; corner: 'top' | 'bottom' }) {
  const frame = useCurrentFrame();
  const { panel } = useFilm().care;
  const p = ramp(frame, from, from + 12, EASE.out);
  const gone = ramp(frame, OUT.from, OUT.to, EASE.in);
  const opacity = p * (1 - gone);
  if (opacity <= 0) return null;
  const place = corner === 'top' ? { left: panel.x + MARGIN, top: panel.y + MARGIN } : { right: 1080 - (panel.x + panel.w) + MARGIN, top: panel.y + panel.h - MARGIN - 84 };
  return (
    <div
      style={{
        position: 'absolute',
        ...place,
        padding: '22px 38px',
        borderRadius: 999,
        background: COLOR.white,
        color: COLOR.violet700,
        fontFamily: FONT.display,
        fontWeight: 500,
        fontSize: 34,
        letterSpacing: '-0.01em',
        whiteSpace: 'nowrap',
        boxShadow: '0 10px 30px rgba(20,10,50,0.18)',
        opacity,
        transform: `translateY(${lerp(14, 0, p)}px)`,
      }}
    >
      {text}
    </div>
  );
}

export function Cuidado() {
  const film = useFilm();
  const [h] = headlinesOf('cuidado');
  return (
    <Scene ground={GROUND.cuidado}>
      <AbsoluteFill>
        <FootagePanel slot="cuidado" frame={film.care.panel} />
        <Headline text={h.text} accent={h.accent} from={h.from} to={h.to} y={FORMATS[film.id].headline.y} />
        <CornerPill text={CARE.pills[0].text} from={CARE.pills[0].from} corner="top" />
        <CornerPill text={CARE.pills[1].text} from={CARE.pills[1].from} corner="bottom" />
      </AbsoluteFill>
    </Scene>
  );
}
