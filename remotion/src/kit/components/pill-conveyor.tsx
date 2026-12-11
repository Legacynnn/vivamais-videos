import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, EASE, FONT, ramp } from '../tokens';

export type ConveyorItem = ({ text: string; tone?: 'soft' | 'solid'; w?: number } | { logo: string; ratio: number }) & { w?: number };

export type ConveyorRow = { y: number; dir: 'left' | 'right'; items: readonly ConveyorItem[] };

export type PillConveyorProps = {
  rows: readonly ConveyorRow[];
  h?: number;
  from?: number;
  stagger?: number;
  speed?: number;
  to?: number;
};

const GAP = 20;
const EDGE = 40;
const ENTER = 14;
const LEAVE = 10;
const TEXT_SIZE = 40;
const TEXT_PAD = 44;
const LOGO_H = 48;
const LOGO_PAD = 36;

const itemWidth = (item: ConveyorItem) => {
  if (item.w) return item.w;
  if ('logo' in item) return Math.round(LOGO_H * item.ratio + LOGO_PAD * 2);
  return Math.ceil(item.text.length * TEXT_SIZE * 0.52 + TEXT_PAD * 2);
};

export function PillConveyor({ rows, h = 112, from = 0, stagger = 6, speed = 0.6, to }: PillConveyorProps) {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const sign = (dir: 'left' | 'right') => (dir === 'left' ? -1 : 1);
  const settled = from + (Math.max(0, ...rows.map((r) => r.items.length)) - 1) * stagger + ENTER;

  return (
    <>
      {rows.map((row, ri) => {
        const widths = row.items.map(itemWidth);
        const total = widths.reduce((a, b) => a + b, 0) + GAP * (row.items.length - 1);
        const stage = width - EDGE * 2;
        const startX = total <= stage ? (width - total) / 2 : EDGE;
        const drift = sign(row.dir) * speed * Math.max(0, frame - settled);
        let cursor = startX;
        return row.items.map((item, k) => {
          const w = widths[k];
          const rest = cursor;
          cursor += w + GAP;
          const order = row.dir === 'left' ? k : row.items.length - 1 - k;
          const begin = from + order * stagger + ri * (stagger / 2);
          const p = ramp(frame, begin, begin + ENTER, EASE.out);
          if (frame < begin) return null;
          const x = rest + drift;
          const entryOff = row.dir === 'left' ? width - rest : -(rest + w);
          let dx = entryOff * (1 - p);
          let rot = -4 * (1 - p);
          if (to !== undefined && frame > to) {
            const q = ramp(frame, to, to + LEAVE, EASE.in);
            const exitOff = row.dir === 'left' ? -(startX + total + drift) : width - (startX + drift);
            dx = exitOff * q;
            rot = 4 * q;
          }
          if (to !== undefined && frame >= to + LEAVE) return null;
          const style = { position: 'absolute' as const, left: x + dx, top: row.y, width: w, height: h, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${rot.toFixed(3)}deg)`, boxSizing: 'border-box' as const };
          if ('logo' in item) {
            return (
              <div key={`${ri}-${k}`} style={{ ...style, background: COLOR.tile }}>
                <Img src={staticFile(item.logo)} style={{ height: LOGO_H, width: LOGO_H * item.ratio, display: 'block' }} />
              </div>
            );
          }
          const solid = item.tone === 'solid';
          return (
            <div key={`${ri}-${k}`} style={{ ...style, background: solid ? COLOR.violet600 : COLOR.violet100, color: solid ? COLOR.white : COLOR.violet700, fontFamily: FONT.body, fontWeight: 500, fontSize: TEXT_SIZE, whiteSpace: 'nowrap' }}>
              {item.text}
            </div>
          );
        });
      })}
    </>
  );
}
