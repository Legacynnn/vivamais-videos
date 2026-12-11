import type { ComponentType } from 'react';
import type { Entry, Loaded, Marker } from '../../registry';
import { IN, OUT } from './shared';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const DIR = 'remotion/src/kit/textos-prontos/';
const FOLDER = 'Kit · Textos';

type Def = {
  id: string;
  title: string;
  frames: number;
  inLen: number;
  demo: string;
  source: string;
  tags: string[];
  description: string;
  usage: string;
};

const piece = (d: Def): Entry => {
  const outAt = d.frames - OUT;
  const markers: Marker[] = [
    { frame: IN, to: IN + d.inLen, label: 'Entrada', kind: 'texto' },
    { frame: IN + d.inLen, to: outAt, label: 'Leitura', kind: 'texto' },
    { frame: outAt, to: outAt + 8, label: 'Saída', kind: 'texto' },
  ];
  return {
    id: d.id,
    title: d.title,
    folder: FOLDER,
    fps: 30,
    width: 1080,
    height: 1920,
    alpha: true,
    formats: ['9:16', '16:9', '4:5'],
    description: d.description,
    usage: d.usage,
    tags: ['candidato', 'pronto', ...d.tags],
    source: DIR + d.source,
    load: async () => {
      const m = (await import('./demos')) as Record<string, unknown>;
      return { component: as(m[d.demo]), durationInFrames: d.frames, markers } satisfies Loaded;
    },
  };
};

