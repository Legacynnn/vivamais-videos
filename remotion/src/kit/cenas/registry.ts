import type { ComponentType } from 'react';
import type { Entry, Marker } from '../../registry';
import { ABERTURA_PESSOAS_FRAMES } from './abertura-pessoas';
import { MEDICA_FALA_FRAMES } from './medica-fala';
import { MEDICO_SALA_FRAMES } from './medico-sala';
import { PACIENTE_CELULAR_FRAMES } from './paciente-celular';
import { PACIENTE_TABLET_FRAMES } from './paciente-tablet';
import { TELECONSULTA_CELULAR_FRAMES } from './teleconsulta-celular';
import { TELECONSULTA_DUPLA_FRAMES } from './teleconsulta-dupla';

const as = (c: unknown) => c as ComponentType<Record<string, unknown>>;

const FOLDER = 'Kit · Cenas';
const DIR = 'remotion/src/kit/cenas/';
const ILUSTRATIVO = 'Pessoas ilustrativas, geradas por IA (fictícias).';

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

const m = (frame: number, label: string, to?: number, kind: Marker['kind'] = 'cena'): Marker => ({ frame, to, label, kind });

const cena = (d: Def): Entry => ({
  id: `kit-cena-${d.id}`,
  title: d.title,
  folder: FOLDER,
  fps: 30,
  width: 1080,
  height: 1920,
  formats: ['9:16', '16:9', '4:5'],
  description: `${d.description} ${ILUSTRATIVO}`,
  usage: d.usage,
  audience: d.audience,
  tags: ['candidato', 'gerado', ...(d.tags ?? [])],
  source: `${DIR}${d.file}`,
  load: async () => {
    const mod = (await import('./demos')) as Record<string, unknown>;
    return { component: as(mod[d.demo]), durationInFrames: d.frames, markers: d.markers };
  },
});

