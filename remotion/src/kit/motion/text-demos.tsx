import { useVideoConfig } from 'remotion';
import { COLOR, Caption, Headline, Phone, Scene, Screen, phonePlace } from '..';
import { BigStat } from './big-stat';
import { CaptionWords } from './caption-words';
import { Checklist } from './checklist';
import { CountUp } from './count-up';
import { EndCard } from './end-card';
import { FeatureList } from './feature-list';
import { LineMask } from './line-mask';
import { LowerThird } from './lower-third';
import { Pill } from './pill';
import { QuoteCard } from './quote-card';
import { TwoLineTitle } from './two-line-title';
import { TypeLine } from './type-line';
import { Typewriter } from './typewriter';
import { WordRise } from './word-rise';
import { WordSwap } from './word-swap';

export const DemoWordRise = () => (
  <Scene ground="tile">
    <WordRise text="Receita digital em segundos" accent="segundos" from={8} to={70} y={820} />
  </Scene>
);

export const DemoKinetic = () => (
  <Scene ground="tile">
    <WordRise text="Aconteceu de novo? Grave." accent="Grave." from={6} to={150} late={{ word: 'Grave.', at: 40 }} y={420} />
    <WordRise text="Conte sem ir até o RH." accent="sem ir" from={6} to={150} dx={14} dy={-14} per={8} stagger={5} y={620} />
    <Headline text="O RH pergunta às cegas." accent="às cegas" from={6} to={56} exit="right" y={880} />
    <Headline text="A resposta chega até você." accent="até você" from={70} to={116} enter="right" exit="left" y={880} />
    <Headline text="Cada decisão, por escrito." accent="por escrito" from={130} enter="left" y={880} />
    <WordRise text="Entra para a direita" accent="direita" from={70} to={116} enter="right" exit="right" y={1100} />
    <LineMask lines={['Sem login,', 'só com o link.']} accent="só com o link" from={70} to={116} enter="left" exit="left" y={1300} size={72} />
  </Scene>
);

const URL_PARTS = [
  { text: 'app.vivamais.ai/', size: 40, color: COLOR.ink600, br: true },
  { text: 'canal-denuncias/horizonte-etica', size: 56, color: COLOR.violet600 },
];

export const DemoTypeLine = () => (
  <Scene ground="tile">
    <TypeLine parts={URL_PARTS} from={10} to={82} y={396} />
    <TypeLine parts={[{ text: 'vivamais.ai', size: 64, color: COLOR.violet600 }]} from={20} cpf={0.5} y={900} align="left" />
  </Scene>
);

export const DemoLineMask = () => (
  <Scene ground="tile">
    <LineMask lines={['Consulta online', 'sem fila e sem espera']} accent="sem fila" from={8} to={72} y={780} size={72} />
  </Scene>
);

export const DemoTwoLine = () => (
  <Scene ground="mesh">
    <TwoLineTitle first="Plantão quando você quiser" second="Sem burocracia" from={8} to={76} y={720} />
  </Scene>
);

export const DemoTypewriter = () => (
  <Scene ground="tile">
    <Typewriter text="Estou com dor de cabeça há três dias. Que especialista devo procurar?" label="Pergunte à Super IA" from={8} y={640} />
  </Scene>
);

export const DemoCountUp = () => (
  <Scene ground="mesh">
    <Headline text="Consulta a partir de" accent="a partir de" from={4} y={560} />
    <CountUp value={59.9} from={10} y={760} />
  </Scene>
);

export const DemoPill = () => (
  <Scene ground="tile">
    <Pill text="Novo" tone="solid" from={6} y={720} />
    <Pill text="Super IA" from={14} y={820} />
    <Headline text="Resumo da consulta na hora" accent="na hora" from={22} y={930} />
  </Scene>
);

export const DemoQuote = () => (
  <Scene ground="mesh">
    <QuoteCard quote="Marquei em dois toques e já consegui o retorno com a mesma médica." name="Ana Beatriz" role="Paciente, 62 anos" photo="people/ana.jpg" from={6} to={92} y={640} />
  </Scene>
);

export const DemoLowerThird = () => (
  <Scene ground="mesh">
    <LowerThird name="Dra. Camila Rocha" role="Cardiologista" detail="CRM-SP 214388" from={10} to={96} y={780} />
  </Scene>
);

export const DemoChecklist = () => (
  <Scene ground="tile">
    <Checklist items={['Receita digital enviada', 'Pedido de exame gerado', 'Retorno agendado']} from={6} y={700} />
  </Scene>
);

export const DemoBigStat = () => (
  <Scene ground="tile">
    <BigStat value={2500} prefix="+" label="médicos na rede" detail="Especialistas verificados, prontos para atender." from={6} y={600} size={260} />
  </Scene>
);

export const DemoWordSwap = () => (
  <Scene ground="tile">
    <WordSwap prefix="Consulta com" words={['cardiologista', 'pediatra', 'dermatologista']} from={6} y={760} />
  </Scene>
);

export const DemoEndCard = () => (
  <Scene ground="mesh">
    <EndCard headline="Cuide da sua saúde hoje" accent="saúde" cta="Baixe o app Viva Mais" from={6} y={660} />
  </Scene>
);

export const DemoCaptionWords = () => (
  <Scene ground="mesh">
    <Phone place={phonePlace(540, 900, 1.3)}>
      <Screen id="client-home--default" />
    </Phone>
    <CaptionWords text="Agende a consulta sem sair de casa" from={8} to={112} y={1380} />
  </Scene>
);

export const DemoHeadline = () => (
  <Scene ground="tile">
    <Headline text="A IA resume a anamnese" accent="IA" from={0} to={48} y={420} />
    <Headline text="Você escolhe o horário" accent="Você" from={60} to={108} y={420} />
    <Headline text="Pronto, a consulta está marcada" accent="marcada" from={120} y={420} />
    <Caption text="Uma linha, descreve a ação. Palavra de destaque em gradiente." from={8} y={600} />
  </Scene>
);

const DEMO_ITEMS = [
  { label: 'Agenda', at: 30 },
  { label: 'Plantão', at: 62 },
  { label: 'Financeiro', at: 94 },
  { label: 'Modelos', at: 126 },
];

export const DemoFeatureList = () => {
  const { width, height } = useVideoConfig();
  const wide = width > height;
  return (
    <Scene ground="tile">
      <FeatureList items={DEMO_ITEMS} from={6} to={160} rect={wide ? { x: 1196, y: 254, w: 644, h: 688 } : { x: 88, y: 700, w: 904, h: 384 }} />
    </Scene>
  );
};
