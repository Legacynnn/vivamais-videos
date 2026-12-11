import { useCurrentFrame, useVideoConfig } from 'remotion';
import { DESK, PHONE, TABLET, deskPlace, phonePlace, tabletPlace, type Place } from '../devices';
import { Screen } from '../screen';
import { COLOR, EASE, lerp, type FormatId } from '../tokens';
import { SOFT_SHADOW, seg } from './shared';

export type DeviceMorphProps = {
  phoneScreen: string;
  deskScreen: string;
  from: number;
  duration?: number;
  phoneFade?: readonly [number, number];
  deskFade?: readonly [number, number];
  phone?: Place;
  desk?: Place;
  to?: 'desktop' | 'tablet';
};

const formatOf = (w: number, h: number): FormatId => (w > h ? '16:9' : w / h > 0.7 ? '4:5' : '9:16');

const DEFAULTS: Record<FormatId, { phone: Place; desk: Place }> = {
  '9:16': { phone: phonePlace(540, 950, 1.3), desk: deskPlace(540, 950, 0.675) },
  '16:9': { phone: phonePlace(960, 580, 0.96), desk: deskPlace(960, 622, 0.88) },
  '4:5': { phone: phonePlace(540, 790, 1.1), desk: deskPlace(540, 790, 0.675) },
};

const TABLET_DEFAULTS: Record<FormatId, Place> = {
  '9:16': tabletPlace(540, 950, 0.68),
  '16:9': tabletPlace(960, 600, 0.88),
  '4:5': tabletPlace(540, 790, 0.68),
};

