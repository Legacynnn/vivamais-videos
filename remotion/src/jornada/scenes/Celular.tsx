import { useFilmFrame } from '../kit/film';
import { EASE, clamp01, progress } from '../kit/motion';
import { Shot, type FrameKey } from '../kit/pane';
import { Cursor, pressAt, type PointerKey } from '../kit/pointer';
import { DAY } from '../kit/story';
import type { ShotProps } from '../kit/timeline';
import { PhoneDoc } from '../ports/PhoneDoc';
import { LockScreen, NOTIF, PushNotification } from '../ports/PhoneLock';
import { PHONE_H, PHONE_W, PhoneShell } from '../ports/PhoneShell';

const TAP = 4518;

const CAMERA: FrameKey[] = [
  { f: 4510, frame: 'wide' },
  { f: 4550, frame: 'receita', dur: 20 },
  { f: 4590, frame: 'receita' },
];

const FINGER: PointerKey[] = [
  { f: 4502, x: 560, y: 690 },
  { f: TAP, at: '[data-ledger="phone.tile"]', move: 14 },
  { f: TAP, at: '[data-ledger="phone.tile"]', press: true },
];

export function Celular(_props: ShotProps) {
  const frame = useFilmFrame();
  const open = progress(frame, TAP, TAP + 14, EASE.out);
  const since = pressAt(FINGER, frame);
  const press = since >= 0 ? Math.max(0, 1 - since / 8) : 0;
  const lockFade = 1 - clamp01((frame - TAP) / 8);
  return (
    <Shot w={PHONE_W} h={PHONE_H} keys={CAMERA} radius={54}>
      <PhoneShell>
        {frame >= TAP ? (
          <div style={{ position: 'absolute', inset: 0, opacity: clamp01(open * 1.4), transform: `translateY(${((1 - open) * 18).toFixed(2)}px) scale(${(0.97 + open * 0.03).toFixed(4)})` }}>
            <PhoneDoc />
          </div>
        ) : null}
        {lockFade > 0 ? (
          <div style={{ position: 'absolute', inset: 0, opacity: lockFade }}>
            <LockScreen time={DAY.phoneLater} date="quinta-feira, 13 de agosto">
              <div style={{ position: 'absolute', left: NOTIF.x, top: NOTIF.top }}>
                <PushNotification data-ledger="phone.tile" press={press} />
              </div>
            </LockScreen>
          </div>
        ) : null}
      </PhoneShell>
      <Cursor finger keys={FINGER} />
    </Shot>
  );
}
