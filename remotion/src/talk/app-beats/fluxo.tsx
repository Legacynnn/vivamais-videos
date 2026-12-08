import { Sequence, useCurrentFrame } from 'remotion';
import { Phone } from '../../kit/devices';
import { EASE, ramp } from '../../kit/tokens';
import { Flow } from '../../flows/Flow';
import { FLOWS } from '../../flows/data';
import { phoneFit, type BeatCtx, type BeatDef } from '../beats';

function FlowBeat({ c }: { c: BeatCtx }) {
  const frame = useCurrentFrame();
  const def = FLOWS.find((f) => f.id === c.opts.flow) ?? FLOWS[0];
  const place = phoneFit(c);
  const rise = ramp(c.f, 0, 20, EASE.out);
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${((1 - rise) * 56).toFixed(2)}px)`, opacity: rise }}>
      <Phone place={place}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1206, height: 2622, transform: 'scale(0.33333)', transformOrigin: '0 0' }}>
          <Sequence from={frame - c.f} layout="none">
            <Flow steps={def.steps} />
          </Sequence>
        </div>
      </Phone>
    </div>
  );
}

export const FLUXO_BEATS: BeatDef[] = [
  {
    id: 'fluxo',
    label: 'Fluxo de telas',
    hint: 'Um fluxo de telas reais do app (biblioteca Flows), com toques. Escolha o fluxo.',
    group: 'Telas',
    opts: [{ key: 'flow', label: 'Fluxo', kind: 'select', options: FLOWS.map((f) => f.id) }],
    render: (c) => <FlowBeat c={c} />,
  },
];
