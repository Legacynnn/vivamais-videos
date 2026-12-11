import { AbsoluteFill } from 'remotion';
import { EZ, Fill, G, cover, gradPresentation, hex2rgba, useDims } from './shared';

export type GradSplitProps = { axis?: 'x' | 'y' };
export const GRAD_SPLIT_FRAMES = 26;

export function SplitOverlay({ p, axis = 'x' }: { p: number } & GradSplitProps) {
  const { w, h } = useDims();
  const { a, b } = cover(p, 0.07);
  const closeE = EZ.inOut(a);
  const openE = EZ.inOut(b);
  const closing = b <= 0;
  const first = axis === 'x';
  const span = first ? w : h;
  const cross = first ? h : w;
  const seamOpacity = closing ? Math.pow(closeE, 6) * 0.9 : (1 - openE) * 0.9;
  const piece = (side: 0 | 1, shiftAmount: number, along: 'x' | 'y') => {
    const half = (along === 'x' ? w : h) / 2;
    const style = along === 'x' ? { left: side * half, top: 0, width: half + 1, height: h } : { left: 0, top: side * half, width: w, height: half + 1 };
    const inner = along === 'x' ? { left: -side * half, top: 0, width: w, height: h } : { left: 0, top: -side * half, width: w, height: h };
    const dir = side === 0 ? -1 : 1;
    const move = along === 'x' ? `translateX(${dir * shiftAmount}px)` : `translateY(${dir * shiftAmount}px)`;
    return (
      <div key={`${along}${side}`} style={{ position: 'absolute', overflow: 'hidden', ...style, transform: move }}>
        <div style={{ position: 'absolute', ...inner }}>
          <Fill angle={first ? 100 : 170} phase={0.5} />
        </div>
      </div>
    );
  };
  const first1 = closing ? [0, 1].map((s) => piece(s as 0 | 1, (1 - closeE) * (span / 2), axis)) : null;
  const other = axis === 'x' ? 'y' : 'x';
  const second = !closing ? [0, 1].map((s) => piece(s as 0 | 1, openE * ((other === 'x' ? w : h) / 2), other)) : null;
  const seam =
    axis === 'x'
      ? { left: w / 2 - 3, top: 0, width: 6, height: cross, background: `linear-gradient(180deg, transparent 0%, ${hex2rgba(G.v100, 1)} 20%, ${hex2rgba(G.white, 1)} 50%, ${hex2rgba(G.v100, 1)} 80%, transparent 100%)` }
      : { left: 0, top: h / 2 - 3, width: cross, height: 6, background: `linear-gradient(90deg, transparent 0%, ${hex2rgba(G.v100, 1)} 20%, ${hex2rgba(G.white, 1)} 50%, ${hex2rgba(G.v100, 1)} 80%, transparent 100%)` };
  return (
    <AbsoluteFill>
      {first1}
      {second}
      <div style={{ position: 'absolute', ...seam, opacity: seamOpacity, filter: 'blur(1.5px)' }} />
    </AbsoluteFill>
  );
}

export const gradSplit = gradPresentation<GradSplitProps>(SplitOverlay);
