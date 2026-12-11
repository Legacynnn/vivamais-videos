import { useCurrentFrame } from 'remotion';
import { Icon } from '../components/ui';
import { Finger } from '../pointer';
import { Headline } from '../text';
import { COLOR, DUR, EASE, FONT, ramp } from '../tokens';
import { LOCKUP_RATIO, Lockup, UrlText } from './lockup';
import { useStage } from './layout';

export function CtaPress({ label = 'Falar com um médico', url = 'vivamais.ai', headline, accent, from = 0, tapAt = from + 36, cy }: { label?: string; url?: string; headline?: string; accent?: string; from?: number; tapAt?: number; cy?: number }) {
  const frame = useCurrentFrame();
  const { width, id, lockupW } = useStage();
  const cyy = cy ?? (id === '9:16' ? 1000 : id === '4:5' ? 700 : 560);
  const fs = id === '16:9' ? 44 : 56;
  const padV = fs * 0.78;
  const padH = fs * 1.7;
  const down = tapAt - DUR.tapHold;
  const enter = ramp(frame, from, from + 16, EASE.out);
  const press = ramp(frame, down, down + 4, EASE.out);
  const release = ramp(frame, tapAt, tapAt + 4, EASE.out);
  const pressScale = 1 - 0.05 * press + 0.05 * release;
  const gone = ramp(frame, tapAt + 2, tapAt + 12, EASE.in);
  const lock = ramp(frame, tapAt + 10, tapAt + 30, EASE.out);
  const urlIn = ramp(frame, tapAt + 28, tapAt + 44, EASE.out);
  const btnW = fs * 12.2;
  const btnH = fs + padV * 2;
  const lockH = lockupW / LOCKUP_RATIO;
  return (
    <>
      {headline ? <Headline text={headline} accent={accent} from={from} to={tapAt - 10} /> : null}
      {gone < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: width / 2 - btnW / 2,
            top: cyy - btnH / 2,
            width: btnW,
            height: btnH,
            borderRadius: 999,
            background: COLOR.violet600,
            color: COLOR.white,
            fontFamily: FONT.body,
            fontWeight: 500,
            fontSize: fs,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            boxShadow: '0 22px 48px rgba(106,36,219,.28)',
            opacity: enter * (1 - gone),
            transform: `translateY(${((1 - enter) * 28).toFixed(2)}px) scale(${(pressScale * (1 - 0.04 * gone)).toFixed(4)})`,
          }}
        >
          {label}
          <Icon name="arrow" size={fs * 0.9} color={COLOR.white} stroke={2.4} />
        </div>
      ) : null}
      <Finger T={tapAt} at={{ x: width / 2 + btnW * 0.12, y: cyy + btnH * 0.1 }} size={id === '16:9' ? 1.2 : 1.5} />
      <div style={{ position: 'absolute', left: width / 2 - lockupW / 2, top: cyy - lockH / 2 - 28, opacity: lock, transform: `translateY(${((1 - lock) * 28).toFixed(2)}px) scale(${(0.96 + 0.04 * lock).toFixed(4)})` }}>
        <Lockup width={lockupW} />
      </div>
      <div style={{ position: 'absolute', left: 0, width, top: cyy + lockH / 2 + 28, display: 'flex', justifyContent: 'center' }}>
        <UrlText text={url} size={id === '16:9' ? 44 : 52} opacity={urlIn} y={(1 - urlIn) * 16} />
      </div>
    </>
  );
}
