import type { ComponentType } from 'react';
import type { Entry, Loaded, Marker } from '../registry';
import type { TransitionId } from './transitions';
import { TRANSITIONS } from './transitions';
import { ENTRIES as HOUSE_TRANS_ENTRIES } from './house-transitions/registry';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const one = (component: unknown, durationInFrames: number, markers?: Marker[]) => Promise.resolve<Loaded>({ component: as(component), durationInFrames, markers });

const TEXTOS = 'Kit · Textos';
const TRANS = 'Kit · Transições';
const V: [number, number] = [1080, 1920];
const H: [number, number] = [1920, 1080];
const DIR = 'remotion/src/kit/motion/';

type TextDef = { id: string; title: string; size: [number, number]; frames: number; description: string; usage: string; tags: string[]; source: string; demo: string; markers?: Marker[] };

const text = (d: TextDef): Entry => ({
  id: d.id,
  title: d.title,
  folder: TEXTOS,
  fps: 30,
  width: d.size[0],
  height: d.size[1],
  description: d.description,
  usage: d.usage,
  tags: d.tags,
  source: d.source,
  load: async () => {
    const m = (await import('./motion/text-demos')) as Record<string, unknown>;
    return one(m[d.demo], d.frames, d.markers);
  },
});

const FR = {
  wordRise: 96,
  lineMask: 90,
  twoLine: 96,
  typewriter: 150,
  countUp: 100,
  pill: 90,
  quote: 110,
  lowerThird: 120,
  checklist: 130,
  bigStat: 110,
  wordSwap: 190,
  featureList: 180,
  endCard: 100,
  captionWords: 130,
};

