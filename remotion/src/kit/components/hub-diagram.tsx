import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, EASE, FONT, lerp, ramp, type Pt } from '../tokens';

export type HubNode = { label: string; at: number; photo?: string; slot?: boolean };
export type HubRight = HubNode & { photo: string };

export type HubDiagramProps = {
  centre: Pt;
  reach: number;
  tile?: number;
  node?: number;
  tileAt: number;
  intro?: number;
  introScale?: number;
  left: HubNode;
  right: HubRight;
  to?: number;
  exit?: 'right';
};

const DOT = 8;
const PITCH = 28;
const DOT_STEP = 2;
const LINE_LEAD = 6;
const MARGIN = 14;
const RETRACT = 8;
const EXIT = 14;

function DotLine({ x0, x1, y, start, to, frame }: { x0: number; x1: number; y: number; start: number; to?: number; frame: number }) {
  const span = x1 - x0 - MARGIN * 2;
  const n = Math.max(1, Math.floor((span + PITCH - DOT) / PITCH));
  const used = (n - 1) * PITCH + DOT;
  const first = x0 + MARGIN + (span - used) / 2;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const born = ramp(frame, start + i * DOT_STEP, start + i * DOT_STEP + 3, EASE.out);
        const gone = to === undefined ? 0 : ramp(frame, to + (i / n) * RETRACT * 0.5, to + (i / n) * RETRACT * 0.5 + RETRACT * 0.5, EASE.in);
        const s = born * (1 - gone);
        if (s <= 0) return null;
        return <div key={i} style={{ position: 'absolute', left: first + i * PITCH, top: y - DOT / 2, width: DOT, height: DOT, borderRadius: '50%', background: COLOR.violet300, transform: `scale(${s.toFixed(3)})`, opacity: s }} />;
      })}
    </>
  );
}

function HubNodeView({ spec, at, size, x, y, shift }: { spec: HubNode; at: number; size: number; x: number; y: number; shift: number }) {
  const frame = useCurrentFrame();
  const pop = ramp(frame, at, at + 10, EASE.out);
  const label = ramp(frame, at + 10, at + 18, EASE.out);
  if (frame < at) return null;
  const src = spec.photo ? staticFile(spec.photo) : null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translateX(${shift.toFixed(2)}px)` }}>
      <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', overflow: 'hidden', background: COLOR.violet50, opacity: pop, transform: `scale(${lerp(0.8, 1, pop).toFixed(4)})` }}>
        {src ? <Img src={src} style={{ width: size, height: size, objectFit: 'cover', display: 'block' }} /> : null}
      </div>
      <div style={{ position: 'absolute', left: x, top: y + size / 2 + 24, transform: `translate(-50%, ${((1 - label) * 10).toFixed(2)}px)`, fontFamily: FONT.body, fontWeight: 500, fontSize: Math.max(34, Math.round(size * 0.2)), lineHeight: 1.1, color: COLOR.ink900, whiteSpace: 'nowrap', opacity: label }}>{spec.label}</div>
    </div>
  );
}

export function HubDiagram({ centre, reach, tile = 260, node = 168, tileAt, intro = 10, introScale = 2.2, left, right, to, exit }: HubDiagramProps) {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const lx = centre.x - reach;
  const rx = centre.x + reach;
  const y = centre.y;
  const sink = ramp(frame, tileAt, tileAt + intro, EASE.out);
  const scale = lerp(introScale, 1, sink);
  const out = to !== undefined && exit === 'right' ? ramp(frame, to, to + EXIT, EASE.in) : 0;
  const shift = out * (width - (centre.x - tile / 2) + 40);
  const tileEdgeL = centre.x - tile / 2;
  const tileEdgeR = centre.x + tile / 2;
  const symbol = Math.round(tile * (132 / 260));
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {frame >= left.at + LINE_LEAD ? <DotLine x0={lx + node / 2} x1={tileEdgeL} y={y} start={left.at + LINE_LEAD} to={to} frame={frame} /> : null}
      {frame >= right.at + LINE_LEAD ? (
        <div style={{ position: 'absolute', inset: 0, transform: `translateX(${shift.toFixed(2)}px)` }}>
          <DotLine x0={tileEdgeR} x1={rx - node / 2} y={y} start={right.at + LINE_LEAD} to={to} frame={frame} />
        </div>
      ) : null}
      {frame >= tileAt ? (
        <div style={{ position: 'absolute', left: centre.x - tile / 2, top: y - tile / 2, width: tile, height: tile, borderRadius: 60, background: COLOR.violet600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateX(${shift.toFixed(2)}px) scale(${scale.toFixed(4)})` }}>
          <Img src={staticFile('logos/simbolo-branco.svg')} style={{ width: symbol, height: symbol, display: 'block' }} />
        </div>
      ) : null}
      <HubNodeView spec={left} at={left.at} size={node} x={lx} y={y} shift={0} />
      <HubNodeView spec={right} at={right.at} size={node} x={rx} y={y} shift={shift} />
    </div>
  );
}
