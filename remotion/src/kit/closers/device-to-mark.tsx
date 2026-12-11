import { useCurrentFrame } from 'remotion';
import { Phone } from '../devices';
import { Screen } from '../screen';
import { COLOR, EASE, lerp, ramp } from '../tokens';
import { LOCKUP_RATIO, Lockup, SYMBOL_FRACTION, UrlText } from './lockup';
import { useStage } from './layout';

export function DeviceToMark({ screen = 'client-home--helena', url = 'vivamais.ai', from = 0 }: { screen?: string; url?: string; from?: number }) {
  const frame = useCurrentFrame();
  const { place, cx, cy, width, lockupW, id } = useStage();
  const t = frame - from;
  const veil = ramp(t, 0, 10, EASE.inOut);
  const appear = ramp(t, 10, 28, EASE.pop);
  const away = ramp(t, 40, 60, EASE.inOut);
  const slide = ramp(t, 46, 78, EASE.morph);
  const urlIn = ramp(t, 72, 90, EASE.out);
  const h = lockupW / LOCKUP_RATIO;
  const symW = lockupW * SYMBOL_FRACTION;
  const left = lerp(cx - symW / 2, width / 2 - lockupW / 2, slide);
  const size = lerp(0.72, 1, appear);
  const phoneOn = t < 62;
  return (
    <>
      {phoneOn ? (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - away, transform: `translateY(${(away * 24).toFixed(2)}px) scale(${(1 - 0.05 * away).toFixed(4)})`, transformOrigin: `${cx}px ${cy}px` }}>
          <Phone place={place}>
            <Screen id={screen} />
            <div style={{ position: 'absolute', inset: 0, background: COLOR.white, opacity: veil }} />
          </Phone>
        </div>
      ) : null}
      <Lockup
        width={lockupW}
        reveal={slide}
        style={{ position: 'absolute', left, top: cy - h / 2, opacity: appear > 0 ? Math.min(1, appear * 2) : 0, transform: `scale(${size.toFixed(4)})`, transformOrigin: `${symW / 2}px 50%`, zIndex: 80 }}
      />
      <div style={{ position: 'absolute', left: 0, width, top: cy + h / 2 + (id === '16:9' ? 56 : 72), display: 'flex', justifyContent: 'center' }}>
        <UrlText text={url} size={id === '16:9' ? 44 : 52} opacity={urlIn} y={(1 - urlIn) * 18} />
      </div>
    </>
  );
}
