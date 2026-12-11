import type { ComponentType } from 'react';
import type { Entry, Loaded, Marker } from '../../registry';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const DIR = 'remotion/src/kit/openers/';
const FOLDER = 'Kit · Aberturas';
const V: [number, number] = [1080, 1920];
const H: [number, number] = [1920, 1080];

type Def = {
  id: string;
  title: string;
  size: [number, number];
  frames: number;
  description: string;
  usage: string;
  tags: string[];
  source: string;
  demo: string;
  markers: Marker[];
};

const opener = (d: Def): Entry => ({
  id: d.id,
  title: d.title,
  folder: FOLDER,
  fps: 30,
  width: d.size[0],
  height: d.size[1],
  description: d.description,
  usage: d.usage,
  tags: ['candidato', ...d.tags],
  source: DIR + d.source,
  load: async () => {
    const m = (await import('./demos')) as Record<string, unknown>;
    return { component: as(m[d.demo]), durationInFrames: d.frames, markers: d.markers } satisfies Loaded;
  },
});

export const ENTRIES: Entry[] = [
  opener({
    id: 'kit-abre-app-on',
    title: 'App já na tela',
    size: V,
    frames: 90,
    demo: 'DemoAppOn',
    source: 'app-on.tsx',
    tags: ['abertura', 'tutorial', 'app'],
    description:
      'Abre direto na tela real do app: o celular já está no lugar no frame 0, assenta de 1.04 com leve desfoque em 20 frames e o título já está legível. O dedo chega e o primeiro toque acontece logo depois. A abertura preferida: sem cartão de texto cinético. Use em tutoriais e anúncios de fluxo. Não use quando a ideia precisa de uma pergunta antes do app (use HookLine) ou em filmes sem celular.',
    usage: `<Scene ground="tile">\n  <AppOn screen="client-home--default" text="Busque a especialidade" accent="especialidade" tap={{ x: 200, y: 285, T: 46 }} />\n</Scene>\n// fim: celular em phonePlace do formato, título na faixa (headline.y), dedo prestes a tocar`,
    markers: [
      { frame: 0, to: 20, label: 'celular assenta', kind: 'cena' },
      { frame: 0, to: 16, label: 'título entra', kind: 'texto' },
      { frame: 46, label: 'primeiro toque', kind: 'cena' },
    ],
  }),
  opener({
    id: 'kit-abre-gancho',
    title: 'Gancho de texto',
    size: V,
    frames: 96,
    demo: 'DemoHookLine',
    source: 'hook-line.tsx',
    tags: ['abertura', 'anúncio', 'texto'],
    description:
      'Frase gancho grande no meio do quadro, legível desde o frame 0. Segura 34 frames, sobe para a faixa do título (e diminui até o tamanho de título) enquanto o celular sobe com a tela real. Use em anúncios em que a pergunta ou a promessa vem primeiro. Não use em tutoriais (o app deve abrir primeiro) nem com frases longas: o gancho precisa caber em uma linha.',
    usage: `<Scene ground="tile">\n  <HookLine text="Médico em minutos" accent="minutos" screen="client-home--default" hold={34} />\n</Scene>\n// fim: título na faixa (headline.y), celular em phonePlace; o texto vira o título da cena`,
    markers: [
      { frame: 0, to: 14, label: 'gancho', kind: 'texto' },
      { frame: 34, to: 58, label: 'sobe para a faixa', kind: 'texto' },
      { frame: 42, to: 68, label: 'celular sobe', kind: 'cena' },
    ],
  }),
  opener({
    id: 'kit-abre-toque',
    title: 'Já no meio do toque',
    size: V,
    frames: 72,
    demo: 'DemoMidTap',
    source: 'mid-tap.tsx',
    tags: ['abertura', 'tutorial', 'dedo'],
    description:
      'Começa com o gesto em andamento: o dedo já está a caminho do alvo no frame 0 e o primeiro toque pressiona no frame 6 (solta no 14); a tela troca logo em seguida. Use quando o vídeo é sobre uma ação e a primeira coisa a ver é o toque. Não use se o espectador precisa ler a tela antes (use AppOn).',
    usage: `<Scene ground="tile">\n  <MidTap screen="client-home--default" next="search-results--cardio" target={{ x: 200, y: 285 }} text="Toque na busca" accent="busca" T={14} />\n</Scene>\n// fim: tela seguinte já aberta, celular em phonePlace, título na faixa`,
    markers: [
      { frame: 0, to: 14, label: 'dedo a caminho', kind: 'cena' },
      { frame: 6, label: 'toque pressiona', kind: 'cena' },
      { frame: 18, to: 32, label: 'troca de tela', kind: 'cena' },
    ],
  }),
  opener({
    id: 'kit-abre-foto',
    title: 'Mergulho na foto',
    size: V,
    frames: 84,
    demo: 'DemoPhotoDive',
    source: 'photo-dive.tsx',
    tags: ['abertura', 'tutorial', 'foto'],
    description:
      'Começa em uma foto de mãos segurando o celular com a tela real do app já projetada; a câmera mergulha na tela, a foto se dissolve no fundo e o celular termina no lugar de sempre, com o título entrando. A tela é a mesma durante o mergulho, então não há troca de UI. Use para abrir tutoriais com um toque humano. Não use com foto sem celular em primeiro plano nem mais de uma vez por filme.',
    usage: `<PhotoDive src="kit/openers/maos-celular.jpg" photo={[896, 1200]} rect={{ x: 350, y: 330, w: 212, h: 462 }} radius={37} screen="client-home--default" text="Abra o app e busque" accent="busque" />\n// rect: tela do celular na foto, em px da foto (assets/posts/photo-screens.json); em 16:9 o mergulho é curto porque a foto retrato é cortada`,
    markers: [
      { frame: 0, to: 34, label: 'mergulho', kind: 'cena' },
      { frame: 26, to: 42, label: 'título entra', kind: 'texto' },
    ],
  }),
  opener({
    id: 'kit-abre-filmagem',
    title: 'Mergulho na filmagem',
    size: V,
    frames: 90,
    demo: 'DemoFootageDive',
    source: 'footage-dive.tsx',
    tags: ['abertura', 'filmagem', 'anúncio'],
    description:
      'Começa em uma filmagem real (vídeo mudo, ou um still como poster) recortada numa janela da fonte, com aproximação lenta até o ponto do toque; no toque a câmera mergulha com a curva do diveIn até o aparelho (tablet ou celular) no lugar, com a tela real e o título na faixa. A filmagem nunca é escurecida. Use para abrir anúncios com uma ação humana que leva ao app. Não use com filmagem que mostre UI do app nem mais de uma vez por filme.',
    usage: `<FootageDive src="footage/painel-medico/f1.mp4" poster="footage/painel-medico/f1.jpg" frame={{ x: 0, y: 0, w: 1080, h: 1920 }} window={{ x: 0, y: 0, w: 1080, h: 1920 }} push={{ to: 1.05, point }} tapAt={48} point={point} screen="doctor-web-home--default" device="tablet" text="Seu dia abre em um toque" accent="um toque" />\n// point: footagePoint(frame, window, [1080, 1920], [0.5, 0.7], [width, height]); sem src usa poster; sem os dois não desenha nada`,
    markers: [
      { frame: 0, to: 48, label: 'aproximação', kind: 'cena' },
      { frame: 48, to: 70, label: 'mergulho', kind: 'cena' },
    ],
  }),
  opener({
    id: 'kit-abre-faixas',
    title: 'Tela em faixas',
    size: V,
    frames: 90,
    demo: 'DemoScreenStack',
    source: 'screen-stack.tsx',
    tags: ['abertura', 'app'],
    description:
      'A captura real entra em faixas horizontais que deslizam da direita, de cima para baixo, uma a cada 2 frames, e termina trocada pela imagem inteira, pixel a pixel igual à tela. Use para abrir cenas de tela cheia com um toque de montagem. Não use quando a tela já está estabelecida na cena anterior nem com telas muito vazias, onde as faixas não leem.',
    usage: `<Scene ground="tile">\n  <ScreenStack screen="client-home--default" text="Tudo em um só lugar" accent="um só lugar" bands={7} />\n</Scene>\n// fim: <Screen> inteira no celular em phonePlace (sem faixas), título na faixa`,
    markers: [
      { frame: 0, to: 30, label: 'faixas entram', kind: 'cena' },
      { frame: 30, label: 'tela inteira', kind: 'cena' },
    ],
  }),
  opener({
    id: 'kit-abre-palavra',
    title: 'Palavra janela',
    size: V,
    frames: 96,
    demo: 'DemoWordWindow',
    source: 'word-window.tsx',
    tags: ['abertura', 'anúncio', 'texto'],
    description:
      'Uma palavra grande cujas letras são uma janela para a tela real do app. Segura 14 frames, a janela se abre e a tela cresce até virar o celular completo no lugar de sempre. Use em anúncios e aberturas de capítulo com uma palavra forte. Não use com palavras longas (mais de 9 letras) nem com telas claras demais, onde as letras perdem contraste: prefira telas com o topo violeta.',
    usage: `<Scene ground="tile">\n  <WordWindow word="Consulta" screen="client-home--default" focus={165} text="Consulta online, sem fila" accent="sem fila" />\n</Scene>\n// focus: ponto da tela (px de design) que fica atrás das letras; fim: celular em phonePlace, título na faixa`,
    markers: [
      { frame: 0, to: 14, label: 'palavra janela', kind: 'texto' },
      { frame: 14, to: 42, label: 'janela abre', kind: 'cena' },
      { frame: 34, to: 50, label: 'título entra', kind: 'texto' },
    ],
  }),
  opener({
    id: 'kit-abre-desktop',
    title: 'Desktop em plano aberto',
    size: H,
    frames: 96,
    demo: 'DemoDeskWide',
    source: 'desk-wide.tsx',
    tags: ['abertura', 'desktop', 'cursor'],
    description:
      'Janela de navegador com a tela web real chega de um leve empurrão (1.06 para 1) com o cursor já em movimento no frame 0, clicando por volta do frame 28. Use para abrir tutoriais e filmes da plataforma web em 16:9. Não use em 9:16 como abertura principal (a janela fica pequena) nem quando a primeira coisa deve ser um texto.',
    usage: `<Scene ground="tile">\n  <DeskWide screen="doctor-web-home--default" text="Seu dia no consultório" accent="consultório" click={28} />\n</Scene>\n// path em px de design 1440x900; fim: Desktop em deskPlace, cursor pousado no alvo`,
    markers: [
      { frame: 0, to: 22, label: 'janela assenta', kind: 'cena' },
      { frame: 28, label: 'clique', kind: 'cena' },
    ],
  }),
  opener({
    id: 'kit-abre-par',
    title: 'Paciente e médico lado a lado',
    size: H,
    frames: 90,
    demo: 'DemoSplitPair',
    source: 'split-pair.tsx',
    tags: ['abertura', 'plataforma', 'desktop'],
    description:
      'Celular do paciente e desktop do médico chegam de lados opostos, cada um com sua tela real, e assentam lado a lado, com legenda em 16:9. Em 9:16 e 4:5 o celular sobrepõe o canto do desktop (sem legendas). Use para apresentar a plataforma inteira (duas pontas). Não use para fluxos de um único usuário.',
    usage: `<Scene ground="tile">\n  <SplitPair patient="client-home--default" doctor="doctor-web-home--default" labels={['Paciente', 'Médico']} text="Paciente e médico, na mesma plataforma" accent="mesma plataforma" />\n</Scene>\n// fim: os dois dispositivos nos lugares de LAYOUT (split-pair.tsx), título na faixa`,
    markers: [
      { frame: 0, to: 24, label: 'desktop chega', kind: 'cena' },
      { frame: 4, to: 28, label: 'celular chega', kind: 'cena' },
      { frame: 14, to: 30, label: 'legendas', kind: 'texto' },
    ],
  }),
  opener({
    id: 'kit-abre-simbolo',
    title: 'Símbolo abre o app',
    size: V,
    frames: 96,
    demo: 'DemoMarkOpen',
    source: 'mark-open.tsx',
    tags: ['abertura', 'anúncio', 'marca'],
    description:
      'Só para anúncios: o símbolo Viva Mais (brand/logos/simbolo-violeta.svg, intacto) aparece no frame 0 com a tela real vista pelo seu miolo, depois escala por dentro dele (zoom through) até o celular inteiro ficar à vista e o anel sair do quadro. Use como assinatura de abertura de anúncios. NUNCA em filmes de produto ou tutoriais (sem logo sobreposto).',
    usage: `<Scene ground="mesh">\n  <MarkOpen screen="client-home--default" text="Saúde ao seu alcance" accent="alcance" push={26} />\n</Scene>\n// fim: celular em phonePlace, símbolo fora do quadro, título na faixa`,
    markers: [
      { frame: 3, to: 29, label: 'zoom pelo símbolo', kind: 'cena' },
      { frame: 27, to: 43, label: 'título entra', kind: 'texto' },
    ],
  }),
  opener({
    id: 'kit-abre-logo',
    title: 'Logo abre para a tela',
    size: V,
    frames: 120,
    demo: 'DemoLogoOpen',
    source: 'logo-open.tsx',
    tags: ['abertura', 'marca', 'cartão', 'sem aparelho'],
    description:
      'Cartão de abertura sem aparelho: no frame 0 o lockup (brand/logos, intacto, largura 620, topo y 640) e a 1ª linha do texto já estão compostos; a 2ª linha entra palavra por palavra a partir do f3. O texto sai em hold, o lockup recolhe para o símbolo, o símbolo vai ao centro e a câmera mergulha pelo + até os children ocuparem o quadro inteiro (logoOpenEnd = hold + 49). Os children desenham o próprio chão; a raiz fica com o chão do cartão. Enquanto atravessa, o anel do símbolo cobre boa parte do quadro por alguns frames: é a marca passando. Use só quando o pedido quer abrir com logo. Não use em filme de produto sem pedido, nem com aparelho dentro do +.',
    usage: `<EffectGround id="fundo-halo-claro" drift={0} />\n<LogoOpen lines={['Denunciar é difícil', 'quando o seu nome vai junto.']} accent="seu nome" hold={56}>\n  <TrackGround id="fundo-nevoa-lilas" />\n  <FreeScreen id="denuncia-perfil--default" path={[{ at: 0, view: full() }]} />\n</LogoOpen>\n// fim (f105 com hold 56): children no quadro inteiro, sem símbolo; MarkClose fecha no mesmo cartão`,
    markers: [
      { frame: 0, to: 56, label: 'cartão', kind: 'texto' },
      { frame: 3, to: 36, label: '2ª linha palavra por palavra', kind: 'texto' },
      { frame: 58, to: 78, label: 'lockup recolhe', kind: 'cena' },
      { frame: 79, to: 105, label: 'mergulho pelo +', kind: 'transicao' },
    ],
  }),
];
