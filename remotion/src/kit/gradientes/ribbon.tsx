import { AbsoluteFill } from 'remotion';
import { Blurred, EZ, Fill, type FillTone, gradPresentation, useDims } from './shared';

export type GradRibbonProps = { angle?: number; flip?: boolean };
export const GRAD_RIBBON_FRAMES = 24;

type Band = { lead: number; len: number; tone: FillTone; fillAngle: number; fixed?: boolean };

const BANDS: Band[] = [
  { lead: 0.62, len: 0.2, tone: 'soft', fillAngle: 90 },
  { lead: 0.5, len: 0.3, tone: 'bright', fillAngle: 90 },
  { lead: 0.24, len: 2.2, tone: 'deep', fillAngle: 120, fixed: true },
  { lead: -1.96, len: 0.3, tone: 'soft', fillAngle: 90 },
];

export function RibbonOverlay({ p, angle = 24, flip = false }: { p: number } & GradRibbonProps) {
  const { w, h, d } = useDims();
  const rot = flip ? 180 - angle : angle;
  const rad = (rot * Math.PI) / 180;
  const ext = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
  const half = d * 0.85;
  const bow = 0.2 * ext;
  const travel = ext * 4.2;
  const sq = d * 1.05;
  const render = (q: number) => {
    const e = EZ.inOut(q);
    const centre = 0.76 * ext - travel / 2 + e * travel;
    return (
      <AbsoluteFill style={{ transform: `translate(${w / 2}px, ${h / 2}px) rotate(${rot}deg)`, transformOrigin: '0 0' }}>
        {BANDS.map((band, i) => {
          const front = centre + band.lead * ext;
          const back = front - band.len * ext;
          const x0 = back + w;
          const x1 = front + w;
          const y0 = h - half;
          const y1 = h + half;
          const path = `M ${x0} ${y0} Q ${x0 + 2 * bow} ${h} ${x0} ${y1} L ${x1} ${y1} Q ${x1 + 2 * bow} ${h} ${x1} ${y0} Z`;
          return (
            <div key={i} style={{ position: 'absolute', left: -w, top: -h, width: 2 * w, height: 2 * h, clipPath: `path("${path}")` }}>
              {band.fixed ? (
                <div style={{ position: 'absolute', left: w - sq / 2, top: h - sq / 2, width: sq, height: sq }}>
                  <Fill angle={band.fillAngle - rot} tone={band.tone} phase={q} />
                </div>
              ) : (
                <div style={{ position: 'absolute', left: x0, top: y0, width: x1 - x0 + 2 * bow, height: 2 * half }}>
                  <Fill angle={band.fillAngle} tone={band.tone} phase={q} />
                </div>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
    );
  };
  return <Blurred p={p} samples={7} spread={0.045} render={render} />;
}

export const gradRibbon = gradPresentation<GradRibbonProps>(RibbonOverlay);
