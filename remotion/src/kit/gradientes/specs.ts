import type { TransitionPresentation } from '@remotion/transitions';
import type { TransitionSpec } from '../transitions';
import { gradWipe, GRAD_WIPE_FRAMES } from './wipe';
import { gradBloom, GRAD_BLOOM_FRAMES } from './bloom';
import { gradLiquid, GRAD_LIQUID_FRAMES } from './liquid';
import { gradMesh, GRAD_MESH_FRAMES } from './mesh';
import { gradShutter, GRAD_SHUTTER_FRAMES } from './shutter';
import { gradPlus, GRAD_PLUS_FRAMES } from './plus';
import { gradRibbon, GRAD_RIBBON_FRAMES } from './ribbon';
import { gradGrain, GRAD_GRAIN_FRAMES } from './grain';
import { gradSplit, GRAD_SPLIT_FRAMES } from './split';
import { gradLight, GRAD_LIGHT_FRAMES } from './light';

export type GradId = 'gradWipe' | 'gradBloom' | 'gradLiquid' | 'gradMesh' | 'gradShutter' | 'gradPlus' | 'gradRibbon' | 'gradGrain' | 'gradSplit' | 'gradLight';

const cast = (p: unknown) => p as TransitionPresentation<Record<string, unknown>>;

export const GRAD_TRANSITIONS: Record<GradId, TransitionSpec> = {
  gradWipe: { id: 'gradWipe', label: 'Grad-wipe', frames: GRAD_WIPE_FRAMES, use: 'Candidato: painel de gradiente de borda suave varre o quadro na diagonal e o corte fica sob ele; troca de capítulo.', make: (o) => cast(gradWipe(o)) },
  gradBloom: { id: 'gradBloom', label: 'Grad-bloom', frames: GRAD_BLOOM_FRAMES, use: 'Candidato: gradiente floresce de um ponto (point), cobre e abre do mesmo ponto; o toque ou o destaque causa a troca.', make: (o) => cast(gradBloom(o)) },
  gradLiquid: { id: 'gradLiquid', label: 'Grad-liquid', frames: GRAD_LIQUID_FRAMES, use: 'Candidato: gotas de gradiente crescem, se fundem e cobrem; abrem em outros pontos; troca de ato com mais personalidade.', make: (o) => cast(gradLiquid(o)) },
  gradMesh: { id: 'gradMesh', label: 'Grad-mesh', frames: GRAD_MESH_FRAMES, use: 'Candidato: malha de gradiente viva sobe, inunda o quadro e sai por cima; abertura e virada de ato, rica.', make: (o) => cast(gradMesh(o)) },
  gradShutter: { id: 'gradShutter', label: 'Grad-shutter', frames: GRAD_SHUTTER_FRAMES, use: 'Candidato: persiana de barras de gradiente fecha em cascata e abre em cascata; troca rítmica e precisa.', make: (o) => cast(gradShutter(o)) },
  gradPlus: { id: 'gradPlus', label: 'Grad-plus', frames: GRAD_PLUS_FRAMES, use: 'Candidato: o + da marca preenchido de gradiente cresce até cobrir e se abre em +; assinatura de virada de ato.', make: (o) => cast(gradPlus(o)) },
  gradRibbon: { id: 'gradRibbon', label: 'Grad-ribbon', frames: GRAD_RIBBON_FRAMES, use: 'Candidato: fita curva em camadas varre o quadro com desfoque de movimento; destaque de marca, uma vez por filme.', make: (o) => cast(gradRibbon(o)) },
  gradGrain: { id: 'gradGrain', label: 'Grad-grain', frames: GRAD_GRAIN_FRAMES, use: 'Candidato: o gradiente surge e some em grãos, como dissolução granulada; textura de marca em trocas de capítulo.', make: (o) => cast(gradGrain(o)) },
  gradSplit: { id: 'gradSplit', label: 'Grad-split', frames: GRAD_SPLIT_FRAMES, use: 'Candidato: dois painéis se encontram no centro e se abrem no eixo cruzado; troca firme entre blocos.', make: (o) => cast(gradSplit(o)) },
  gradLight: { id: 'gradLight', label: 'Grad-light', frames: GRAD_LIGHT_FRAMES, use: 'Candidato: véu de luz lilás e branco varre o quadro, calmo; troca em filmes de produto sem quebrar o clima.', make: (o) => cast(gradLight(o)) },
};
