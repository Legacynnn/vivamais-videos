import { useCurrentFrame } from 'remotion';
import { DESK } from '../devices';
import { Screen } from '../screen';
import { PANES } from '../shots';
import { EASE, lerp, ramp, type Rect } from '../tokens';

export type Veil = { color: string; blur: number };

export const DIALOG = { dur: 12, from: 0.97, radius: 20, veil: { color: 'rgba(15,12,18,0.4)', blur: 2.2 } as Veil };

const paneDialog = (id: string): Rect | undefined => (PANES as Record<string, Record<string, Rect>>)[id]?.dialogo;

function Band({ id, r }: { id: string; r: Rect }) {
  if (r.w <= 0 || r.h <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden' }}>
      <Screen id={id} style={{ left: -r.x, top: -r.y }} />
    </div>
  );
}

export function DeskDialog({
  page,
  dialog,
  at,
  to,
  rect,
  dur = DIALOG.dur,
  radius = DIALOG.radius,
  veil = DIALOG.veil,
}: {
  page: string;
  dialog: string;
  at: number;
  to?: number;
  rect?: Rect;
  dur?: number;
  radius?: number;
  veil?: Veil;
}) {
  const frame = useCurrentFrame();
  const r = rect ?? paneDialog(dialog);
  if (!r) throw new Error(`DeskDialog: no rect for ${dialog} (pass rect or add PANES.${dialog}.dialogo)`);
  const closing = to !== undefined && frame >= to;
  if (frame < at) return <Screen id={page} />;
  if (closing && frame >= to + dur) return <Screen id={page} />;
  if (!closing && frame >= at + dur) return <Screen id={dialog} />;
  const p = closing ? 1 - ramp(frame, to, to + dur, EASE.in) : ramp(frame, at, at + dur, EASE.out);
  const fast = Math.max(3, Math.round(dur * 0.4));
  const q = closing ? 1 - ramp(frame, to + dur - fast, to + dur, EASE.in) : ramp(frame, at, at + fast, EASE.out);
  const k = lerp(DIALOG.from, 1, p);
  const W = DESK.w;
  const H = DESK.h;
  return (
    <>
      <Screen id={page} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: q }}>
        <Band id={dialog} r={{ x: 0, y: 0, w: W, h: r.y }} />
        <Band id={dialog} r={{ x: 0, y: r.y + r.h, w: W, h: H - r.y - r.h }} />
        <Band id={dialog} r={{ x: 0, y: r.y, w: r.x, h: r.h }} />
        <Band id={dialog} r={{ x: r.x + r.w, y: r.y, w: W - r.x - r.w, h: r.h }} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: q }}>
        <div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden' }}>
          <Screen id={page} style={{ left: -r.x, top: -r.y, filter: `blur(${veil.blur}px)` }} />
          <div style={{ position: 'absolute', inset: 0, background: veil.color }} />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: r.x,
          top: r.y,
          width: r.w,
          height: r.h,
          overflow: 'hidden',
          borderRadius: radius,
          opacity: q,
          transform: `scale(${k})`,
          transformOrigin: '50% 50%',
        }}
      >
        <Screen id={dialog} style={{ left: -r.x, top: -r.y }} />
      </div>
    </>
  );
}
