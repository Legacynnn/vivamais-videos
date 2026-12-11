import type { ComponentType } from 'react';
import type { Entry } from '../../registry';
import { GRAD_TRANSITIONS, type GradId } from './specs';
import { gradDuration, gradMarkers } from './timing';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const FOLDER = 'Kit · Transições';
const SRC = 'remotion/src/kit/gradientes/';

type Def = { id: string; key: GradId; demo: string; title: string; file: string; options?: string; description: string; tags?: string[] };

const DEFS: Def[] = [
  {
    id: 'kit-grad-wipe',
    key: 'gradWipe',
    demo: 'DemoGradWipe',
    title: 'Grad-wipe (painel diagonal)',
    file: 'wipe.tsx',
    options: "{ direction: 'left', angle: 14 }",
    description:
      'Painel de gradiente violeta, iris e azure com borda suave e grão varre o quadro numa diagonal de 14 graus, com desfoque de movimento nas bordas. Cobre o quadro inteiro por poucos frames no meio e o corte acontece aí. Use para troca de capítulo ou de assunto, em qualquer formato. Não use em passos comuns do mesmo fluxo nem duas vezes seguidas.',
  },
  {
    id: 'kit-grad-bloom',
    key: 'gradBloom',
    demo: 'DemoGradBloom',
    title: 'Grad-bloom (floresce de um ponto)',
    file: 'bloom.tsx',
    options: '{ point: [0.5, 0.5] }',
    description:
      'Um disco de gradiente com núcleo claro e borda violeta funda cresce de um ponto até cobrir o quadro; o corte acontece coberto e a cena nova se abre do mesmo ponto, como um anel que se afasta. Use quando um toque, botão ou destaque causa a troca (passe point normalizado). Não use sem causa visível no ponto escolhido.',
  },
  {
    id: 'kit-grad-liquid',
    key: 'gradLiquid',
    demo: 'DemoGradLiquid',
    title: 'Grad-liquid (gotas que se fundem)',
    file: 'liquid.tsx',
    options: '{ seed: 1 }',
    description:
      'Gotas de gradiente crescem em ordem de cima para baixo, se fundem como líquido e cobrem o quadro; o corte fica sob o gradiente e a cena nova se abre por gotas em outros pontos. Use em virada de ato com tom mais orgânico. Não use em filmes de ritmo seco ou técnico, nem em sequência.',
  },
  {
    id: 'kit-grad-mesh',
    key: 'gradMesh',
    demo: 'DemoGradMesh',
    title: 'Grad-mesh (malha viva)',
    file: 'mesh.tsx',
    options: "{ direction: 'up' }",
    description:
      'Malha de gradiente do Toolkit (Paper MeshGradient guiado por frame, violeta fundo, iris e azure) sobe de baixo com borda suave, inunda o quadro e sai por cima, sempre fluindo. É a mais rica das dez. Use na abertura de ato ou na virada principal do filme. Não use em passos comuns; renderiza mais devagar por usar WebGL.',
  },
  {
    id: 'kit-grad-shutter',
    key: 'gradShutter',
    demo: 'DemoGradShutter',
    title: 'Grad-shutter (persiana)',
    file: 'shutter.tsx',
    options: '{ bands: 7 }',
    description:
      'Persiana de sete faixas iguais (horizontais em 9:16 e 4:5, verticais em 16:9) do mesmo gradiente, lido como uma superfície só. Cada faixa fecha com 1,5 frame de atraso e ease forte, segura 4 frames de cobertura total e abre na mesma ordem. Use para troca rítmica e precisa entre blocos. Não use em sequência nem em filmes de ritmo calmo.',
  },
  {
    id: 'kit-grad-plus',
    key: 'gradPlus',
    demo: 'DemoGradPlus',
    title: 'Grad-plus (+ da marca)',
    file: 'plus.tsx',
    options: '{ point: [0.5, 0.5] }',
    description:
      'O + da marca, preenchido de gradiente, cresce de um ponto até cobrir o quadro; o corte acontece coberto e a cena nova se abre dentro de um + que também cresce. Versão cheia da assinatura plusMask. Use na virada de ato, no máximo uma vez por filme. Não use junto do plusMask no mesmo filme.',
  },
  {
    id: 'kit-grad-ribbon',
    key: 'gradRibbon',
    demo: 'DemoGradRibbon',
    title: 'Grad-ribbon (fita)',
    file: 'ribbon.tsx',
    options: '{ angle: 24, flip: false }',
    description:
      'Fita curva em quatro camadas (lilás, azure, violeta fundo, lilás de saída) varre o quadro com desfoque de movimento; a camada funda cobre tudo no meio e o corte fica sob ela. Use como destaque de marca em mudança de capítulo. Não use em passos comuns; mais de uma vez por filme cansa.',
  },
  {
    id: 'kit-grad-grain',
    key: 'gradGrain',
    demo: 'DemoGradGrain',
    title: 'Grad-grain (dissolução granulada)',
    file: 'grain.tsx',
    options: "{ direction: 'diagonal' }",
    description:
      'O gradiente surge em grãos de ruído, da base ao topo na diagonal, até cobrir; o corte fica sob ele e a cena nova reaparece por grãos na mesma ordem. Use quando o filme já tem textura (grão, papel) ou para um ar editorial. Não use em cenas calmas de produto onde o ruído distrai.',
  },
  {
    id: 'kit-grad-split',
    key: 'gradSplit',
    demo: 'DemoGradSplit',
    title: 'Grad-split (dois painéis)',
    file: 'split.tsx',
    options: "{ axis: 'x' }",
    description:
      'Dois painéis de gradiente entram dos lados e se encontram no centro com um fio de luz; o corte acontece coberto e os painéis se abrem no eixo cruzado, revelando a cena nova de dentro para fora. Use para troca firme entre blocos. Não use em sequência nem quando o centro do quadro tem o assunto principal logo depois da abertura.',
  },
  {
    id: 'kit-grad-light',
    key: 'gradLight',
    demo: 'DemoGradLight',
    title: 'Grad-light (véu de luz)',
    file: 'light.tsx',
    options: '{ angle: 115 }',
    description:
      'Véu lilás e branco de bordas muito suaves varre o quadro com um brilho na frente e some do mesmo jeito; calmo, claro, sem peso. Use em filmes de produto e de saúde para trocar de assunto sem quebrar o clima. Não use sobre cenas escuras nem quando precisar de impacto.',
  },
];

