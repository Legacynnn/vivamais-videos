import { Img, staticFile, useCurrentFrame } from 'remotion';
import { bodyStyle, displayStyle, enter } from '../motion/shared';
import { COLOR, EASE, ramp } from '../tokens';
import { CARD_SHADOW, Overlay, Rise, useBox, type Position, type Tone } from './shared';

export type CtaAppProps = { text?: string; accent?: string; sub?: string; url?: string; tone?: Tone; position?: Position; align?: 'left' | 'center'; from?: number; to?: number };

export function CtaApp({ text = 'Baixe o app', accent = 'app', sub = 'Médico online, quando você precisar', url = 'vivamais.ai', tone = 'ink', position = 'centro', align = 'center', from = 0, to }: CtaAppProps) {
  const frame = useCurrentFrame();
  const { wide } = useBox();
  const ps = enter(frame, from + 14, 16);
  const pb = ramp(frame, from + 24, from + 40, EASE.out);
  const press = ramp(frame, from + 56, from + 62, EASE.inOut) * (1 - ramp(frame, from + 62, from + 70, EASE.out));
  const colour = tone === 'ink' ? COLOR.ink600 : 'rgba(253,252,255,.92)';
  return (
    <Overlay position={position} align={align} tone={tone} from={from} to={to}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start' }}>
        <Rise text={text} accent={accent} tone={tone} size={wide ? 136 : 132} minSize={96} maxLines={1} align={align} from={from} />
        <div style={{ ...bodyStyle(wide ? 40 : 38, colour), marginTop: 24, opacity: ps, transform: `translateY(${((1 - ps) * 14).toFixed(2)}px)`, textAlign: align }}>{sub}</div>
        <div
          style={{
            marginTop: 52,
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            padding: '30px 60px 30px 44px',
            borderRadius: 999,
            background: COLOR.violet600,
            boxShadow: CARD_SHADOW,
            opacity: pb,
            transform: `scale(${((0.9 + pb * 0.1) * (1 - press * 0.045)).toFixed(4)})`,
          }}
        >
          <Img src={staticFile('logos/simbolo-branco.svg')} style={{ width: 52, height: 52 }} />
          <span style={{ ...displayStyle(52), color: COLOR.white, letterSpacing: '-0.02em' }}>{url}</span>
        </div>
      </div>
    </Overlay>
  );
}
