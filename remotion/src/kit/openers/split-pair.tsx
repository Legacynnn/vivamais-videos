import { useCurrentFrame } from 'remotion';
import { DESK, PHONE, Desktop, Phone, deskPlace, phonePlace, type Place } from '../devices';
import { FONT, COLOR, EASE, ramp, type FormatId } from '../tokens';
import { Screen } from '../screen';
import { LaneHeadline, Mover, deskCentre, useSpots } from './shared';

export type SplitPairProps = {
  patient?: string;
  doctor?: string;
  labels?: readonly [string, string] | null;
  text?: string;
  accent?: string;
  from?: number;
  settle?: number;
};

const LAYOUT: Record<FormatId, { desk: Place; phone: Place }> = {
  '16:9': { desk: deskPlace(690, 640, 0.7), phone: phonePlace(1530, 610, 0.86) },
  '9:16': { desk: deskPlace(540, 690, 0.7), phone: phonePlace(730, 1100, 0.84) },
  '4:5': { desk: deskPlace(540, 560, 0.66), phone: phonePlace(720, 930, 0.68) },
};

const phoneCentre = (p: Place) => ({ x: p.ox + (PHONE.w / 2) * p.k, y: p.oy + (PHONE.h / 2) * p.k });

export function SplitPair({ patient = 'client-home--default', doctor = 'doctor-web-home--default', labels = ['Paciente', 'Médico'], text, accent, from = 0, settle = 24 }: SplitPairProps) {
  const frame = useCurrentFrame();
  const s = useSpots();
  const L = LAYOUT[s.id];
  const pd = ramp(frame, from, from + settle, EASE.out);
  const pp = ramp(frame, from + 4, from + 4 + settle, EASE.out);
  const dx = s.id === '16:9' ? 130 : 60;
  const label = (text: string, x: number, y: number, p: number) => (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', fontFamily: FONT.body, fontWeight: 500, fontSize: s.id === '16:9' ? 30 : 32, color: COLOR.ink600, opacity: p, zIndex: 80, whiteSpace: 'nowrap' }}>{text}</div>
  );
  const dc = deskCentre(L.desk);
  const pc = phoneCentre(L.phone);
  return (
    <>
      {text ? <LaneHeadline text={text} accent={accent} from={from} /> : null}
      <Mover at={dc} p={pd} from={{ scale: 1.03, blur: 3, dx: -dx }}>
        <Desktop place={L.desk}>
          <Screen id={doctor} />
        </Desktop>
      </Mover>
      <Mover at={pc} p={pp} from={{ scale: 1.03, blur: 3, dx, dy: 40 }} style={{ zIndex: 5 }}>
        <Phone place={L.phone}>
          <Screen id={patient} />
        </Phone>
      </Mover>
      {labels && s.id === '16:9' ? label(labels[1], L.desk.ox + (DESK.w / 2) * L.desk.k, L.desk.oy - (DESK.chrome + 0) * L.desk.k - 56, ramp(frame, from + 14, from + 26, EASE.out)) : null}
      {labels && s.id === '16:9' ? label(labels[0], pc.x, L.phone.oy - PHONE.bezel * L.phone.k - 56, ramp(frame, from + 18, from + 30, EASE.out)) : null}
    </>
  );
}
