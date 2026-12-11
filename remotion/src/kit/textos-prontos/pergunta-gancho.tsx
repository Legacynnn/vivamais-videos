import { useCurrentFrame } from 'remotion';
import { ACCENT_GRADIENT, EASE, ramp } from '../tokens';
import { Overlay, Rise, TONES, useBox, type Position, type Tone } from './shared';

export type PerguntaGanchoProps = { text?: string; accent?: string; tone?: Tone; position?: Position; align?: 'left' | 'center'; from?: number; to?: number };

export function PerguntaGancho({ text = 'Cansado de esperar horas por uma consulta?', accent = 'esperar horas', tone = 'ink', position = 'centro', align = 'left', from = 0, to }: PerguntaGanchoProps) {
  const frame = useCurrentFrame();
  const { wide } = useBox();
  const bar = ramp(frame, from + 26, from + 46, EASE.out);
  return (
    <Overlay position={position} align={align} tone={tone} from={from} to={to}>
      <Rise text={text} accent={accent} tone={tone} size={wide ? 164 : 150} minSize={wide ? 112 : 84} maxLines={4} align={align} from={from} stagger={4} />
      <div style={{ marginTop: 40, height: 10, width: 200 * bar, borderRadius: 5, background: tone === 'ink' ? ACCENT_GRADIENT : TONES.white.main, marginLeft: align === 'center' ? 'auto' : 0, marginRight: align === 'center' ? 'auto' : 0 }} />
    </Overlay>
  );
}