export const ENTRIES: Entry[] = [
  piece({
    id: 'kit-txt-titulo-destaque',
    title: 'Título com destaque',
    frames: 120,
    inLen: 24,
    demo: 'DemoTituloDestaque',
    source: 'titulo-destaque.tsx',
    tags: ['título'],
    description:
      'Título grande que entra palavra por palavra (sobe com desfoque leve), com a palavra de destaque em gradiente violeta, iris e azure. Quebra sozinho em até duas linhas para caber em 9:16, 4:5 e 16:9. Tom `ink` para filmagem clara, `white` com sombra suave para filmagem escura. Não use quando o vídeo já tem título na faixa de cabeçalho ou em duas linhas de abertura (use Abertura em duas linhas).',
    usage: `<TituloDestaque text="Médico online em minutos" accent="minutos" tone="ink" position="centro" from={4} to={108} />\n// transparent=true na composição: só o texto, pronto para ProRes 4444`,
  }),
  piece({
    id: 'kit-txt-abertura-duas-linhas',
    title: 'Abertura em duas linhas',
    frames: 120,
    inLen: 30,
    demo: 'DemoAberturaDuasLinhas',
    source: 'abertura-duas-linhas.tsx',
    tags: ['título', 'abertura', 'anúncio'],
    description:
      'Linha de contexto menor e linha de promessa grande em gradiente, cada uma subindo de uma máscara, com filete que se desenha embaixo. Para abrir ou fechar anúncio. Não use no meio de filme de produto (a regra é uma linha) nem com linhas longas demais: cada linha encolhe para caber, sem quebrar.',
    usage: `<AberturaDuasLinhas first="Consulta com especialista" second="sem sair de casa" tone="ink" from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-pergunta-gancho',
    title: 'Pergunta-gancho',
    frames: 120,
    inLen: 28,
    demo: 'DemoPerguntaGancho',
    source: 'pergunta-gancho.tsx',
    tags: ['anúncio', 'gancho'],
    description:
      'Pergunta enorme, até quatro linhas, palavra a palavra com intervalo maior, trecho de dor em gradiente e filete embaixo. Feita para os dois primeiros segundos de um anúncio. Não use com frase afirmativa longa nem em tutoriais; no 16:9 ocupa muita altura.',
    usage: `<PerguntaGancho text="Cansado de esperar horas por uma consulta?" accent="esperar horas" tone="ink" from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-eyebrow-titulo',
    title: 'Eyebrow e título',
    frames: 120,
    inLen: 26,
    demo: 'DemoEyebrowTitulo',
    source: 'eyebrow-titulo.tsx',
    tags: ['título', 'pill'],
    description:
      'Pill em caixa alta (violeta suave no tom claro, branca no tom escuro) seguida de título com destaque em gradiente. A pill assenta primeiro e o título sobe 8 frames depois. Use para nomear o tema antes da frase. Não use pill longa (máximo de uns 20 caracteres).',
    usage: `<EyebrowTitulo eyebrow="Plantão 24h" text="Sua receita no app" accent="no app" from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-lower-third-medico',
    title: 'Lower third de médico',
    frames: 120,
    inLen: 26,
    demo: 'DemoLowerThirdMedico',
    source: 'lower-third-medico.tsx',
    tags: ['médico', 'identificação'],
    description:
      'Cartão de vidro claro com retrato, nome, especialidade e CRM, que abre da esquerda para a direita com uma barra violeta. Fica na base, dentro da área segura. Sem foto, passe `photo={null}`. Os dados da demo são exemplo: troque por um médico real da rede. Não use sobre filmagem muito clara e movimentada sem testar a leitura.',
    usage: `<LowerThirdMedico name="Dra. Camila Rocha" role="Cardiologista" crm="CRM-SP 214388" photo="people/camila-rocha.jpg" from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-legenda-palavras',
    title: 'Legenda palavra a palavra',
    frames: 120,
    inLen: 10,
    demo: 'DemoLegendaPalavras',
    source: 'legenda-palavras.tsx',
    tags: ['legenda', 'palavra'],
    description:
      'Frase em páginas de 3 a 4 palavras, a palavra ativa em violeta. `estilo="pill"` usa CaptionWords (pílula branca) e `estilo="sombra"` usa texto branco com sombra suave, sem pílula, paginando por largura. Ritmo de 9 frames por palavra (`perWord`). Não use com palavras muito longas no estilo pill (a pílula cresce) nem como legenda sincronizada de fala real: o tempo é fixo.',
    usage: `<LegendaPalavras text="Consulta com especialista, sem fila" estilo="pill" position="base" perWord={9} from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-callout-seta',
    title: 'Callout com seta',
    frames: 120,
    inLen: 40,
    demo: 'DemoCalloutSeta',
    source: 'callout-seta.tsx',
    tags: ['callout', 'ponto'],
    description:
      'Anel violeta com uma pulsação aponta um ponto do quadro (`x` e `y` em %), uma linha com seta sai dele e termina numa pílula branca com o texto. A pílula vai para baixo se o ponto está na metade de cima, para cima caso contrário. Use sobre tela de app ou filmagem. Não use dois ao mesmo tempo no mesmo ponto, nem rótulo com mais de uns 30 caracteres.',
    usage: `<CalloutSeta label="Receita digital na hora" x={56} y={42} from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-numero-rotulo',
    title: 'Número grande e rótulo',
    frames: 120,
    inLen: 46,
    demo: 'DemoNumeroRotulo',
    source: 'numero-rotulo.tsx',
    tags: ['número', 'dado'],
    description:
      'Número em gradiente que conta de 0 até o valor, filete e rótulo com linha de apoio. O exemplo (24h de plantão) é o único dado fixo da peça; qualquer outro número tem de vir de dado real. Não use com números de mais de 5 dígitos em 9:16 sem reduzir a fonte.',
    usage: `<NumeroRotulo value={24} suffix="h" label="Plantão médico" detail="Atendimento a qualquer hora, todos os dias" from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-lista-beneficios',
    title: 'Lista de três benefícios',
    frames: 135,
    inLen: 70,
    demo: 'DemoListaBeneficios',
    source: 'lista-beneficios.tsx',
    tags: ['lista', 'benefícios'],
    description:
      'Cartão branco com três itens marcados um a um por um check violeta, 22 frames de intervalo. Largura se ajusta ao texto, então funciona nos três formatos. Use para o que a consulta entrega. Não use mais de quatro itens nem frases que passem de uma linha.',
    usage: `<ListaBeneficios items={['Sem fila, sem sair de casa', 'Receita digital no app', 'Consulta com especialista']} position="centro" from={4} to={120} />`,
  }),
  piece({
    id: 'kit-txt-cta-app',
    title: 'CTA baixe o app',
    frames: 120,
    inLen: 44,
    demo: 'DemoCtaApp',
    source: 'cta-app.tsx',
    tags: ['cta', 'fechamento', 'anúncio'],
    description:
      'Título "Baixe o app", linha de apoio e botão violeta com o símbolo da marca e o endereço, que dá um toque leve de pressão perto do fim. Para encerrar anúncio; a versão com logo e lockup completo é o EndCard. Não use em filme de produto (sem logo ou CTA no meio) nem para URL longa.',
    usage: `<CtaApp text="Baixe o app" accent="app" sub="Médico online, quando você precisar" url="vivamais.ai" from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-citacao-paciente',
    title: 'Citação de paciente',
    frames: 135,
    inLen: 38,
    demo: 'DemoCitacaoPaciente',
    source: 'citacao-paciente.tsx',
    tags: ['citação', 'prova social'],
    description:
      'Cartão branco com aspas, frase curta em Space Grotesk, retrato redondo, nome e papel. O texto e a pessoa da demo são exemplo: use só depoimento real e autorizado. Não use frases com mais de duas ou três linhas em 16:9, nem retrato sem autorização.',
    usage: `<CitacaoPaciente quote="Falei com a médica em minutos, sem sair do sofá." name="Ana Beatriz" role="Paciente" photo="people/ana.jpg" from={4} to={120} />`,
  }),
  piece({
    id: 'kit-txt-preco-promo',
    title: 'Preço riscado e novo preço',
    frames: 120,
    inLen: 54,
    demo: 'DemoPrecoPromo',
    source: 'preco-promo.tsx',
    tags: ['preço', 'oferta', 'exemplo'],
    description:
      'Cartão com o preço antigo riscado por um traço violeta e o novo subindo de uma máscara em gradiente. Os valores da demo (R$ 120,00 e R$ 59,90) são ILUSTRATIVOS e a peça mostra a nota "Valores ilustrativos" por padrão; passe `nota=""` só depois de ter o preço real aprovado. Não use sem valor aprovado pelo comercial.',
    usage: `<PrecoPromo label="Consulta com especialista" de={120} por={59.9} nota="Valores ilustrativos" from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-selo-plantao',
    title: 'Selo Plantão 24h',
    frames: 120,
    inLen: 16,
    demo: 'DemoSeloPlantao',
    source: 'selo-plantao.tsx',
    tags: ['selo', 'plantão'],
    description:
      'Pílula branca com ponto violeta ao vivo: o ponto dá uma única pulsação na entrada e fica parado, sem loop. Ancora no topo, dentro da área segura. Use como selo discreto durante a cena. Não use texto longo e não repita o selo em cenas seguidas.',
    usage: `<SeloPlantao text="Plantão 24h" position="topo" from={4} to={108} />`,
  }),
  piece({
    id: 'kit-txt-em-x-minutos',
    title: 'Em X minutos com relógio',
    frames: 120,
    inLen: 46,
    demo: 'DemoEmXMinutos',
    source: 'em-x-minutos.tsx',
    tags: ['tempo', 'número'],
    description:
      'Relógio simples cujo ponteiro dá uma volta enquanto o número conta até o valor, com "Atendimento em" acima. Singular automático quando o valor é 1. O prazo é promessa de produto: confirme o tempo real antes de usar. Não use com tempo acima de 59.',
    usage: `<EmXMinutos value={5} prefix="Atendimento em" unit="minutos" from={4} to={108} />`,
  }),
];
