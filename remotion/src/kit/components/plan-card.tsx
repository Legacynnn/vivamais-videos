import { COLOR } from '../tokens';
import { CARD, Chip, DISPLAY, Icon, Rise, TEXT } from './ui';

export type PlanData = { name: string; price: string; period: string; perks: readonly string[]; tag?: string; cta: string };

export function PlanCard({ plan, from = 8, y = 640, w = 904 }: { plan: PlanData; from?: number; y?: number; w?: number }) {
  return (
    <Rise from={from} len={18} dist={44} style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w }}>
      <div style={{ ...CARD, padding: 52 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ ...DISPLAY, fontSize: 52 }}>{plan.name}</span>
          {plan.tag ? <Chip size={28}>{plan.tag}</Chip> : null}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, margin: '36px 0 40px' }}>
          <span style={{ ...DISPLAY, fontSize: 132, lineHeight: 1, color: COLOR.violet600 }}>{plan.price}</span>
          <span style={{ ...TEXT, fontSize: 38, color: COLOR.ink500 }}>{plan.period}</span>
        </div>
        {plan.perks.map((p, i) => (
          <Rise key={p} from={from + 14 + i * 6} len={12} dist={14} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 86 }}>
            <Icon name="check" size={40} color={COLOR.violet500} stroke={3} />
            <span style={{ ...TEXT, fontSize: 38 }}>{p}</span>
          </Rise>
        ))}
        <div style={{ marginTop: 36, height: 112, borderRadius: 999, background: COLOR.violet500, display: 'flex', alignItems: 'center', justifyContent: 'center', ...TEXT, color: '#fff', fontWeight: 500, fontSize: 40 }}>{plan.cta}</div>
      </div>
    </Rise>
  );
}
