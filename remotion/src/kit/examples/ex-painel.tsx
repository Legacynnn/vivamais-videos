import type { ComponentType } from 'react';
import { Sequence } from 'remotion';
import { PainelMedico } from '../../painel-medico/PainelMedico';

export const PAINEL_CUTS = {
  gancho: { from: 0, to: 200 },
  ia: { from: 194, to: 364 },
  morph: { from: 346, to: 476 },
  ficha: { from: 476, to: 590 },
  lado: { from: 582, to: 736 },
  fecho: { from: 730, to: 890 },
} as const;

export type PainelCut = keyof typeof PAINEL_CUTS;

const cut = (id: PainelCut) =>
  function ExPainel() {
    return (
      <Sequence from={-PAINEL_CUTS[id].from} layout="none">
        <PainelMedico />
      </Sequence>
    );
  };

export const EX_PAINEL: Record<PainelCut, ComponentType> = {
  gancho: cut('gancho'),
  ia: cut('ia'),
  morph: cut('morph'),
  ficha: cut('ficha'),
  lado: cut('lado'),
  fecho: cut('fecho'),
};
