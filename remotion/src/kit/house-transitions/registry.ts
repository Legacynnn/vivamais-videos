import type { ComponentType } from 'react';
import type { Entry, Loaded, Marker } from '../../registry';
import { TRANSITIONS, type TransitionId } from '../transitions';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const FOLDER = 'Kit · Transições';
const SRC = 'remotion/src/kit/house-transitions/';

type Def = { id: string; key: TransitionId; demo: string; title: string; file: string; description: string; options?: string; tags: string[] };

const DEFS: Def[] = [
  {
    id: 'kit-trans-plus-mask',
    key: 'plusMask',
    demo: 'DemoPlusMask',
    title: 'Plus-mask (assinatura)',
    file: 'plus-mask.tsx',
    description:
      'O + da marca cresce de um ponto e vira a máscara que revela a próxima cena, com fio violeta fino na borda; sem preenchimento violeta. A cena anterior avança 3,5% no mesmo ponto e a nova chega de 96,5%. Use na virada de assunto ou de ato, uma ou duas vezes por filme, como assinatura. Não use em todo passo nem em formatos onde o ponto esteja fora do aparelho (a máscara pareceria sem causa).',
    options: '{ point: [0.5, 0.5], edge: true }',
    tags: ['candidato', 'transição', 'assinatura', 'marca'],
  },
  {
    id: 'kit-trans-tap-iris',
    key: 'tapIris',
    demo: 'DemoTapIris',
    title: 'Tap-iris',
    file: 'tap-iris.tsx',
    description:
      'O toque abre a próxima tela: um círculo cresce do ponto tocado (point normalizado) e a nova cena chega de 93% enquanto a antiga avança 4,5% no mesmo ponto. Use quando um toque no dedo ou no cursor causa a troca. Não use sem toque visível antes: a causa precisa estar na tela.',
    options: '{ point: [fingerX / 1080, fingerY / 1920] }',
    tags: ['candidato', 'transição', 'toque'],
  },
  {
    id: 'kit-trans-sheet-rise',
    key: 'sheetRise',
    demo: 'DemoSheetRise',
    title: 'Sheet-rise',
    file: 'sheet-rise.tsx',
    description:
      'A próxima cena sobe como uma folha de cantos 32 enquanto a anterior recua a 94% de escala, sem escurecer. Os cantos fecham ao assentar. Use para abrir um detalhe ou uma etapa nova dentro do mesmo fluxo (lista para perfil). Não use para trocar de assunto nem de dispositivo.',
    options: '{ radius: 32, recede: 0.94 }',
    tags: ['candidato', 'transição', 'vertical'],
  },
  {
    id: 'kit-trans-card-handoff',
    key: 'cardHandoff',
    demo: 'DemoCardHandoff',
    title: 'Card-handoff',
    file: 'card-handoff.tsx',
    description:
      'Passagem de bastão: a cena encolhe para um cartão e sai pelo vetor, enquanto o próximo chega de um cartão no mesmo vetor e expande, com velocidade casada (power4 espelhado). Nunca há duas cenas em tela cheia ao mesmo tempo. Use entre passos irmãos de um fluxo longo. Não use com dois aparelhos de posições diferentes: a cena inteira vira cartão.',
    options: "{ direction: 'left', card: 0.84 }",
    tags: ['candidato', 'transição', 'corrente'],
  },
  {
    id: 'kit-trans-nudge-slide',
    key: 'nudgeSlide',
    demo: 'DemoNudgeSlide',
    title: 'Nudge-slide',
    file: 'nudge-slide.tsx',
    description:
      'Empurrão lento, rápido, lento (10% da distância em 20% do tempo, 65% em 18%, 25% em 62%) na direção da corrente do filme, com desfoque de movimento horizontal proporcional à velocidade. A cena anterior anda só 35% da distância. Use como troca padrão de passos seguidos. Não use para virada de ato nem alternando direções.',
    options: "{ direction: 'left', lag: 0.35 }",
    tags: ['candidato', 'transição', 'corrente', 'padrão'],
  },
  {
    id: 'kit-trans-dive-in',
    key: 'diveIn',
    demo: 'DemoDiveIn',
    title: 'Dive-in',
    file: 'dive-in.tsx',
    description:
      'Mergulho por um ponto: a cena sai crescendo para dentro do ponto com desfoque de 18 px e a próxima chega de 86% também crescendo, com o corte escondido no pico do desfoque. O sinal da escala é o mesmo dos dois lados. Use para entrar mais fundo no mesmo assunto. Não use para voltar nem para mudar de assunto.',
    options: '{ point: [0.5, 0.3], cut: 0.42 }',
    tags: ['candidato', 'transição', 'profundidade'],
  },
  {
    id: 'kit-trans-gradient-sweep',
    key: 'gradientSweep',
    demo: 'DemoGradientSweep',
    title: 'Gradient-sweep',
    file: 'gradient-sweep.tsx',
    description:
      'Uma faixa fina (10% da largura) em violeta, iris e azure varre o quadro e o corte acontece sob ela; as duas cenas derivam 5% na mesma direção. Use como acento de marca em mudança de capítulo, no máximo uma vez por filme. Não use em passos comuns nem em sequência.',
    options: "{ direction: 'left', band: 0.1 }",
    tags: ['candidato', 'transição', 'marca'],
  },
  {
    id: 'kit-trans-line-wipe',
    key: 'lineWipe',
    demo: 'DemoLineWipe',
    title: 'Line-wipe (salto de tempo)',
    file: 'line-wipe.tsx',
    description:
      'Uma linha fina de 4 px, de violeta 600 a iris 500, inclinada 20 graus, cruza o quadro; a cena que sai fica recortada do lado à frente da linha e a que entra do lado de trás, nunca as duas no mesmo pixel, então funciona com cenas transparentes sobre o chão da raiz. Sem escala, sem desfoque, sem fade. Use para salto de tempo na mesma tela: mesma janela e mesma escala dos dois lados, só o estado muda. Não use para trocar de assunto, de tela ou de chão.',
    options: "{ direction: 'right', angle: 20, ground: 'transparent' }",
    tags: ['candidato', 'transição', 'tempo', 'transparente'],
  },
  {
    id: 'kit-trans-tap-iris-fill',
    key: 'tapIris',
    demo: 'DemoTapIrisFill',
    title: 'Tap-iris com chão no círculo (fill)',
    file: 'tap-iris.tsx',
    description:
      'Tap-iris para cenas transparentes sobre o chão da raiz: fill desenha um chão dentro do círculo, sem escala, sob a cena que entra, e a cena antiga não aparece atrás da nova. fill aceita um id de Ground (tile, white, mesh), um fundo salvo fundo-* (congelado, drift 0) ou um background CSS. Use o mesmo chão da raiz e ground transparent. Sem fill fica igual ao Tap-iris.',
    options: "{ point: [fingerX / 1080, fingerY / 1920], fill: 'fundo-nevoa-lilas', ground: 'transparent' }",
    tags: ['candidato', 'transição', 'toque', 'transparente'],
  },
  {
    id: 'kit-trans-plus-mask-fill',
    key: 'plusMask',
    demo: 'DemoPlusMaskFill',
    title: 'Plus-mask com chão no + (fill)',
    file: 'plus-mask.tsx',
    description:
      'Plus-mask para cenas transparentes: fill desenha o chão do próximo ato dentro do +, sem escala, sob a cena que entra; a raiz troca para o mesmo chão no último frame da transição, então a troca de chão acontece pelo +. fill aceita um id de Ground, um fundo salvo fundo-* (congelado, drift 0) ou um background CSS. Sem fill fica igual ao Plus-mask.',
    options: "{ point: [0.5, 0.5], fill: 'fundo-simbolo-suave', ground: 'transparent' }",
    tags: ['candidato', 'transição', 'assinatura', 'transparente'],
  },
  {
    id: 'kit-trans-dive-in-through',
    key: 'diveIn',
    demo: 'DemoDiveThrough',
    title: 'Dive-in que atravessa (through)',
    file: 'dive-in.tsx',
    description:
      'Mergulho que atravessa o elemento: depth 7 faz a cena que sai crescer até 8 vezes em ease-in a partir de point; com through ela fica opaca até 80% do trecho e chega a 60% no corte, e a que entra vai de 60% a 100% no primeiro quarto, a partir de pointIn (o elemento correspondente do outro lado). O elemento enche o quadro e pousa no seguinte sem passar pelo chão vazio. Use com cut 0.5 e cenas transparentes. Não use para voltar. Sem as opções fica igual ao Dive-in.',
    options: "{ point: [0.33, 0.53], pointIn: [0.13, 0.53], depth: 7, cut: 0.5, through: true, ground: 'transparent' }",
    tags: ['candidato', 'transição', 'profundidade', 'transparente'],
  },
];