function TabletMorph({ phoneScreen, deskScreen, from, duration = 36, phone, desk, phoneFade = [0.04, 0.28], deskFade = [0.34, 0.66] }: DeviceMorphProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const f = formatOf(width, height);
  const pp = phone ?? DEFAULTS[f].phone;
  const tp = desk ?? TABLET_DEFAULTS[f];
  const t = (frame - from) / duration;
  const m = EASE.morph(Math.min(1, Math.max(0, t)));

  const pb = PHONE.bezel * pp.k;
  const tb = TABLET.bezel * tp.k;
  const a = { x: pp.ox - pb, y: pp.oy - pb, w: (PHONE.w + 2 * PHONE.bezel) * pp.k, h: (PHONE.h + 2 * PHONE.bezel) * pp.k };
  const z = { x: tp.ox - tb, y: tp.oy - tb, w: (TABLET.w + 2 * TABLET.bezel) * tp.k, h: (TABLET.h + 2 * TABLET.bezel) * tp.k };
  const rect = { x: lerp(a.x, z.x, m), y: lerp(a.y, z.y, m), w: lerp(a.w, z.w, m), h: lerp(a.h, z.h, m) };
  const radius = lerp((PHONE.radius + PHONE.bezel) * pp.k, (TABLET.radius + TABLET.bezel) * tp.k, m);
  const bezel = lerp(pb, tb, m);
  const inner = { x: bezel, y: bezel, w: rect.w - 2 * bezel, h: rect.h - 2 * bezel };
  const innerRadius = lerp(PHONE.radius * pp.k, TABLET.radius * tp.k, m);
  const phoneOut = 1 - seg(t, phoneFade[0], phoneFade[1]);
  const deskIn = seg(t, deskFade[0], deskFade[1]);
  const ks = inner.w / TABLET.w;
  const ring = 1.5 * lerp(pp.k, tp.k, m);

  return (
    <div style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: radius, background: COLOR.ink900, boxShadow: `${SOFT_SHADOW}, inset 0 0 0 ${ring}px #3a3745` }}>
      <div style={{ position: 'absolute', left: inner.x, top: inner.y, width: inner.w, height: inner.h, borderRadius: innerRadius, overflow: 'hidden', background: COLOR.white }}>
        {phoneOut > 0 ? (
          <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, transform: `scale(${pp.k})`, transformOrigin: '0 0', opacity: phoneOut }}>
            <Screen id={phoneScreen} />
          </div>
        ) : null}
        {deskIn > 0 ? (
          <div style={{ position: 'absolute', left: 0, top: 0, width: TABLET.w, height: TABLET.h, transform: `scale(${ks})`, transformOrigin: '0 0', opacity: deskIn }}>
            <Screen id={deskScreen} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function DeviceMorph(props: DeviceMorphProps) {
  return props.to === 'tablet' ? <TabletMorph {...props} /> : <DesktopMorph {...props} />;
}

function DesktopMorph({ phoneScreen, deskScreen, from, duration = 36, phone, desk, phoneFade = [0.04, 0.28], deskFade = [0.34, 0.66] }: DeviceMorphProps) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const d = DEFAULTS[formatOf(width, height)];
  const pp = phone ?? d.phone;
  const dp = desk ?? d.desk;
  const t = (frame - from) / duration;
  const m = EASE.morph(Math.min(1, Math.max(0, t)));

  const b = PHONE.bezel * pp.k;
  const a = { x: pp.ox - b, y: pp.oy - b, w: (PHONE.w + 2 * PHONE.bezel) * pp.k, h: (PHONE.h + 2 * PHONE.bezel) * pp.k };
  const c = DESK.chrome * dp.k;
  const z = { x: dp.ox, y: dp.oy - c, w: DESK.w * dp.k, h: (DESK.h + DESK.chrome) * dp.k };
  const rect = { x: lerp(a.x, z.x, m), y: lerp(a.y, z.y, m), w: lerp(a.w, z.w, m), h: lerp(a.h, z.h, m) };
  const radius = lerp((PHONE.radius + PHONE.bezel) * pp.k, DESK.radius * dp.k, m);

  const bezel = lerp(b, 0, seg(m, 0.1, 0.9));
  const top = lerp(b, c, m);
  const inner = { x: bezel, y: top, w: rect.w - 2 * bezel, h: rect.h - top - bezel };
  const innerRadius = lerp(PHONE.radius * pp.k, 0, seg(m, 0, 0.7));

  const phoneOut = 1 - seg(t, phoneFade[0], phoneFade[1]);
  const deskIn = seg(t, deskFade[0], deskFade[1]);
  const dark = 1 - seg(m, 0.15, 0.7);
  const chromeIn = seg(t, 0.4, 0.72);
  const ks = inner.w / DESK.w;

  return (
    <div style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: radius, background: COLOR.white, boxShadow: `${SOFT_SHADOW}, 0 0 0 ${1.5 * lerp(pp.k, dp.k, m)}px ${COLOR.ink200}`, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: COLOR.ink900, opacity: dark }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: rect.w, height: top, background: COLOR.ink100, opacity: chromeIn }}>
        <div style={{ position: 'absolute', left: 16 * dp.k, top: c / 2 - 5.5 * dp.k, display: 'flex', gap: 8 * dp.k }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 11 * dp.k, height: 11 * dp.k, borderRadius: 6 * dp.k, background: COLOR.ink200 }} />
          ))}
        </div>
        <div style={{ position: 'absolute', left: 16 * dp.k + 52 * dp.k, top: c / 2 - 10 * dp.k, width: 420 * dp.k, height: 20 * dp.k, borderRadius: 10 * dp.k, background: COLOR.white }} />
      </div>
      <div style={{ position: 'absolute', left: inner.x, top: inner.y, width: inner.w, height: inner.h, borderRadius: innerRadius, overflow: 'hidden', background: COLOR.white }}>
        {phoneOut > 0 ? (
          <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, transform: `scale(${pp.k})`, transformOrigin: '0 0', opacity: phoneOut }}>
            <Screen id={phoneScreen} />
          </div>
        ) : null}
        {deskIn > 0 ? (
          <div style={{ position: 'absolute', left: 0, top: 0, width: DESK.w, height: DESK.h, transform: `scale(${ks})`, transformOrigin: '0 0', opacity: deskIn }}>
            <Screen id={deskScreen} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
