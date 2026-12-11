import type { ComponentType } from 'react';
import type { Entry, Loaded, Marker } from '../registry';
import { MOTION_ENTRIES } from './registry-motion';
import { COMPONENT_ENTRIES } from './registry-components';
import { ENTRIES as OPENER_ENTRIES } from './openers/registry';
import { ENTRIES as EFFECT_ENTRIES } from './effects/registry';
import { ENTRIES as CLOSER_ENTRIES } from './closers/registry';
import { ENTRIES as GRADIENT_ENTRIES } from './gradientes/registry';
import { ENTRIES as TEXT_READY_ENTRIES } from './textos-prontos/registry';
import { ENTRIES as MOCKUP_ENTRIES } from './mockups/registry';
import { ENTRIES as SCENE_ENTRIES } from './cenas/registry';
import { ENTRIES as SCREENS_MOTION_ENTRIES } from './screens-motion/registry';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const FPS = 30;

type Def = {
  id: string;
  title: string;
  folder: string;
  size: [number, number];
  description: string;
  usage: string;
  tags?: string[];
  source?: string;
  load: () => Promise<Loaded>;
};

const entry = (d: Def): Entry => ({ id: d.id, title: d.title, folder: d.folder, fps: FPS, width: d.size[0], height: d.size[1], description: d.description, usage: d.usage, tags: d.tags, source: d.source, load: d.load });

const V: [number, number] = [1080, 1920];
const H: [number, number] = [1920, 1080];
const Q: [number, number] = [1080, 1350];

const one = (component: unknown, durationInFrames: number, markers?: Marker[]) => Promise.resolve({ component: as(component), durationInFrames, markers });

const ESTILO = 'Kit · Estilo';
const TELAS = 'Kit · Telas';
const MOV = 'Kit · Movimento';
const EX = 'Kit · Exemplos';


