import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ACCENT_GRADIENT, COLOR, EASE, FONT, Scene, lerp, ramp } from '@/kit';
import { HOOK } from '../timeline';
import { FootagePanel, GROUND, useFilm } from './shared';

const SIZE = 130;
const WORD_IN = 7;
const WORD_STEP = 1.5;
const WRAP = [
  { plain: [2, 1], accent: [2, 2] },
  { plain: [3], accent: [2, 2] },
] as const;

type Row = { words: string[]; accent: boolean };

const rowsOf = (index: number): Row[] => {
  const line = HOOK[index];
  const cut = line.text.indexOf(line.accent);
  const take = (text: string, counts: readonly number[], accent: boolean): Row[] => {
    const words = text.trim().split(/\s+/);
    let at = 0;
    return counts.map((n) => {
      const row = { words: words.slice(at, at + n), accent };
      at += n;
      return row;
    });
  };
  return [...take(line.text.slice(0, cut), WRAP[index].plain, false), ...take(line.accent, WRAP[index].accent, true)];
};

function Phrase({ index, x = 0, blur = 0, opacity = 1 }: { index: number; x?: number; blur?: number; opacity?: number }) {
  const frame = useCurrentFrame();
  const film = useFilm();
  const box = film.hook.text;
  const rows = rowsOf(index);
  const animate = index === 0;
  let n = 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        fontFamily: FONT.display,
        fontWeight: 500,
        fontSize: SIZE,
        lineHeight: 1.04,
        letterSpacing: '-0.035em',
        whiteSpace: 'nowrap',
        color: COLOR.ink900,
        transform: `translateX(${x}px)`,
        filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
        opacity,
      }}
    >
      {rows.map((row, r) => {
        const first = n;
        n += row.words.length;
        const reveal = (i: number) => (animate ? ramp(frame, HOOK[index].from + i * WORD_STEP, HOOK[index].from + i * WORD_STEP + WORD_IN, EASE.out) : 1);
        if (row.accent) {
          const p = reveal(first + row.words.length - 1);
          return (
            <div key={r} style={{ opacity: p, transform: `translateY(${lerp(34, 0, p)}px)`, filter: p < 1 ? `blur(${lerp(14, 0, p)}px)` : undefined }}>
              <span style={{ background: ACCENT_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent', paddingBottom: '0.1em', paddingRight: '0.04em' }}>{row.words.join(' ')}</span>
            </div>
          );
        }
        return (
          <div key={r} style={{ display: 'flex', columnGap: SIZE * 0.24 }}>
            {row.words.map((w, i) => {
              const p = reveal(first + i);
              return (
                <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${lerp(34, 0, p)}px)`, filter: p < 1 ? `blur(${lerp(14, 0, p)}px)` : undefined }}>
                  {w}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function Gancho() {
  const frame = useCurrentFrame();
  const film = useFilm();
  const reach = film.w + 120;
  const push = ramp(frame, 50, 62, EASE.inOut);
  const leave = ramp(frame, 118, 126, EASE.in);

  const aX = -reach * push;
  const aOpacity = 1 - ramp(frame, 50, 56, EASE.out);
  const aBlur = push * 26;

  const bX = (1 - push) * reach - reach * leave;
  const bOpacity = ramp(frame, 55, 62, EASE.out) * (1 - ramp(frame, 118, 124, EASE.out));
  const bBlur = (1 - push) * 26 + leave * 22;

  return (
    <Scene ground={GROUND.gancho}>
      <AbsoluteFill>
        <FootagePanel slot="gancho" frame={film.hook.photo} />
        {frame < 64 ? <Phrase index={0} x={aX} blur={aBlur} opacity={aOpacity} /> : null}
        {frame >= 50 && frame < 128 ? <Phrase index={1} x={bX} blur={bBlur} opacity={bOpacity} /> : null}
      </AbsoluteFill>
    </Scene>
  );
}
