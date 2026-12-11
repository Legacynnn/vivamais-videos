import type { ComponentType } from 'react';
import type { Entry, Marker } from '../../registry';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;

const FOLDER = 'Kit · Mockups';
const DIR = 'remotion/src/kit/mockups/';
const V: [number, number] = [1080, 1920];

type Def = {
  id: string;
  title: string;
  frames: number;
  file: string;
  demo: string;
  description: string;
  usage: string;
  markers?: Marker[];
  tags?: string[];
  audience?: Entry['audience'];
};

const m = (frame: number, label: string, to?: number): Marker => ({ frame, to, label, kind: 'cena' });

const mock = (d: Def): Entry => ({
  id: `kit-mock-${d.id}`,
  title: d.title,
  folder: FOLDER,
  fps: 30,
  width: V[0],
  height: V[1],
  formats: ['9:16', '16:9', '4:5'],
  description: d.description,
  usage: d.usage,
  audience: d.audience,
  tags: ['candidato', 'mockup', ...(d.tags ?? [])],
  source: `${DIR}${d.file}`,
  load: async () => {
    const mod = (await import('./demos')) as Record<string, unknown>;
    return { component: as(mod[d.demo]), durationInFrames: d.frames, markers: d.markers };
  },
});

export const ENTRIES: Entry[] = [
  mock({
    id: 'celular-flutuando',
    title: 'Celular flutuando com clipe do app',
    frames: 232,
    file: 'celular-flutuando.tsx',
    demo: 'DemoCelularFlutuando',
    description: 'Celular sobre um fundo salvo do Toolkit com um clipe real do app tocando na tela. Entrada calma, subida lenta e contínua, brilho de vidro uma vez e fim limpo. Serve de base ou de arquivo para encaixar em outros vídeos.',
    usage: `<CelularFlutuando clip="flow-agendar-horario" ground="fundo-nevoa-lilas" />\n// props: screen (id de screens:list) | video (src) | clip (id de assets/clips), ground (tile | white | mesh | id do Toolkit)`,
    markers: [m(0, 'Entra', 28), m(22, 'Clipe toca'), m(210, 'Fim limpo')],
    tags: ['celular', 'clipe'],
  }),
  mock({
    id: 'trio',
    title: 'Celular, tablet e notebook',
    frames: 180,
    file: 'trio.tsx',
    demo: 'DemoTrio',
    description: 'Os três aparelhos juntos, cada um com uma tela real do app: celular do paciente, tablet e notebook do médico (doctor-web). Entram em cascata, sem sobreposição que esconda a tela. Não existe layout de tablet no app: a tela de celular aparece inteira, em tamanho real, centralizada no tablet.',
    usage: `<Trio phone="client-home--default" tablet="search-results--cardio-filtered" laptop="doctor-web-home--default" ground="tile" />`,
    markers: [m(0, 'Notebook', 30), m(9, 'Tablet', 30), m(18, 'Celular', 30), m(60, 'Fim limpo')],
    tags: ['multi-aparelho'],
  }),
  mock({
    id: 'tablet-teleconsulta',
    title: 'Tablet com teleconsulta',
    frames: 210,
    file: 'tablet-teleconsulta.tsx',
    demo: 'DemoTabletTeleconsulta',
    description: 'A tela real de videochamada do app no tablet, com o vídeo da médica tocando na área de vídeo do próprio app e o paciente no autovídeo. Botões, selos e controles saem do app, por cima do vídeo. A tela de celular aparece inteira e em tamanho real no tablet (faixas escuras dos lados).',
    usage: `<TabletTeleconsulta remote={{ src, focus: { x: .7, y: .4 } }} />\n// remote/self: VideoSpec (src, focus, from, startAt, frames, loop)`,
    markers: [m(0, 'Entra', 28), m(12, 'Vídeo toca')],
    audience: 'paciente',
    tags: ['tablet', 'teleconsulta'],
  }),
  mock({
    id: 'celular-teleconsulta',
    title: 'Celular com teleconsulta',
    frames: 210,
    file: 'celular-teleconsulta.tsx',
    demo: 'DemoCelularTeleconsulta',
    description: 'A tela real de videochamada do paciente: a médica em tela cheia e o paciente no autovídeo, ambos em vídeo. Controles, Gravando e Chat vêm do app por cima. Vídeos de IA entram trocando remote e self.',
    usage: `<CelularTeleconsulta remote={{ src: staticFile('footage/gerado/medica.mp4') }} />`,
    markers: [m(0, 'Entra', 28), m(12, 'Vídeo toca')],
    audience: 'paciente',
    tags: ['celular', 'teleconsulta'],
  }),
  mock({
    id: 'notebook-sala',
    title: 'Notebook com o médico na sala',
    frames: 210,
    file: 'notebook-sala.tsx',
    demo: 'DemoNotebookSala',
    description: 'A sala de atendimento do doctor-web (prontuário aberto) num notebook, com o vídeo do paciente na área de vídeo do app e a médica no autovídeo. O resto da tela fica exatamente como o app renderiza.',
    usage: `<NotebookSala remote={{ src, focus }} self={{ src }} />`,
    markers: [m(0, 'Entra', 28), m(12, 'Vídeo toca')],
    audience: 'medico',
    tags: ['notebook', 'teleconsulta'],
  }),
  mock({
    id: 'tela-dividida',
    title: 'Tela dividida médico e paciente',
    frames: 210,
    file: 'tela-dividida.tsx',
    demo: 'DemoTelaDividida',
    description: 'Dois aparelhos, cada um na sua ponta da mesma consulta: o notebook do médico na sala e o celular do paciente na videochamada. Entram um depois do outro e os vídeos tocam juntos.',
    usage: `<TelaDividida ground="mesh" />`,
    markers: [m(0, 'Notebook', 28), m(10, 'Celular', 28), m(22, 'Vídeos tocam')],
    tags: ['multi-aparelho', 'teleconsulta'],
  }),
  mock({
    id: 'celular-na-mao',
    title: 'Celular na mão com tela real',
    frames: 210,
    file: 'celular-na-mao.tsx',
    demo: 'DemoCelularNaMao',
    description: 'Foto de celular na mão com a tela real do app (ou um clipe) projetada por perspectiva sobre a tela em branco, com os dedos mascarados, usando os dados de assets/posts/photo-screens.json. A mesma peça aceita um vídeo e os quadriláteros por quadro (ScreenOnFootage + useQuadTrack) para clipes gerados. Aqui a câmera avança devagar sobre a foto.',
    usage: `<CelularNaMao clip="flow-agendar-horario" />\n<ScreenOnFootage size footage={{ kind: 'video', src }} quad={useQuadTrack('footage/gerado/x.screen.json')} content={{ kind: 'screen', id }} />`,
    markers: [m(0, 'Foto entra', 20), m(14, 'Tela acende', 16), m(26, 'Clipe toca')],
    tags: ['celular', 'foto', 'perspectiva'],
  }),
  mock({
    id: 'notebook-abrindo',
    title: 'Notebook abrindo',
    frames: 150,
    file: 'notebook-abrindo.tsx',
    demo: 'DemoNotebookAbrindo',
    description: 'A tampa do notebook abre e a tela real do app acende. Abertura de anúncio: um único movimento calmo, sem inclinação no fim.',
    usage: `<NotebookAbrindo screen="doctor-web-home--default" ground="white" />`,
    markers: [m(12, 'Tampa abre', 50), m(48, 'Tela acende', 22), m(90, 'Fim limpo')],
    audience: 'medico',
    tags: ['notebook', 'abertura'],
  }),
  mock({
    id: 'tablet-girando',
    title: 'Tablet girando de retrato para paisagem',
    frames: 150,
    file: 'tablet-girando.tsx',
    demo: 'DemoTabletGirando',
    description: 'Uma única rotação de 90° no plano, sem inclinação 3D, com a tela trocando de uma tela real em retrato para uma tela real em paisagem pela superfície. O aparelho muda de escala para caber no quadro nas duas posições.',
    usage: `<TabletGirando portrait="client-home--default" landscape="doctor-web-home--default" />`,
    markers: [m(0, 'Entra', 24), m(28, 'Gira', 52), m(90, 'Fim limpo')],
    tags: ['tablet', 'movimento'],
  }),
  mock({
    id: 'ao-vivo',
    title: 'Pessoa usando o app ao vivo (tela verde)',
    frames: 150,
    file: 'ao-vivo.tsx',
    demo: 'DemoAoVivo',
    description: 'Vídeo de alguém mexendo no celular ou tablet com tela verde: a tela real do app entra por baixo dos dedos, troca a cada toque detectado (com onda no ponto tocado) e rola junto com o arrasto. Prepare o vídeo com tools/footage-green.py, que escreve os cantos, a máscara dos dedos e os toques.',
    usage: `uv run --with opencv-python-headless --with scipy --with numpy python tools/footage-green.py <slug|arquivo.mp4>\n<AoVivo base="footage/gerado/<slug>" passos={[{ tela: 'denuncias-inbox--default' }, { tela: 'denuncias-detalhe--andamento' }]} />`,
    markers: [m(0, 'Dedo na tela')],
    tags: ['tablet', 'celular', 'video', 'perspectiva'],
  }),
];