const TEXT_ENTRIES: Entry[] = [
  text({
    id: 'kit-texto-titulo',
    title: 'Título com destaque',
    size: V,
    frames: 150,
    description: 'Headline de uma linha em Space Grotesk 500 com a palavra de destaque em gradiente violeta, iris e azure, mais Caption em DM Sans. Entra e sai sozinho (12 frames de entrada, 8 de saída). É o título padrão de todo passo.',
    usage: `<Headline text="Você escolhe o horário" accent="Você" from={0} to={48} />\n<Caption text="Uma linha que descreve a ação." y={600} />`,
    tags: ['título', 'aprovado', 'padrão'],
    source: 'remotion/src/kit/text.tsx',
    demo: 'DemoHeadline',
    markers: [
      { frame: 0, to: 48, label: 'Título 1', kind: 'texto' },
      { frame: 60, to: 108, label: 'Título 2', kind: 'texto' },
      { frame: 120, to: 150, label: 'Título 3', kind: 'texto' },
    ],
  }),
  text({
    id: 'kit-texto-palavra-sobe',
    title: 'Palavra por palavra sobe',
    size: V,
    frames: FR.wordRise,
    description: 'Cada palavra sobe 44 px saindo do desfoque, com 3 frames entre elas. Use para abrir um passo com frase curta e ritmo de fala. Uma linha só; palavra de destaque em gradiente.',
    usage: `<WordRise text="Receita digital em segundos" accent="segundos" from={8} to={70} />`,
    tags: ['título', 'entrada', 'palavra'],
    source: DIR + 'word-rise.tsx',
    demo: 'DemoWordRise',
    markers: [{ frame: 8, to: 70, label: 'Título', kind: 'texto' }],
  }),
  text({
    id: 'kit-texto-mascara-linha',
    title: 'Máscara de linha',
    size: V,
    frames: FR.lineMask,
    description: 'A linha sobe de dentro de uma máscara, uma após a outra (6 frames). Sobe limpa, sem desfoque. Para abertura de ato ou cartão de capítulo; em passos de produto prefira uma linha só.',
    usage: `<LineMask lines={['Consulta online', 'sem fila e sem espera']} accent="sem fila" from={8} to={72} size={72} />`,
    tags: ['título', 'entrada', 'máscara'],
    source: DIR + 'line-mask.tsx',
    demo: 'DemoLineMask',
    markers: [{ frame: 8, to: 72, label: 'Título', kind: 'texto' }],
  }),
  text({
    id: 'kit-txt-cinetico',
    title: 'Texto cinético: direção e palavra tardia',
    size: V,
    frames: 170,
    description: 'Extensões de WordRise, Headline e LineMask. WordRise aceita dx, dy, blur e per (cartões usam dx 14, dy -14, per 8, stagger 5: a palavra vem de cima à direita) e late, uma palavra que só entra no frame at. Os três aceitam enter e exit (left ou right = direção de viagem): entra 120 px vindo do lado oposto com desfoque 10 em 12 frames e sai 160 px no sentido com desfoque e opacidade em 8. Use nos whips: o título sai na direção do whip e o seguinte entra na mesma direção, nunca dois no quadro. Sem as props, tudo fica como antes.',
    usage: `<WordRise text="Aconteceu de novo? Grave." accent="Grave." from={14} to={182} late={{ word: 'Grave.', at: 92 }} />\n<WordRise text="Conte sem ir até o RH." accent="sem ir" dx={14} dy={-14} per={8} stagger={5} />\n<Headline text="O RH pergunta às cegas." accent="às cegas" from={14} to={186} exit="right" />\n<Headline text="A resposta chega até você." accent="até você" from={14} to={172} enter="right" exit="left" />`,
    tags: ['candidato', 'título', 'direção', 'palavra'],
    source: DIR + 'word-rise.tsx',
    demo: 'DemoKinetic',
    markers: [
      { frame: 40, label: 'palavra tardia', kind: 'texto' },
      { frame: 56, to: 64, label: 'sai para a direita', kind: 'texto' },
      { frame: 70, to: 82, label: 'entra para a direita', kind: 'texto' },
      { frame: 116, to: 124, label: 'sai para a esquerda', kind: 'texto' },
      { frame: 130, to: 142, label: 'entra para a esquerda', kind: 'texto' },
    ],
  }),
  text({
    id: 'kit-txt-linha-digitada',
    title: 'Linha digitada',
    size: V,
    frames: 100,
    description: 'Texto digitado sem cartão, direto no chão: DM Sans 500, partes com cor e tamanho próprios e quebra de linha (br), cursor violeta de 3 px enquanto digita e por mais 6 frames. O espaço do texto inteiro fica reservado, então nada pula enquanto digita. cpf é caracteres por frame (padrão 1,5). Use para um endereço real (URL pública) ou um comando curto. Não use para prompt da Super IA (use Typewriter) nem para título.',
    usage: `<TypeLine parts={[{ text: 'app.vivamais.ai/', size: 40, color: COLOR.ink600, br: true }, { text: 'canal-denuncias/horizonte-etica', size: 56, color: COLOR.violet600 }]} from={20} cpf={1.5} y={396} />\n// typeLineEnd(parts, from, cpf) dá o frame em que termina de digitar`,
    tags: ['candidato', 'digitação', 'url'],
    source: DIR + 'type-line.tsx',
    demo: 'DemoTypeLine',
    markers: [
      { frame: 10, to: 42, label: 'digita', kind: 'texto' },
      { frame: 82, to: 90, label: 'sai', kind: 'texto' },
    ],
  }),
  text({
    id: 'kit-texto-duas-linhas',
    title: 'Título em duas linhas',
    size: V,
    frames: FR.twoLine,
    description: 'Linha de contexto em tinta e linha de destaque maior em gradiente, com filete que se desenha embaixo. Só para abertura ou fechamento; o STYLE pede uma linha nos passos.',
    usage: `<TwoLineTitle first="Plantão quando você quiser" second="Sem burocracia" from={8} to={76} />`,
    tags: ['título', 'abertura', 'destaque'],
    source: DIR + 'two-line-title.tsx',
    demo: 'DemoTwoLine',
    markers: [{ frame: 8, to: 76, label: 'Título', kind: 'texto' }],
  }),
  text({
    id: 'kit-texto-digitando',
    title: 'Pergunta digitada (IA)',
    size: V,
    frames: FR.typewriter,
    description: 'Cartão branco com selo Super IA e o texto digitado caractere a caractere com cursor violeta que some ao terminar. A altura é reservada, então nada pula. Use para prompts da Super IA.',
    usage: `<Typewriter text="Estou com dor de cabeça há três dias..." label="Pergunte à Super IA" from={8} speed={0.8} />`,
    tags: ['ia', 'prompt', 'digitação'],
    source: DIR + 'typewriter.tsx',
    demo: 'DemoTypewriter',
    markers: [{ frame: 8, to: 140, label: 'Prompt', kind: 'texto' }],
  }),
  text({
    id: 'kit-texto-contador-preco',
    title: 'Contador de preço',
    size: V,
    frames: FR.countUp,
    description: 'Valor que sobe de zero até o preço em 40 frames com easing inOut e algarismos tabulares, formatado em pt-BR. O valor do demo é ilustrativo.',
    usage: `<CountUp value={59.9} prefix="R$" suffix="/consulta" decimals={2} from={10} />`,
    tags: ['número', 'preço', 'contador'],
    source: DIR + 'count-up.tsx',
    demo: 'DemoCountUp',
    markers: [{ frame: 22, to: 62, label: 'Contagem', kind: 'texto' }],
  }),
  text({
    id: 'kit-texto-selo',
    title: 'Selo / eyebrow',
    size: V,
    frames: FR.pill,
    description: 'Pílula em caixa-alta com tom suave (violeta 100) ou sólido (violeta 600). Vai acima do título para marcar novidade ou área. Entra com leve escala.',
    usage: `<Pill text="Novo" tone="solid" from={6} y={720} />\n<Pill text="Super IA" from={14} y={820} />`,
    tags: ['selo', 'eyebrow', 'rótulo'],
    source: DIR + 'pill.tsx',
    demo: 'DemoPill',
  }),
  text({
    id: 'kit-texto-citacao',
    title: 'Cartão de citação',
    size: V,
    frames: FR.quote,
    description: 'Cartão branco com aspas violeta suaves, frase em Space Grotesk, foto redonda, nome e papel. A frase sobe da máscara depois do cartão. Use depoimentos curtos de até três linhas.',
    usage: `<QuoteCard quote="..." name="Ana Beatriz" role="Paciente, 62 anos" photo="people/ana.jpg" from={6} to={92} />`,
    tags: ['depoimento', 'cartão'],
    source: DIR + 'quote-card.tsx',
    demo: 'DemoQuote',
    markers: [{ frame: 6, to: 92, label: 'Citação', kind: 'texto' }],
  }),
  text({
    id: 'kit-texto-terco-inferior',
    title: 'Terço inferior (médico)',
    size: H,
    frames: FR.lowerThird,
    description: 'Identificação de médico em 16:9: filete violeta desce, o cartão se abre da esquerda e o texto desliza. Nome, especialidade e CRM. Sai fechando em 14 frames.',
    usage: `<LowerThird name="Dra. Camila Rocha" role="Cardiologista" detail="CRM-SP 214388" from={10} to={96} />`,
    tags: ['médico', 'identificação', '16:9'],
    source: DIR + 'lower-third.tsx',
    demo: 'DemoLowerThird',
    markers: [{ frame: 10, to: 96, label: 'Terço', kind: 'texto' }],
  }),
  text({
    id: 'kit-texto-checklist',
    title: 'Checklist marcando',
    size: V,
    frames: FR.checklist,
    description: 'Itens aparecem juntos e são marcados um a um (24 frames entre eles): o círculo enche de violeta e o visto é desenhado. Para o que a consulta entrega: receita, exame, retorno.',
    usage: `<Checklist items={['Receita digital enviada', 'Pedido de exame gerado', 'Retorno agendado']} from={6} />`,
    tags: ['lista', 'check', 'consulta'],
    source: DIR + 'checklist.tsx',
    demo: 'DemoChecklist',
    markers: [26, 50, 74].map((f, i) => ({ frame: f, to: f + 14, label: `Item ${i + 1}`, kind: 'texto' as const })),
  }),
  text({
    id: 'kit-texto-numero-grande',
    title: 'Número grande',
    size: V,
    frames: FR.bigStat,
    description: 'Número enorme em gradiente que conta até o valor, filete e rótulo com detalhe. Um número por quadro. Os valores do demo são ilustrativos; use dados reais.',
    usage: `<BigStat value={2500} prefix="+" label="médicos na rede" detail="..." from={6} size={260} />`,
    tags: ['número', 'estatística'],
    source: DIR + 'big-stat.tsx',
    demo: 'DemoBigStat',
  }),
  text({
    id: 'kit-texto-troca-palavra',
    title: 'Troca de palavra',
    size: V,
    frames: FR.wordSwap,
    description: 'A frase fica parada e uma palavra em gradiente é trocada: a antiga sobe e sai, a nova sobe de baixo (14 frames). Para mostrar várias especialidades na mesma frase.',
    usage: `<WordSwap prefix="Consulta com" words={['cardiologista', 'pediatra', 'dermatologista']} hold={40} />`,
    tags: ['ênfase', 'troca', 'especialidade'],
    source: DIR + 'word-swap.tsx',
    demo: 'DemoWordSwap',
    markers: [46, 100].map((f, i) => ({ frame: f, to: f + 14, label: `Troca ${i + 1}`, kind: 'texto' as const })),
  }),
  text({
    id: 'kit-texto-lista',
    title: 'Lista com destaque que anda',
    size: V,
    frames: FR.featureList,
    description: 'Rótulos fixos em coluna, todos a 35 % de opacidade; em cada tempo o item ativo vai a 100 % com o gradiente de acento e o anterior volta a 35 % em 8 frames. Sem ícones nem marcadores. O tamanho sai do retângulo (largo e baixo no 9:16, alto no 16:9). Vale como o texto da cena: sem Headline junto.',
    usage: `<FeatureList items={[{ label: 'Agenda', at: 52 }, { label: 'Plantão', at: 76 }]} from={44} to={148} rect={{ x: 88, y: 1116, w: 904, h: 384 }} />`,
    tags: ['lista', 'destaque', 'candidato'],
    source: DIR + 'feature-list.tsx',
    demo: 'DemoFeatureList',
    markers: [30, 62, 94, 126].map((f, i) => ({ frame: f, to: f + 8, label: `Item ${i + 1}`, kind: 'texto' as const })),
  }),
  text({
    id: 'kit-texto-cartao-final',
    title: 'Cartão final com logo',
    size: V,
    frames: FR.endCard,
    description: 'Fecho de anúncio: lockup violeta de brand/logos, título com destaque em gradiente (permitido no fecho) e botão de chamada. Só para anúncio; filmes de produto não levam logo.',
    usage: `<EndCard headline="Cuide da sua saúde hoje" accent="saúde" cta="Baixe o app Viva Mais" from={6} />`,
    tags: ['fecho', 'logo', 'cta'],
    source: DIR + 'end-card.tsx',
    demo: 'DemoEndCard',
  }),
  text({
    id: 'kit-texto-legenda-palavras',
    title: 'Legenda palavra a palavra',
    size: V,
    frames: FR.captionWords,
    description: 'Pílula branca com a palavra falada em violeta, trocando de página a cada quatro palavras. Mesmo padrão das legendas dos vídeos com médico real.',
    usage: `<CaptionWords text="Agende a consulta sem sair de casa" perPage={4} perWord={9} from={8} y={1380} />`,
    tags: ['legenda', 'fala'],
    source: DIR + 'caption-words.tsx',
    demo: 'DemoCaptionWords',
  }),
];

