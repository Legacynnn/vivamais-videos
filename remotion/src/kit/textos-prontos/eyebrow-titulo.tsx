import { useCurrentFrame } from 'remotion';
import { bodyStyle, enter } from '../motion/shared';
import { COLOR } from '../tokens';
import { Overlay, Rise, useBox, type Position, type Tone } from './shared';

export type EyebrowTituloProps = { eyebrow?: string; text?: string; accent?: string; tone?: Tone; position?: Position; align?: 'left' | 'center'; from?: number; to?: number };

export function EyebrowTitulo({ eyebrow = 'Plantão 24h', text = 'Sua receita no app', accent = 'no app', tone = 'ink', position = 'centro', align = 'left', from = 0, to }: EyebrowTituloProps) {
  const frame = useCurrentFrame();
  const { wide } = useBox();
  const p = enter(frame, from, 14);
  const fs = wide ? 30 : 28;
  return (
    <Overlay position={position} align={align} tone={tone} from={from} to={to}>
      <div style={{ display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', marginBottom: 36 }}>
        <div
          style={{
            padding: `${fs * 0.5}px ${fs * 1.05}px`,
            borderRadius: 999,
            background: tone === 'ink' ? COLOR.violet100 : 'rgba(253,252,255,.94)',
            ...bodyStyle(fs, COLOR.violet700, 500),
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            opacity: p,
            transform: `scale(${(0.86 + p * 0.14).toFixed(4)})`,
          }}
        >
          {eyebrow}
        </div>
      </div>
      <Rise text={text} accent={accent} tone={tone} size={wide ? 112 : 108} minSize={wide ? 92 : 84} maxLines={2} align={align} from={from + 8} />
    </Overlay>
  );
}
