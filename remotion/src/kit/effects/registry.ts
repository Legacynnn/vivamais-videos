import type { ComponentType } from 'react';
import type { Entry, Loaded, Marker } from '../../registry';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const one = (component: unknown, durationInFrames: number, markers?: Marker[]) => Promise.resolve<Loaded>({ component: as(component), durationInFrames, markers });

const FOLDER = 'Kit · Efeitos';
const DIR = 'remotion/src/kit/effects/';
const V: [number, number] = [1080, 1920];
const H: [number, number] = [1920, 1080];
const Q: [number, number] = [1080, 1350];

type Def = { id: string; title: string; size: [number, number]; frames: number; description: string; usage: string; file: string; demo: string; markers?: Marker[]; tags?: string[] };

const fx = (d: Def): Entry => ({
  id: d.id,
  title: d.title,
  folder: FOLDER,
  fps: 30,
  width: d.size[0],
  height: d.size[1],
  description: d.description,
  usage: d.usage,
  tags: ['candidato', ...(d.tags ?? [])],
  source: `${DIR}${d.file}`,
  load: async () => {
    const m = (await import('./demos')) as Record<string, unknown>;
    return one(m[d.demo], d.frames, d.markers);
  },
});

const m = (frame: number, label: string, to?: number): Marker => ({ frame, to, label, kind: 'texto' });