type TransDef = { id: string; title: string; key: TransitionId; demo: string; experimental?: boolean; description: string; tags: string[]; tap?: boolean };

const TRANS_DEFS: TransDef[] = [
  { id: 'kit-trans-push-through', title: 'Push-through', key: 'pushThrough', demo: 'TransPush', description: 'Aprovada. A cena atravessa a câmera e a próxima chega do fundo. Virada de ato (24 frames).', tags: ['transição', 'aprovado'] },
  { id: 'kit-trans-zoom-blur', title: 'Zoom-blur', key: 'zoomBlur', demo: 'TransZoom', description: 'Aprovada. Troca padrão entre dois passos do mesmo fluxo; desfoque cheio esconde a sobreposição, mantenha o aparelho no mesmo lugar (18 frames).', tags: ['transição', 'aprovado'] },
  { id: 'kit-trans-whip-pan', title: 'Whip-pan', key: 'whipPan', demo: 'TransWhip', description: 'Aprovada. Giro rápido para mudar de assunto ou de dispositivo (14 frames).', tags: ['transição', 'aprovado'] },
  { id: 'kit-trans-focus-pull', title: 'Focus-pull', key: 'focusPull', demo: 'TransFocus', description: 'Aprovada. Desfoca e refoca para trocar entre telas parecidas (20 frames).', tags: ['transição', 'aprovado'] },
  { id: 'kit-trans-lens-zoom', title: 'Lens-zoom', key: 'lensZoom', demo: 'TransLens', experimental: true, description: 'Experimental, fora do STYLE. Mergulho de lente com distorção e aberração cromática zerada (28 frames). Teste antes de usar.', tags: ['transição', 'experimental'] },
  { id: 'kit-trans-press-warp-dive', title: 'Press-warp-dive', key: 'pressWarpDive', demo: 'TransWarp', experimental: true, tap: true, description: 'Experimental, fora do STYLE. O toque no botão suga a tela para um orbe violeta que abre a próxima (30 frames); passe point no botão tocado.', tags: ['transição', 'experimental', 'toque'] },
  { id: 'kit-trans-light-burn', title: 'Light-burn to line', key: 'lightBurn', demo: 'TransBurn', experimental: true, description: 'Experimental, fora do STYLE. Luz queima a cena até uma linha; escurece o quadro, o que o STYLE evita (36 frames).', tags: ['transição', 'experimental'] },
  { id: 'kit-trans-hot-slab', title: 'Hot-slab morph', key: 'hotSlab', demo: 'TransSlab', experimental: true, description: 'Experimental, fora do STYLE. Um painel esquenta em violeta e vira o seguinte (24 frames); passe from e to com os retângulos reais.', tags: ['transição', 'experimental'] },
];

const TRANS_ENTRIES: Entry[] = TRANS_DEFS.map((t) => ({
  id: t.id,
  title: t.title,
  folder: TRANS,
  fps: 30,
  width: V[0],
  height: V[1],
  description: t.description,
  usage: `<SceneSeries transition="${t.key}"${t.tap ? ' options={{ point: [0.5, 0.4] }}' : ''} scenes={[{ frames: ${TRANSITIONS[t.key].frames + 40}, node: <A /> }, { frames: ${TRANSITIONS[t.key].frames + 40}, node: <B /> }]} />`,
  tags: t.tags,
  source: 'remotion/src/kit/transitions.tsx',
  load: async () => {
    const d = await import('./motion/transition-demo');
    return one((d as Record<string, unknown>)[t.demo], d.demoFrames(t.key), d.demoMarkers(t.key));
  },
}));

export const MOTION_ENTRIES: Entry[] = [...TEXT_ENTRIES, ...TRANS_ENTRIES, ...HOUSE_TRANS_ENTRIES];
