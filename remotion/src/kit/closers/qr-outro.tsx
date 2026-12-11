import { useMemo, type CSSProperties } from 'react';
import { useCurrentFrame } from 'remotion';
import QRCode from 'qrcode';
import { CARD } from '../components/ui';
import { COLOR, EASE, FONT, ramp } from '../tokens';
import { Lockup, UrlText } from './lockup';
import { useStage } from './layout';

function useModules(text: string) {
  return useMemo(() => {
    const m = QRCode.create(text, { errorCorrectionLevel: 'M' }).modules;
    const cells: { r: number; c: number }[] = [];
    for (let r = 0; r < m.size; r += 1) for (let c = 0; c < m.size; c += 1) if (m.get(r, c)) cells.push({ r, c });
    return { size: m.size, cells };
  }, [text]);
}

export function QrOutro({ target = 'https://vivamais.ai', url = 'vivamais.ai', caption = 'Aponte a câmera do celular', from = 0 }: { target?: string; url?: string; caption?: string; from?: number }) {
  const frame = useCurrentFrame();
  const { id, width, height } = useStage();
  const { size, cells } = useModules(target);
  const wide = id === '16:9';
  const qr = wide ? 500 : id === '4:5' ? 460 : 540;
  const pad = 44;
  const unit = (qr - pad * 2) / size;
  const mid = (size - 1) / 2;
  const maxD = Math.hypot(mid, mid);
  const cardIn = ramp(frame, from, from + 18, EASE.out);
  const lockIn = ramp(frame, from + 14, from + 32, EASE.out);
  const textIn = ramp(frame, from + 34, from + 50, EASE.out);
  const rise = (p: number, d = 24): CSSProperties => ({ opacity: p, transform: `translateY(${((1 - p) * d).toFixed(2)}px)` });
  const lw = wide ? 560 : id === '4:5' ? 560 : 640;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width, height, display: 'flex', flexDirection: wide ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: wide ? 140 : 64 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: wide ? 'flex-start' : 'center', gap: wide ? 40 : 28 }}>
        <div style={rise(lockIn)}>
          <Lockup width={lw} />
        </div>
        <div style={{ ...rise(textIn, 16), display: 'flex', flexDirection: 'column', alignItems: wide ? 'flex-start' : 'center', gap: 12 }}>
          <div style={{ fontFamily: FONT.body, fontWeight: 400, fontSize: wide ? 38 : 36, color: COLOR.ink600 }}>{caption}</div>
          <UrlText text={url} size={wide ? 64 : 60} style={{ fontFamily: FONT.display, letterSpacing: '-0.03em' }} />
        </div>
      </div>
      <div style={{ ...CARD, width: qr, height: qr, ...rise(cardIn, 36), order: wide ? 1 : -1 }}>
        <svg width={qr} height={qr} viewBox={`0 0 ${qr} ${qr}`} shapeRendering="crispEdges">
          {cells.map(({ r, c }) => {
            const d = Math.hypot(r - mid, c - mid) / maxD;
            const p = ramp(frame, from + 10 + d * 22, from + 10 + d * 22 + 10, EASE.out);
            if (p <= 0) return null;
            return <rect key={`${r}-${c}`} x={pad + c * unit} y={pad + r * unit} width={unit + 0.4} height={unit + 0.4} fill={COLOR.ink900} opacity={p} />;
          })}
        </svg>
      </div>
    </div>
  );
}
