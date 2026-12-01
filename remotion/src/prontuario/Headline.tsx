import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FONT } from '../jornada/kit/brand';
import { EASE, progress } from '../jornada/kit/motion';
import { HEADLINE_IN, HEADLINE_OUT, HEADLINES, LANE, type Headline } from './timeline';

const ACCENT = { color: '#6a24db' } as const;

function Line({ line }: { line: Headline }) {
  const at = line.text.indexOf(line.accent);
  const before = at >= 0 ? line.text.slice(0, at) : line.text;
  const after = at >= 0 ? line.text.slice(at + line.accent.length) : '';
  return (
    <span style={{ whiteSpace: 'pre' }}>
      {before}
      {at >= 0 ? <span style={ACCENT}>{line.accent}</span> : null}
      {after}
    </span>
  );
}

export function headlineAt(frame: number) {
  for (let index = HEADLINES.length - 1; index >= 0; index -= 1) {
    const line = HEADLINES[index];
    const next = HEADLINES[index + 1];
    const outAt = next ? next.from - HEADLINE_IN - HEADLINE_OUT : Number.POSITIVE_INFINITY;
    if (frame >= line.from - HEADLINE_IN || index === 0) {
      if (frame >= outAt + HEADLINE_OUT) return null;
      const enter = index === 0 ? 1 : progress(frame, line.from - HEADLINE_IN, line.from, EASE.out);
      const leave = frame >= outAt ? progress(frame, outAt, outAt + HEADLINE_OUT, EASE.in) : 0;
      return { line, opacity: enter * (1 - leave), y: (1 - enter) * 16 - leave * 16 };
    }
  }
  return null;
}

export function HeadlineLane() {
  const frame = useCurrentFrame();
  const shown = headlineAt(frame);
  if (!shown) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 90 }}>
      <div
        style={{
          position: 'absolute',
          left: LANE.x,
          top: LANE.y,
          height: LANE.h,
          display: 'flex',
          alignItems: 'center',
          fontFamily: FONT.display,
          fontWeight: 500,
          fontSize: 60,
          letterSpacing: '-0.035em',
          lineHeight: 1.1,
          color: '#17151e',
          whiteSpace: 'nowrap',
          opacity: shown.opacity,
          transform: `translateY(${shown.y.toFixed(2)}px)`,
        }}
      >
        <Line line={shown.line} />
      </div>
    </AbsoluteFill>
  );
}
