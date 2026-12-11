import { useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, EASE, FONT, lerp, ramp } from '../tokens';
import { Chip, Icon } from './ui';

export type PlanRowPlan = {
  name: string;
  team: string;
  base?: string | null;
  tag?: string | null;
  features: readonly string[];
};

export type PlanRowProps = {
  plans: readonly PlanRowPlan[];
  steps: readonly number[];
  from?: number;
  to?: number;
  cy?: number;
  card?: { w: number; h: number };
  checkAt?: number;
};

const MUTED = 0.86;
const PEEK = 230;
const RISE = 24;

const lookFor = (w: number, h: number) => {
  if (w > h) return { cy: 560, card: { w: 540, h: 680 } };
  if (w / h > 0.7) return { cy: 700, card: { w: 500, h: 620 } };
  return { cy: 900, card: { w: 560, h: 720 } };
};

const mix = (a: string, b: string, p: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], p))).join(',')})`;
};

export function PlanRow({ plans, steps, from = 0, to, cy, card, checkAt }: PlanRowProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const look = lookFor(width, height);
  const { w, h } = card ?? look.card;
  const y = cy ?? look.cy;
  const wide = width > height;
  const n = plans.length;
  const gap = wide ? 60 : Math.max(24, (width - w) / 2 - PEEK);
  const pitch = wide ? w + gap : w / 2 + gap + (w * MUTED) / 2;
  const pos = wide ? (n - 1) / 2 : steps.slice(1).reduce((acc, s) => acc + ramp(frame, s, s + 16, EASE.morph), 0);
  const fade = to === undefined ? 1 : 1 - ramp(frame, to, to + 8, EASE.inOut);
  const last = n - 1;
  const z = w >= 540 ? { pad: 48, name: 64, team: 46, feat: 40, gap: 26 } : { pad: 40, name: 56, team: 42, feat: 36, gap: 22 };

  return (
    <>
      {plans.map((plan, i) => {
        const start = steps[i] ?? Infinity;
        const next = steps[i + 1];
        const on = ramp(frame, start, start + 8, EASE.out);
        const off = next === undefined ? 0 : ramp(frame, next, next + 8, EASE.inOut);
        const s = on * (1 - off);
        const textOut = next === undefined ? 1 : 1 - ramp(frame, next - 4, next, EASE.out);
        const enter = ramp(frame, from + i * 3, from + 14 + i * 3, EASE.out);
        const isLast = i === last;
        const opacity = enter * (i === steps.length - 1 ? 1 : fade);
        const cx = width / 2 + (i - pos) * pitch;
        const scale = lerp(MUTED, 1, s);
        const rise = (1 - enter) * 60;
        const item = (at: number, len = 12, dist = 14) => {
          const p = ramp(frame, start + at, start + at + len, EASE.out);
          return { opacity: p * textOut, transform: `translateY(${((1 - p) * dist).toFixed(2)}px)` };
        };
        const nameUp = ramp(frame, start, start + 8, EASE.out) * textOut;
        const badge = isLast && checkAt !== undefined ? ramp(frame, checkAt, checkAt + 12, EASE.pop) : 0;
        return (
          <div
            key={plan.name}
            style={{
              position: 'absolute',
              left: cx - w / 2 + rise,
              top: y - h / 2 - RISE * s,
              width: w,
              height: h,
              boxSizing: 'border-box',
              borderRadius: 32,
              background: mix(COLOR.violet50, COLOR.violet600, s),
              transform: `scale(${scale.toFixed(4)})`,
              opacity,
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center', fontFamily: FONT.display, fontWeight: 500, fontSize: 56, letterSpacing: '-0.03em', lineHeight: 1, color: COLOR.ink500, opacity: 1 - nameUp }}>{plan.name}</div>
            <div style={{ position: 'absolute', inset: 0, padding: z.pad, display: 'flex', flexDirection: 'column', color: '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: z.name, ...item(0, 8, 0) }}>
                <span style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: z.name, letterSpacing: '-0.03em', lineHeight: 1, color: '#fff' }}>{plan.name}</span>
                {isLast && checkAt !== undefined ? (
                  <span style={{ width: 56, height: 56, borderRadius: 999, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${badge.toFixed(3)})`, opacity: badge }}>
                    <Icon name="check" size={34} color={COLOR.violet600} stroke={3} />
                  </span>
                ) : null}
              </div>
              <div style={{ height: 52, marginTop: 14, ...item(4, 8, 0) }}>
                {plan.tag ? (
                  <Chip size={28} style={{ background: '#fff', color: COLOR.violet700 }}>
                    {plan.tag}
                  </Chip>
                ) : null}
              </div>
              <div style={{ marginTop: 18, fontFamily: FONT.body, fontWeight: 500, fontSize: z.team, lineHeight: 1.15, color: '#fff', textWrap: 'balance', ...item(6) }}>{plan.team}</div>
              <div style={{ flex: 1 }} />
              {plan.base ? <div style={{ marginBottom: 22, fontFamily: FONT.body, fontWeight: 400, fontSize: 34, lineHeight: 1.2, color: 'rgba(255,255,255,0.7)', ...item(10) }}>{plan.base}</div> : null}
              <div style={{ display: 'flex', flexDirection: 'column', gap: z.gap }}>
                {plan.features.map((f, k) => (
                  <div key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, fontFamily: FONT.body, fontWeight: 400, fontSize: z.feat, lineHeight: 1.2, color: '#fff', ...item(12 + 6 * k) }}>
                    <span style={{ marginTop: 4 }}>
                      <Icon name="check" size={z.feat} color="#fff" stroke={3} />
                    </span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
