import type { ComponentType } from 'react';
import type { Entry, Loaded, Marker } from '../../registry';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;
const TELAS = 'Kit · Telas';
const TRANS = 'Kit · Transições';
const MOV = 'Kit · Movimento';
const DIR = 'remotion/src/kit/';

type Def = { id: string; title: string; folder?: string; file: string; demo: string; frames: (d: typeof import('./demos')) => number; markers?: (d: typeof import('./demos')) => Marker[]; description: string; usage: string; tags: string[] };

const make = (d: Def): Entry => ({
  id: d.id,
  title: d.title,
  folder: d.folder ?? TELAS,
  fps: 30,
  width: 1080,
  height: 1920,
  description: d.description,
  usage: d.usage,
  tags: ['candidato', ...d.tags],
  source: DIR + d.file,
  load: async (): Promise<Loaded> => {
    const m = await import('./demos');
    return { component: as((m as Record<string, unknown>)[d.demo]), durationInFrames: d.frames(m), markers: d.markers?.(m) };
  },
});

const mk = (frame: number, label: string, to?: number, kind: Marker['kind'] = 'texto'): Marker => ({ frame, to, label, kind });

const DEFS: Def[] = [
  {
    id: 'kit-tela-digitar',
    title: 'Digitar no campo real (TypeReveal)',
    file: 'screens-motion/type-reveal.tsx',
    demo: 'DemoTypeReveal',
    frames: (m) => m.DEMO.type.frames,
    markers: (m) => [mk(m.DEMO.type.tap, 'Toque'), mk(m.DEMO.type.from, 'Digitação', m.DEMO.type.from + Math.ceil(m.TITLE_TEXT.length / m.DEMO.type.cpf))],
    description:
      'Digita num campo real sem desenhar texto: até from mostra o still vazio; depois o still preenchido com o valor coberto pela cor do campo, revelado glifo a glifo (larguras por measureText na fonte do campo), com cursor de 2 px na cor primary. Nunca meio glifo; o último frame é o still preenchido. Use em todo campo digitado; nunca o TypeField desenhado.',
    usage: `<TypeReveal empty="denuncia-nova--inicio" filled="denuncia-nova--titulo" rect={shotRect('denuncia-nova--titulo', 'titulo')} text="Encarregado grita com a equipe à noite" from={100} cpf={0.83} />`,
    tags: ['digitação', 'campo', 'still'],
  },
  {
    id: 'kit-tela-digitar-linhas',
    title: 'Digitar em várias linhas',
    file: 'screens-motion/type-reveal.tsx',
    demo: 'DemoTypeRevealLines',
    frames: (m) => m.DEMO.lines.frames,
    markers: (m) => [mk(m.DEMO.lines.from, 'Digitação', m.DEMO.lines.from + m.REPLY_TEXT.length)],
    description:
      'TypeReveal em texto de várias linhas: quebra como o campo (ou lines explícitas) e revela linha a linha. rect começa no topo da primeira linha; lineHeight é a do campo. O campo já tem a altura final desde o primeiro glifo (o still preenchido manda).',
    usage: `<TypeReveal empty="denuncia-detalhe--resposta" filled="denuncia-detalhe--resposta-digitada" rect={{ x: 30, y: 788, w: 236.8, h: 40 }} lineHeight={20} font={{ size: 16 }} text="Aconteceu de novo ontem, no fim do turno." from={164} cpf={2} />`,
    tags: ['digitação', 'campo', 'multilinha'],
  },
  {
    id: 'kit-tela-rolagem-continua',
    title: 'Rolagem entre stills (ScrollSwap)',
    file: 'screens-motion/scroll-swap.tsx',
    demo: 'DemoScrollSwap',
    frames: (m) => m.DEMO.scroll.frames,
    markers: (m) => [mk(m.DEMO.scroll.from, 'Rolagem', m.DEMO.scroll.from + m.DEMO.scroll.dur, 'transicao')],
    description:
      'Rolagem real costurando stills do mesmo estado em rolagens diferentes numa faixa contínua dentro do clip (área rolável); cabeçalho e rodapé ficam parados. Cada salto entre paradas precisa ser menor que a altura do clip. Antes de usar, rode o portão: node src/kit/screens-motion/scroll-gate.mjs id@y id@y --clip x,y,w,h --search 8.',
    usage: `<ScrollSwap stops={[{ id: 'denuncia-detalhe--resposta-topo', y: 0 }, { id: 'denuncia-detalhe--resposta-meio', y: 450 }, { id: 'denuncia-detalhe--resposta', y: 900 }]} clip={shotRect('denuncia-detalhe--resposta', 'corpo')} from={36} dur={40} />`,
    tags: ['rolagem', 'still'],
  },
  {
    id: 'kit-tela-rolagem-dialogo',
    title: 'Rolagem no corpo do diálogo web',
    file: 'screens-motion/scroll-swap.tsx',
    demo: 'DemoScrollSwapDesk',
    frames: (m) => m.DEMO.scrollDesk.frames,
    markers: (m) => [mk(m.DEMO.scrollDesk.from, 'Rolagem', m.DEMO.scrollDesk.from + m.DEMO.scrollDesk.dur, 'transicao')],
    description: 'ScrollSwap no computador: o clip é o corpo rolável do diálogo (sem os cantos arredondados), o cabeçalho do diálogo e o fundo desfocado ficam parados.',
    usage: `<Desktop place={DESK_AT}><ScrollSwap stops={[{ id: 'denuncias-detalhe--andamento', y: 0 }, { id: 'denuncias-detalhe--andamento-conversa', y: 257 }]} clip={{ x: 256, y: 108, w: 928, h: 765 }} from={124} dur={24} /></Desktop>`,
    tags: ['rolagem', 'desktop', 'diálogo'],
  },
  {
    id: 'kit-tela-folha',
    title: 'Folha do iOS (PhoneSheet)',
    file: 'screens-motion/phone-sheet.tsx',
    demo: 'DemoPhoneSheet',
    frames: (m) => m.DEMO.sheet.frames,
    markers: (m) => [mk(m.DEMO.sheet.open, 'Folha sobe', m.DEMO.sheet.open + 18, 'transicao'), mk(m.DEMO.sheet.close, 'Folha desce', m.DEMO.sheet.close + 14, 'transicao')],
    description:
      'Rota de folha (presentation modal) dentro do Phone: a tela de baixo recua a 0,94 presa no topo, cantos 12, preto do aparelho atrás, sem véu; o still da folha sobe 18 f (EASE.out) e desce 14 f. after troca a tela de baixo no início da descida (escondida pela folha), como o app grava o valor antes do router.back. footer prende o rodapé do still (botões) no fundo da folha.',
    usage: `<PhoneSheet under="denuncia-nova--local-sem-data" sheet="denuncia-data--open" after="denuncia-nova--local" from={22} to={84} footer={94} />`,
    tags: ['folha', 'modal', 'ios'],
  },
  {
    id: 'kit-tela-dialogo',
    title: 'Diálogo web abrindo (DeskDialog)',
    file: 'screens-motion/desk-dialog.tsx',
    demo: 'DemoDeskDialog',
    frames: (m) => m.DEMO.dialog.frames,
    markers: (m) => [mk(m.DEMO.dialog.at, 'Diálogo', m.DEMO.dialog.at + 12, 'transicao')],
    description:
      'Página para página com diálogo, 12 f: o fundo do still com diálogo (desfoque e véu reais) entra por opacidade e o painel (PANES.dialogo) vai de 0,97 a 1 com opacidade. Os dois stills são a mesma página, nunca duas UIs. to fecha no inverso.',
    usage: `<Desktop place={DESK_AT}><DeskDialog page="denuncias-inbox--default" dialog="denuncias-detalhe--recebida" at={28} /></Desktop>`,
    tags: ['diálogo', 'desktop', 'modal'],
  },
  {
    id: 'kit-tela-toast',
    title: 'Toast real do app (ToastIn)',
    file: 'screens-motion/toast-in.tsx',
    demo: 'DemoToastIn',
    frames: (m) => m.DEMO.toast.frames,
    markers: (m) => [mk(m.DEMO.toast.from, 'Entra', m.DEMO.toast.from + 10), mk(m.DEMO.toast.to, 'Sai', m.DEMO.toast.to + 8)],
    description:
      'Recorte do toast real (alvo toast de um still *-toast) sobre a tela atual, com o raio e a sombra do app: no celular desce do topo (10 f), segura e sobe ao sair (8 f). A tela de baixo deve ser o mesmo estado sem toast.',
    usage: `<Phone place={PHONE_AT}><Screen id="denuncia-detalhe--andamento" /><ToastIn toasts={[{ src: 'denuncia-detalhe--andamento-toast', from: 200, to: 260 }]} /></Phone>`,
    tags: ['toast', 'aviso', 'still'],
  },
  {
    id: 'kit-tela-toast-web',
    title: 'Toasts web empilhando',
    file: 'screens-motion/toast-in.tsx',
    demo: 'DemoToastWeb',
    frames: (m) => m.DEMO.toastWeb.frames,
    markers: (m) => [mk(m.DEMO.toastWeb.first, 'Toast 1', m.DEMO.toastWeb.first + 10), mk(m.DEMO.toastWeb.second, 'Toast 2', m.DEMO.toastWeb.second + 10)],
    description:
      'ToastIn no computador: sobe no canto de baixo à direita (Toaster bottom-right). Com dois, o anterior recua a 0,95 por trás e aparece só a borda de cima, como no still de dois toasts (passe rect do toast da frente e stackTop do topo da pilha).',
    usage: `<ToastIn toasts={[{ src: 'denuncias-detalhe--resolvida-toast', from: 168 }, { src: 'denuncias-detalhe--resolvida-pdf-toast', from: 200, rect: { x: 1060, y: 829, w: 356, h: 47 }, stackTop: 816.2 }]} />`,
    tags: ['toast', 'desktop', 'pilha'],
  },
  {
    id: 'kit-tela-estado',
    title: 'Troca de estado no toque (StateSwap)',
    file: 'screens-motion/state-swap.tsx',
    demo: 'DemoStateSwap',
    frames: (m) => m.DEMO.state.frames,
    markers: (m) => [mk(m.DEMO.state.a, 'Assédio'), mk(m.DEMO.state.b, 'Alta')],
    description: 'A tela troca de estado no frame T do toque: frame < T ? a : b (ou uma lista de passos). Só para mudanças que o app faz na hora (chip, switch, seletor).',
    usage: `<StateSwap a="denuncia-nova--titulo" steps={[{ at: 24, id: 'denuncia-nova--tipo' }, { at: 54, id: 'denuncia-nova--preenchida' }]} />`,
    tags: ['estado', 'toque', 'still'],
  },
  {
    id: 'kit-tela-empilhar',
    title: 'Push da pilha do app (StackPush)',
    file: 'screens-motion/stack-push.tsx',
    demo: 'DemoStackPush',
    frames: (m) => m.pushFrames,
    markers: (m) => [
      mk(m.DEMO.push.push, 'Push', m.DEMO.push.push + 18, 'transicao'),
      mk(m.DEMO.push.pop, 'Voltar', m.DEMO.push.pop + 18, 'transicao'),
      mk(m.DEMO.push.a - m.DEMO.push.t + m.DEMO.push.replace, 'Replace', m.DEMO.push.a - m.DEMO.push.t + m.DEMO.push.replace + 18, 'transicao'),
    ],
    description:
      'O push real da pilha do iOS (slide_from_right, também router.replace): a tela nova entra da direita (100% → 0) em 18 f EASE.out com sombra fina na borda esquerda, a antiga anda 0 → −30% junto (paralaxe). Sem véu, sem fade, nunca um frame vazio; back inverte (voltar). top mantém parada uma faixa só se os dois stills a tiverem igual. Use no lugar do PageSwap quando a tela que sai é uma capa colorida.',
    usage: `<StackPush from="denuncia-canal--default" to="denuncia-nova--inicio" at={110} />\n<StackPush from="denuncia-nova--inicio" to="denuncia-canal--default" at={0} back />`,
    tags: ['navegação', 'push', 'ios'],
  },
  {
    id: 'kit-tela-tablet',
    title: 'Tablet para telas web (Tablet)',
    file: 'devices.tsx',
    demo: 'DemoTablet',
    frames: (m) => m.DEMO.tablet.frames,
    markers: (m) => [mk(m.DEMO.tablet.from, 'Celular vira tablet', m.DEMO.tablet.from + m.DEMO.tablet.duration, 'transicao')],
    description:
      'Moldura de tablet para as telas web 1440×900: corpo ink900 com moldura de 14 px e cantos de 22 + 14, tela recortada, mesma sombra do Phone, sem barra de navegador. tabletPlace(cx, cy, k) posiciona como phonePlace; pointOn(place, x, y) serve para cursor e dedo. DeviceMorph com to="tablet" faz o celular virar este tablet: a moldura escura continua e só raio e proporção interpolam.',
    usage: `<Tablet place={tabletPlace(540, 950, 0.68)}><Screen id="doctor-web-home--default" /></Tablet>\n<DeviceMorph to="tablet" phoneScreen="doctor-agenda--list" deskScreen="doctor-web-home--default" from={24} duration={36} />`,
    tags: ['aparelho', 'tablet', 'web'],
  },
  {
    id: 'kit-tela-troca-web',
    title: 'Troca de página web (DeskSwap)',
    file: 'screens-motion/desk-swap.tsx',
    demo: 'DemoDeskSwap',
    frames: (m) => m.DEMO.deskSwap.frames,
    markers: (m) => [mk(m.DEMO.deskSwap.first, 'Troca 1', m.DEMO.deskSwap.first + 16, 'transicao'), mk(m.DEMO.deskSwap.second, 'Troca 2', m.DEMO.deskSwap.second + 16, 'transicao')],
    description:
      'PageSwap do computador: o menu lateral (left) e a barra de cima (top) ficam parados e passam a ser os do still to no frame at (o item ativo muda na hora, como no app); o conteúdo antigo sai em 6 f, no máximo 2 f de superfície, o novo entra em 8 f. Nunca tela em branco, nunca crossfade de duas UIs. DeskSwapSeries encadeia vários cliques.',
    usage: `<DeskSwap from="painel-empresa--default" to="relatorios--default" at={28} left={256} />\n<DeskSwapSeries a="painel-empresa--default" left={256} steps={[{ at: 28, id: 'relatorios--default' }, { at: 72, id: 'painel-empresa--default' }]} />`,
    tags: ['navegação', 'desktop', 'troca'],
  },
  {
    id: 'kit-celular-url',
    title: 'Celular com barra de endereço',
    file: 'devices.tsx',
    demo: 'DemoPhoneUrl',
    frames: (m) => m.DEMO.url.frames,
    description:
      'Phone com url: barra de endereço mínima de 44 px no desenho do chrome do Desktop (fundo ink100, pílula branca, cadeado, URL em DM Sans). A página desce 44 px e o fim sai por baixo. Para alvos da página use urlPlace(place) no lugar de place.',
    usage: `<Phone place={PHONE_AT} url="app.vivamais.ai/canal-denuncias/horizonte-etica"><Screen id="canal-publico-movel--form" /></Phone>`,
    tags: ['aparelho', 'navegador', 'web'],
  },
  {
    id: 'kit-trans-whip-pan-opcoes',
    title: 'Whip-pan com direção e desfoque',
    folder: TRANS,
    file: 'transitions.tsx',
    demo: 'DemoWhipRight',
    frames: (m) => m.whipFrames,
    markers: (m) => [mk(m.DEMO.whip.scene - m.DEMO.whip.t, 'Whip-pan direita', m.DEMO.whip.scene, 'transicao')],
    description:
      'O whipPan aprovado agora aceita options: direction (left, right, up, down) e blur. Sem options continua igual (left, blur 24). Lei de direção: indo para a empresa left, voltando ao funcionário right; blur 10 para um whip mais calmo.',
    usage: `<SceneSeries transition="whipPan" options={{ direction: 'right', blur: 10 }} scenes={[{ frames: 58, node: <A /> }, { frames: 58, node: <B /> }]} />`,
    tags: ['transição', 'dispositivo'],
  },
  {
    id: 'kit-tela-solta',
    title: 'Tela solta, sem aparelho (FreeScreen)',
    file: 'screens-motion/free-screen.tsx',
    demo: 'DemoFreeScreen',
    frames: (m) => m.DEMO_FREE.solta.frames,
    markers: (m) => [
      mk(m.DEMO_FREE.solta.rise, 'Sobe', m.DEMO_FREE.solta.rise + 18, 'transicao'),
      mk(m.DEMO_FREE.solta.push, 'Push-in', m.DEMO_FREE.solta.push + 22, 'transicao'),
      mk(m.DEMO_FREE.solta.pull, 'Pull-out', m.DEMO_FREE.solta.pull + 22, 'transicao'),
      mk(m.DEMO_FREE.solta.drop, 'Desce', m.DEMO_FREE.solta.drop + 12, 'transicao'),
    ],
    description:
      'A tela real sem moldura: o still (ou children em px de tela: StateSwap, TypeReveal, ScrollSwap, StackPush, ContainerTransform, SheetOver, ToastIn) em translate + scale dentro de uma janela do quadro, recortado com cantos 40 e sombra suave. path é a câmera 2D: cada chave é um Place; entre chaves EASE.inOut em 22 f, escala em log, o ponto sob o centro da janela em linha reta; o último frame de uma chave é o Place exato. freeViewAt(frame, path, window) dá o Place do frame para dedo, cursor e FlyOut (pointOn). enter rise sobe de baixo em 18 f com rastro; settle assenta de 1,04; exit drop, left, right. Câmera parada nos 8 f de um toque; nunca corte a largura de uma tela de celular.',
    usage: `const path = [{ at: 0, view: freeFull() }, { at: 6, view: freeWide(40) }];\n<FreeScreen id="denuncia-perfil--default" path={path} enter={{ kind: 'rise', at: 0 }} />\n<Finger mode="touch" T={44} at={pointOn(freeViewAt(44, path), x, y)} />`,
    tags: ['tela', 'sem aparelho', 'câmera'],
  },
  {
    id: 'kit-tela-solta-painel',
    title: 'Painel solto do computador (FreeScreen pane)',
    file: 'screens-motion/free-screen.tsx',
    demo: 'DemoFreePane',
    frames: (m) => m.DEMO_FREE.painel.frames,
    markers: (m) => [
      mk(m.DEMO_FREE.painel.meio, 'Viagem', m.DEMO_FREE.painel.meio + 24, 'transicao'),
      mk(m.DEMO_FREE.painel.dir, 'Viagem', m.DEMO_FREE.painel.dir + 22, 'transicao'),
      mk(m.DEMO_FREE.painel.click, 'Clique'),
    ],
    description:
      'FreeScreen de um still 1440×900 com pane: só um retângulo inteiro de PANES fica à vista (o resto da página é recortado até o chão, cantos PANE_RADIUS × k), limitado pela janela. A câmera viaja pelo painel; k até 2. Nunca a página inteira nem meio painel. Ponteiro: Cursor em px de quadro com pointOn(freeViewAt(frame, path), x, y).',
    usage: `const pane = PANES['denuncias-inbox--default'].caixa;\n<FreeScreen id="denuncias-inbox--default" path={[{ at: 0, view: { ox, oy, k: 1.6, pane } }, { at: 30, view: { ox: ox2, oy, k: 1.6, pane } }]} />`,
    tags: ['tela', 'desktop', 'sem aparelho', 'câmera'],
  },
  {
    id: 'kit-tela-folha-app',
    title: 'Folha modal do app (SheetOver)',
    file: 'screens-motion/sheet-over.tsx',
    demo: 'DemoSheetOver',
    frames: (m) => m.DEMO_FREE.folha.frames,
    markers: (m) => [mk(m.DEMO_FREE.folha.open, 'Folha sobe', m.DEMO_FREE.folha.open + 18, 'transicao'), mk(m.DEMO_FREE.folha.close, 'Folha desce', m.DEMO_FREE.folha.close + 14, 'transicao')],
    description:
      'A folha modal do app (BrandSheet) sobre um still, em px de tela, para usar dentro do FreeScreen: o véu do próprio app escurece sobre under e o recorte rect do still sheet sobe de fora da tela até o lugar real em 18 f EASE.out; aberta, é o still sheet inteiro (sem diferença). to fecha em 14 f EASE.inOut; after troca a tela de baixo no início da descida. rect e o raio vêm de shotRect(sheet, "folha"). Sem recuo da tela de baixo e sem preto atrás (isso é o PhoneSheet, rota de folha do iOS).',
    usage: `<FreeScreen path={path}>\n  <SheetOver under="denuncia-provas-conceito--gravado" sheet="denuncia-provas-conceito--opcoes" rect={shotRect('denuncia-provas-conceito--opcoes', 'folha')} from={30} to={92} />\n</FreeScreen>`,
    tags: ['folha', 'modal', 'sem aparelho'],
  },
  {
    id: 'kit-tela-rolagem-salto',
    title: 'Salto de tempo rolando (RollSwap)',
    file: 'screens-motion/roll-swap.tsx',
    demo: 'DemoRollSwap',
    frames: (m) => m.DEMO_FREE.rolagem.frames,
    markers: (m) => [mk(m.DEMO_FREE.rolagem.at, 'Rola e salta', m.DEMO_FREE.rolagem.at + m.DEMO_FREE.rolagem.dur, 'transicao')],
    description:
      'Salto de tempo dentro da tela: o conteúdo rolável do still a sai para cima acelerando e desfocando (EASE.in, até 14 px de blur, 300 px de tela, opacidade até 0,65), corte seco no meio e o still b chega de baixo desacelerando (EASE.out). Só o que está dentro de clip (a área rolável, shotRect(id, "corpo")) se move; cabeçalho e rodapé do still ficam parados. surface é a cor de fundo da área rolável, lida do still. dir "down" inverte. Para dois momentos do mesmo estado em rolagens diferentes use ScrollSwap; aqui os stills podem ser de estados diferentes. Dentro do FreeScreen, em px de tela.',
    usage: `<FreeScreen path={path}>\n  <RollSwap a="denuncia-nova--local-sem-data" b="denuncia-provas-conceito--vazio" at={28} clip={shotRect('denuncia-nova--local-sem-data', 'corpo')} surface="#ffffff" />\n</FreeScreen>`,
    tags: ['rolagem', 'salto de tempo', 'sem aparelho'],
  },
  {
    id: 'kit-mov-toque',
    title: 'Indicador de toque, sem mão (Finger touch)',
    folder: MOV,
    file: 'pointer.tsx',
    demo: 'DemoTouch',
    frames: (m) => m.DEMO_FREE.toque.frames,
    markers: (m) => [mk(m.DEMO_FREE.toque.a, 'Toque 1'), mk(m.DEMO_FREE.toque.b, 'Toque 2')],
    description:
      'Finger com mode="touch": um círculo violeta 500 a 55% com anel branco que aparece no alvo, sem mão e sem viagem. Com T = frame do resultado: aparece em T−14 (1,25 → 1 em 6 f), aperta em T−8 (1 → 0,85 em 4 f, com a ondulação do kit), solta em T e some até T+6. Sem mode continua o dedo que chega em arco. Use em tela solta; câmera, rolagem e títulos parados em [T−8, T].',
    usage: `<Finger mode="touch" T={44} size={1.9} at={pointOn(freeViewAt(44, path), x, y)} />`,
    tags: ['toque', 'ponteiro', 'sem aparelho'],
  },
  {
    id: 'kit-mov-voo',
    title: 'Peça real voando da tela (FlyOut)',
    folder: MOV,
    file: 'fly-out.tsx',
    demo: 'DemoFlyOut',
    frames: (m) => m.DEMO_FREE.voo.frames,
    markers: (m) => [
      mk(m.DEMO_FREE.voo.a, 'Sai, segura e volta', m.DEMO_FREE.voo.a + 16 + m.DEMO_FREE.voo.holdA + 12),
      mk(m.DEMO_FREE.voo.b, 'Sai, avança e deixa o quadro', m.DEMO_FREE.voo.b + 16 + m.DEMO_FREE.voo.holdB + 10),
    ],
    description:
      'Recorte real de um still que sai do lugar exato em que está no quadro e voa em primeiro plano; o original fica onde está (é uma cópia): sem contorno, sem feixe, sem desfoque do fundo. Sai em 16 f com 4% de passagem, segura hold frames (creep avança devagar, sem oscilar) e pousa: back volta em 12 f, stay fica, exit sai do quadro em 10 f acelerando, into pousa num retângulo de outro estado em 24 f (no frame do pouso a cena troca o still). arrive traz uma peça de fora do quadro. Sombra cresce com a subida; rastro de movimento de no máximo 10 px. flyDock dá o pico encaixado sob a faixa de título. Uma peça (ou um par) por vez; nunca nos 8 f de um toque.',
    usage: `const rect = shotRect('denuncia-canal--default', 'orientacoes');\nconst place = freeViewAt(30, path);\n<FlyOut src="denuncia-canal--default" rect={rect} place={place} radius={12} from={30} peak={flyDock(rect, place, 1.06)} hold={20} land="back" />`,
    tags: ['destaque', 'recorte', 'sem aparelho'],
  },
  {
    id: 'kit-mov-voo-pouso',
    title: 'Peça que chega de fora e pousa (FlyOut arrive + into)',
    folder: MOV,
    file: 'fly-out.tsx',
    demo: 'DemoFlyInto',
    frames: (m) => m.DEMO_FREE.pouso.frames,
    markers: (m) => [mk(m.DEMO_FREE.pouso.from, 'Chega e pousa', m.DEMO_FREE.pouso.from + 24), mk(m.DEMO_FREE.pouso.from + 24, 'Troca de estado')],
    description:
      'FlyOut com arrive e into, sem peak: o recorte do estado seguinte entra de fora do quadro ampliado e pousa em 24 f EASE.out no retângulo onde ele vive nesse estado; no frame do pouso a cena troca o still (StateSwap) e a peça some: nunca duas cópias à vista. Um par lançado junto são dois FlyOut com o mesmo from.',
    usage: `const rect = shotRect('denuncia-provas-conceito--provas-completo', 'linhaImagem');\n<FlyOut src="denuncia-provas-conceito--provas-completo" rect={rect} place={view} from={84} arrive={{ from: { x: 540, y: 2060 }, scale: 1.5 }} land={{ into: rect, place: view }} />\n<StateSwap a="denuncia-provas-conceito--gravado" b="denuncia-provas-conceito--provas-completo" at={108} />`,
    tags: ['destaque', 'recorte', 'sem aparelho', 'estado'],
  },
];

export const ENTRIES: Entry[] = DEFS.map(make);
