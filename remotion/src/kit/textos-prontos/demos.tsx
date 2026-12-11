import type { ComponentType } from 'react';
import { useVideoConfig } from 'remotion';
import { AberturaDuasLinhas } from './abertura-duas-linhas';
import { CalloutSeta } from './callout-seta';
import { CitacaoPaciente } from './citacao-paciente';
import { CtaApp } from './cta-app';
import { EmXMinutos } from './em-x-minutos';
import { EyebrowTitulo } from './eyebrow-titulo';
import { LegendaPalavras } from './legenda-palavras';
import { ListaBeneficios } from './lista-beneficios';
import { LowerThirdMedico } from './lower-third-medico';
import { NumeroRotulo } from './numero-rotulo';
import { PerguntaGancho } from './pergunta-gancho';
import { PrecoPromo } from './preco-promo';
import { SeloPlantao } from './selo-plantao';
import { TituloDestaque } from './titulo-destaque';
import { IN, OUT, TextStage, type Backdrop } from './shared';

type DemoProps = { transparent?: boolean; fundo?: Backdrop; tone?: 'ink' | 'white' };

function demo<P extends object>(Piece: ComponentType<P & { from?: number; to?: number }>, fundo: Backdrop = 'mesh', start = IN) {
  return function Demo(props: DemoProps & Omit<P, 'from' | 'to'>) {
    const { durationInFrames } = useVideoConfig();
    const { transparent = false, fundo: chosen, ...rest } = props;
    const white = (rest as { tone?: string }).tone === 'white';
    const Any = Piece as ComponentType<Record<string, unknown>>;
    return (
      <TextStage transparent={transparent} backdrop={chosen ?? (white ? 'foto-escura' : fundo)}>
        <Any {...rest} from={start} to={durationInFrames - OUT} />
      </TextStage>
    );
  };
}

export const DemoTituloDestaque = demo(TituloDestaque);
export const DemoAberturaDuasLinhas = demo(AberturaDuasLinhas);
export const DemoPerguntaGancho = demo(PerguntaGancho, 'tile');
export const DemoEyebrowTitulo = demo(EyebrowTitulo, 'tile');
export const DemoLowerThirdMedico = demo(LowerThirdMedico, 'foto');
export const DemoLegendaPalavras = demo(LegendaPalavras, 'foto');
export const DemoCalloutSeta = demo(CalloutSeta, 'foto');
export const DemoNumeroRotulo = demo(NumeroRotulo, 'mesh');
export const DemoListaBeneficios = demo(ListaBeneficios, 'foto');
export const DemoCtaApp = demo(CtaApp, 'mesh');
export const DemoCitacaoPaciente = demo(CitacaoPaciente, 'foto');
export const DemoPrecoPromo = demo(PrecoPromo, 'mesh');
export const DemoSeloPlantao = demo(SeloPlantao, 'foto');
export const DemoEmXMinutos = demo(EmXMinutos, 'tile');