export const ENTRIES: Entry[] = [
  fx({
    id: 'kit-fx-fundo',
    title: 'Fundo do Toolkit',
    size: V,
    frames: 120,
    file: 'effect-ground.tsx',
    demo: 'DemoGround',
    description:
      'Renderiza um fundo salvo no Studio (Marca › Toolkit, brand/effects.json) como chão da cena: shaders Paper e camadas CSS guiados pelo frame, nunca pelo relógio, então o render é determinístico. A deriva dos shaders é lenta e só avança (drift 0 congela). Em filmes de produto use só fundos claro + calmo (PRODUCT_GROUNDS); claro + forte (AD_GROUNDS) fica para anúncios. Não use fundos escuros em filme de produto, não troque de fundo no meio de uma cena e não ponha Grain por cima de fundos que já têm grão.',
    usage: `<Scene ground="tile">\n  <EffectGround id="fundo-nevoa-lilas" fade={12} />\n  ...\n</Scene>\n// effectGrounds('claro', 'calmo') lista os ids seguros`,
    markers: [m(0, 'Fundo entra', 12), m(6, 'Título', 40), m(54, 'Toque')],
  }),
  fx({
    id: 'kit-fx-fundos-galeria',
    title: 'Fundos claros e calmos',
    size: H,
    frames: 90,
    file: 'effect-ground.tsx',
    demo: 'DemoGroundGallery',
    description: 'Os fundos do Toolkit liberados para filme de produto (tom claro + uso calmo), um ao lado do outro. Serve para escolher o chão de uma cena. Não é uma cena de vídeo.',
    usage: `import { PRODUCT_GROUNDS, AD_GROUNDS, effectGrounds } from '@/kit';\nPRODUCT_GROUNDS // claro + calmo\nAD_GROUNDS // claro + forte`,
    markers: [m(4, 'Entrada em cascata', 40)],
    tags: ['referência'],
  }),
  fx({
    id: 'kit-fx-fundo-por-ato',
    title: 'Fundo por ato',
    size: V,
    frames: 144,
    file: 'ground-track.tsx',
    demo: 'DemoGroundTrack',
    description:
      'Um chão por ato do filme, na raiz da composição: steps diz em que frame cada fundo entra (ids de brand/effects.json ou tile, white, mesh). Com fade 0 a troca é no frame at (para ficar sob uma transição que cobre o quadro); com fade > 0 é um crossfade linear de fade frames centrado em at. drift é 0 por padrão: o chão fica congelado, nada se mexe sozinho. Só fundos claro + calmo (PRODUCT_GROUNDS) em filme de produto. Não troque de chão sem uma transição por cima e não use mais de uma troca por segundo.',
    usage: `<GroundTrack steps={[\n  { at: 0, id: 'fundo-halo-claro', fade: 0 },\n  { at: 105, id: 'fundo-nevoa-lilas', fade: 0 },\n  { at: 1113, id: 'fundo-pauta-clara', fade: 8 },\n]} />\n// TrackGround id="..." desenha um desses chãos parado (children de LogoOpen / MarkClose, fill de máscaras)`,
    markers: [m(0, 'Halo claro', 36), m(36, 'Névoa lilás (corte)', 72), m(68, 'Pauta clara (8 f)', 76), m(105, 'Símbolo suave (6 f)', 111)],
    tags: ['fundo'],
  }),
  fx({
    id: 'kit-fx-grao',
    title: 'Grão de filme',
    size: V,
    frames: 90,
    file: 'grain.tsx',
    demo: 'DemoGrain',
    description: 'Grão sutil e semeado por cima da cena inteira (opacidade máxima 0,06), que muda a cada 2 frames como película. Dá textura a fundos lisos (tile, branco, mesh). Não use em fundos do Toolkit que já têm grão, nem acima de 0,06.',
    usage: `<Scene ground="mesh">\n  ...\n  <Grain opacity={0.04} />\n</Scene>`,
    markers: [m(0, 'Grão ligado')],
  }),
  fx({
    id: 'kit-fx-brilho-vidro',
    title: 'Brilho no vidro',
    size: V,
    frames: 90,
    file: 'glass-sheen.tsx',
    demo: 'DemoSheen',
    description: 'Uma faixa de luz suave cruza o vidro do aparelho uma única vez (28 frames), recortada pela tela com o raio do celular. Use quando o aparelho acaba de entrar e a tela está parada. Não repita, não use durante toque ou troca de tela e não aplique em telas de desktop em movimento.',
    usage: `<Phone place={place}>...</Phone>\n<GlassSheen place={place} device="phone" at={40} dur={28} />`,
    markers: [m(40, 'Brilho', 68)],
  }),
  fx({
    id: 'kit-fx-desfoque',
    title: 'Desfoque de profundidade',
    size: V,
    frames: 140,
    file: 'defocus.tsx',
    demo: 'DemoDefocus',
    description: 'Envolve uma camada e a afasta (desfoque e leve redução de escala) enquanto um Pop ou detalhe está à frente. Profundidade sem escurecer: nada de dim. Entra em 14 frames, sai em 12. Use sempre em par com Pop. Não use sobre o Pop, sobre títulos ou para esconder uma tela.',
    usage: `<Defocus from={34} to={96}>\n  <Phone place={place}>...</Phone>\n</Defocus>\n<Pop place={place} ... from={34} to={96} />`,
    markers: [m(34, 'Pop + desfoque', 110)],
  }),
  fx({
    id: 'kit-fx-borrao-movimento',
    title: 'Borrão de movimento',
    size: V,
    frames: 130,
    file: 'motion-blur.tsx',
    demo: 'DemoMotionBlur',
    description: 'Amostra o filho em vários instantes dentro do obturador e soma (plus-lighter), dando rastro nos deslocamentos rápidos. Use em entradas e saídas do aparelho, passadas de câmera e flicks. Só dentro da janela from/to; fora dela renderiza uma cópia só. Não use em movimento lento, em textos ou em cenas com vários aparelhos (custo: samples cópias).',
    usage: `<MotionBlur from={0} to={20} samples={8} shutter={1.1}>\n  <div style={{ transform: \`translateX(\${x}px)\` }}>...</div>\n</MotionBlur>`,
    markers: [m(0, 'Entrada rápida', 16), m(92, 'Saída rápida', 108)],
  }),
  fx({
    id: 'kit-fx-confete',
    title: 'Confete',
    size: V,
    frames: 150,
    file: 'confetti.tsx',
    demo: 'DemoConfetti',
    description: 'Explosão de confete semeada, só nas cores da marca (violeta, iris, azure, branco; sem spark), que sobe a partir de um ponto, perde força pelo arrasto, cai com gravidade e some em 78 frames. Use no instante em que a tela de sucesso aparece (pagamento aprovado). Não use em telas que não sejam conquista nem mais de uma vez por vídeo.',
    usage: `<Confetti at={{ x: 540, y: 1100 }} from={swapDone} count={70} />`,
    markers: [m(44, 'Toque em pagar'), m(66, 'Confete', 144)],
  }),
  fx({
    id: 'kit-fx-sublinhado',
    title: 'Sublinhado desenhado',
    size: V,
    frames: 200,
    file: 'underline-draw.tsx',
    demo: 'DemoUnderline',
    description: 'Um traço em gradiente violeta, iris e azure se desenha sob (ou ao redor de) uma palavra do título, em 18 frames. Variantes sublinhado, traço e círculo. Só em texto, nunca sobre a UI do app. Use uma vez por título para a palavra que importa. Não combine com a palavra já em gradiente quando for círculo.',
    usage: `<UnderlinedHeadline before="Consulta " word="sem fila" from={6} style="sublinhado" />\n<UnderlineDraw from={20}><span>palavra</span></UnderlineDraw>`,
    markers: [m(6, 'Título', 70), m(20, 'Sublinhado'), m(96, 'Círculo', 200)],
  }),
  fx({
    id: 'kit-fx-moldura-palco',
    title: 'Moldura de palco',
    size: V,
    frames: 90,
    file: 'stage-frame.tsx',
    demo: 'DemoStageFrame',
    description: 'Camada estática por cima do filme inteiro: um anel na cor tone (tile, violet50 ou violet100) em volta de uma janela de cantos internos arredondados, como o quadro creme do Wellhub. A margem padrão é 20 em 9:16, 18 em 4:5 e 24 em 16:9, raio 44. Toda emenda acontece dentro da janela. Não anima, não captura toque. Não use em cenas que precisam de tela cheia.',
    usage: `<Scene ground="white">\n  ...\n  <StageFrame tone="violet100" />\n</Scene>\n// inset e radius sobrescrevem o padrão do formato`,
    markers: [m(0, 'Moldura fixa')],
    tags: ['acabamento'],
  }),
  fx({
    id: 'kit-fx-paralaxe',
    title: 'Paralaxe com câmera',
    size: V,
    frames: 150,
    file: 'parallax.tsx',
    demo: 'DemoParallax',
    description: 'Camadas com fator de profundidade que respondem à mesma Camera: a camada 1 é o aparelho (com o recorte do Camera) e as de fundo (0 a 1) acompanham só uma fração do zoom e do deslocamento. Use com um fundo de padrão (pontilhado, símbolo) para dar sensação de espaço no zoom de painel. Não use em fundos lisos (não se vê) nem com profundidade maior que 0,3 (descola do aparelho).',
    usage: `<Parallax keys={keys} layers={[\n  { depth: 0.14, node: <EffectGround id="fundo-pontilhado-claro" drift={0} /> },\n  { depth: 1, node: <DeviceScreen /> },\n]} />`,
    markers: [m(30, 'Câmera foca', 64), m(110, 'Volta ao wide', 138)],
  }),
];
