import { Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, EASE, lerp, ramp, type Pt } from '../tokens';
import { CARD, Chip } from './ui';

export type AvatarRowPerson = { photo: string; label?: string };

export type AvatarRowProps = {
  people: readonly AvatarRowPerson[];
  stackAt: Pt;
  from: number;
  openAt: number;
  y: number;
  card?: { w: number; h: number };
  drift?: number;
  to?: number;
};

const AVATAR = 96;
const OVERLAP = 36;
const GAP = 28;
const STACK = 3;
const OPEN = 20;
const STAGGER = 2;
const EASE_IN = 12;
const BOOST = 6;
const BOOST_LEN = 10;

const driftOffset = (frame: number, start: number, speed: number, to?: number) => {
  const t = frame - start;
  if (t <= 0) return 0;
  const base = t < EASE_IN ? (t * t) / (2 * EASE_IN) : EASE_IN / 2 + (t - EASE_IN);
  let extra = 0;
  if (to !== undefined && frame > to) {
    const u = frame - to;
    const k = BOOST - 1;
    extra = u < BOOST_LEN ? (k * u * u) / (2 * BOOST_LEN) : (k * BOOST_LEN) / 2 + k * (u - BOOST_LEN);
  }
  return speed * (base + extra);
};

export function AvatarRow({ people, stackAt, from, openAt, y, card = { w: 300, h: 380 }, drift = 2.2, to }: AvatarRowProps) {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const n = people.length;
  const pitch = card.w + GAP;
  const stackW = AVATAR + (STACK - 1) * (AVATAR - OVERLAP);
  const stackLeft = stackAt.x - stackW / 2;
  const slotLeft = (k: number) => stackLeft + k * pitch;
  const shiftIn = width + 40 - slotLeft(STACK);
  const D = driftOffset(frame, openAt + OPEN, drift, to);
  const first = Math.floor((D - stackLeft - card.w - pitch) / pitch);
  const last = Math.ceil((width + D + pitch - stackLeft) / pitch);
  const items = [];

  for (let k = Math.max(0, first); k <= last; k++) {
    const person = people[k % n];
    const p = ramp(frame, openAt + STAGGER * Math.min(k, 5), openAt + STAGGER * Math.min(k, 5) + OPEN, EASE.morph);
    const photo = staticFile(person.photo);
    const label = person.label;

    if (k < STACK) {
      const e = ramp(frame, from + 4 * k, from + 4 * k + 12, EASE.out);
      if (e <= 0) continue;
      const pad = lerp(4, 12, p);
      const w = lerp(AVATAR, card.w, p);
      const h = lerp(AVATAR, card.h, p);
      const left = lerp(stackLeft + k * (AVATAR - OVERLAP), slotLeft(k), p) - D;
      const top = lerp(stackAt.y - AVATAR / 2, y - card.h / 2, p);
      const side = w - pad * 2;
      const chipIn = ramp(p, 0.55, 1, EASE.out);
      items.push(
        <div key={k} style={{ position: 'absolute', left, top, width: w, height: h, zIndex: k, opacity: e, transform: `scale(${lerp(0.7, 1, e)})` }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: lerp(AVATAR / 2, 32, p), boxShadow: CARD.boxShadow, opacity: lerp(0.35, 1, p) }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: lerp(AVATAR / 2, 32, p), background: COLOR.white, overflow: 'hidden' }}>
            <Img src={photo} style={{ position: 'absolute', left: pad, top: pad, width: side, height: side, borderRadius: lerp(side / 2, 20, p), objectFit: 'cover', objectPosition: 'center top' }} />
            {label ? (
              <div style={{ position: 'absolute', left: 0, right: 0, top: pad * 2 + side, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: chipIn }}>
                <Chip size={Math.round((card.w * 28) / 300)}>{label}</Chip>
              </div>
            ) : null}
          </div>
        </div>,
      );
      continue;
    }

    const left = slotLeft(k) - D + (1 - p) * shiftIn;
    if (left > width + 40 && p <= 0) continue;
    items.push(
      <div key={k} style={{ position: 'absolute', left, top: y - card.h / 2, width: card.w, height: card.h, zIndex: k }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 32, boxShadow: CARD.boxShadow }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 32, background: COLOR.white, overflow: 'hidden' }}>
          <Img src={photo} style={{ position: 'absolute', left: 12, top: 12, width: card.w - 24, height: card.w - 24, borderRadius: 20, objectFit: 'cover', objectPosition: 'center top' }} />
          {label ? (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 24 + card.w - 24, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Chip size={Math.round((card.w * 28) / 300)}>{label}</Chip>
            </div>
          ) : null}
        </div>
      </div>,
    );
  }

  return <>{items}</>;
}