export const KIT_ENTRIES: Entry[] = [
  entry({
    id: 'kit-fundos',
    title: 'Fundos aprovados',
    folder: ESTILO,
    size: H,
    description: 'Os três fundos claros do kit: tile, branco e mesh violeta suave. Violeta é acento, nunca fundo cheio.',
    usage: `<Scene ground="tile">...</Scene>\n// ground: 'tile' | 'white' | 'mesh'`,
    source: 'remotion/src/kit/examples/estilo-fundos.tsx',
    load: async () => one((await import('./examples/estilo-fundos')).EstiloFundos, 90),
  }),
  entry({
    id: 'kit-paleta',
    title: 'Paleta e gradiente',
    folder: ESTILO,
    size: H,
    description: 'Cores lidas de brand/tokens.json via COLOR, sem verde. Gradiente de destaque violeta, iris e azure.',
    usage: `import { COLOR, ACCENT_GRADIENT } from '@/kit';\nstyle={{ background: COLOR.violet600 }}`,
    source: 'remotion/src/kit/examples/estilo-paleta.tsx',
    load: async () => one((await import('./examples/estilo-paleta')).EstiloPaleta, 60),
  }),
  entry({
    id: 'kit-celular',
    title: 'Celular com tela real',
    folder: TELAS,
    size: V,
    description: 'Moldura de celular com uma tela real de screens/dist. O aparelho fica sempre visível e a tela nunca vaza pela borda.',
    usage: `const place = phonePlace(540, 950, 1.3);\n<Phone place={place}><Screen id="client-home--default" /></Phone>`,
    source: 'remotion/src/kit/examples/telas-celular.tsx',
    load: async () => one((await import('./examples/telas-celular')).TelasCelular, 90),
  }),
  entry({
    id: 'kit-desktop',
    title: 'Desktop com tela real',
    folder: TELAS,
    size: H,
    description: 'Janela de navegador com tela web real em 1440x900. Use para painel da empresa e fluxos do médico no computador.',
    usage: `const place = deskPlace(960, 622, 0.88);\n<Desktop place={place}><Screen id="painel-empresa--default" /></Desktop>`,
    source: 'remotion/src/kit/examples/telas-desktop.tsx',
    load: async () => one((await import('./examples/telas-desktop')).TelasDesktop, 90),
  }),
  entry({
    id: 'kit-rolagem',
    title: 'Tela com rolagem',
    folder: TELAS,
    size: V,
    description: 'Telas mais altas que o celular rolam com a prop scroll, em px de tela. Use easing inOut e nunca role no mesmo frame de um toque.',
    usage: `<Screen id="doctor-profile--default" scroll={scrollPx} />`,
    source: 'remotion/src/kit/examples/telas-rolagem.tsx',
    load: async () => one((await import('./examples/telas-rolagem')).TelasRolagem, 120),
  }),
  entry({
    id: 'kit-troca',
    title: 'Troca de página no app',
    folder: TELAS,
    size: V,
    description: 'Navegação dentro do app: o conteúdo sai, o novo entra, a barra do sistema fica parada. Nunca faz crossfade entre duas telas.',
    usage: `<Phone place={place}>\n  <PageSwap from="client-home--default" to="search-results--cardio" at={48} top={54} />\n</Phone>\n<Finger T={46} at={pointOn(place, x, y)} />`,
    source: 'remotion/src/kit/examples/telas-troca.tsx',
    load: async () => {
      const m = await import('./examples/telas-troca');
      return one(m.TelasTroca, m.TROCA_FRAMES);
    },
  }),
  entry({
    id: 'kit-card-tela',
    title: 'Card vira tela',
    folder: TELAS,
    size: V,
    description: 'Container transform: o card tocado cresce até ocupar o celular e a tela nova surge de dentro da superfície.',
    usage: `<ContainerTransform from="search-results--clinica" to="doctor-profile--default" rect={shotRect(id, 'row')} at={44} />`,
    source: 'remotion/src/kit/examples/telas-card.tsx',
    load: async () => one((await import('./examples/telas-card')).TelasCard, 100),
  }),
  entry({
    id: 'kit-dedo',
    title: 'Toque com dedo e ondulação',
    folder: TELAS,
    size: V,
    description: 'Dedo violeta que chega em arco, pressiona e solta uma ondulação. Chega 20 frames antes do toque T. Use no celular.',
    usage: `<Finger T={50} at={pointOn(place, center(rect).x, center(rect).y)} />`,
    source: 'remotion/src/kit/examples/mov-dedo.tsx',
    load: async () => one((await import('./examples/mov-dedo')).MovDedo, 90),
  }),
  entry({
    id: 'kit-cursor',
    title: 'Cursor com pausa',
    folder: MOV,
    size: H,
    description: 'Cursor desktop em curva suave com pausa (hold) nos alvos e clique com ondulação. Use no computador.',
    usage: `<Cursor path={[{ t: 14, x, y }, { t: 50, x: a.x, y: a.y, hold: 22 }]} clicks={[104]} />`,
    source: 'remotion/src/kit/examples/mov-cursor.tsx',
    load: async () => one((await import('./examples/mov-cursor')).MovCursor, 130, [{ frame: 104, to: 112, label: 'Clique', kind: 'texto' }]),
  }),
  entry({
    id: 'kit-camera',
    title: 'Câmera: Wide e painel',
    folder: MOV,
    size: H,
    description: 'Wide mostra a tela inteira; um painel inteiro enche o quadro com a borda do painel na borda do quadro. Sem zoom solto em detalhe.',
    usage: `<Camera keys={[{ at: 0 }, { at: 36, focus: toCanvas(pane, place) }, { at: 100 }]}>...</Camera>`,
    source: 'remotion/src/kit/examples/mov-camera.tsx',
    load: async () => one((await import('./examples/mov-camera')).MovCamera, 150, [{ frame: 36, to: 56, label: 'Wide para painel', kind: 'transicao' }, { frame: 100, to: 120, label: 'Painel para Wide', kind: 'transicao' }]),
  }),
  entry({
    id: 'kit-pop',
    title: 'Detalhe que salta da tela',
    folder: MOV,
    size: V,
    description: 'Um trecho real da tela sai do aparelho ampliado, ligado ao lugar de origem por contorno tracejado e feixe. Nunca um painel solto.',
    usage: `<Pop place={place} shot="client-home--helena" rect={rect} from={30} to={80} scale={1.5} side="above" />`,
    source: 'remotion/src/kit/examples/mov-pop.tsx',
    load: async () => one((await import('./examples/mov-pop')).MovPop, 110, [{ frame: 30, to: 92, label: 'Pop', kind: 'texto' }]),
  }),
  entry({
    id: 'kit-ex-anuncio',
    title: 'Exemplo: anúncio 9:16',
    folder: EX,
    size: V,
    description: 'Duas cenas de anúncio vertical: busca com troca de página e médico com detalhe saltando, ligadas por zoom-blur.',
    usage: `<SceneSeries transition="zoomBlur" scenes={[{ frames: 150, node: <Busca /> }, { frames: 160, node: <Medico /> }]} />`,
    source: 'remotion/src/kit/examples/ex-anuncio.tsx',
    load: async () => {
      const m = await import('./examples/ex-anuncio');
      return one(m.ExAnuncio, m.ANUNCIO_FRAMES, m.ANUNCIO_MARKERS);
    },
  }),
  entry({
    id: 'kit-ex-tutorial',
    title: 'Exemplo: tutorial 16:9',
    folder: EX,
    size: H,
    description: 'Tutorial de desktop: cursor com pausa, câmera num painel inteiro, volta ao Wide, detalhe saltando e troca de cena.',
    usage: `<Camera keys={keys}><Desktop place={place}>...</Desktop><Cursor path={path} clicks={[104]} /></Camera>`,
    source: 'remotion/src/kit/examples/ex-tutorial.tsx',
    load: async () => {
      const m = await import('./examples/ex-tutorial');
      return one(m.ExTutorial, m.TUTORIAL_FRAMES, m.TUTORIAL_MARKERS);
    },
  }),
  entry({
    id: 'kit-ex-quadrado',
    title: 'Exemplo: 4:5 feed',
    folder: EX,
    size: Q,
    description: 'Peça de feed 4:5 com fundo mesh, dois títulos em sequência, toque e troca de página.',
    usage: `<Scene ground="mesh"><Headline .../><Phone place={phonePlace(540, 790, 1.1)}>...</Phone></Scene>`,
    source: 'remotion/src/kit/examples/ex-quadrado.tsx',
    load: async () => one((await import('./examples/ex-quadrado')).ExQuadrado, 240, [
      { frame: 4, to: 118, label: 'Título 1', kind: 'texto' },
      { frame: 124, to: 240, label: 'Título 2', kind: 'texto' },
    ]),
  }),
  entry({
    id: 'kit-ex-painel-gancho',
    title: 'Exemplo: gancho filmado → painel',
    folder: EX,
    size: V,
    tags: ['candidato'],
    description: 'Filmagem com toque real, mergulho no ponto do toque, tablet com o painel e lista de recursos acendendo a cada clique do menu.',
    usage: `<FootageShot ... /> + diveIn → <Tablet><DeskSwapSeries .../></Tablet> + <FeatureList items={...} />`,
    source: 'remotion/src/painel-medico/PainelMedico.tsx',
    load: async () => {
      const m = await import('./examples/ex-painel');
      return one(m.EX_PAINEL.gancho, m.PAINEL_CUTS.gancho.to - m.PAINEL_CUTS.gancho.from);
    },
  }),
  entry({
    id: 'kit-ex-painel-ia',
    title: 'Exemplo: conversa com a IA em balões',
    folder: EX,
    size: V,
    tags: ['candidato'],
    description: 'Celular com a Super IA: a pergunta e o cartão de horários saltam do aparelho, toque no horário e a próxima tela entra empilhada.',
    usage: `<Pop rect={shotRect(CHAT, "pergunta")} /> ... <StackPush from={CHAT} to={PROFILE} at={144} />`,
    source: 'remotion/src/painel-medico/PainelMedico.tsx',
    load: async () => {
      const m = await import('./examples/ex-painel');
      return one(m.EX_PAINEL.ia, m.PAINEL_CUTS.ia.to - m.PAINEL_CUTS.ia.from);
    },
  }),
  entry({
    id: 'kit-ex-painel-morph',
    title: 'Exemplo: celular vira painel web',
    folder: EX,
    size: V,
    tags: ['candidato'],
    description: 'Toque no celular, o aparelho vira tablet com a tela web e o resultado salta ampliado. O fundo acompanha a troca.',
    usage: `<DeviceMorph to="tablet" phoneScreen={...} deskScreen={...} /> → <Pop rect={PANES[...].proxima} />`,
    source: 'remotion/src/painel-medico/PainelMedico.tsx',
    load: async () => {
      const m = await import('./examples/ex-painel');
      return one(m.EX_PAINEL.morph, m.PAINEL_CUTS.morph.to - m.PAINEL_CUTS.morph.from);
    },
  }),
  entry({
    id: 'kit-ex-painel-ficha',
    title: 'Exemplo: rolar a página e destacar um bloco',
    folder: EX,
    size: V,
    tags: ['candidato'],
    description: 'Rolagem real de uma página web dentro do tablet e um bloco inteiro medido do DOM saltando legível.',
    usage: `<ScrollSwap stops={[...]} clip={rolagem} /> → <Pop rect={PANES[...].historico} scale={3} />`,
    source: 'remotion/src/painel-medico/PainelMedico.tsx',
    load: async () => {
      const m = await import('./examples/ex-painel');
      return one(m.EX_PAINEL.ficha, m.PAINEL_CUTS.ficha.to - m.PAINEL_CUTS.ficha.from);
    },
  }),
  entry({
    id: 'kit-ex-painel-lado',
    title: 'Exemplo: câmera segue um clique',
    folder: EX,
    size: V,
    tags: ['candidato'],
    description: 'Câmera num painel inteiro, clique que muda o estado da mesma página e a câmera segue para o painel que abriu.',
    usage: `<Camera keys={[wide, prontuario, ia]} overlay={<Cursor .../>}><Tablet><StateSwap a={FROM} b={TO} at={80} /></Tablet></Camera>`,
    source: 'remotion/src/painel-medico/PainelMedico.tsx',
    load: async () => {
      const m = await import('./examples/ex-painel');
      return one(m.EX_PAINEL.lado, m.PAINEL_CUTS.lado.to - m.PAINEL_CUTS.lado.from);
    },
  }),
  entry({
    id: 'kit-ex-painel-fecho',
    title: 'Exemplo: respiro e fecho com CTA',
    folder: EX,
    size: V,
    tags: ['candidato'],
    description: 'Varredura em gradiente para a filmagem com o título final, foco puxado e botão tocado que vira a marca.',
    usage: `gradientSweep → <FootageShot /> + <Headline /> → focusPull → <CtaPress label="Conhecer o painel" url="vivamais.ai/medicos" />`,
    source: 'remotion/src/painel-medico/PainelMedico.tsx',
    load: async () => {
      const m = await import('./examples/ex-painel');
      return one(m.EX_PAINEL.fecho, m.PAINEL_CUTS.fecho.to - m.PAINEL_CUTS.fecho.from);
    },
  }),
  ...MOTION_ENTRIES,
  ...COMPONENT_ENTRIES,
  ...OPENER_ENTRIES,
  ...EFFECT_ENTRIES,
  ...CLOSER_ENTRIES,
  ...SCREENS_MOTION_ENTRIES,
  ...GRADIENT_ENTRIES,
  ...TEXT_READY_ENTRIES,
  ...MOCKUP_ENTRIES,
  ...SCENE_ENTRIES,
];
