import { F, T } from './mobile';

export type CallLoadingState = { t: number; opacity: number };

export const CALL_LOADING_SAMPLE: CallLoadingState = { t: 12, opacity: 1 };

const ARC = 0.28;
const SPIN_FRAMES = 21.6;

export function Spinner({ size, color, t, weight = 2.5 }: { size: number; color: string; t: number; weight?: number }) {
  const radius = (size - weight) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  return (
    <svg width={size} height={size} style={{ display: 'block', flexShrink: 0, transform: `rotate(${String(((t % SPIN_FRAMES) / SPIN_FRAMES) * 360)}deg)` }}>
      <circle cx={center} cy={center} r={radius} stroke={color} strokeOpacity={0.22} strokeWidth={weight} fill="none" />
      <circle cx={center} cy={center} r={radius} stroke={color} strokeWidth={weight} strokeLinecap="round" strokeDasharray={`${String(circumference * ARC)} ${String(circumference)}`} fill="none" />
    </svg>
  );
}

export function CallLoading({ s }: { s: CallLoadingState }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: T.card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: s.opacity }}>
      <Spinner size={22} color={T.primary} t={s.t} />
      <span style={{ marginTop: 16, fontFamily: F.text, fontSize: 15, fontWeight: 400, lineHeight: '24px', color: '#726F80' }}>Entrando na chamada</span>
    </div>
  );
}