const load = (d: Def) => async () => {
  const m = (await import('./demos')) as Record<string, unknown>;
  const frames = GRAD_TRANSITIONS[d.key].frames;
  return { component: as(m[d.demo]), durationInFrames: gradDuration(frames), markers: gradMarkers(frames) };
};

export const ENTRIES: Entry[] = DEFS.map((d) => {
  const frames = GRAD_TRANSITIONS[d.key].frames;
  return {
    id: d.id,
    title: d.title,
    folder: FOLDER,
    fps: 30,
    width: 1080,
    height: 1920,
    formats: ['9:16', '16:9', '4:5'],
    alpha: true,
    description: d.description,
    usage: `// dentro do vídeo\n<SceneSeries transition="${d.key}"${d.options ? ` options={${d.options}}` : ''} scenes={[{ frames: ${frames + 44}, node: <A /> }, { frames: ${frames + 44}, node: <B /> }]} />\n// arquivo para soltar sobre qualquer edição (corte no frame ${30 + Math.round(frames / 2)})\npnpm exec remotion render src/index.ts ${d.id} out/${d.id}.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --props='{"transparent":true}' --frames=30-${30 + frames}`,
    tags: ['candidato', 'gradiente', 'transição', ...(d.tags ?? [])],
    source: SRC + d.file,
    load: load(d),
  };
});
