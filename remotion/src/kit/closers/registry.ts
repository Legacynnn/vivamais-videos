import type { ComponentType } from 'react';
import type { Entry, Marker } from '../../registry';

const FOLDER = 'Kit · Encerramentos';
const V: [number, number] = [1080, 1920];
const H: [number, number] = [1920, 1080];
const DIR = 'remotion/src/kit/closers/';

type Def = { id: string; title: string; size: [number, number]; frames: number; description: string; usage: string; tags: string[]; file: string; demo: string; markers: Marker[] };

const closer = (d: Def): Entry => ({
  id: d.id,
  title: d.title,
  folder: FOLDER,
  fps: 30,
  width: d.size[0],
  height: d.size[1],
  description: d.description,
  usage: d.usage,
  tags: d.tags,
  source: `${DIR}${d.file}.tsx`,
  load: async () => {
    const m = (await import('./demos')) as Record<string, unknown>;
    return { component: m[d.demo] as ComponentType<Record<string, unknown>>, durationInFrames: d.frames, markers: d.markers };
  },
});

export const ENTRIES: Entry[] = [
  closer({
    id: 'kit-fim-recuo-wide',
    title: 'Recuo para o Wide',
    size: V,
    frames: 130,
    description: 'Filme de produto: a câmera sai de um painel inteiro e volta ao Wide, o resultado final real fica em quadro e a imagem assenta em 0,98 até parar. Sem logo. Use no último plano de um filme que termina na tela do app. Não use em anúncio (precisa de lockup e CTA) nem quando o último plano já está no Wide.',
    usage: `<SettleWide focus={toCanvas(shotRect(id, 'painel'), place)} radius={PANE_RADIUS * place.k} from={34}>\n  <Phone place={place}><Screen id={id} /></Phone>\n</SettleWide>`,
    tags: ['candidato', 'filme', 'câmera'],
    file: 'settle-wide',
    demo: 'DemoSettleWide',
    markers: [
      { frame: 0, to: 34, label: 'Painel inteiro', kind: 'cena' },
      { frame: 34, to: 60, label: 'Câmera volta ao Wide', kind: 'transicao' },
      { frame: 60, to: 130, label: 'Assenta e segura', kind: 'cena' },
    ],
  }),
  closer({
    id: 'kit-fim-resultado',
    title: 'Resultado e silêncio',
    size: V,
    frames: 110,
    description: 'Filme de produto: o estado de sucesso da tela real sobe e assenta, uma pausa curta, uma headline literal de uma linha pousa e o quadro segura calmo. Sem logo. Use para fechar uma jornada (consulta confirmada, plantão confirmado). Não use para abrir cena nem com headline que prometa algo que a tela não mostra.',
    usage: `<ResultHold screen="plantao-success--default" headline="Plantão confirmado" accent="confirmado" from={4} />`,
    tags: ['candidato', 'filme', 'resultado'],
    file: 'result-hold',
    demo: 'DemoResultHold',
    markers: [
      { frame: 4, to: 26, label: 'Tela sobe', kind: 'cena' },
      { frame: 38, to: 58, label: 'Headline', kind: 'texto' },
      { frame: 58, to: 110, label: 'Segura', kind: 'cena' },
    ],
  }),
  closer({
    id: 'kit-fim-aparelho-marca',
    title: 'Aparelho vira marca',
    size: V,
    frames: 120,
    description: 'Anúncio: a tela do celular passa pela superfície branca, o símbolo da Viva Mais assenta nela, o aparelho sai e o símbolo desliza abrindo o lockup, depois o endereço. Lockup original de brand/logos. Use como assinatura de anúncio vertical. Não use em filme de produto.',
    usage: `<DeviceToMark screen="client-home--helena" url="vivamais.ai" from={20} />`,
    tags: ['candidato', 'anúncio', 'lockup'],
    file: 'device-to-mark',
    demo: 'DemoDeviceToMark',
    markers: [
      { frame: 20, to: 48, label: 'Tela vira superfície, símbolo', kind: 'cena' },
      { frame: 60, to: 98, label: 'Aparelho sai, lockup abre', kind: 'transicao' },
      { frame: 92, to: 120, label: 'Endereço', kind: 'texto' },
    ],
  }),
  closer({
    id: 'kit-fim-toque-cta',
    title: 'Toque no CTA',
    size: V,
    frames: 120,
    description: 'Anúncio: botão violeta sólido chega, o dedo toca com ondulação, o botão cede e o lockup sobe no mesmo lugar, com o endereço. O toque dispara o lockup no mesmo frame. Use quando o anúncio termina pedindo uma ação. Não use sem CTA claro nem em filme de produto.',
    usage: `<CtaPress headline="Fale com um médico agora" accent="agora" label="Falar com um médico" from={4} tapAt={40} />`,
    tags: ['candidato', 'anúncio', 'cta'],
    file: 'cta-press',
    demo: 'DemoCtaPress',
    markers: [
      { frame: 4, to: 20, label: 'Botão chega', kind: 'cena' },
      { frame: 40, label: 'Toque', kind: 'cena' },
      { frame: 50, to: 90, label: 'Lockup e endereço', kind: 'texto' },
    ],
  }),
  closer({
    id: 'kit-fim-volta-loop',
    title: 'Volta para o primeiro quadro',
    size: V,
    frames: 150,
    description: 'Anúncio para Reels: invólucro que, nos últimos quadros, sai do final pelo fundo e volta ao primeiro quadro exato do vídeo, para o loop não ter emenda. O primeiro quadro precisa estar composto (headline com from negativo). Use em vídeos curtos de feed e Reels. Não use em vídeo com narração ou música que não repete.',
    usage: `<LoopSeam duration={150} seam={24} ground="tile">\n  <Scene ground="tile">{/* o vídeo inteiro */}</Scene>\n</LoopSeam>`,
    tags: ['candidato', 'anúncio', 'loop'],
    file: 'loop-seam',
    demo: 'DemoLoopSeam',
    markers: [
      { frame: 0, label: 'Primeiro quadro', kind: 'cena' },
      { frame: 60, label: 'Toque e troca de tela', kind: 'cena' },
      { frame: 126, to: 150, label: 'Volta ao primeiro quadro', kind: 'transicao' },
    ],
  }),
  closer({
    id: 'kit-fim-qr',
    title: 'QR para a TV',
    size: H,
    frames: 100,
    description: 'Anúncio para TV de consultório e telão: cartão branco com QR para vivamais.ai que se monta do centro para fora, lockup, chamada e endereço. QR gerado de forma determinística, tinta escura sobre branco, com margem de leitura. Use em vídeo de sala de espera e evento. Não use onde ninguém pode apontar o celular.',
    usage: `<QrOutro target="https://vivamais.ai" url="vivamais.ai" caption="Aponte a câmera do celular" from={6} />`,
    tags: ['candidato', 'anúncio', 'qr'],
    file: 'qr-outro',
    demo: 'DemoQrOutro',
    markers: [
      { frame: 6, to: 36, label: 'QR se monta', kind: 'cena' },
      { frame: 20, to: 38, label: 'Lockup', kind: 'texto' },
      { frame: 40, to: 56, label: 'Chamada e endereço', kind: 'texto' },
    ],
  }),
  closer({
    id: 'kit-fim-numero',
    title: 'Número e assinatura',
    size: V,
    frames: 130,
    description: 'Anúncio: um número grande real conta até o valor, vem a régua e o rótulo, depois o lockup e o endereço. Só dado que o app ou a marca afirma (o demo usa Plantão 24h). Use para fechar com uma prova única. Não use com número inventado nem com dois números.',
    usage: `<StatClose value={24} suffix="h" label="Plantão médico" detail="Médico online em minutos, por vídeo ou chat." url="vivamais.ai" from={6} />`,
    tags: ['candidato', 'anúncio', 'número'],
    file: 'stat-close',
    demo: 'DemoStatClose',
    markers: [
      { frame: 6, to: 60, label: 'Número conta', kind: 'cena' },
      { frame: 66, to: 90, label: 'Lockup', kind: 'texto' },
      { frame: 82, to: 100, label: 'Endereço', kind: 'texto' },
    ],
  }),
  closer({
    id: 'kit-fim-marca-fecha',
    title: 'O + fecha na marca',
    size: V,
    frames: 150,
    description: 'O MarkOpen ao contrário, sem aparelho: o + do símbolo (brand/logos, intacto) fecha sobre os children, o símbolo para no centro, sobe até o lugar do lockup enquanto o lockup abre e a frase final entra em duas linhas, palavra por palavra. O cartão final é o mesmo do LogoOpen (lockup 620 no topo y 640, texto em y 880), para o filme fechar no cartão em que abriu. Fora do + aparece o chão da raiz. Use só com pedido do usuário em filme de produto. Não use com aparelho nem junto de outro encerramento.',
    usage: `<EffectGround id="fundo-halo-claro" drift={0} />\n<MarkClose from={76} lines={['Pra que falar não custe', 'nada a quem fala.']} accent="nada">\n  <TrackGround id="fundo-simbolo-suave" />\n  <FreeScreen ... />\n</MarkClose>\n// t = frame - from: fecha 0-26, parado 26-32, sobe e abre 32-54, texto a partir de 46`,
    tags: ['candidato', 'marca', 'cartão', 'sem aparelho'],
    file: 'mark-close',
    demo: 'DemoMarkClose',
    markers: [
      { frame: 24, to: 50, label: 'O + fecha', kind: 'transicao' },
      { frame: 56, to: 78, label: 'Símbolo sobe, lockup abre', kind: 'cena' },
      { frame: 70, to: 102, label: 'Frase final', kind: 'texto' },
    ],
  }),
];