const markers = (key: TransitionId): Marker[] => {
  const s = TRANSITIONS[key].frames + 44;
  return [{ frame: s - TRANSITIONS[key].frames, to: s, label: TRANSITIONS[key].label, kind: 'transicao' }];
};

const load = (d: Def) => async (): Promise<Loaded> => {
  const m = (await import('./demos')) as Record<string, unknown>;
  const t = TRANSITIONS[d.key].frames;
  const s = t + 44;
  return { component: as(m[d.demo]), durationInFrames: 2 * s - t, markers: markers(d.key) };
};

const TRANS_ENTRIES: Entry[] = DEFS.map((d) => ({
  id: d.id,
  title: d.title,
  folder: FOLDER,
  fps: 30,
  width: 1080,
  height: 1920,
  description: d.description,
  usage: `<SceneSeries transition="${d.key}"${d.options ? ` options={${d.options}}` : ''} scenes={[{ frames: ${TRANSITIONS[d.key].frames + 44}, node: <A /> }, { frames: ${TRANSITIONS[d.key].frames + 44}, node: <B /> }]} />`,
  tags: d.tags,
  source: SRC + d.file,
  load: load(d),
}));

const MORPH: Entry = {
  id: 'kit-trans-device-morph',
  title: 'Device-morph (celular para navegador)',
  folder: FOLDER,
  fps: 30,
  width: 1080,
  height: 1920,
  description:
    'O corpo do celular vira a janela do navegador: moldura, raio e chrome interpolam em 38 frames, a tela do celular sai primeiro, a superfície fica branca por alguns frames e a tela web chega por dentro. Um aparelho só em cena, sem crossfade entre duas UIs. Use para passar do app mobile ao painel web na mesma história (médico agenda no celular, gestão no computador). Não use entre dois celulares nem como transição entre cenas: é um componente dentro de uma cena.',
  usage: `<DeviceMorph phoneScreen="doctor-agenda--list" deskScreen="agendamentos--medicos" from={34} duration={38} />`,
  tags: ['candidato', 'transição', 'dispositivo', 'componente'],
  source: SRC + 'device-morph.tsx',
  load: async () => {
    const m = await import('./demos');
    return {
      component: as(m.DemoDeviceMorph),
      durationInFrames: m.MORPH_FRAMES,
      markers: [{ frame: m.MORPH_FROM, to: m.MORPH_FROM + m.MORPH_DURATION, label: 'Morph', kind: 'transicao' }],
    };
  },
};

export const ENTRIES: Entry[] = [...TRANS_ENTRIES, MORPH];
