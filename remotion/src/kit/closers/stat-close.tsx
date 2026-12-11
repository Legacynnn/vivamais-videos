import { useCurrentFrame } from 'remotion';
import { BigStat } from '../motion/big-stat';
import { EASE, ramp } from '../tokens';
import { LOCKUP_RATIO, Lockup, UrlText } from './lockup';
import { useStage } from './layout';

export function StatClose({ value = 24, suffix = 'h', label = 'Plantão médico', detail = 'Médico online em minutos, por vídeo ou chat.', url = 'vivamais.ai', from = 0 }: { value?: number; suffix?: string; label?: string; detail?: string; url?: string; from?: number }) {
  const frame = useCurrentFrame();
  const { id, f } = useStage();
  const wide = id === '16:9';
  const lw = wide ? 640 : id === '4:5' ? 560 : 640;
  const lockIn = ramp(frame, from + 60, from + 80, EASE.out);
  const urlIn = ramp(frame, from + 76, from + 92, EASE.out);
  const lx = wide ? 1000 : f.padX;
  const ly = wide ? 400 : id === '4:5' ? 880 : 1240;
  const lh = lw / LOCKUP_RATIO;
  return (
    <>
      <BigStat value={value} suffix={suffix} label={label} detail={detail} from={from} y={wide ? 250 : id === '4:5' ? 200 : 420} size={wide ? 300 : id === '4:5' ? 280 : 340} />
      <div style={{ position: 'absolute', left: lx, top: ly, opacity: lockIn, transform: `translateY(${((1 - lockIn) * 28).toFixed(2)}px)` }}>
        <Lockup width={lw} />
      </div>
      <div style={{ position: 'absolute', left: lx, top: ly + lh + 36, }}>
        <UrlText text={url} size={wide ? 52 : 48} opacity={urlIn} y={(1 - urlIn) * 14} />
      </div>
    </>
  );
}