export const ENTRIES: Entry[] = [
  cena({
    id: 'paciente-celular',
    title: 'Paciente com o celular na mão',
    frames: PACIENTE_CELULAR_FRAMES,
    file: 'paciente-celular.tsx',
    demo: 'DemoPacienteCelular',
    description: 'Paciente de 30 anos sorri para a câmera segurando o celular. A tela real do app (por padrão o clipe flow-agendar-horario) é projetada por perspectiva, quadro a quadro, na tela em branco do aparelho; o notch do celular é redesenhado por cima do app, como no aparelho real. Em 16:9 o vídeo vertical entra inteiro sobre o próprio fundo desfocado.',
    usage: `<PacienteCelular clip="flow-agendar-horario" />\n// props: screen (id de screens:list) | clip (id de assets/clips) | video (src), foco {x,y} (0-1, ponto que fica no quadro), texto, destaque, textoPosicao (topo|centro|base), textoTom (white|ink)`,
    markers: [m(0, 'Entra', 12), m(12, 'Tela acende', 16), m(18, 'Clipe toca')],
    audience: 'paciente',
    tags: ['pessoa', 'celular', 'perspectiva'],
  }),
  cena({
    id: 'paciente-tablet',
    title: 'Paciente com tablet e a médica na tela',
    frames: PACIENTE_TABLET_FRAMES,
    file: 'paciente-tablet.tsx',
    demo: 'DemoPacienteTablet',
    description: 'Paciente de 65 anos segura o tablet e a médica aparece falando na tela, projetada por perspectiva no aparelho. O app não tem layout de tablet, então a tela mostra só o vídeo da chamada, sem interface do app e sem nenhuma interface inventada.',
    usage: `<PacienteTablet video={{ src, focus: { x: .53, y: .38 } }} />\n// props: video (VideoSpec parcial: src, focus, startAt, rate), foco {x,y}, texto, destaque, textoPosicao, textoTom`,
    markers: [m(0, 'Entra', 12), m(12, 'Tela acende', 16), m(28, 'Médica fala')],
    audience: 'paciente',
    tags: ['pessoa', 'tablet', 'teleconsulta', 'perspectiva'],
  }),
  cena({
    id: 'teleconsulta-celular',
    title: 'Teleconsulta no celular do paciente',
    frames: TELECONSULTA_CELULAR_FRAMES,
    file: 'teleconsulta-celular.tsx',
    demo: 'DemoTeleconsultaCelular',
    description: 'A tela real de videochamada do paciente (video-call--in-call) num celular sobre fundo do Toolkit: a médica ocupa o vídeo remoto do app e o paciente fica no autovídeo, ambos em vídeo. Selos, botões e borda do autovídeo vêm do app por cima.',
    usage: `<TeleconsultaCelular remote={{ src }} self={{ src }} ground="fundo-luz-da-manha" />\n// props: remote, self (VideoSpec parcial), ground (tile | white | mesh | id do Toolkit), texto, destaque, textoPosicao, textoTom`,
    markers: [m(0, 'Entra', 28), m(10, 'Vídeos tocam')],
    audience: 'paciente',
    tags: ['pessoa', 'celular', 'teleconsulta'],
  }),
  cena({
    id: 'teleconsulta-dupla',
    title: 'Os dois lados da mesma consulta',
    frames: TELECONSULTA_DUPLA_FRAMES,
    file: 'teleconsulta-dupla.tsx',
    demo: 'DemoTeleconsultaDupla',
    description: 'Notebook do médico (doctor-web-room, paciente no vídeo do app) e celular do paciente (médica na chamada), cada um com a tela real. Em 16:9 os dois aparelhos entram juntos, lado a lado; em 9:16 e 4:5 o notebook vem primeiro e um grad-wipe leva ao celular.',
    usage: `<TeleconsultaDupla medica={{ src }} paciente={{ src }} ground="mesh" />\n// props: medica, paciente (VideoSpec parcial), ground, texto, destaque, textoPosicao, textoTom`,
    markers: [m(0, 'Notebook', 26), m(72, 'Grad-wipe', 96, 'transicao'), m(96, 'Celular', 26)],
    tags: ['pessoa', 'notebook', 'celular', 'teleconsulta', 'multi-aparelho'],
  }),
  cena({
    id: 'medico-sala',
    title: 'Médico no notebook e mergulho na sala',
    frames: MEDICO_SALA_FRAMES,
    file: 'medico-sala.tsx',
    demo: 'DemoMedicoSala',
    description: 'Médico digitando no notebook, câmera avança devagar até o aparelho e a imagem mergulha (blur e zoom) na tela real da sala do doctor-web no notebook, com o paciente no vídeo do app e a médica no autovídeo. Em 9:16 e 4:5 a câmera também desliza do rosto para o notebook.',
    usage: `<MedicoSala paciente={{ src }} medica={{ src }} ground="tile" />\n// props: paciente, medica (VideoSpec parcial), ground, texto, destaque, textoPosicao, textoTom`,
    markers: [m(0, 'Câmera avança', 100), m(100, 'Mergulho', 122), m(122, 'Sala no notebook')],
    audience: 'medico',
    tags: ['pessoa', 'notebook', 'abertura', 'mergulho'],
  }),
  cena({
    id: 'medica-fala',
    title: 'Médica falando para a câmera',
    frames: MEDICA_FALA_FRAMES,
    file: 'medica-fala.tsx',
    demo: 'DemoMedicaFala',
    description: 'Base de rosto falando: médica em enquadramento de webcam em tela cheia, com leve avanço. Entra o lower third (nome, especialidade, CRM) e, se houver legenda, ela segue palavra por palavra depois que o cartão sai. Nome e CRM padrão são de exemplo; troque ou desligue o cartão antes de publicar.',
    usage: `<MedicaFala nome="Dra. Camila Rocha" especialidade="Cardiologista" crm="CRM-SP 214388" legenda="Consulta com especialista, sem fila" />\n// props: nome, especialidade, crm, legenda ('' desliga), mostrarNome, foco {x,y}`,
    markers: [m(16, 'Lower third', 96, 'texto'), m(108, 'Legenda', 176, 'texto')],
    audience: 'paciente',
    tags: ['pessoa', 'rosto', 'texto'],
  }),
  cena({
    id: 'abertura-pessoas',
    title: 'Abertura com pessoas e fim no app',
    frames: ABERTURA_PESSOAS_FRAMES,
    file: 'abertura-pessoas.tsx',
    demo: 'DemoAberturaPessoas',
    description: 'Três planos rápidos de pessoas (paciente com o celular, médica falando, paciente com o tablet e a médica na tela) ligados pelo mesmo grad-wipe, terminando no celular com a tela real do app (client-home--default).',
    usage: `<AberturaPessoas tela="client-home--default" texto="Médico online em minutos" destaque="minutos" />\n// props: tela (id de screens:list), texto, destaque, textoTom (aparece no último plano)`,
    markers: [m(54, 'Grad-wipe', 78, 'transicao'), m(96, 'Grad-wipe', 120, 'transicao'), m(138, 'Grad-wipe', 162, 'transicao')],
    audience: 'paciente',
    tags: ['pessoa', 'abertura', 'transicao'],
  }),
];
