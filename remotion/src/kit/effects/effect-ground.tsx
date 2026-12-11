import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FPS, ramp } from '../tokens';
import { FxView, SAVED, type FxSaved } from './ground-fx';

export type GroundTom = 'claro' | 'escuro';
export type GroundUso = 'calmo' | 'forte';

export const effectGrounds = (tom?: GroundTom, uso?: GroundUso) =>
  SAVED.filter((fx) => (!tom || fx.tags?.includes(tom)) && (!uso || fx.tags?.includes(uso))).map((fx) => fx.id);

export const PRODUCT_GROUNDS = effectGrounds('claro', 'calmo');
export const AD_GROUNDS = effectGrounds('claro', 'forte');

export const groundById = (id: string): FxSaved | undefined => SAVED.find((fx) => fx.id === id);

export type EffectGroundProps = {
  id: string;
  from?: number;
  fade?: number;
  drift?: number;
  startMs?: number;
};

export function EffectGround({ id, from = 0, fade = 0, drift = 0.4, startMs = 0 }: EffectGroundProps) {
  const frame = useCurrentFrame();
  const fx = groundById(id);
  if (!fx) throw new Error(`fundo desconhecido: ${id}`);
  const local = Math.max(0, frame - from);
  const ms = startMs + (local / FPS) * 1000 * drift;
  const opacity = fade > 0 ? ramp(frame, from, from + fade, EASE.out) : 1;
  return (
    <AbsoluteFill style={{ opacity }}>
      <FxView fx={fx} ms={ms} />
    </AbsoluteFill>
  );
}
