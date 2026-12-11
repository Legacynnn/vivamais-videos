import { Overlay, Rise, useBox, type Position, type Tone } from './shared';

export type TituloDestaqueProps = { text?: string; accent?: string; tone?: Tone; position?: Position; align?: 'left' | 'center'; size?: number; from?: number; to?: number };

export function TituloDestaque({ text = 'Médico online em minutos', accent = 'minutos', tone = 'ink', position = 'centro', align = 'left', size, from = 0, to }: TituloDestaqueProps) {
  const { wide } = useBox();
  return (
    <Overlay position={position} align={align} tone={tone} from={from} to={to}>
      <Rise text={text} accent={accent} tone={tone} size={size ?? 124} minSize={wide ? 96 : 84} maxLines={2} align={align} from={from} />
    </Overlay>
  );
}
